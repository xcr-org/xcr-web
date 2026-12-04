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

// xcr-credits.net: shared helpers for the live pages. Pages mark the places live data goes with
// data-live="<name>"; everything here fills those in, so the markup stays in the HTML.
import { snapshot, health, REFRESH_MS } from "./data.js";

const SPRITE = new URL("icons.svg", import.meta.url).pathname;
const SVG_NS = "http://www.w3.org/2000/svg";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function icon(name, cls = "i") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", cls);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `${SPRITE}#${name}`);
  svg.appendChild(use);
  return svg;
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    node.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children.flat()) {
    if (c === null || vUndefined(c) || c === false) continue;
    node.append(c instanceof Node ? c : String(c));
  }
  return node;
}
function vUndefined(v) { return v === undefined; }

export const fmtInt = (n) => (n === null || n === undefined ? "–" : Number(n).toLocaleString("en-US"));

export function splitAmount(s) {
  const [i = "0", f = ""] = String(s).split(".");
  const int = i.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmed = f.replace(/0+$/, "");
  return { int, frac: "." + trimmed.padEnd(2, "0") };
}
export const fmtAmount = (s) => { if (s === null) return "–"; const a = splitAmount(s); return `${a.int}${a.frac}`; };

export function ago(sec) {
  if (sec < 90) return "just now";
  const m = Math.round(sec / 60);
  if (m < 90) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} hours ago` : `${Math.round(h / 24)} days ago`;
}
export const utc = (d) => d.toUTCString().replace("GMT", "UTC");
export const longDate = (d) => `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} at ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`;

export function hashNode(hex) {
  const wrap = el("span", { class: "hash" });
  for (let i = 0; i < hex.length; i += 8) wrap.append(el("span", { class: "group" }, hex.slice(i, i + 8)));
  return wrap;
}

export function fill(name, ...content) {
  for (const node of $$(`[data-live="${name}"]`)) {
    node.classList.remove("skeleton");
    node.removeAttribute("aria-busy");
    node.replaceChildren(...content.map((c) => (c instanceof Node ? c.cloneNode(true) : String(c))));
  }
}

// A stat tile whose counter is still zero reads as "broken" on a new network, so it stays out of
// sight until the first one is counted. The tile's row closes up around it.
export function showTileWhen(name, show) {
  for (const node of $$(`[data-live="${name}"]`)) {
    const tile = node.closest(".stat");
    if (tile) tile.hidden = !show;
  }
}

export function amountNodes(s) {
  if (s === null) return ["–"];
  const a = splitAmount(s);
  return [a.int, el("span", { class: "frac" }, a.frac), el("span", { class: "unit" }, "XCR")];
}

const HEALTH_ICON = { ok: "check-circle", warn: "warning", down: "x-circle" };
const HEALTH_TONE = { ok: "success", warn: "warning", down: "danger" };

export function statusChip(level, word) {
  return el("span", { class: `chip ${HEALTH_TONE[level]}` }, icon(HEALTH_ICON[level], "i i-sm"), word);
}
export const onlineChip = (online) => (online ? statusChip("ok", "Online") : statusChip("down", "Offline"));

export function renderHealth(s) {
  const h = health(s);
  for (const box of $$("[data-health]")) {
    const tile = $(".icon-tile", box);
    if (tile) {
      tile.classList.remove("success", "warning", "danger");
      tile.classList.add(HEALTH_TONE[h.level]);
      tile.replaceChildren(icon(HEALTH_ICON[h.level], "i i-lg"));
    }
    box.removeAttribute("aria-busy");
  }
  fill("health-title", h.title);
  fill("health-detail", h.detail);
  fill("health-answer", h.answer);
  fill("epoch", fmtInt(s.epoch));
  fill("health-chip", statusChip(h.level, h.word));
  fill("checked", el("time", { datetime: s.generatedAt.toISOString(), title: utc(s.generatedAt) }, ago(s.ageSeconds)));
  return h;
}

export function startCountdown(getGenesis) {
  const box = $("[data-countdown]");
  if (!box) return;
  const tick = () => {
    let s = Math.max(0, Math.floor((getGenesis().getTime() - Date.now()) / 1000));
    if (s === 0) {
      // The official time has passed with this page still up: no date, no negative count.
      box.replaceChildren(el("p", {}, "Mainnet opens when the network is ready."));
      fill("genesis-line");
      return;
    }
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60);
    fill("cd-days", d);
    fill("cd-hours", String(h).padStart(2, "0"));
    fill("cd-minutes", String(m).padStart(2, "0"));
    fill("cd-seconds", String(s % 60).padStart(2, "0"));
  };
  tick();
  setInterval(tick, 1000);
}

export function startLive(render, onFirstError) {
  let last = null;
  let failed = false;
  const banner = $("[data-live-error]");
  async function load() {
    let s;
    try {
      s = await snapshot();
    } catch (e) {
      if (banner) {
        banner.hidden = false;
        fill("error-detail", last
          ? `Showing the snapshot from ${ago((Date.now() - last.generatedAt.getTime()) / 1000)}. This page tries again every minute.`
          : "Check your connection. This page tries again every minute.");
      }
      if (!last && !failed) {
        failed = true;
        for (const n of $$("[data-live].skeleton")) { n.classList.remove("skeleton"); n.textContent = "–"; }
        for (const n of $$("[data-health]")) n.removeAttribute("aria-busy");
        fill("health-title", "Status unknown");
        fill("health-detail", "The network snapshot didn't load.");
        fill("health-answer", "We can't tell right now: the network snapshot didn't load.");
        if (onFirstError) onFirstError(e);
      }
      return;
    }
    last = s;
    if (banner) banner.hidden = true;
    render(s);
  }
  load();
  setInterval(load, REFRESH_MS);
}

export function tip(label, text) {
  return el("details", { class: "tip" },
    el("summary", {}, icon("question", "i i-sm"), el("span", { class: "visually-hidden" }, label)),
    el("p", { class: "tip-body" }, text));
}

export function plainRow(iconName, label, value, help) {
  return el("div", {},
    el("dt", {}, icon(iconName, "i i-sm"), label, help ? tip(`About “${label}”`, help) : null),
    el("dd", {}, value));
}

export function privateValue(text, why) {
  return el("span", {}, el("span", { class: "private-value" }, icon("lock", "i i-sm"), text), why ? el("span", { class: "why" }, why) : null);
}
