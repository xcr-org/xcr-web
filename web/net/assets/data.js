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

// xcr-credits.net: the one place the site gets aggregate network data from.
//
// Reads the periodic network-only snapshot published by `xcr-gateway --snapshot` as explorer.json
// on the `explorer-data` branch (carrying strictly aggregate network and ledger totals, with no
// individual device listings, regions, or private transaction amounts).

const GATEWAY = null;
const SNAPSHOT_URL = "https://raw.githubusercontent.com/xcr-org/xcr-gateway/explorer-data/explorer.json";

/** Seconds after which a snapshot counts as out of date (tolerates GitHub Actions cron jitter). */
export const STALE_AFTER_S = 2 * 60 * 60;
/** How often pages re-read the snapshot. */
export const REFRESH_MS = 60 * 1000;
export const RAW_SNAPSHOT_URL = SNAPSHOT_URL;
export const LOOKUPS_AVAILABLE = GATEWAY !== null;

/**
 * A snapshot file on this site itself, named by `?data=/path` (used to preview a snapshot before
 * it is published). Anything that resolves to another origin is ignored: a browser reads
 * "/\\host" and "/<tab>/host" as "//host", so the path is resolved first and its origin checked,
 * not its first characters.
 */
function sameOriginOverride() {
  const raw = new URLSearchParams(location.search).get("data");
  if (!raw || !raw.startsWith("/")) return null;
  let url;
  try {
    url = new URL(raw, location.origin);
  } catch {
    return null;
  }
  return url.origin === location.origin ? url.pathname + url.search : null;
}

function snapshotUrl() {
  const override = sameOriginOverride();
  if (override) return override;
  if (GATEWAY) return `${GATEWAY}/api/explorer`;
  return `${SNAPSHOT_URL}?t=${Math.floor(Date.now() / 60000)}`;
}

function amount(s) {
  const m = /([0-9]+(?:\.[0-9]+)?)/.exec(String(s ?? ""));
  return m ? m[1] : "0";
}
const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : null);
/** Latest time a snapshot can claim: the largest a Date holds is far beyond any real one. */
const MAX_UNIX_S = 4102444800; // 2100-01-01
const isHex64 = (s) => typeof s === "string" && /^[0-9a-f]{64}$/i.test(s);

function normalise(d) {
  const online = d.network_online === true;
  const stateRoot = isHex64(d.canonical_state_root) ? d.canonical_state_root.toLowerCase() : null;
  const generatedAt = new Date(d.generated_unix * 1000);
  const genesis = typeof d.mainnet_genesis_utc === "string" ? Date.parse(d.mainnet_genesis_utc) : NaN;
  return {
    generatedAt,
    ageSeconds: Math.max(0, (Date.now() - generatedAt.getTime()) / 1000),
    network: typeof d.network === "string" ? d.network.slice(0, 64) : "",
    mainnetGenesis: Number.isNaN(genesis) ? new Date("2027-01-01T00:00:00Z") : new Date(genesis),
    online,
    synced: d.consensus_synced === true,
    epoch: online ? count(d.epoch) : null,
    supply: online ? amount(d.circulating_supply) : null,
    burned: online ? amount(d.total_burned) : null,
    finalizedTx: online ? count(d.finalized_tx_count) : null,
    stateRoot,
  };
}

/**
 * Overall network health, in plain words, from a normalised snapshot.
 * level: "ok" | "warn" | "down"
 */
export function health(s) {
  if (!s.online) {
    return {
      level: "down",
      word: "Offline",
      answer: "No. The practice network isn't answering right now.",
      title: "The practice network is offline",
      detail: "The last network snapshot received no response from the mesh.",
    };
  }
  if (s.ageSeconds > STALE_AFTER_S) {
    return {
      level: "warn",
      word: "Out of date",
      answer: "We can't say for sure: the last snapshot is over 2 hours old.",
      title: "Status may be out of date",
      detail: "The last network snapshot is older than 2 hours.",
    };
  }
  if (s.synced) {
    return {
      level: "ok",
      word: "Healthy",
      answer: "Yes. The network is online and confirming payments.",
      title: "The network is online and in sync",
      detail: "Nodes agree on the latest epoch and ledger state root.",
    };
  }
  return {
    level: "warn",
    word: "Syncing",
    answer: "Online, catching up on the latest epoch.",
    title: "The network is online and catching up",
    detail: "Nodes are synchronising the latest epoch transition.",
  };
}

/** Reads the latest snapshot. Throws on network or format errors. */
export async function snapshot() {
  const r = await fetch(snapshotUrl(), { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const d = await r.json();
  if (!d || typeof d !== "object" || !Number.isFinite(d.generated_unix) || d.generated_unix < 0 || d.generated_unix > MAX_UNIX_S) throw new Error("Unexpected snapshot format");
  return normalise(d);
}

export function classify(raw) {
  const q = String(raw ?? "").trim();
  if (!q) return { kind: "empty", value: "" };
  if (/^@[a-z0-9_.-]{1,64}$/i.test(q)) return { kind: "handle", value: q.toLowerCase() };
  if (/^address:[0-9a-f]{6,134}$/i.test(q)) return { kind: "address", value: q.toLowerCase() };
  const epoch = /^(?:epoch\s*|#)?([0-9]{1,15})$/i.exec(q);
  if (epoch) return { kind: "epoch", value: Number(epoch[1]) };
  const hex = /^(?:0x)?([0-9a-f]{6,140})$/i.exec(q);
  if (hex) return { kind: "transaction", value: hex[1].toLowerCase() };
  return { kind: "invalid", value: q };
}

export async function inspect(query) {
  if (!GATEWAY) return { available: false };
  const r = await fetch(`${GATEWAY}/api/inspect?q=${encodeURIComponent(query)}`, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const d = await r.json();
  if (d && d.found && d.type === "account") d.balance = amount(d.balance);
  return { available: true, ...d };
}
