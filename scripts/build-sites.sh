#!/usr/bin/env bash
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

# Assembles the four Credits websites for deployment.
#
#   scripts/build-sites.sh            # all four
#   scripts/build-sites.sh com net    # just these
#
# Each site in web/<tld>/ is copied to target/sites/<tld>/ with web/shared/ copied in as
# shared/, because every page loads its stylesheet, fonts and logo from /shared/ on its own
# domain. Source-only files (READMEs, the .org generator's src/ and tools/, the header/footer
# snippet) are left out, and a _headers file adds the security headers Cloudflare serves with
# every response. The output is static: upload a folder to any static host, or let
# .github/workflows/sites.yml publish it.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/target/sites"
sites=("$@")
[ ${#sites[@]} -eq 0 ] && sites=(com org dev net)

for site in "${sites[@]}"; do
  src="$root/web/$site"
  dst="$out/$site"
  [ -d "$src" ] || { echo "no such site: web/$site" >&2; exit 1; }

  rm -rf "$dst"
  mkdir -p "$dst"
  cp -R "$src/." "$dst/"
  rm -rf "$dst/README.md" "$dst/src" "$dst/tools"

  cp -R "$root/web/shared" "$dst/shared"
  rm -f "$dst/shared/partials.html"

  # xcr-credits.org is generated from xcr-core's documents (web/org/tools/build.rs), so its pages
  # get the same HTML check as xcr-credits.dev's (scripts/dev-site.rs): balanced and correctly
  # nested tags, unique ids, the required head elements, no download from a moving branch.
  # The check needs a Rust compiler (edition 2024). Cloudflare's Workers Builds image has none,
  # and every org build there failed until this was made conditional; the check gates every push
  # in .github/workflows/sites.yml, which sets XCR_REQUIRE_HTML_CHECK=1 so it can't be skipped
  # there.
  if [ "$site" = org ]; then
    mkdir -p "$root/target"
    if command -v rustc >/dev/null 2>&1 \
        && rustc --edition 2024 -O "$root/scripts/dev-site.rs" -o "$root/target/dev-site"; then
      "$root/target/dev-site" lint "$dst"
    elif [ "${XCR_REQUIRE_HTML_CHECK:-}" = 1 ]; then
      echo "build-sites: can't compile scripts/dev-site.rs for the org HTML check" >&2
      exit 1
    else
      echo "build-sites: notice: no Rust 2024 compiler here, so the org HTML check was skipped (sites.yml runs it on every push)" >&2
    fi
  fi

  # Security headers, sent with every response. The full Content-Security-Policy goes out as a
  # header, so it applies before the page is parsed and covers what a <meta> tag can't
  # (frame-ancestors). The pages keep their own <meta> policy too, for hosts that serve the
  # files without this _headers file; a browser enforces both, so neither may be looser than the
  # page needs. Each site gets exactly what it loads:
  #   - everything (scripts, styles, fonts, images) comes from the site itself; there are no
  #     inline scripts, inline styles or event-handler attributes, so no 'unsafe-inline';
  #   - only xcr-credits.net fetches from elsewhere: the network snapshot, one file
  #     (SNAPSHOT_URL in web/net/assets/data.js), and only it has a form (the explorer search).
  connect="'self'"
  form="'none'"
  if [ "$site" = net ]; then
    snapshot_url="$(sed -nE 's/^const SNAPSHOT_URL = "([^"]+)";$/\1/p' "$src/assets/data.js")"
    case "$snapshot_url" in
      https://raw.githubusercontent.com/xcr-org/xcr-gateway/*[!A-Za-z0-9._/-]*)
        echo "web/net/assets/data.js: SNAPSHOT_URL has characters a policy can't carry: '$snapshot_url'" >&2; exit 1 ;;
      https://raw.githubusercontent.com/xcr-org/xcr-gateway/*) ;;
      *) echo "web/net/assets/data.js: SNAPSHOT_URL is missing or not the xcr-gateway snapshot: '$snapshot_url'" >&2; exit 1 ;;
    esac
    connect="'self' $snapshot_url"
    form="'self'"
  fi
  csp="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src $connect; object-src 'none'; base-uri 'none'; form-action $form; frame-ancestors 'none'; frame-src 'none'"
  cat > "$dst/_headers" <<EOF
/*
  Content-Security-Policy: $csp
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Cross-Origin-Opener-Policy: same-origin
  Permissions-Policy: accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
EOF

  # Where to report a vulnerability (RFC 9116), on every site: the same private channel that
  # xcr-core's docs/SECURITY.md names. "Expires" is required and must be under a year away, so it
  # is set from the build date; every push rebuilds the sites.
  mkdir -p "$dst/.well-known"
  expires="$(date -u -d '+365 days' '+%Y-%m-%dT00:00:00Z' 2>/dev/null || date -u -v+365d '+%Y-%m-%dT00:00:00Z')"
  cat > "$dst/.well-known/security.txt" <<EOF
# Please report a suspected vulnerability privately, not in a public issue.
Contact: https://github.com/xcr-org/xcr-core/security/advisories/new
Policy: https://github.com/xcr-org/xcr-core/blob/main/docs/SECURITY.md#5-reporting-a-security-issue
Expires: $expires
Preferred-Languages: en
Canonical: https://xcr-credits.$site/.well-known/security.txt
EOF

  # xcr-credits.com's app-link files (.well-known/apple-app-site-association, assetlinks.json),
  # generated from web/com/src/well-known.conf. Each is left out, with a notice, until its input
  # (the Apple Team ID, the Android release key's fingerprint) is set; a malformed or
  # placeholder-looking input, or a hand-copied file, stops the build.
  if [ "$site" = com ]; then
    perl "$root/web/com/tools/well-known.pl" build "$dst"
    if [ -f "$dst/.well-known/apple-app-site-association" ]; then
      # Apple reads this file only as JSON, and it has no extension to say so.
      cat >> "$dst/_headers" <<EOF
/.well-known/apple-app-site-association
  Content-Type: application/json
EOF
    fi
  fi

  # Every internal link must resolve inside the built site, the way a browser resolves it on the
  # live domain: relative to the page's URL, with ".." stopping at the site root (so the
  # "../shared/" the pages use in the repository becomes /shared/).
  missing=0
  while IFS= read -r -d '' page; do
    urldir="/$(dirname "${page#"$dst"/}")"
    while IFS= read -r ref; do
      case "$ref" in
        http:*|https:*|mailto:*|data:*|\#*|"") continue ;;
      esac
      path="${ref%%[#?]*}"
      [ -z "$path" ] && continue
      if [ "${path#/}" != "$path" ]; then url="$path"; else url="$urldir/$path"; fi
      target="$dst$(realpath -m -s "$url")"
      [ -d "$target" ] && target="$target/index.html"
      if [ ! -e "$target" ]; then
        echo "  $site: ${page#$dst/} links to missing $ref" >&2
        missing=1
      fi
    done < <(grep -oE '[[:space:]](href|src)="[^"]*"' "$page" | sed -E 's/^[[:space:]](href|src)="//; s/"$//')
  done < <(find "$dst" -name '*.html' -print0)
  if [ "$missing" -ne 0 ]; then
    echo "web/$site has broken links; fix them before deploying" >&2
    exit 1
  fi

  count=$(find "$dst" -type f | wc -l | tr -d ' ')
  size=$(du -sh "$dst" | cut -f1)
  echo "built target/sites/$site: $count files, $size"
done
