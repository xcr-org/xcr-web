// SPDX-License-Identifier: Apache-2.0

// xcr-credits.net home: network health, aggregate network totals and latest epoch.
import { fill, showTileWhen, fmtInt, amountNodes, renderHealth, hashNode, startLive, statusChip, $$ } from "./ui.js";

function render(s) {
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
  for (const a of $$('[data-live-href="epoch-link"]')) a.href = s.epoch === null ? "explorer/" : `explorer/?q=${s.epoch}`;
}

startLive(render);
