// SPDX-License-Identifier: Apache-2.0

// xcr-credits.net nodes: aggregate network totals and how nodes keep the network running.
import { fill, showTileWhen, fmtInt, amountNodes, renderHealth, startLive } from "./ui.js";

startLive((s) => {
  renderHealth(s);
  fill("epoch", fmtInt(s.epoch));
  fill("tx-count", fmtInt(s.finalizedTx));
  showTileWhen("tx-count", s.finalizedTx > 0);
  fill("supply", ...amountNodes(s.supply));
  fill("burned", ...amountNodes(s.burned));
});
