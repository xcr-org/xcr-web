// ============================================================================================== //
//                          ..::-----::..                                                         //
//                    ..::--=============--::..                     CREDITS (XCR)                 //
//              ..::--=========================--::..               ----------------------------- //
//        ..::--=====================================--::..         PEOPLE * PROGRESS * SECURITY  //
//  ..::--==================-------------==================--::..                                 //
// :==================-------------------------==================:  INTEGRITY                     //
// :==============---------------------------------==============:  INNOVATION                    //
// :==========-----------------------------------------==========:  OPPORTUNITY FOR ALL           //
// :=========--------###---------------------###--------=========:                                //
// :=========-------#####-------------------#####-------=========:  SPDX-License-Identifier:      //
// :=========--------#####-----------------#####--------=========:  Apache-2.0                    //
// :=================#####=================#####=================:  Copyright (c) 2026 Credits    //
// :---------======###############################======---------:                                //
// :---------======###############################======---------:  ----------------------------- //
// :---------=======+++++#####+++++++++#####+++++=======---------:  nllv jpap lqxn dwdn uhlr xbci //
// :---------=============#####=======#####=============---------:  rbcv sxal cupc inxn zczz wjjy //
//  :---------========#########################========---------:   zlpn jdzq tmkj ggpe rxjt bwoe //
//  :---------=========#######################=========---------:   lnlk qsyw sbyw jrpd verh sjhs //
//  :----------=============######+######=============----------:   xgdo xgfu                     //
//   :----------=============###########=============----------:    ----------------------------- //
//    :----------=============#########=============----------:                                   //
//     :-----------============#######============-----------:       VALORES * CONNEXIO * AUCTIO  //
//      :-----------============#####============-----------:                                     //
//        :-----------===========###===========-----------:                                       //
//         :------------==========#==========------------:                                        //
//           :-------------===============-------------:                                          //
//             ::---------------=====---------------::                                            //
//                ::-------------------------------::                                             //
//                   ::-------------------------::                                                //
//                       :::---------------:::                                                    //
//                            :::::::::::                                                         //
// ============================================================================================== //

// xcr-credits.com/pay: shows the Credits payment request in the link's fragment
// (https://xcr-credits.com/pay#<xcr: request, URL-encoded>), the link that Credits tags and QR
// codes carry.
//
// The fragment never leaves the browser: it isn't sent with the page request, this script sends
// nothing anywhere, and the site has no analytics. Everything in it is text a stranger may have
// written, so it is read strictly, as the app reads it (xcr-ui crates/xcr-mobile/src/core/
// pay_link.rs): any unknown, repeated or malformed part refuses the whole request, cash links are
// never shown, and text only ever reaches the page through textContent.
(function () {
  "use strict";
  var card = document.querySelector("[data-pay]");
  if (!card) return;
  var $ = function (name) { return document.querySelector("[data-pay-" + name + "]"); };

  var MAX_LINK = 8192;
  var MAX_NOTE = 64;
  // Control characters, and characters that take no space or reorder the text after them
  // (the same set the app refuses).
  var HIDDEN = /[\u0000-\u001f\u007f-\u009f\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u200b-\u200f\u2028-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\ufff9-\ufffb]|\udb40[\udc00-\udfff]|[\udb41-\udb43][\udc00-\udfff]/;

  var MESSAGES = {
    cash: "This is a cash link, so it isn't shown. Anyone who can read a tag or a link could claim the money first. Nothing was claimed or paid.",
    none: "This link has no Credits payment request in it. Nothing was paid.",
    long: "This link is too long to be a payment request. Nothing was paid.",
    damaged: "This payment request is damaged or has parts Credits doesn't know. Nothing was paid. Ask for a new one.",
    hidden: "This payment request's note has hidden characters. Nothing was paid. Ask for a new one.",
    recipient: "This payment request doesn't name an address or @handle Credits recognises. Nothing was paid."
  };

  // Each field once: one amount, one reference, one note.
  var SLOTS = { chips: "amount", bits: "amount", amount: "amount", inv: "invoice", invoice: "invoice", memo: "note", note: "note" };

  function Refused(kind) { this.kind = kind; }
  function refuse(kind) { throw new Refused(kind); }

  // Strict percent-decoding of UTF-8; "+" is a space only inside a request's fields.
  function decode(text, plusIsSpace) {
    if (/%(?![0-9A-Fa-f]{2})/.test(text)) refuse("damaged");
    if (plusIsSpace) text = text.replace(/\+/g, " ");
    try { return decodeURIComponent(text); } catch (e) { return refuse("damaged"); }
  }

  function isCash(text) {
    var t = text.toLowerCase();
    return t.indexOf("xcr://claim") === 0 || t.indexOf("xcr%3a%2f%2fclaim") === 0;
  }

  // The kinds of recipient the app recognises, in the words the app uses.
  function recipientKind(to) {
    if (/^address/private:[0-9a-f]{64,}$/i.test(to)) return "Private address";
    if (/^xcrsid1_[0-9a-f]{64}$/i.test(to)) return "Private address (short code)";
    if (/^address:[0-9a-f]{12,72}$/i.test(to) || /^[0-9a-f]{64}$/i.test(to)) return "Public address";
    if (/^@?[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+(:[0-9]{1,5})?$/i.test(to) ||
        /^\$[a-z0-9-]+(\.[a-z0-9-]+)+(:[0-9]{1,5})?$/i.test(to)) return "Domain handle: paid privately";
    if (/^@[a-z0-9][a-z0-9._-]{0,62}$/i.test(to) || /^[a-z0-9][a-z0-9._-]{0,62}\.xcr$/i.test(to)) return "Handle: paid privately when possible";
    return refuse("recipient");
  }

  // XCR in millionths ("bits") as plain text: 25, 0.25, 1,250.5.
  function xcr(bits) {
    var whole = bits / 1000000n;
    var frac = (bits % 1000000n).toString().padStart(6, "0").replace(/0+$/, "");
    var w = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (frac ? w + "." + frac : w) + " XCR";
  }

  function amount(key, value) {
    var bits;
    if ((key === "chips" || key === "bits") && /^[0-9]{1,20}$/.test(value)) {
      bits = BigInt(value) * (key === "chips" ? 10000n : 1n);
    } else if (key === "amount" && /^[0-9]*(\.[0-9]{0,6})?$/.test(value) && value.length <= 24) {
      var parts = value.split(".");
      bits = BigInt(parts[0] || "0") * 1000000n + BigInt((parts[1] || "").padEnd(6, "0") || "0");
    } else {
      return refuse("damaged");
    }
    if (bits === 0n || bits >= 18446744073709551616n) refuse("damaged");
    return bits;
  }

  function text(value) {
    var t = decode(value, true);
    if (!t.trim() || Array.from(t).length > MAX_NOTE) refuse("damaged");
    if (HIDDEN.test(t)) refuse("hidden");
    return t;
  }

  // The request after "#", as the app reads it.
  function parse(fragment) {
    if (fragment.length > MAX_LINK) refuse("long");
    if (isCash(fragment)) refuse("cash");
    var request = /^xcr:/i.test(fragment) ? fragment : decode(fragment, false);
    if (isCash(request)) refuse("cash");
    if (!/^xcr:/i.test(request)) refuse("none");
    if (!/^[\x21-\x7e]+$/.test(request) || request.indexOf("#") >= 0) refuse("damaged");
    var body = request.slice(4);
    if (body.indexOf("//") === 0) refuse("none");
    var q = body.indexOf("?");
    var to = q < 0 ? body : body.slice(0, q);
    var query = q < 0 ? null : body.slice(q + 1);
    if (!to || /[%?&=#/\\]/.test(to)) refuse("recipient");
    var out = { to: to, kind: recipientKind(to), bits: null, invoice: null, note: null };
    if (query !== null) {
      if (!query) refuse("damaged");
      var seen = {};
      query.split("&").forEach(function (pair) {
        var eq = pair.indexOf("=");
        if (eq < 0) refuse("damaged");
        var key = pair.slice(0, eq), value = pair.slice(eq + 1);
        var slot = Object.prototype.hasOwnProperty.call(SLOTS, key) ? SLOTS[key] : null;
        if (!slot || seen[slot]) refuse("damaged");
        seen[slot] = true;
        if (slot === "amount") out.bits = amount(key, value);
        else out[slot] = text(value);
      });
    }
    out.uri = "xcr:" + body;
    return out;
  }

  function show() {
    $("loading").hidden = true;
    var hash = window.location.hash;
    var request;
    try {
      if (hash.length <= 1) refuse("none");
      request = parse(hash.slice(1));
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      $("lines").hidden = true;
      $("actions").hidden = true;
      $("error-text").textContent = MESSAGES[e.kind];
      $("error").hidden = false;
      return;
    }
    $("error").hidden = true;
    $("to").textContent = request.to;
    $("kind").textContent = request.kind;
    $("amount").textContent = request.bits === null ? "Not set: you choose it in the app" : xcr(request.bits);
    $("invoice-row").hidden = request.invoice === null;
    $("invoice").textContent = request.invoice || "";
    $("note-row").hidden = request.note === null;
    $("note").textContent = request.note || "";
    $("open").setAttribute("href", request.uri);
    $("uri").textContent = request.uri;
    $("uri").hidden = true;
    copyText = request.uri;
    $("lines").hidden = false;
    $("actions").hidden = false;
  }

  var copyText = "";
  var copyButton = $("copy");
  var copyLabel = $("copy-label");
  copyButton.addEventListener("click", function () {
    var done = function (ok) {
      copyLabel.textContent = ok ? "Copied: paste it into Send" : "Couldn't copy: select it below";
      if (!ok) $("uri").hidden = false;
      window.setTimeout(function () { copyLabel.textContent = "Copy payment request"; }, 4000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(copyText).then(function () { done(true); }, function () { done(false); });
    } else {
      done(false);
    }
  });

  window.addEventListener("hashchange", show);
  show();
})();
