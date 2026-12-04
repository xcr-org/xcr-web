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

// xcr-credits.net status: overall network health, aggregate ledger state, and active incidents.
import { $, el, icon, fill, fmtInt, fmtAmount, hashNode, renderHealth, startLive, statusChip, utc } from "./ui.js";
import { health } from "./data.js";

function render(s) {
  renderHealth(s);
  fill("network", s.network || "unknown");
  fill("tx-count", fmtInt(s.finalizedTx));
  fill("supply", s.supply === null ? "–" : `${fmtAmount(s.supply)} XCR`);
  fill("burned", s.burned === null ? "–" : `${fmtAmount(s.burned)} XCR`);
  fill("state-root", s.stateRoot ? hashNode(s.stateRoot) : "Offline");
  fill("consensus-chip", s.online
    ? (s.synced ? statusChip("ok", "In sync") : statusChip("warn", "Syncing"))
    : statusChip("down", "Offline"));

  const h = health(s);
  const now = $("[data-incident-now]");
  if (now) {
    if (h.level === "ok") {
      now.replaceChildren(el("p", { class: "row" }, icon("check-circle", "i"), `No problems in the snapshot from ${utc(s.generatedAt)}.`));
    } else {
      now.replaceChildren(el("div", { class: `banner ${h.level === "down" ? "danger" : "warning"}`, role: "note" },
        icon(h.level === "down" ? "x-circle" : "warning"),
        el("div", {}, el("strong", {}, `Now: ${h.title}`), el("p", {}, `${h.detail} Snapshot from ${utc(s.generatedAt)}.`))));
    }
  }
}

startLive(render, () => {
  const now = $("[data-incident-now]");
  if (now) now.replaceChildren();
});
