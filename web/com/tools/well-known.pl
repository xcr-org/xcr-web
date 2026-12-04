#!/usr/bin/perl
## ============================================================================================== ##
##                          ..::-----::..                                                         ##
##                    ..::--=============--::..                     CREDITS (XCR)                 ##
##              ..::--=========================--::..               ----------------------------- ##
##        ..::--=====================================--::..         PEOPLE * PROGRESS * SECURITY  ##
##  ..::--==================-------------==================--::..                                 ##
## :==================-------------------------==================:  INTEGRITY                     ##
## :==============---------------------------------==============:  INNOVATION                    ##
## :==========-----------------------------------------==========:  OPPORTUNITY FOR ALL           ##
## :=========--------###---------------------###--------=========:                                ##
## :=========-------#####-------------------#####-------=========:  SPDX-License-Identifier:      ##
## :=========--------#####-----------------#####--------=========:  Apache-2.0                    ##
## :=================#####=================#####=================:  Copyright (c) 2026 Credits    ##
## :---------======###############################======---------:                                ##
## :---------======###############################======---------:  ----------------------------- ##
## :---------=======+++++#####+++++++++#####+++++=======---------:  nllv jpap lqxn dwdn uhlr xbci ##
## :---------=============#####=======#####=============---------:  rbcv sxal cupc inxn zczz wjjy ##
##  :---------========#########################========---------:   zlpn jdzq tmkj ggpe rxjt bwoe ##
##  :---------=========#######################=========---------:   lnlk qsyw sbyw jrpd verh sjhs ##
##  :----------=============######+######=============----------:   xgdo xgfu                     ##
##   :----------=============###########=============----------:    ----------------------------- ##
##    :----------=============#########=============----------:                                   ##
##     :-----------============#######============-----------:       VALORES * CONNEXIO * AUCTIO  ##
##      :-----------============#####============-----------:                                     ##
##        :-----------===========###===========-----------:                                       ##
##         :------------==========#==========------------:                                        ##
##           :-------------===============-------------:                                          ##
##             ::---------------=====---------------::                                            ##
##                ::-------------------------------::                                             ##
##                   ::-------------------------::                                                ##
##                       :::---------------:::                                                    ##
##                            :::::::::::                                                         ##
## ============================================================================================== ##

# Writes the app-link files of xcr-credits.com from the inputs in src/well-known.conf and the
# templates in src/well-known/:
#
#   .well-known/apple-app-site-association   needs APPLE_TEAM_ID        (iPhone universal links)
#   .well-known/assetlinks.json              needs ANDROID_CERT_SHA256  (Android App Links)
#
#   perl web/com/tools/well-known.pl build <built site dir>   # scripts/build-sites.sh runs this
#   perl web/com/tools/well-known.pl build <dir> --require    # also fail if a file can't be made
#   perl web/com/tools/well-known.pl check                    # inputs and self-tests, writes nothing
#
# A file whose input is empty is left out of the site, with a notice: a half-filled file would
# tell phones that some other app, or no app, owns the links. An input that is set but malformed,
# or that looks like a placeholder, stops the build. The files are only ever generated: one
# hand-copied into web/com/.well-known/ stops the build too, so a stale or made-up value can't
# slip through.
use strict;
use warnings;
use File::Basename qw(dirname);
use JSON::PP ();

my $com = dirname(dirname(__FILE__));
$com =~ s{\\}{/}g;
my $conf_path = "$com/src/well-known.conf";
my $templates = "$com/src/well-known";

# Each published file: its name, the input it needs and how to check and normalise that input.
my @FILES = (
    { file => 'apple-app-site-association', input => 'APPLE_TEAM_ID', clean => \&team_id },
    { file => 'assetlinks.json', input => 'ANDROID_CERT_SHA256', clean => \&cert_sha256 },
);

# A 10-character Apple Team ID, or an error.
sub team_id {
    my ($v) = @_;
    $v = uc $v;
    return (undef, 'must be 10 letters and digits') unless $v =~ /^[A-Z0-9]{10}$/;
    return (undef, 'looks like a placeholder') if placeholder($v);
    return ($v, undef);
}

# A SHA-256 certificate fingerprint as Android writes it (AB:CD:...), or an error.
sub cert_sha256 {
    my ($v) = @_;
    (my $hex = uc $v) =~ s/://g;
    return (undef, 'must be 32 bytes of hex (64 hex digits, colons optional)')
      unless $hex =~ /^[0-9A-F]{64}$/ && ($v !~ /:/ || uc($v) =~ /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/);
    return (undef, 'looks like a placeholder') if placeholder($hex);
    return (join(':', $hex =~ /(..)/g), undef);
}

# Values nobody's real key or team has: a short run repeated (AAAA..., ABAB...), a counting
# run, or a word like TEAMID or EXAMPLE.
sub placeholder {
    my ($v) = @_;
    return 1 if $v =~ /^(.{1,4})\1+$/;
    return 1 if $v =~ /^(?:(?:0123456789ABCDEF)+|1234567890|ABCDEFGHIJ|ABCDE12345|12345ABCDE)/;
    return 1 if $v =~ /(?:TEAM|EXAMPLE|PLACEHOLDER|CHANGEME|XXXX|DEADBEEF|0000000000)/;
    return 0;
}

sub read_conf {
    my ($path) = @_;
    open my $fh, '<', $path or die "$path: $!\n";
    my %conf;
    while (my $line = <$fh>) {
        $line =~ s/\r?\n$//;
        next if $line =~ /^\s*(#|$)/;
        $line =~ /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/ or die "$path: can't read line: $line\n";
        die "$path: $1 is set twice\n" if exists $conf{$1};
        $conf{$1} = $2;
    }
    close $fh;
    my %known = map { $_->{input} => 1 } @FILES;
    for (keys %conf) { die "$path: unknown input $_\n" unless $known{$_}; }
    return \%conf;
}

sub slurp {
    my ($path) = @_;
    open my $fh, '<', $path or die "$path: $!\n";
    local $/;
    my $s = <$fh>;
    close $fh;
    return $s;
}

# What each file would contain: { file => text } for those whose input is set, plus the notices
# for those left out. Dies on a malformed input.
sub render {
    my ($conf) = @_;
    my (%out, @skipped);
    for my $f (@FILES) {
        my $raw = $conf->{ $f->{input} } // '';
        if ($raw eq '') {
            push @skipped, "$f->{file} is not published: $f->{input} is not set in web/com/src/well-known.conf";
            next;
        }
        my ($value, $why) = $f->{clean}->($raw);
        die "web/com/src/well-known.conf: $f->{input} $why; refusing to publish $f->{file}\n" if $why;
        my $text = slurp("$templates/$f->{file}" . ($f->{file} =~ /\.json$/ ? '' : '.json'));
        my $count = ($text =~ s/\{\{\Q$f->{input}\E\}\}/$value/g);
        die "$f->{file}: template has no {{$f->{input}}}\n" unless $count;
        die "$f->{file}: template has an unfilled $1\n" if $text =~ /(\{\{[^}]*\}\})/;
        JSON::PP->new->decode($text);    # dies if the template isn't JSON
        $out{ $f->{file} } = $text;
    }
    return (\%out, \@skipped);
}

# A file only the generator may write, found in the sources or already in the built site.
sub hand_written {
    my @dirs = @_;
    my @found;
    for my $d (@dirs) {
        for my $f (@FILES) { push @found, "$d/.well-known/$f->{file}" if -e "$d/.well-known/$f->{file}"; }
    }
    return @found;
}

sub build {
    my ($dst, $require) = @_;
    die "usage: well-known.pl build <built site dir> [--require]\n" unless $dst && -d $dst;
    if (my @found = hand_written($com, $dst)) {
        die "refusing to publish hand-placed app-link files (they are generated from web/com/src/well-known.conf): @found\n";
    }
    my ($out, $skipped) = render(read_conf($conf_path));
    print "  com: $_\n" for @$skipped;
    die "well-known.pl: --require and not every app-link file can be made\n" if $require && @$skipped;
    return unless %$out;
    mkdir "$dst/.well-known";
    for my $file (sort keys %$out) {
        open my $fh, '>', "$dst/.well-known/$file" or die "$dst/.well-known/$file: $!\n";
        print $fh $out->{$file};
        close $fh;
        print "  com: wrote .well-known/$file\n";
    }
}

# The rules above, on made-up inputs (never written anywhere).
sub selftest {
    my $fails = 0;
    my $t = sub { my ($ok, $what) = @_; print(($ok ? 'ok   ' : 'FAIL ') . "$what\n"); $fails++ unless $ok; };
    my ($o, $s) = render({ APPLE_TEAM_ID => '', ANDROID_CERT_SHA256 => '' });
    $t->(!%$o && @$s == 2, 'nothing is published while both inputs are empty');
    for my $bad ('ABC', 'ABCDEFGHIJK', 'AAAAAAAAAA', 'TEAMID1234', '1234567890', 'ABCDE12345', 'AB-DE12345') {
        my ($v) = team_id($bad);
        $t->(!defined $v, "team ID '$bad' is refused");
    }
    for my $bad ('00' x 32, 'AB' x 31, join(':', ('AB') x 32), ('0123456789ABCDEF' x 4), 'AB:CD' . ('EF' x 30), ('Z' x 64)) {
        my ($v) = cert_sha256($bad);
        $t->(!defined $v, "fingerprint '" . substr($bad, 0, 20) . "...' is refused");
    }
    # Values with the right shape, generated here, not real ones.
    my $team = '7Q3K9M2X4P';
    my $hex = '';
    $hex .= sprintf('%02X', ($_ * 37 + 11) % 256) for 0 .. 31;
    my ($fp) = cert_sha256(lc $hex);
    $t->(defined $fp && $fp =~ /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/, 'a fingerprint without colons is written with them');
    my ($out) = render({ APPLE_TEAM_ID => lc $team, ANDROID_CERT_SHA256 => $hex });
    my $aasa = JSON::PP->new->decode($out->{'apple-app-site-association'});
    $t->($aasa->{applinks}{details}[0]{appIDs}[0] eq "$team.org.credits.mobile", 'the app ID is <team>.org.credits.mobile');
    my @paths = map { $_->{'/'} } @{ $aasa->{applinks}{details}[0]{components} };
    $t->("@paths" eq '/pay /pay/', 'only the pay page opens the iPhone app');
    my $links = JSON::PP->new->decode($out->{'assetlinks.json'});
    $t->($links->[0]{target}{package_name} eq 'org.credits.mobile' && $links->[0]{target}{sha256_cert_fingerprints}[0] eq $fp,
         'assetlinks names org.credits.mobile and the fingerprint');
    my ($half, $skip) = render({ APPLE_TEAM_ID => $team, ANDROID_CERT_SHA256 => '' });
    $t->(exists $half->{'apple-app-site-association'} && !exists $half->{'assetlinks.json'} && @$skip == 1,
         'one input set publishes only its own file');
    $t->(!eval { render({ APPLE_TEAM_ID => 'TEAMID1234', ANDROID_CERT_SHA256 => '' }); 1 }, 'a placeholder stops the build');
    return $fails;
}

my ($cmd, @args) = @ARGV;
$cmd //= '';
if ($cmd eq 'build') {
    my ($dst) = grep { $_ ne '--require' } @args;
    build($dst, scalar grep { $_ eq '--require' } @args);
} elsif ($cmd eq 'check') {
    if (my @found = hand_written($com)) { die "hand-placed app-link files (remove them; they are generated): @found\n"; }
    my (undef, $skipped) = render(read_conf($conf_path));
    print "$_\n" for @$skipped;
    exit(selftest() ? 1 : 0);
} else {
    die "usage: well-known.pl build <built site dir> [--require] | check\n";
}
