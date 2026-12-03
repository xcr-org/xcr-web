// Credits sites: deep-blue default theme + light/dark toggle + ambient vertical ∀ & crypto/math glyph rain.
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

    var COL_W = 22;
    var ROW_H = 20;
    var FONT_PX = 14;
    var dpr = 1;
    var cols = 0;
    var rows = 0;
    var streams = [];
    var gridChars = [];
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function randSym() {
      return SYMBOLS[(Math.random() * SYMBOLS.length) | 0];
    }

    function makeStream(initial) {
      var len = 12 + ((Math.random() * 16) | 0);
      return {
        y: initial ? (Math.random() * (rows + len * 1.6)) - len : -(3 + Math.random() * 34),
        speed: 0.22 + Math.random() * 0.38,
        len: len,
        depth: Math.random() < 0.38 ? 0.68 : 0.36
      };
    }

    function resize() {
      var w = window.innerWidth || document.documentElement.clientWidth || 1280;
      var h = window.innerHeight || document.documentElement.clientHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / COL_W);
      rows = Math.ceil(h / ROW_H) + 2;
      streams = [];
      gridChars = [];
      for (var c = 0; c < cols; c++) {
        streams.push(makeStream(true));
        var colArr = new Array(rows);
        for (var r = 0; r < rows; r++) colArr[r] = randSym();
        gridChars.push(colArr);
      }
      renderFrame(0);
    }

    function renderFrame(dtSteps) {
      var w = canvas.width / dpr;
      var h = canvas.height / dpr;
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

      var centerHalf = Math.min(620, w * 0.38);
      var midX = w * 0.5;

      for (var c = 0; c < cols; c++) {
        var s = streams[c];
        var prevHead = Math.floor(s.y);
        if (dtSteps > 0) {
          s.y += s.speed * dtSteps;
        }
        var headRow = Math.floor(s.y);

        if (headRow !== prevHead && headRow >= 0 && headRow < rows) {
          gridChars[c][headRow] = randSym();
        }
        if (dtSteps > 0 && Math.random() < 0.03) {
          gridChars[c][(Math.random() * rows) | 0] = randSym();
        }

        var x = c * COL_W + COL_W * 0.5;
        // Gently soften streams directly behind main reading column while keeping margins vivid:
        var distFromCenter = Math.abs(x - midX);
        var gutterBoost = distFromCenter > centerHalf ? 1.0 : 0.58;
        var baseAlpha = s.depth * gutterBoost;

        for (var k = 1; k <= s.len; k++) {
          var r = headRow - k;
          if (r < 0 || r >= rows) continue;
          var t = 1 - k / (s.len + 1);
          var alpha = Math.pow(t, 1.6) * baseAlpha;
          if (alpha < 0.02) continue;

          if (isDark) {
            if (k <= 2) {
              ctx.fillStyle = "rgba(147, 218, 255, " + alpha.toFixed(3) + ")";
            } else if (k <= 6) {
              ctx.fillStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            } else {
              ctx.fillStyle = "rgba(24, 136, 184, " + alpha.toFixed(3) + ")";
            }
          } else {
            ctx.fillStyle = "rgba(11, 94, 170, " + (alpha * 0.42).toFixed(3) + ")";
          }
          ctx.fillText(gridChars[c][r], x, r * ROW_H);
        }

        if (headRow >= 0 && headRow < rows) {
          if (isDark) {
            var headAlpha = Math.min(0.95, baseAlpha * 1.45);
            ctx.save();
            ctx.shadowColor = "rgba(125, 211, 252, " + (headAlpha * 0.8).toFixed(3) + ")";
            ctx.shadowBlur = 8;
            ctx.fillStyle = "rgba(255, 255, 255, " + headAlpha.toFixed(3) + ")";
            ctx.fillText(LEAD, x, headRow * ROW_H);
            ctx.restore();
          } else {
            ctx.fillStyle = "rgba(9, 77, 142, " + Math.min(0.55, baseAlpha * 0.85).toFixed(3) + ")";
            ctx.fillText(LEAD, x, headRow * ROW_H);
          }
        }

        if (dtSteps > 0 && headRow - s.len > rows) {
          streams[c] = makeStream(false);
        }
      }
    }

    window.__xcrRainRedraw = function () {
      renderFrame(0);
    };

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    if (reducedMotion) return;

    var lastTs = 0;
    var FRAME_MS = 33; // Smooth ~30fps cadence with tiny CPU/battery footprint
    function loop(ts) {
      requestAnimationFrame(loop);
      if (document.hidden) {
        lastTs = ts;
        return;
      }
      if (ts - lastTs < FRAME_MS) return;
      var dt = Math.min((ts - lastTs) / 1000, 0.1) || 0.033;
      lastTs = ts;
      renderFrame(dt * 22);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRain);
  } else {
    initRain();
  }
})();
