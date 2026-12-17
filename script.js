/* =========================================================================
   Wedding invitation (night edition) — behaviour
   Everything shown comes from window.INVITE_CONFIG (config.js).
   All configured text is inserted with textContent, never as HTML.
   (The small icon drawings below are fixed strings written in this file.)
   ========================================================================= */
(function () {
  "use strict";

  var cfg = window.INVITE_CONFIG;
  if (!cfg || !cfg.events) return;

  var doc = document;
  var root = doc.documentElement;
  var $ = function (id) { return doc.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(window.location.search);
  var NS = "http://www.w3.org/2000/svg";

  /* ------------------------------ text ------------------------------ */
  function tx(v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    if (v.en != null) return v.en;
    var k = Object.keys(v)[0];
    return k ? v[k] : "";
  }
  var T = (cfg.ui && cfg.ui.en) || {};
  function fill(str, map) { return String(str).replace(/\{(\w+)\}/g, function (_, k) { return map[k] != null ? map[k] : ""; }); }

  /* ------------------------------ time ------------------------------ */
  var tz = cfg.timeZone || "UTC";
  var offset = cfg.utcOffset || "Z";
  var events = cfg.events
    .filter(function (e) { return e && e.day && e.time && tx(e.title); })
    .map(function (e) {
      var start = new Date(e.day + "T" + e.time + ":00" + offset);
      return { raw: e, start: start, end: new Date(start.getTime() + (e.durationMinutes || 120) * 60000) };
    })
    .filter(function (e) { return !isNaN(e.start.getTime()); })
    .sort(function (a, b) { return a.start - b.start; });

  function dtf(opts) {
    var o = {}; for (var k in opts) o[k] = opts[k];
    o.timeZone = tz;
    try { return new Intl.DateTimeFormat("en-IN", o); } catch (e) { o.timeZone = "UTC"; return new Intl.DateTimeFormat("en", o); }
  }
  function fmtDate(d, opts) { return dtf(opts).format(d); }
  function fmtTime(d) { return dtf({ hour: "numeric", minute: "2-digit", hour12: true }).format(d).toUpperCase(); }
  function dayParts(d) {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d);
    var r = {};
    p.forEach(function (x) { if (x.type !== "literal") r[x.type] = parseInt(x.value, 10); });
    return { y: r.year, m: r.month, d: r.day };
  }
  function dayKey(d) { var p = dayParts(d); return p.y + "-" + p.m + "-" + p.d; }
  var LONG_DATE = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

  function dateRange() {
    if (!events.length) return "";
    var first = events[0].start, last = events[events.length - 1].start;
    var f = dtf({ day: "numeric", month: "long", year: "numeric" });
    if (dayKey(first) === dayKey(last)) return f.format(first);
    return typeof f.formatRange === "function" ? f.formatRange(first, last) : f.format(first) + " – " + f.format(last);
  }

  /* ------------------------------ names & guest ------------------------------ */
  function groom() { return tx(cfg.couple.groom); }
  function bride() { return tx(cfg.couple.bride); }
  function names() { return groom() + " & " + bride(); }
  function initial(x) { var m = String(x).match(/[A-Za-z]/); return m ? m[0].toUpperCase() : ""; }
  function guestName() {
    var key = params.get("k");
    if (key && cfg.guests && Object.prototype.hasOwnProperty.call(cfg.guests, key)) return tx(cfg.guests[key]);
    var to = params.get("to");
    if (to) return to.replace(/[\u0000-\u001f<>]/g, "").slice(0, 60).trim();
    return "";
  }

  /* ------------------------------ tiny DOM helpers ------------------------------ */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgEl(tag, attrs) {
    var n = doc.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function setText(id, text) { var n = $(id); if (n) n.textContent = text == null ? "" : text; }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function show(id, on) { var n = $(id); if (n) n.hidden = !on; }
  function rv() { return " reveal"; }

  /* ------------------------------ opening scene: the arch ------------------------------ */
  function archPath(cx, cy, yb, rx, ry, pad, n) {
    var pts = [], i;
    for (i = 0; i <= n; i++) {
      var th = Math.PI - Math.PI * i / n;
      pts.push([cx + rx * Math.cos(th), cy - ry * Math.sin(th), th]);
    }
    var d = "M" + (cx - rx) + "," + yb + " L" + pts[0][0].toFixed(1) + "," + pts[0][1].toFixed(1);
    for (i = 0; i < n; i++) {
      var m = (pts[i][2] + pts[i + 1][2]) / 2;
      var qx = cx + (rx + pad) * Math.cos(m), qy = cy - (ry + pad) * Math.sin(m);
      d += " Q" + qx.toFixed(1) + "," + qy.toFixed(1) + " " + pts[i + 1][0].toFixed(1) + "," + pts[i + 1][1].toFixed(1);
    }
    return d + " L" + (cx + rx) + "," + yb + " Z";
  }

  function buildArch() {
    var svg = $("arch-svg"), wrap = $("arch-wrap");
    if (!svg || !wrap) return;
    clear(svg);
    var W = 360, bw = wrap.clientWidth || 360, bh = wrap.clientHeight || 600;
    var H = Math.round(W * bh / bw);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "none");
    var cx = 180, yb = H * 0.878, rx = 98, ry = 118, cy = yb - H * 0.5;
    var defs = svgEl("defs", {});
    var gN = svgEl("linearGradient", { id: "gNight", x1: "0", y1: "0", x2: "0", y2: "1" });
    [["0", "#1a0509"], ["1", "#34101c"]].forEach(function (p) { gN.appendChild(svgEl("stop", { offset: p[0], "stop-color": p[1] })); });
    var gW = svgEl("linearGradient", { id: "gWarm", x1: "0", y1: "0", x2: "0", y2: "1" });
    [["0", "#120707"], ["0.7", "#240f0c"], ["1", "#4a1c0e"]].forEach(function (p) { gW.appendChild(svgEl("stop", { offset: p[0], "stop-color": p[1] })); });
    defs.appendChild(gN); defs.appendChild(gW); svg.appendChild(defs);

    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx + 34, ry + 34, 10, 14), "class": "a-outer" }));
    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx + 14, ry + 14, 8, 14), "class": "a-outer" }));
    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx, ry, 10, 12), "class": "a-body-night", fill: "url(#gNight)" }));
    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx, ry, 10, 12), "class": "a-body-warm", fill: "url(#gWarm)" }));
    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx, ry, 10, 12), "class": "a-line" }));
    svg.appendChild(svgEl("path", { d: archPath(cx, cy, yb, rx - 10, ry - 10, 8, 12), "class": "a-line thin" }));

    /* ---- Rajwadi palace doorway: cornice, kangura, pillars, chhatris, domes ---- */
    var apex = cy - (ry + 34), cor = apex - 14, pxs = [cx - (rx + 54), cx + (rx + 54)];
    var royal = svgEl("g", { "class": "royal" });
    function R(tag, attrs, cls) { attrs["class"] = cls || "r-line"; var n = svgEl(tag, attrs); royal.appendChild(n); return n; }
    /* gold band between the two outer arch rings */
    R("path", { d: archPath(cx, cy, yb, rx + 34, ry + 34, 10, 14) }, "r-fill");
    /* cornice + battlement (kangura) */
    R("rect", { x: "-4", y: cor, width: W + 8, height: "12" }, "r-fill");
    R("line", { x1: "-4", y1: cor + 6, x2: W + 4, y2: cor + 6 });
    var kd = "M-4 " + cor;
    for (var kx = -4; kx < W + 4; kx += 18) kd += " L" + (kx + 4) + " " + (cor - 10) + " L" + (kx + 9) + " " + (cor - 16) + " L" + (kx + 14) + " " + (cor - 10) + " L" + (kx + 18) + " " + cor;
    R("path", { d: kd }, "r-line");
    /* pillars with fluting, lotus capital and base */
    pxs.forEach(function (px) {
      R("rect", { x: px - 13, y: cor + 12, width: "26", height: yb - cor - 12 }, "r-fill");
      for (var f = -7; f <= 7; f += 7) R("line", { x1: px + f, y1: cor + 30, x2: px + f, y2: yb - 22 }, "r-line thin");
      R("path", { d: "M" + (px - 17) + " " + (cor + 12) + " h34 l-5 14 h-24z" }, "r-fill");
      R("path", { d: "M" + (px - 17) + " " + (yb) + " h34 l-4 -16 h-26z" }, "r-fill");
      R("circle", { cx: px, cy: cor + 46, r: "5" }, "r-line");
      R("circle", { cx: px, cy: yb - 38, r: "5" }, "r-line");
      /* chhatri on the pillar */
      var by = cor - 14;
      R("rect", { x: px - 12, y: by - 14, width: "24", height: "14" }, "r-fill");
      R("path", { d: "M" + (px - 5) + " " + by + " v-10 q5 -8 10 0 v10" }, "r-line thin");
      R("path", { d: "M" + (px - 15) + " " + (by - 14) + " q0 -24 15 -32 q15 8 15 32z" }, "r-fill");
      R("line", { x1: px, y1: by - 46, x2: px, y2: by - 56 });
      R("circle", { cx: px, cy: by - 58, r: "2.6" }, "r-dot");
    });
    /* grand central chhatri / dome on the arch crown */
    var cby = cor - 14;
    R("rect", { x: cx - 30, y: cby - 18, width: "60", height: "18" }, "r-fill");
    [-20, 0, 20].forEach(function (o) { R("path", { d: "M" + (cx + o - 7) + " " + cby + " v-10 q7 -10 14 0 v10" }, "r-line thin"); });
    R("path", { d: "M" + (cx - 34) + " " + (cby - 18) + " q0 -34 34 -50 q34 16 34 50z" }, "r-fill");
    R("path", { d: "M" + (cx - 34) + " " + (cby - 18) + " q4 -26 34 -50 M" + (cx + 34) + " " + (cby - 18) + " q-4 -26 -34 -50" }, "r-line thin");
    R("line", { x1: cx, y1: cby - 68, x2: cx, y2: cby - 84 });
    R("circle", { cx: cx, cy: cby - 87, r: "3.4" }, "r-dot");
    /* spandrel rosettes beside the arch crown */
    [-1, 1].forEach(function (d) {
      var rxp = cx + d * (rx + 22), ryp = cy - ry * 0.78;
      R("circle", { cx: rxp, cy: ryp, r: "11" }, "r-line");
      R("circle", { cx: rxp, cy: ryp, r: "6" }, "r-line thin");
      R("circle", { cx: rxp, cy: ryp, r: "2" }, "r-dot");
      for (var q = 0; q < 8; q++) { var qa = q * Math.PI / 4; R("circle", { cx: (rxp + 15 * Math.cos(qa)).toFixed(1), cy: (ryp + 15 * Math.sin(qa)).toFixed(1), r: "1.4" }, "r-dot"); }
    });
    /* plinth step */
    R("rect", { x: "-4", y: yb, width: W + 8, height: "6" }, "r-fill");
    svg.appendChild(royal);

    var lights = svgEl("g", { "class": "lights" });
    var idx = 0, i, n = 16;
    function dot(x, y) {
      var c = svgEl("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: "2.6", "class": "light" });
      c.style.setProperty("--i", String(idx++ % 14));
      lights.appendChild(c);
    }
    for (i = 1; i < n; i++) { var th = Math.PI - Math.PI * i / n; dot(cx + (rx + 24) * Math.cos(th), cy - (ry + 24) * Math.sin(th)); }
    for (var y = cy; y <= yb - 8; y += 20) { dot(cx - (rx + 24), y); dot(cx + (rx + 24), y); }
    svg.appendChild(lights);
  }

  function loadHeroPhotos() {
    var m = cfg.media || {}, sc = $("scene");
    var pairs = [["hero-unlit", m.heroUnlit], ["hero-lit", m.heroLit]], ok = 0;
    pairs.forEach(function (p) {
      if (!/^[\w./%-]+$/.test(p[1] || "")) return;
      var im = new Image();
      im.onload = function () { $(p[0]).style.backgroundImage = "url(\"" + p[1] + "\")"; if (++ok === 2) sc.classList.add("photo"); };
      im.src = p[1];
    });
  }

  /* shrink one line of text so it always fits its box (long names stay on one line) */
  function fitLine(el, maxW, floor) {
    if (!el || !maxW) return;
    el.style.fontSize = ""; el.style.whiteSpace = "nowrap";
    var disp = el.style.display; el.style.display = "inline-block";
    var w = el.offsetWidth, base = parseFloat(getComputedStyle(el).fontSize);
    el.style.display = disp;
    if (w > maxW) {
      var k = Math.max(floor || 0.5, maxW / w);
      el.style.fontSize = (base * k).toFixed(2) + "px";
      if (w * k > maxW + 1) el.style.whiteSpace = "normal";
    }
  }
  /* the door photo is drawn like background-size: cover; place the diyas on the same spots */
  function placeHero() {
    var sc = $("scene"), st = sc && sc.querySelector(".stage");
    if (!st) return;
    var sw = sc.clientWidth, sh = sc.clientHeight, k = Math.max(sw / 736, sh / 1104), iw = 736 * k, ih = 1104 * k, ox = (sw - iw) / 2, oy = (sh - ih) * 0.62;
    st.querySelectorAll(".dg").forEach(function (d) {
      d.style.left = (ox + parseFloat(d.getAttribute("data-x")) * iw).toFixed(1) + "px";
      d.style.top = (oy + parseFloat(d.getAttribute("data-y")) * ih).toFixed(1) + "px";
      d.style.width = (iw * parseFloat(d.getAttribute("data-s") || "0.12") * 2).toFixed(1) + "px";
    });
    /* the door in the photo: two leaves cut from the same picture, opening onto a burgundy doorway */
    var dl = ox + 0.341 * iw, dt = oy + 0.441 * ih, dw = 0.318 * iw, dh = 0.34 * ih;
    /* the opening follows the real door shape: carved corner brackets at the top, and the front pot stays in front */
    var SHAPE = [[0, .115], [.02, .095], [.07, .07], [.12, .04], [.16, .025], [.19, .005], [.19, 0], [.81, 0], [.81, .005], [.84, .025], [.88, .04], [.93, .07], [.98, .095], [1, .115], [1, .92], [.975, .96], [.966, .98], [.975, 1], [0, 1]];
    function clipFor(off) { return "polygon(" + SHAPE.map(function (q) { return (q[0] * dw - off).toFixed(1) + "px " + (q[1] * dh).toFixed(1) + "px"; }).join(",") + ")"; }
    var way = st.querySelector(".doorway");
    if (way) { way.style.cssText = "left:" + dl.toFixed(1) + "px;top:" + dt.toFixed(1) + "px;width:" + dw.toFixed(1) + "px;height:" + dh.toFixed(1) + "px;clip-path:" + clipFor(0); }
    [["dl-l", 0], ["dl-r", dw / 2]].forEach(function (p) {
      var lf = st.querySelector("." + p[0]);
      if (!lf) return;
      lf.style.cssText = "clip-path:" + clipFor(p[1]) + ";left:" + (dl + p[1]).toFixed(1) + "px;top:" + dt.toFixed(1) + "px;width:" + (dw / 2).toFixed(1) + "px;height:" + dh.toFixed(1) + "px;background-size:" + iw.toFixed(1) + "px " + ih.toFixed(1) + "px;background-position:" + (-(dl + p[1] - ox)).toFixed(1) + "px " + (-(dt - oy)).toFixed(1) + "px";
    });
    var tx0 = sc.querySelector(".hero-text");
    if (tx0) { tx0.style.left = (dl + dw / 2).toFixed(1) + "px"; tx0.style.top = (dt + dh * 0.5).toFixed(1) + "px"; tx0.style.width = (dw * 0.92).toFixed(1) + "px"; tx0.style.setProperty("--dw", dw.toFixed(1) + "px"); }
    var dy = st.querySelector(".diya");
    if (dy) { dy.style.left = (ox + 0.5 * iw).toFixed(1) + "px"; dy.style.top = (oy + 0.815 * ih).toFixed(1) + "px"; dy.style.width = Math.min(110, Math.max(54, iw * 0.12)).toFixed(1) + "px"; }
  }

  function litScene() {
    var scene = $("scene");
    if (!scene || scene.classList.contains("lit")) return;
    scene.classList.add("lit");
    scene.removeAttribute("tabindex");
    scene.removeAttribute("role");
    scene.style.cursor = "default";
    setTimeout(function () { scene.classList.add("ready"); }, reduceMotion ? 0 : 1300);
    /* once the doors have swung open, drop their heavy 3D layers so nothing re-paints (or jerks) later */
    setTimeout(function () { scene.classList.add("opened"); }, reduceMotion ? 0 : 2500);
    setTimeout(function () { root.classList.remove("locked"); }, reduceMotion ? 0 : 3600);
  }

  function startScene() {
    var scene = $("scene");
    if (!scene) return;
    placeHero(); window.addEventListener("resize", placeHero);
    /* the scrollbar appears/disappears when the page locks/unlocks and changes the scene width: re-place the door every time the scene size changes */
    if (window.ResizeObserver) { var lastSz = ""; new ResizeObserver(function () { var s = scene.clientWidth + "x" + scene.clientHeight; if (s !== lastSz) { lastSz = s; placeHero(); } }).observe(scene); }
    if (reduceMotion) { litScene(); return; }
    root.classList.add("locked"); placeHero();
    scene.setAttribute("tabindex", "0");
    scene.setAttribute("role", "button");
    scene.setAttribute("aria-label", "Tap to light the diya and open the invitation");
    scene.addEventListener("click", litScene);
    scene.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); litScene(); } });
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(buildArch, 150); });
  }

  /* ------------------------------ icons for events ------------------------------ */
  /* royal illustrated icons: drawn on a 60x60 board, set inside a jharokha arch frame */
  var ART = {
    kalash: "<path d=\"M18 28 Q13 44 22 52 H38 Q47 44 42 28Z\"/><path d=\"M20 28 H40 M23 28 Q30 23 37 28\"/><ellipse cx=\"30\" cy=\"18\" rx=\"6\" ry=\"7.5\"/><path d=\"M30 11 Q22 4 15 9 Q22 15 28 13 M30 11 Q38 4 45 9 Q38 15 32 13 M30 10 V4\"/><path d=\"M19 37 Q30 42 41 37 M20 44 Q30 49 40 44\"/><path d=\"M21 52 H39 M18 55 H42\"/><circle class=\"g\" cx=\"30\" cy=\"40\" r=\"2\"/>",
    music: "<path d=\"M12 22 Q30 15 48 22 Q53 34 48 46 Q30 53 12 46 Q7 34 12 22Z\"/><path d=\"M12 22 Q30 28 48 22 M12 46 Q30 40 48 46\"/><path d=\"M17 25 L25 43 M25 26 L33 43 M33 26 L41 43 M41 26 L47 41 M17 43 L25 27 M25 43 L33 27 M33 43 L41 27\"/><circle cx=\"9\" cy=\"12\" r=\"2.6\" class=\"g\"/><path d=\"M11.6 12 V3 L18 5\"/><circle cx=\"50\" cy=\"9\" r=\"2.2\" class=\"g\"/><path d=\"M52 9 V2 L57 3.5\"/>",
    drum: "<path d=\"M10 36 Q12 14 31 11 Q50 14 51 36 Q40 29 31 31 Q20 29 10 36Z\"/><path d=\"M14 27 Q31 17 48 27 M13 32 Q31 22 49 32\"/><path d=\"M31 11 Q27 3 34 1 Q35 7 31 11\"/><circle cx=\"31\" cy=\"22\" r=\"3.4\" class=\"g\"/><path d=\"M10 36 Q31 44 51 36\"/><path d=\"M14 38 V54 M20 40 V57 M26 41 V55 M32 41 V58 M38 41 V55 M44 40 V57 M49 38 V54\"/><circle class=\"g\" cx=\"14\" cy=\"55\" r=\"1.4\"/><circle class=\"g\" cx=\"26\" cy=\"56\" r=\"1.4\"/><circle class=\"g\" cx=\"38\" cy=\"56\" r=\"1.4\"/><circle class=\"g\" cx=\"49\" cy=\"55\" r=\"1.4\"/>",
    plate: "<circle cx=\"30\" cy=\"31\" r=\"25\"/><circle cx=\"30\" cy=\"31\" r=\"21\" stroke-dasharray=\"1.5 3\"/><circle cx=\"30\" cy=\"31\" r=\"5\"/><circle cx=\"30\" cy=\"31\" r=\"1.8\" class=\"g\"/><circle cx=\"30\" cy=\"14.5\" r=\"5.5\"/><circle cx=\"45.6\" cy=\"25.9\" r=\"5.5\"/><circle cx=\"39.7\" cy=\"44.1\" r=\"5.5\"/><circle cx=\"20.3\" cy=\"44.1\" r=\"5.5\"/><circle cx=\"14.4\" cy=\"25.9\" r=\"5.5\"/><circle cx=\"30\" cy=\"14.5\" r=\"1.6\" class=\"g\"/><circle cx=\"45.6\" cy=\"25.9\" r=\"1.6\" class=\"g\"/><circle cx=\"39.7\" cy=\"44.1\" r=\"1.6\" class=\"g\"/><circle cx=\"20.3\" cy=\"44.1\" r=\"1.6\" class=\"g\"/><circle cx=\"14.4\" cy=\"25.9\" r=\"1.6\" class=\"g\"/>",
    rings: "<path d=\"M8 27 Q30 -2 52 27Z\"/><path d=\"M8 27 q4.4 7 8.8 0 q4.4 7 8.8 0 q4.4 7 8.8 0 q4.4 7 8.8 0 q4.4 7 8.8 0\"/><path d=\"M30 6 V1 M30 -1 m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0\"/><path d=\"M13 33 V55 M47 33 V55 M13 40 H47\"/><path d=\"M7 55 H53 M10 58 H50\"/><path class=\"g\" d=\"M30 54 Q22 45 30 35 Q38 45 30 54Z\"/><circle cx=\"21\" cy=\"47\" r=\"3\"/><circle cx=\"39\" cy=\"47\" r=\"3\"/>"
  };
  var ARCH = "M8 120 V62 Q8 46 20 38 Q15 30 26 26 Q28 15 40 15 Q44 7 50 5 Q56 7 60 15 Q72 15 74 26 Q85 30 80 38 Q92 46 92 62 V120Z";
  function iconFor(title) {
    var t = String(title).toLowerCase();
    if (/pujan|puja|ganesh|kalash/.test(t)) return "kalash";
    if (/sangeet|garba|dandiya|mehndi|mehendi|haldi|music/.test(t)) return "music";
    if (/prasthan|parsthan|jaan|baraat|procession/.test(t)) return "drum";
    if (/bhojan|lunch|dinner|meal|feast/.test(t)) return "plate";
    return "rings";
  }
  var goldDefs = false;
  function iconNode(name) {
    if (!goldDefs) {
      goldDefs = true;
      var d = doc.createElementNS(NS, "svg");
      d.setAttribute("width", "0"); d.setAttribute("height", "0"); d.setAttribute("aria-hidden", "true"); d.style.position = "absolute";
      d.innerHTML = "<defs><linearGradient id=\"gGold\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#B8894A\"/><stop offset=\".35\" stop-color=\"#FFF1C9\"/><stop offset=\".65\" stop-color=\"#E9C98B\"/><stop offset=\"1\" stop-color=\"#B8894A\"/></linearGradient><radialGradient id=\"gGlow\" cx=\".5\" cy=\".42\" r=\".7\"><stop offset=\"0\" stop-color=\"#ffb85a\" stop-opacity=\".42\"/><stop offset=\".6\" stop-color=\"#7a1f2e\" stop-opacity=\".35\"/><stop offset=\"1\" stop-color=\"#2a0610\" stop-opacity=\".6\"/></radialGradient></defs>";
      doc.body.appendChild(d);
    }
    var s = svgEl("svg", { viewBox: "0 -8 100 140", "class": "ev-frame", "aria-hidden": "true", focusable: "false" });
    s.innerHTML = "<path d=\"" + ARCH + "\" fill=\"url(#gGlow)\" stroke=\"url(#gGold)\" stroke-width=\"2.4\"/>" +
      "<path d=\"" + ARCH + "\" fill=\"none\" stroke=\"url(#gGold)\" stroke-width=\"1\" transform=\"translate(50 120) scale(.88) translate(-50 -120)\"/>" +
      "<path d=\"M50 -7 l5 7 l-5 7 l-5 -7z\" fill=\"url(#gGold)\"/><circle cx=\"50\" cy=\"12\" r=\"1.6\" fill=\"url(#gGold)\"/>" +
      "<path d=\"M4 120 H96 M2 124 H98\" stroke=\"url(#gGold)\" stroke-width=\"2\" fill=\"none\"/><g fill=\"url(#gGold)\"><circle cx=\"16\" cy=\"122\" r=\"1.2\"/><circle cx=\"50\" cy=\"122\" r=\"1.2\"/><circle cx=\"84\" cy=\"122\" r=\"1.2\"/></g>" +
      "<g transform=\"translate(20 44)\" class=\"art\">" + (ART[name] || ART.rings) + "</g>";
    return s;
  }

  function ornament() {
    var s = svgEl("svg", { viewBox: "0 0 260 36", focusable: "false", "aria-hidden": "true" });
    s.appendChild(svgEl("circle", { cx: "130", cy: "18", r: "10" }));
    s.appendChild(svgEl("circle", { cx: "130", cy: "18", r: "6" }));
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; s.appendChild(svgEl("circle", { cx: (130 + 15 * Math.cos(a)).toFixed(1), cy: (18 + 15 * Math.sin(a)).toFixed(1), r: "2.4" })); }
    [1, -1].forEach(function (d) {
      var x = function (v) { return 130 + d * v; };
      s.appendChild(svgEl("path", { d: "M" + x(26) + " 18 C" + x(44) + " 8 " + x(60) + " 28 " + x(80) + " 18 S" + x(110) + " 10 " + x(124) + " 18" }));
      s.appendChild(svgEl("path", { d: "M" + x(44) + " 14 C" + x(42) + " 6 " + x(50) + " 4 " + x(52) + " 8 C" + x(54) + " 12 " + x(48) + " 14 " + x(44) + " 14Z" }));
      s.appendChild(svgEl("path", { d: "M" + x(66) + " 22 C" + x(64) + " 30 " + x(72) + " 32 " + x(74) + " 28 C" + x(76) + " 24 " + x(70) + " 22 " + x(66) + " 22Z" }));
      s.appendChild(svgEl("circle", { cx: x(92), cy: "14", r: "3.2" }));
      s.appendChild(svgEl("circle", { cx: x(92), cy: "14", r: "1", "class": "f" }));
      s.appendChild(svgEl("circle", { cx: x(112), cy: "22", r: "2.6" }));
    });
    return s;
  }

  /* ------------------------------ render ------------------------------ */
  function render() {
    var venue = cfg.venue || {};
    var range = dateRange();
    doc.title = fill(T.pageTitle || "{names}", { names: names() });
    var meta = doc.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", fill(T.pageDescription || "", { names: names(), date: range }));

    /* scene */
    buildArch();
    setText("scene-welcome", "With the blessings of our families");
    setText("invite-line", "to celebrate our wedding");
    setText("hk-mono", initial(groom()) + initial(bride()));
    var hkr = (groom() + " & " + bride() + "  ✦  ").toUpperCase(); setText("hk-ring", hkr + hkr);
    var sn = $("scene-names"); clear(sn);
    sn.appendChild(el("span", "n", "we invite you"));
    sn.setAttribute("aria-label", names());
    setText("scene-date", range);
    setText("wed-names", names());
    setText("scene-city", tx(venue.city));
    setText("scene-cue-text", "Scroll down"); setText("tap-hint", "Tap to light the lamp"); setText("scene-top", "\u2726 A wedding invitation \u2726");

    /* ornaments */
    doc.querySelectorAll(".orn").forEach(function (o) { clear(o); o.appendChild(ornament()); });
    /* guest letter */
    var SL = cfg.scrollLetter || {};
    setText("lt-dear", SL.dear || "Dear");
    setText("lt-name", guestName() || tx((cfg.letter || {}).defaultGuest) || "Family & Friends");
    (function () { var ln = $("lt-name"), L = ln ? ln.textContent.length : 0; if (ln) ln.style.fontSize = L > 14 ? "calc(clamp(1.8rem, 9vw, 2.3rem) * " + Math.max(0.7, 14 / L).toFixed(2) + ")" : ""; })();
    setText("lt-body", SL.body || "");
    setText("lt-with", SL.with || "");
    setText("lt-sign", SL.sign || names());
    buildCrest();
    doc.querySelectorAll(".lt-orn").forEach(function (o) { clear(o); o.appendChild(ornament()); });
    setupScroll();
    /* date */
    renderScratch();
    renderDateLines();
    setText("tz-note", tx(cfg.timeZoneLabel));
    renderCalendars();
    renderCountdownShell();
    setText("ics-btn", T.addToCalendar || "Add to calendar");

    /* blessing */
    var L = cfg.letter || {};
    var gname = guestName() || tx(L.defaultGuest);
    var gnm = guestName();
    setText("letter-greeting", gnm ? "Dear " + gnm + "," : "");
    show("letter-greeting", false);
    var body = $("letter-body"); clear(body);
    var I = cfg.invitation || {};
    if (I.intro) body.appendChild(el("p", "inv-intro", I.intro));
    [I.bride, I.groom].forEach(function (p, i) {
      if (!p) return;
      if (i === 1) body.appendChild(el("p", "inv-with", "with"));
      body.appendChild(el("p", "inv-name", p.name));
      body.appendChild(el("p", "inv-of", p.of));
      body.appendChild(el("p", "inv-par", p.parents));
    });
    body.appendChild(el("p", "inv-when", dateRange()));
    body.appendChild(el("p", "inv-where", [tx((cfg.venue||{}).name), tx((cfg.venue||{}).city)].filter(Boolean).join(", ")));
    setText("crown-mono", initial(groom()) + " ♥ " + initial(bride()));
    setText("ganesh", "॥ श्री गणेशाय नमः ॥");
    setText("seal-mono", initial(groom()) + initial(bride()));
    var ring = (groom() + " & " + bride() + "  ✦  ").toUpperCase(); setText("seal-ring", ring + ring);

    /* story */
    var st = cfg.story, items = st && st.items ? st.items.filter(function (x) { return x && (tx(x.title) || tx(x.text)); }) : [];
    show("story", items.length > 0);
    if (items.length) {
      var sl = $("story-list"); clear(sl);
      items.forEach(function (x) {
        var li = el("li", "chapter" + rv());
        if (tx(x.when)) li.appendChild(el("span", "when", tx(x.when)));
        if (tx(x.title)) li.appendChild(el("h3", "", tx(x.title)));
        if (tx(x.text)) li.appendChild(el("p", "", tx(x.text)));
        if (x.photo && /^[\w./%-]+$/.test(x.photo)) {
          var im = doc.createElement("img"); im.src = x.photo; im.alt = tx(x.title); im.loading = "lazy";
          im.addEventListener("error", function () { im.remove(); }); li.appendChild(im);
        }
        sl.appendChild(li);
      });
    }

    /* gallery */
    var photos = (cfg.gallery || []).filter(function (g) { return g && /^[\w./%-]+$/.test(g.src || ""); });
    show("gallery", photos.length > 0);
    if (photos.length) {
      var gg = $("gallery-grid"); clear(gg);
      photos.forEach(function (g, i) {
        var fig = el("figure", "reveal");
        fig.style.setProperty("--d", (i % 2) * 0.12 + "s");
        var img = doc.createElement("img");
        img.src = g.src; img.alt = tx(g.alt) || ""; img.loading = "lazy"; if (/^[\d.% a-z]+$/.test(g.pos || "")) img.style.objectPosition = g.pos;
        img.addEventListener("error", function () { fig.remove(); });
        fig.appendChild(img); gg.appendChild(fig);
      });
    }

    /* schedule */
    renderTimeline();
    show("schedule", events.length > 0);

    /* venue */
    show("venue", !!(tx(venue.name) || tx(venue.address)));
    setText("venue-city", tx(venue.city).split("·")[0].trim().toUpperCase());
    setText("venue-name", tx(venue.name));
    setText("venue-address", tx(venue.address));
    var map = $("venue-map");
    map.href = safeUrl(venue.mapUrl) ||
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([tx(venue.name), tx(venue.address)].filter(Boolean).join(", "));
    map.textContent = "Show the map";
    var art = $("venue-map-art"); if (art) art.href = map.href;
    var emb = $("venue-embed"); clear(emb); emb.hidden = true;
    if (/^https:\/\/www\.google\.com\/maps\/embed/.test(venue.embedUrl || "")) {
      var f = doc.createElement("iframe");
      f.src = venue.embedUrl; f.loading = "lazy"; f.title = tx(venue.name) || "Map";
      f.referrerPolicy = "no-referrer-when-downgrade";
      emb.appendChild(f); emb.hidden = false;
    }

    /* families */
    var fam = cfg.families;
    var hasFam = !!(fam && fam.items && fam.items.length);
    show("families", hasFam);
    if (hasFam) {
      var grid = $("family-grid"); clear(grid);
      fam.items.forEach(function (it) {
        var card = el("article", "glass family" + rv());
        card.appendChild(el("small", "", tx(it.label)));
        card.appendChild(el("h3", "", tx(it.title)));
        card.appendChild(el("div", "line"));
        card.appendChild(el("p", "", tx(it.names)));
        if (it.extra && tx(it.extra.names)) { card.appendChild(el("small", "fam-extra", tx(it.extra.label))); card.appendChild(el("p", "", tx(it.extra.names))); }
        grid.appendChild(card);
      });
    }

    /* closing */
    var C = cfg.closing || {};
    setText("closing-kicker", tx(C.kicker));
    setText("closing-line", tx(C.line));
    setText("closing-signoff", tx(C.signOff));
    setText("closing-names", names());
    setText("closing-date", range);
    setText("closing-city", tx(venue.city));
    setText("closing-regards", tx(C.regards));
  }

  /* ------------------------------ pull-to-open letter ------------------------------ */
  function buildCrest() {
    var sv = $("crest");
    if (!sv) return;
    clear(sv);
    var d = svgEl("defs", {});
    d.innerHTML = "<linearGradient id=\"gCr\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#B8894A\"/><stop offset=\".35\" stop-color=\"#FFF1C9\"/><stop offset=\".65\" stop-color=\"#E9C98B\"/><stop offset=\"1\" stop-color=\"#8a5f26\"/></linearGradient><linearGradient id=\"gCf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#E9C98B\" stop-opacity=\".28\"/><stop offset=\"1\" stop-color=\"#7c1b31\" stop-opacity=\".25\"/></linearGradient>";
    sv.appendChild(d);
    function lobes(cx, base, rx, ry, pad, n) {
      var pts = [], i, p = "M" + (cx - rx) + " " + base + " L" + (cx - rx) + " " + (base - 14);
      for (i = 0; i <= n; i++) { var th = Math.PI - Math.PI * i / n; pts.push([cx + rx * Math.cos(th), base - 14 - ry * Math.sin(th), th]); }
      for (i = 0; i < n; i++) { var m = (pts[i][2] + pts[i + 1][2]) / 2; p += " Q" + (cx + (rx + pad) * Math.cos(m)).toFixed(1) + " " + (base - 14 - (ry + pad) * Math.sin(m)).toFixed(1) + " " + pts[i + 1][0].toFixed(1) + " " + pts[i + 1][1].toFixed(1); }
      return p + " L" + (cx + rx) + " " + base;
    }
    var cx = 176;
    sv.appendChild(svgEl("path", { d: lobes(cx, 84, 160, 56, 14, 11) + "Z", fill: "url(#gCf)", stroke: "url(#gCr)", "stroke-width": "2.6", "stroke-linejoin": "round" }));
    sv.appendChild(svgEl("path", { d: lobes(cx, 84, 142, 46, 11, 9), fill: "none", stroke: "url(#gCr)", "stroke-width": "1.2", opacity: ".8" }));
    for (var i = 1; i < 11; i++) { var th = Math.PI - Math.PI * i / 11; sv.appendChild(svgEl("circle", { cx: (cx + 160 * Math.cos(th)).toFixed(1), cy: (70 - 56 * Math.sin(th)).toFixed(1), r: "2.1", fill: "url(#gCr)" })); }
    /* lotus finial */
    sv.appendChild(svgEl("path", { d: "M176 14 C168 8 166 -2 176 -12 C186 -2 184 8 176 14Z M176 14 C164 12 158 4 160 -2 C168 0 174 6 176 14Z M176 14 C188 12 194 4 192 -2 C184 0 178 6 176 14Z", fill: "url(#gCr)", stroke: "#6f4a1f", "stroke-width": ".6" }));
    sv.appendChild(svgEl("circle", { cx: "176", cy: "46", r: "6", fill: "#7c1b31", stroke: "url(#gCr)", "stroke-width": "2" }));
  }
  var scrollReady = false;
  function setupScroll() {
    var box = $("scroll-letter"), paper = $("paper"), inner = $("paper-in"), pull = $("pull"), hint = $("pull-hint");
    if (!box || !paper || !pull) return;
    if (scrollReady) return;
    scrollReady = true;
    var open = false, full = 0, dragging = false, startY = 0, startH = 0, moved = 0;
    function fitSign() { var sg = $("lt-sign"); if (sg) fitLine(sg, inner.clientWidth - 40, 0.55); }
    function measure() { fitSign(); full = inner.scrollHeight; if (open) paper.style.height = full + "px"; }
    function setH(h, anim) { paper.style.transition = anim && !reduceMotion ? "height 1.1s cubic-bezier(.3,.7,.2,1)" : "none"; paper.style.height = Math.max(0, Math.round(h)) + "px"; }
    function show(on) {
      open = on; box.classList.toggle("open", on); pull.setAttribute("aria-expanded", on ? "true" : "false");
      pull.setAttribute("aria-label", on ? "Roll the letter back up" : "Pull down to open your letter");
      measure(); setH(on ? full : 0, true);
      if (hint) hint.textContent = on ? "Tap the bottom roll to roll it back" : "Pull the roll down to open";
      if (on && !reduceMotion) sparkBurst(box);
    }
    pull.addEventListener("pointerdown", function (e) { dragging = true; box.classList.add("pulling"); moved = 0; startY = e.clientY; measure(); startH = paper.getBoundingClientRect().height; try { pull.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } e.preventDefault(); });
    pull.addEventListener("pointermove", function (e) { if (!dragging) return; var dy = e.clientY - startY; moved = Math.max(moved, Math.abs(dy)); setH(Math.min(full, Math.max(0, startH + dy)), false); });
    function end() { if (!dragging) return; dragging = false; box.classList.remove("pulling"); var h = paper.getBoundingClientRect().height; if (moved < 6) { show(!open); } else { show(h > full * 0.3); } }
    pull.addEventListener("pointerup", end); pull.addEventListener("pointercancel", end);
    pull.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(!open); } });
    pull.style.touchAction = "none";
    window.addEventListener("resize", measure);
    fitSign();
    setH(0, false);
  }

  /* ------------------------------ scratch cards ------------------------------ */
  function scratchValues() {
    if (!events.length) return { day: "", month: "", year: "" };
    var first = events[0].start, last = events[events.length - 1].start;
    var d1 = dayParts(first), d2 = dayParts(last);
    var mf = dtf({ month: "long" });
    var day = d1.d === d2.d && d1.m === d2.m ? String(d1.d) : (d1.m === d2.m ? d1.d + " & " + d2.d : d1.d + " – " + d2.d);
    var month = d1.m === d2.m ? mf.format(first) : mf.format(first).slice(0, 3) + " – " + mf.format(last).slice(0, 3);
    var year = d1.y === d2.y ? String(d1.y) : d1.y + " – " + d2.y;
    return { day: day, month: month, year: year };
  }

  function renderScratch() {
    var row = $("scratch-row"); clear(row);
    setText("scratch-hint", "Scratch to reveal the date");
    var v = scratchValues();
    [["Day", v.day], ["Month", v.month], ["Year", v.year]].forEach(function (p) {
      var wrap = el("div", "sc");
      var card = el("div", "scratch");
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.setAttribute("aria-label", "Scratch to reveal the " + p[0].toLowerCase() + ": " + p[1]);
      card.appendChild(el("div", "sv", p[1]));
      var cv = el("canvas", "");
      cv.setAttribute("aria-hidden", "true");
      card.appendChild(cv);
      wrap.appendChild(card);
      wrap.appendChild(el("span", "sl", p[0]));
      row.appendChild(wrap);
      if (reduceMotion) { card.classList.add("revealed"); showDateAfter(); } else makeScratch(card, cv);
    });
  }

  function showDateAfter() { var d = $("date-after"); if (d) { d.hidden = false; d.classList.add("in"); } }

  function sparkBurst(host) {
    for (var i = 0; i < 16; i++) {
      var s = el("i", "spark");
      var a = Math.PI * 2 * i / 16 + Math.random() * 0.4, r = 70 + Math.random() * 60;
      s.style.setProperty("--dx", Math.cos(a) * r + "px");
      s.style.setProperty("--dy", Math.sin(a) * r + "px");
      host.appendChild(s);
      (function (n) { setTimeout(function () { n.remove(); }, 1400); })(s);
    }
  }

  function makeScratch(card, cv) {
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, drawing = false, last = null, done = false;

    function paint() {
      var r = card.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#F6E3B4"); g.addColorStop(0.5, "#D9B46F"); g.addColorStop(1, "#F1D9A0");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 70; i++) {
        ctx.fillStyle = "rgba(255,255,255," + (Math.random() * 0.45).toFixed(2) + ")";
        ctx.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6);
      }
      ctx.fillStyle = "rgba(120,80,20,.5)";
      ctx.font = "600 " + Math.round(W * 0.16) + "px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("\u2726", W / 2, H / 2);
    }

    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function stroke(a, b) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = Math.max(20, W * 0.26); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    function clearedRatio() {
      var data = ctx.getImageData(0, 0, cv.width, cv.height).data, n = 0, total = 0;
      for (var i = 3; i < data.length; i += 16) { total++; if (data[i] < 40) n++; }
      return total ? n / total : 0;
    }
    function reveal() {
      if (done) return;
      done = true;
      card.classList.add("revealed");
      var row = $("scratch-row");
      if (row && row.querySelectorAll(".scratch:not(.revealed)").length === 0) {
        row.classList.add("all");
        sparkBurst(row);
        showDateAfter();
      }
    }
    card.addEventListener("pointerdown", function (e) {
      if (done) return;
      drawing = true; last = pos(e);
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      stroke(last, [last[0] + 0.1, last[1] + 0.1]);
      card.classList.add("touched");
      e.preventDefault();
    });
    card.addEventListener("pointermove", function (e) {
      if (!drawing || done) return;
      var p = pos(e); stroke(last, p); last = p;
    });
    function end() { if (!drawing) return; drawing = false; if (clearedRatio() > 0.45) reveal(); }
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
    paint();
    window.addEventListener("resize", function () { if (!done && !drawing) paint(); });
  }

  /* ------------------------------ calendar ------------------------------ */
  function renderCalendars() {
    var host = $("calendars");
    clear(host);
    var months = [];
    events.forEach(function (e) {
      var p = dayParts(e.start);
      var key = p.y + "-" + p.m;
      var m = months.filter(function (x) { return x.key === key; })[0];
      if (!m) { m = { key: key, y: p.y, m: p.m, days: [] }; months.push(m); }
      if (m.days.indexOf(p.d) === -1) m.days.push(p.d);
    });
    months.forEach(function (mo) {
      var utcFmt = function (opts, date) { opts.timeZone = "UTC"; return new Intl.DateTimeFormat("en-IN", opts).format(date); };
      var cal = el("div", "calendar glass" + rv());
      cal.setAttribute("role", "group");
      cal.setAttribute("aria-label", utcFmt({ month: "long", year: "numeric" }, new Date(Date.UTC(mo.y, mo.m - 1, 15))));
      var head = el("div", "cal-head");
      head.appendChild(el("div", "cal-month", utcFmt({ month: "long" }, new Date(Date.UTC(mo.y, mo.m - 1, 15)))));
      head.appendChild(el("div", "cal-year", String(mo.y)));
      cal.appendChild(head);
      var grid = el("div", "cal-grid");
      var idx = 0;
      for (var i = 0; i < 7; i++) {
        var dw = el("div", "cal-dow", utcFmt({ weekday: "short" }, new Date(Date.UTC(2023, 0, 1 + i))));
        dw.style.setProperty("--i", String(idx++)); grid.appendChild(dw);
      }
      var lead = new Date(Date.UTC(mo.y, mo.m - 1, 1)).getUTCDay();
      var count = new Date(Date.UTC(mo.y, mo.m, 0)).getUTCDate();
      for (var b = 0; b < lead; b++) { var bl = el("div", "cal-day"); bl.style.setProperty("--i", String(idx++)); grid.appendChild(bl); }
      for (var d = 1; d <= count; d++) {
        var marked = mo.days.indexOf(d) > -1;
        var cell = el("div", "cal-day" + (marked ? " mark" : ""), String(d));
        cell.style.setProperty("--i", String(idx++));
        if (marked) cell.setAttribute("aria-label", utcFmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }, new Date(Date.UTC(mo.y, mo.m - 1, d))));
        grid.appendChild(cell);
      }
      cal.appendChild(grid);
      host.appendChild(cal);
    });
  }

  function renderDateLines() {
    var host = $("date-lines");
    clear(host);
    var seen = {};
    events.forEach(function (e) {
      var k = dayKey(e.start);
      if (seen[k]) return;
      seen[k] = true;
      var li = el("li");
      li.appendChild(el("strong", "", fmtDate(e.start, LONG_DATE)));
      li.appendChild(el("span", "", fill(T.onwards || "{time} onwards", { time: fmtTime(e.start) })));
      host.appendChild(li);
    });
  }

  /* ------------------------------ timeline ------------------------------ */
  function renderTimeline() {
    var host = $("timeline");
    clear(host);
    var groups = [], evIdx = 0;
    events.forEach(function (e) {
      var k = dayKey(e.start);
      var g = groups.filter(function (x) { return x.key === k; })[0];
      if (!g) { g = { key: k, date: e.start, items: [] }; groups.push(g); }
      g.items.push(e);
    });
    groups.forEach(function (g) {
      var wrap = el("div", "day");
      var lab = el("h3", "day-label" + rv(), fmtDate(g.date, { weekday: "short", day: "numeric", month: "short" }).replace(/,/g, ""));
      wrap.appendChild(lab);
      g.items.forEach(function (e) {
        var card = el("article", "event " + (evIdx++ % 2 ? "r" : "l") + rv());
        var ic = el("div", "ev-icon"); ic.appendChild(iconNode(iconFor(tx(e.raw.title)))); card.appendChild(ic);
        var main = el("div", "ev-main");
        main.appendChild(el("span", "ev-time", fmtTime(e.start)));
        main.appendChild(el("h4", "ev-title", tx(e.raw.title)));
        if (e.raw.hindi) main.appendChild(el("p", "ev-hi", e.raw.hindi));
        var d = tx(e.raw.description);
        if (d) main.appendChild(el("p", "ev-desc", d));
        var add = el("button", "link", T.addToCalendar || "Add to calendar");
        add.type = "button";
        add.addEventListener("click", function () { downloadIcs([e]); });
        main.appendChild(add);
        card.appendChild(main);
        wrap.appendChild(card);
      });
      host.appendChild(wrap);
    });
  }

  /* ------------------------------ countdown ------------------------------ */
  var cdNums = {};
  function renderCountdownShell() {
    var host = $("countdown");
    clear(host);
    [["d", T.days || "Days"], ["h", T.hours || "Hours"], ["m", T.minutes || "Minutes"], ["s", T.seconds || "Seconds"]].forEach(function (u) {
      var box = el("div", "cd-unit");
      var b = el("b", "", "0");
      cdNums[u[0]] = b;
      box.appendChild(b); box.appendChild(el("span", "", u[1]));
      host.appendChild(box);
    });
    host.setAttribute("aria-label", T.countdownLabel || "");
    if (events.length) setText("cd-note", "until the " + tx(events[0].raw.title) + ", on " + fmtDate(events[0].start, { weekday: "long", day: "numeric", month: "short" }).replace(/,/g, ""));
  }

  function tick() {
    if (!events.length) { show("date", false); return; }
    var now = new Date();
    var start = events[0].start;
    var end = events.reduce(function (m, e) { return e.end > m ? e.end : m; }, events[0].end);
    var host = $("countdown"), msg = $("countdown-msg");
    if (now < start) {
      var s = Math.floor((start - now) / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      Object.keys(vals).forEach(function (k) {
        var txt = String(vals[k]);
        if (cdNums[k].textContent !== txt) {
          cdNums[k].textContent = txt;
          if (!reduceMotion) { cdNums[k].classList.remove("bump"); void cdNums[k].offsetWidth; cdNums[k].classList.add("bump"); }
        }
      });
      host.hidden = false;
      if (dayKey(now) === dayKey(start)) { msg.textContent = T.todayIsTheDay || ""; msg.hidden = false; } else { msg.hidden = true; }
    } else {
      host.hidden = true;
      msg.textContent = now <= end ? (T.underway || "") : (T.past || "");
      msg.hidden = false;
    }
  }

  /* ------------------------------ add to calendar (.ics) ------------------------------ */
  function icsEscape(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function icsFold(line) {
    var out = [], rest = line;
    while (rest.length > 74) { out.push(rest.slice(0, 74)); rest = " " + rest.slice(74); }
    out.push(rest);
    return out.join("\r\n");
  }
  function icsStamp(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z"); }

  function downloadIcs(list) {
    list = list && list.length ? list : events;
    if (!list.length) return;
    var v = cfg.venue || {};
    var where = [tx(v.name), tx(v.address)].filter(Boolean).join(", ");
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + icsEscape(names())];
    var stamp = icsStamp(new Date());
    list.forEach(function (e, i) {
      lines.push("BEGIN:VEVENT",
        "UID:event-" + (i + 1) + "-" + icsStamp(e.start) + "@wedding-invitation",
        "DTSTAMP:" + stamp,
        "DTSTART:" + icsStamp(e.start),
        "DTEND:" + icsStamp(e.end),
        "SUMMARY:" + icsEscape(tx(e.raw.title) + " · " + names()));
      var d = tx(e.raw.description);
      if (d) lines.push("DESCRIPTION:" + icsEscape(d));
      if (where) lines.push("LOCATION:" + icsEscape(where));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    var blob = new Blob([lines.map(icsFold).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = doc.createElement("a");
    a.href = url;
    var base = (names().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "wedding");
    a.download = base + (list.length === 1 ? "-" + tx(list[0].raw.title).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") : "") + ".ics";
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  /* ------------------------------ reveals ------------------------------ */
  function startReveals() {
    var items = doc.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { items.forEach(function (n) { n.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------ scroll progress ------------------------------ */
  function setupProgress() {
    if (reduceMotion) return;
    var bar = el("div", "scroll-progress");
    bar.setAttribute("aria-hidden", "true");
    doc.body.appendChild(bar);
    var queued = false;
    function update() {
      queued = false;
      var h = root.scrollHeight - window.innerHeight;
      bar.style.setProperty("--p", h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)).toFixed(4) : 0);
    }
    window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ------------------------------ drifting sparkles ------------------------------ */
  function setupStars() {
    var cv = $("stars");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, ps = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
    function mk(first) {
      var big = Math.random() < 0.08;
      return { x: Math.random() * W, y: first ? Math.random() * H : H + 10, r: big ? 3 + Math.random() * 3 : 0.5 + Math.random() * 1.7, big: big,
        vy: 0.1 + Math.random() * 0.2, sw: 6 + Math.random() * 14, f: 0.0006 + Math.random() * 0.001, ph: Math.random() * 6.28, tw: 2 + Math.random() * 2, c: Math.random() < 0.55 ? "255,231,168" : "255,255,255" };
    }
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(50, W * H / 9000)));
      ps = []; for (var i = 0; i < n; i++) ps.push(mk(true));
    }
    function star(x, y, r) {
      ctx.beginPath();
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    }
    function draw(t, move) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (move) { p.y -= p.vy; if (p.y < -12) ps[i] = p = mk(false); }
        var a = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * (6.28 / p.tw) + p.ph));
        var x = p.x + Math.sin(t * p.f + p.ph) * p.sw;
        ctx.globalAlpha = a; ctx.fillStyle = "rgb(" + p.c + ")";
        if (p.big) star(x, p.y, p.r * (0.8 + 0.3 * Math.sin(t / 700 + p.ph))); else { ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    size();
    window.addEventListener("resize", size);
    if (reduceMotion) { draw(0, false); return; }
    var lastT = 0;
    function loop(t) { if (!doc.hidden && t - lastT > 32) { lastT = t; draw(t, true); } requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  }

  /* ------------------------------ go ------------------------------ */
  try {
    render();
    root.classList.add("js-ready");
    $("ics-btn").addEventListener("click", function () { downloadIcs(); });
    tick();
    setInterval(tick, 1000);
    startScene();
    startReveals();
    setupProgress();
    setupStars();
  } catch (err) {
    if (window.console) console.error("Invitation error:", err);
    root.classList.remove("js-ready");
  }
})();
