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

// xcr-credits.net home: network health, aggregate network totals, latest epoch, and mainnet countdown.
import { fill, showTileWhen, fmtInt, amountNodes, renderHealth, hashNode, startLive, startCountdown, statusChip, longDate, $$ } from "./ui.js";

let genesis = new Date("2027-01-01T00:00:00Z");

function render(s) {
  genesis = s.mainnetGenesis;
  renderHealth(s);
  fill("epoch", fmtInt(s.epoch));
  fill("epoch-status", s.epoch === null ? statusChip("down", "Offline") : statusChip("ok", "Confirmed"));
  fill("supply", ...amountNodes(s.supply));
  fill("burned", ...amountNodes(s.burned));
  fill("tx-count", fmtInt(s.finalizedTx));
  showTileWhen("tx-count", s.finalizedTx > 0);
  fill("state-root", s.stateRoot ? hashNode(s.stateRoot) : "Offline");
  fill("consensus-chip", s.online
    ? (s.synced ? statusChip("ok", "In sync") : statusChip("warn", "Syncing"))
    : statusChip("down", "Offline"));
  fill("genesis", longDate(s.mainnetGenesis));
  for (const a of $$('[data-live-href="epoch-link"]')) a.href = s.epoch === null ? "explorer/" : `explorer/?q=${s.epoch}`;
}

startLive(render);
startCountdown(() => genesis);
