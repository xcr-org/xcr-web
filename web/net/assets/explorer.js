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

// xcr-credits.net explorer: search results and aggregate network totals (zero device listings).
import { classify, inspect, LOOKUPS_AVAILABLE } from "./data.js";
import { $, el, icon, fill, showTileWhen, fmtInt, fmtAmount, amountNodes, renderHealth, hashNode, startLive, startCountdown, statusChip, utc, ago, longDate, plainRow, privateValue } from "./ui.js";

const params = new URLSearchParams(location.search);
const query = classify(params.get("q"));
const result = $("#result");
let genesis = new Date("2027-01-01T00:00:00Z");
let lastSnapshot = null;

if (query.kind !== "empty") $("#q").value = params.get("q").trim();

function banner(tone, iconName, title, ...body) {
  return el("div", { class: `banner ${tone}`, role: tone === "danger" ? "alert" : "note" },
    icon(iconName), el("div", {}, el("strong", {}, title), ...body.map((b) => (typeof b === "string" ? el("p", {}, b) : b))));
}
function rows(list) {
  return el("dl", { class: "kv kv-plain" }, ...list.filter(Boolean).map(([i, label, value, help]) => plainRow(i, label, value, help)));
}
function resultCard(title, chip, ...body) {
  return el("article", { class: "card result-card", "aria-labelledby": "result-title" },
    el("div", { class: "card-head" }, el("h2", { id: "result-title", class: "section-title mb-0" }, title), chip),
    ...body);
}
function show(...nodes) {
  result.hidden = false;
  result.removeAttribute("aria-busy");
  result.replaceChildren(...nodes);
}
const epochLink = (n) => el("a", { href: `?q=${n}` }, fmtInt(n));
const confirmed = () => statusChip("ok", "Confirmed");

const HELP = {
  epoch: "An epoch is one numbered 60-second round of the network. A rising number means the network is moving forward.",
  fingerprint: "A 256-bit cryptographic digest summing up the entire ledger state (“state root”).",
  burned: "15% of every transaction fee is destroyed permanently.",
};

function renderEpoch(n, s) {
  document.title = `Epoch ${fmtInt(n)} · Credits Explorer`;
  if (s.epoch === null) {
    show(resultCard(`Epoch ${fmtInt(n)}`, statusChip("down", "Offline"),
      el("p", {}, "The practice network isn't answering right now, so the explorer can't check which epoch has been reached.")));
    return;
  }
  if (n > s.epoch) {
    show(resultCard(`Epoch ${fmtInt(n)}`, statusChip("warn", "Not reached yet"),
      el("p", {}, `The practice network is at epoch ${fmtInt(s.epoch)}, so epoch ${fmtInt(n)} hasn't happened yet.`),
      el("a", { href: `?q=${s.epoch}` }, `See the latest epoch, ${fmtInt(s.epoch)}`)));
    return;
  }
  if (n < s.epoch) {
    show(resultCard(`Epoch ${fmtInt(n)}`, confirmed(),
      rows([
        ["check-circle", "Status", el("span", {}, confirmed(), " · finalised")],
        ["cube", "Epoch number", fmtInt(n), HELP.epoch],
        ["clock", "Latest epoch", el("span", {}, epochLink(s.epoch), ` (${fmtInt(s.epoch - n)} epochs later)`)],
      ]),
      banner("", "info", "Historical epoch state",
        "The periodic snapshot publishes totals for the latest epoch. Historical epoch lookups arrive once a public gateway is connected.")));
    return;
  }
  show(resultCard(`Epoch ${fmtInt(n)}`, statusChip("ok", "Latest"),
    rows([
      ["check-circle", "Status", confirmed()],
      ["cube", "Epoch number", fmtInt(n), HELP.epoch],
      ["fingerprint", "Ledger fingerprint", s.stateRoot ? hashNode(s.stateRoot) : "Offline", HELP.fingerprint],
      ["scales", "Consensus", s.synced ? statusChip("ok", "In sync") : statusChip("warn", "Syncing")],
      ["receipt", "Payments in this epoch", privateValue("Not listed", "The network publishes aggregate totals only. Amounts and people stay private.")],
      ["receipt", "Transactions confirmed so far", fmtInt(s.finalizedTx)],
      ["coins", "XCR in circulation", `${fmtAmount(s.supply)} XCR`],
      ["fire", "XCR burned in fees so far", `${fmtAmount(s.burned)} XCR`, HELP.burned],
      ["clock", "Snapshot updated", el("time", { datetime: s.generatedAt.toISOString(), title: utc(s.generatedAt) }, ago(s.ageSeconds))],
    ])));
}

function renderAccount(d) {
  show(resultCard("Address", statusChip("ok", "Found"),
    rows([
      ["lock-key", "Address", el("span", { class: "address" }, String(d.target))],
      ["coins", "Public balance", `${fmtAmount(d.balance)} XCR`, "The part of this address's money on the public ledger. Privately held notes aren't shown."],
      ["lock", "Private payments", privateValue("Hidden for privacy", "Payments made privately to or from this address don't appear here.")],
      ["arrows-clockwise", "Payments sent from it", fmtInt(d.nonce), "Counted by the ledger so the same payment can never replay."],
      ["seal-check", "Balance proof", d.merkle_verified
        ? el("span", {}, statusChip("ok", "Verified"), " · cryptographically proven in the ledger")
        : el("span", {}, statusChip("warn", "Not verified"), " · proof didn't match the ledger"),
        `Checked a ${fmtInt(d.proof_bytes)}-byte Merkle inclusion proof against the ledger fingerprint.`],
      ["atom", "Quantum safety", "Mainnet accepts only hybrid classical + post-quantum signatures."],
      ["cube", "As of epoch", epochLink(d.epoch)],
      ["fingerprint", "Ledger fingerprint", hashNode(String(d.authenticated_root)), HELP.fingerprint],
    ])));
}

function renderTransaction(d) {
  show(resultCard("Transaction", confirmed(),
    rows([
      ["check-circle", "Status", el("span", {}, confirmed(), " · final")],
      ["receipt", "Transaction ID", el("span", { class: "hash" }, String(d.target))],
      ["cube", "Confirmed in epoch", epochLink(d.epoch), HELP.epoch],
      ["coins", "Amount", privateValue("Hidden for privacy", "Amounts are sealed so only the people involved can see them.")],
      ["users-three", "From and to", privateValue("Hidden for privacy", "Payments go to one-time stealth addresses, so they can't be linked to people.")],
      ["fingerprint", "Ledger fingerprint", hashNode(String(d.state_root)), HELP.fingerprint],
    ])));
}

async function renderLookup(kind, value) {
  const noun = kind === "address" ? "Address" : "Transaction";
  document.title = `${noun} ${value.slice(0, 16)}… · Credits Explorer`;
  if (!LOOKUPS_AVAILABLE) {
    show(resultCard(noun, statusChip("warn", "Not available yet"),
      rows([["magnifying-glass", "You searched for", el("span", { class: "hash" }, value)]]),
      banner("warning", "info", `${noun} lookups aren't open yet`,
        "They need a public gateway connection to the practice network. This site shows aggregate network totals for now.",
        "To check a payment or balance today, open it in the Credits app.")));
    return;
  }
  try {
    const d = await inspect(value);
    if (!d.found) {
      show(resultCard(noun, statusChip("warn", "Not found"),
        el("p", {}, `Nothing on the practice network matches ${value}.`),
        el("p", { class: "muted" }, "Check it was copied in full. A payment sent seconds ago may still be finalising; try again shortly.")));
    } else if (d.type === "account") {
      renderAccount(d);
    } else {
      renderTransaction(d);
    }
  } catch {
    show(banner("danger", "wifi-slash", "Couldn't reach the network", "The lookup didn't get an answer. Check your connection and search again."));
  }
}

function renderQuery(s) {
  switch (query.kind) {
    case "epoch":
      if (s) renderEpoch(query.value, s);
      break;
    case "address":
    case "transaction":
      if (!result.dataset.done) { result.dataset.done = "1"; renderLookup(query.kind, query.value); }
      break;
    case "handle":
      document.title = `${query.value} · Credits Explorer`;
      show(resultCard(query.value, statusChip("warn", "Not available yet"),
        banner("warning", "info", "Handle lookups aren't open yet",
          "No public gateway answers handle lookups yet. In the Credits app you can already pay a handle directly."),
        rows([["lock", "Payments to this handle", privateValue("Hidden for privacy", "Even when lookups open, payments made to a handle stay private.")]])));
      break;
    case "invalid":
      document.title = "No match · Credits Explorer";
      show(banner("danger", "warning", "That doesn't look like something the explorer can find",
        el("p", {}, "Try an epoch number (", el("span", { class: "mono" }, "1200"), "), an address starting ", el("span", { class: "mono" }, "address:"), ", a transaction id in hexadecimal, or a handle starting ", el("span", { class: "mono" }, "@"), ".")));
      break;
    default:
      break;
  }
}

if (query.kind !== "empty") {
  result.hidden = false;
  result.setAttribute("aria-busy", "true");
  result.replaceChildren(el("div", { class: "card" },
    el("span", { class: "skeleton skeleton-line w40" }), el("span", { class: "skeleton skeleton-line w80" }), el("span", { class: "skeleton skeleton-line w60" })));
  if (query.kind !== "epoch") renderQuery(null);
}

function render(s) {
  lastSnapshot = s;
  genesis = s.mainnetGenesis;
  renderHealth(s);
  fill("epoch", fmtInt(s.epoch));
  fill("tx-count", fmtInt(s.finalizedTx));
  showTileWhen("tx-count", s.finalizedTx > 0);
  fill("supply", ...amountNodes(s.supply));
  fill("burned", ...amountNodes(s.burned));
  fill("state-root", s.stateRoot ? hashNode(s.stateRoot) : "Offline");
  fill("genesis", longDate(s.mainnetGenesis));
  if (query.kind === "epoch") renderQuery(s);
}

startLive(render, () => {
  if (query.kind === "epoch" && !lastSnapshot) {
    show(banner("danger", "wifi-slash", "Couldn't answer this search", "Epoch details come from the network snapshot, which didn't load. This page tries again every minute."));
  }
});
startCountdown(() => genesis);
