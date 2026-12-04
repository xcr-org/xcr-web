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

// Credits sites: deep-blue default theme + light/dark toggle + ambient vertical ∀ & crypto/math glyph rain.
// - Smooth sub-pixel continuous downward ∀ head movement (60/120 Hz).
// - Grid-conformed stationary trails where new symbols gradually fade in as ∀ passes each grid row.
// - Rapid cryptographic/mathematical trail symbol cycling and wide slow-to-fast scroll parallax.
(function () {
  var KEY = "xcr-theme";
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") {
      root.setAttribute("data-theme", saved);
    } else {
      root.setAttribute("data-theme", "dark");
    }
  } catch (e) {
    root.setAttribute("data-theme", "dark");
  }

  function current() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return "dark";
  }

  function syncToggleButtons() {
    var isDark = current() === "dark";
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", String(isDark));
    }
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest && ev.target.closest("[data-theme-toggle]");
    if (!btn) return;
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    syncToggleButtons();
    try { localStorage.setItem(KEY, next); } catch (e) {}
    if (typeof window.__xcrRainRedraw === "function") window.__xcrRainRedraw();
  });

  function initRain() {
    syncToggleButtons();
    if (!document.body || document.querySelector(".xcr-rain-bg")) return;

    var canvas = document.createElement("canvas");
    canvas.className = "xcr-rain-bg";
    canvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(canvas, document.body.firstChild);

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var LEAD = "\u2200"; // ∀ (Credits universal quantifier)
    var SYMBOLS = Array.from(
      "\u2211\u220F\u222B\u2202\u2207\u2206\u221A\u221E\u2261\u2260\u2248\u2264\u2265" +
      "\u2208\u2209\u2282\u2286\u2229\u222A\u2227\u2228\u00AC\u2295\u2297\u21D2\u21D4" +
      "\u2203\u03BB\u03C0\u03C6\u03C8\u03C9\u03A9\u03A3\u03A0\u03A6\u03A8\u2124\u211D" +
      "\u211A\u2135\u2113\u22A5\u22A2\u27E8\u27E9"
    );

    // Uniform glyph size & uniform grid pitch across every depth plane:
    var COL_W = 22;
    var ROW_H = 20;
    var FONT_PX = 14;
    var RING = 128; // power-of-two stationary world grid ring per column
    var DEPTH_PATTERN = [0.02, 0.96, 0.28, 0.64, 0.07, 0.58, 0.92, 0.24];

    var dpr = 1;
    var cols = 0;
    var viewW = 1280;
    var viewH = 800;
    var viewRows = 42;
    var streams = [];
    var gridChars = [];
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var targetScrollY = window.scrollY || window.pageYOffset || 0;
    var smoothScrollY = targetScrollY;

    function randSym() {
      return SYMBOLS[(Math.random() * SYMBOLS.length) | 0];
    }

    function makeStream(colIdx) {
      var baseZ = DEPTH_PATTERN[colIdx & 7];
      var z = Math.min(1, Math.max(0, baseZ + (Math.random() - 0.5) * 0.08));
      var len = 11 + ((Math.random() * 15) | 0);
      var gap = 8 + ((Math.random() * 24) | 0);
      var cycleRows = viewRows + len + gap + 2;
      var w0 = Math.random() * cycleRows;
      return {
        worldRows: w0,
        lastWorldFloor: Math.floor(w0),
        // Wide ~12x speed range in rows/sec (~0.40 rows/s slowest -> ~4.80 rows/s fastest):
        speedRows: (8 + Math.pow(z, 1.35) * 88) / ROW_H,
        // Wide ~35x scroll parallax range (~0.04x slowest -> ~1.40x fastest):
        parallax: 0.04 + Math.pow(z, 1.45) * 1.36,
        z: z,
        len: len,
        gap: gap,
        depth: 0.20 + z * 0.64
      };
    }

    function resize() {
      viewW = window.innerWidth || document.documentElement.clientWidth || 1280;
      viewH = window.innerHeight || document.documentElement.clientHeight || 800;
      viewRows = Math.ceil(viewH / ROW_H) + 2;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var newCols = Math.ceil(viewW / COL_W);
      if (streams.length !== newCols) {
        var nextStreams = new Array(newCols);
        var nextGrid = new Array(newCols);
        for (var c = 0; c < newCols; c++) {
          if (c < streams.length) {
            nextStreams[c] = streams[c];
            nextGrid[c] = gridChars[c];
          } else {
            nextStreams[c] = makeStream(c);
            var colArr = new Array(RING);
            for (var r = 0; r < RING; r++) colArr[r] = randSym();
            nextGrid[c] = colArr;
          }
        }
        streams = nextStreams;
        gridChars = nextGrid;
        cols = newCols;
      }
      renderFrame(0);
    }

    function renderFrame(dt) {
      var w = viewW;
      var h = viewH;
      var isDark = current() === "dark";

      ctx.clearRect(0, 0, w, h);

      if (isDark) {
        var grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#091b34");
        grad.addColorStop(0.55, "#071324");
        grad.addColorStop(1, "#050d1a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        var rad = ctx.createRadialGradient(w * 0.5, 0, 20, w * 0.5, 0, Math.max(w, h) * 0.65);
        rad.addColorStop(0, "rgba(24, 136, 184, 0.16)");
        rad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);
      } else {
        var lgrad = ctx.createLinearGradient(0, 0, 0, h);
        lgrad.addColorStop(0, "#e9f2fc");
        lgrad.addColorStop(1, "#f4f8fd");
        ctx.fillStyle = lgrad;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.font = '500 ' + FONT_PX + 'px "JetBrains Mono", "Cambria Math", "Segoe UI Symbol", "Apple Symbols", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      var centerHalf = Math.min(600, w * 0.5); // half the content column (--content-max)
      // On phones there are no gutters, so the whole field stays quiet.
      var quiet = w < 720 ? 0.24 : 0.30;
      var midX = w * 0.5;
      var scrollPx = reducedMotion ? 0 : smoothScrollY;

      // Rapid trail mutation probabilities (frame-rate independent):
      var pHotFlip = dt > 0 ? 1 - Math.exp(-dt * 11.0) : 0; // ~11 flips/s near head wake
      var pMidFlip = dt > 0 ? 1 - Math.exp(-dt * 6.5) : 0;  // ~6.5 flips/s across mid/tail

      for (var c = 0; c < cols; c++) {
        var s = streams[c];
        var colRing = gridChars[c];

        if (dt > 0) {
          s.worldRows += s.speedRows * dt;
          var curFloor = Math.floor(s.worldRows);
          if (curFloor !== s.lastWorldFloor) {
            // Seed a fresh symbol on each newly entered grid cell while fadeIn is still 0:
            for (var m = s.lastWorldFloor + 1; m <= curFloor; m++) {
              colRing[m & (RING - 1)] = randSym();
            }
            s.lastWorldFloor = curFloor;
          }
        }

        // Exact integer-row cycle wrapping so grid cells stay 100% locked to ROW_H:
        var padTopRows = s.gap + 1;
        var cycleRows = viewRows + s.len + s.gap + 2;
        var camShiftPx = scrollPx * s.parallax;
        var camRowsFloat = camShiftPx / ROW_H;
        var q = Math.floor((s.worldRows - camRowsFloat + padTopRows) / cycleRows);

        // Smooth sub-pixel ∀ head coordinate:
        var wrappedHeadWorld = s.worldRows - q * cycleRows;
        var headY = wrappedHeadWorld * ROW_H - camShiftPx;

        var x = c * COL_W + COL_W * 0.5;
        var distFromCenter = Math.abs(x - midX);
        // Full strength in the page gutters, easing down to a quiet backdrop behind the text
        // column, so the rain never competes with what people are reading.
        var edge = (distFromCenter - (centerHalf - 40)) / 100;
        edge = edge < 0 ? 0 : edge > 1 ? 1 : edge;
        var gutterBoost = quiet + (1 - quiet) * edge * edge * (3 - 2 * edge);
        var baseAlpha = s.depth * gutterBoost;

        // Grid-locked trailing characters behind the smooth head:
        var firstGridWorld = Math.floor(wrappedHeadWorld);
        for (var idx = 0; idx <= s.len; idx++) {
          var cellWorld = firstGridWorld - idx;
          var drawY = cellWorld * ROW_H - camShiftPx;
          if (drawY < -ROW_H || drawY > h) continue;

          // Continuous distance (in rows) behind the smoothly descending ∀ head:
          var delta = wrappedHeadWorld - cellWorld;
          if (delta <= 0.22 || delta >= s.len) continue;

          var ringIdx = (cellWorld + q * cycleRows) & (RING - 1);
          if (dt > 0) {
            var pFlip = delta < 3.5 ? pHotFlip : pMidFlip;
            if (Math.random() < pFlip) {
              colRing[ringIdx] = randSym();
            }
          }

          // Smooth gradual fade-in right behind ∀ as it passes the grid cell, then smooth tail decay:
          var uIn = Math.min(1, (delta - 0.22) / 1.15);
          var fadeIn = uIn * uIn * (3 - 2 * uIn);
          var fadeOut = Math.pow(1 - delta / s.len, 1.55);
          var alpha = fadeIn * fadeOut * baseAlpha;
          if (alpha < 0.018) continue;

          if (isDark) {
            if (delta <= 2.4) {
              ctx.fillStyle = "rgba(155, 222, 255, " + alpha.toFixed(3) + ")";
            } else if (delta <= 6.5) {
              ctx.fillStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            } else {
              ctx.fillStyle = "rgba(24, 136, 184, " + alpha.toFixed(3) + ")";
            }
          } else {
            ctx.fillStyle = "rgba(11, 94, 170, " + (alpha * 0.42).toFixed(3) + ")";
          }
          ctx.fillText(colRing[ringIdx], x, drawY);
        }

        // Smoothly traveling white leading ∀ head:
        if (headY >= -ROW_H && headY <= h) {
          if (isDark) {
            var headAlpha = Math.min(0.98, baseAlpha * 1.48);
            ctx.save();
            if (s.z > 0.45) {
              ctx.shadowColor = "rgba(125, 211, 252, " + (headAlpha * 0.85).toFixed(3) + ")";
              ctx.shadowBlur = 5 + s.z * 5;
            }
            ctx.fillStyle = "rgba(255, 255, 255, " + headAlpha.toFixed(3) + ")";
            ctx.fillText(LEAD, x, headY);
            ctx.restore();
          } else {
            ctx.fillStyle = "rgba(9, 77, 142, " + Math.min(0.58, baseAlpha * 0.88).toFixed(3) + ")";
            ctx.fillText(LEAD, x, headY);
          }
        }
      }
    }

    window.__xcrRainRedraw = function () {
      renderFrame(0);
    };

    window.addEventListener(
      "scroll",
      function () {
        targetScrollY = window.scrollY || window.pageYOffset || 0;
      },
      { passive: true }
    );

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    if (reducedMotion) return;

    var lastTs = 0;
    function loop(ts) {
      requestAnimationFrame(loop);
      if (document.hidden) {
        lastTs = ts;
        return;
      }
      var dt = Math.min((ts - lastTs) / 1000, 0.08) || 0.016;
      lastTs = ts;

      var scrollDiff = targetScrollY - smoothScrollY;
      if (Math.abs(scrollDiff) > 0.05) {
        var lerp = 1 - Math.exp(-dt * 16);
        smoothScrollY += scrollDiff * lerp;
      } else {
        smoothScrollY = targetScrollY;
      }

      renderFrame(dt);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRain);
  } else {
    initRain();
  }
})();
