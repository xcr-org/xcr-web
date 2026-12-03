// SPDX-License-Identifier: Apache-2.0

// xcr-credits.net relays: aggregate network totals and how relays keep the network running.
import { fill, fmtInt, amountNodes, renderHealth, startLive } from "./ui.js";

startLive((s) => {
  renderHealth(s);
  fill("epoch", fmtInt(s.epoch));
  fill("tx-count", fmtInt(s.finalizedTx));
  fill("supply", ...amountNodes(s.supply));
  fill("burned", ...amountNodes(s.burned));
});
