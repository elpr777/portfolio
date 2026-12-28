/* Hero background (creative code): building blocks that assemble a web page, then rearrange into the next one.
   The pointer nudges blocks aside, a tap takes the page apart and it rebuilds. Pauses off-screen / hidden tab,
   draws one assembled page for reduced motion, DPR capped at 2. */
(function () {
  "use strict";
  var RM = matchMedia("(prefers-reduced-motion: reduce)");
  var BLUE = "36,87,255", HOLD = 1400, MOVE = 1100, STAGGER = 70;
  /* [x, y, w, h, kind] in hero units. kind: 0 outline, 1 solid (action), 2 tinted (image).
     Blocks live in the top and bottom bands so the headline stays clear. */
  var PAGES = [
    [ /* landing page */
      [.06,.11,.10,.025,2],[.58,.11,.07,.025,0],[.68,.11,.07,.025,0],[.80,.11,.14,.025,1],
      [.06,.165,.42,.085,2],[.52,.165,.42,.022,0],[.52,.20,.30,.022,0],[.52,.232,.18,.022,1],
      [.06,.70,.27,.085,2],[.365,.70,.27,.085,2],[.67,.70,.27,.085,2],
      [.06,.80,.27,.022,0],[.365,.80,.27,.022,0],[.67,.80,.27,.022,0]],
    [ /* online store */
      [.06,.11,.14,.025,1],[.24,.11,.46,.025,0],[.74,.11,.08,.025,0],[.86,.11,.08,.025,0],
      [.06,.165,.205,.085,2],[.29,.165,.205,.085,2],[.52,.165,.205,.085,2],[.75,.165,.19,.085,2],
      [.06,.70,.42,.11,2],[.52,.70,.42,.03,0],[.52,.745,.28,.022,0],
      [.52,.78,.20,.03,1],[.06,.825,.20,.022,0],[.29,.825,.205,.022,0]],
    [ /* booking / contact */
      [.06,.11,.08,.025,0],[.17,.11,.08,.025,0],[.28,.11,.08,.025,0],[.80,.11,.14,.025,2],
      [.06,.165,.27,.085,0],[.365,.165,.27,.085,0],[.67,.165,.27,.085,0],[.365,.232,.27,.018,1],
      [.20,.70,.60,.032,0],[.20,.745,.60,.032,0],[.20,.79,.38,.032,0],
      [.62,.79,.18,.032,1],[.06,.70,.10,.122,2],[.84,.70,.10,.122,2]]
  ];
  function ease(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function init(cv) {
    if (cv.__hb) return; cv.__hb = 1;
    var ctx = cv.getContext("2d", { alpha: false }); if (!ctx) return;
    var hero = cv.parentNode, W = 0, H = 0, raf = 0, vis = true, page = 0, since = 0, px = -9999, py = -9999, last = 0;
    var top = [0, 0], bot = [0, 0];
    var B = PAGES[0].map(function (_, i) {
      var a = i * 2.39996;
      var from = [.5 + Math.cos(a) * .75, .5 + Math.sin(a) * .75, .05, .03];
      return { from: from, to: PAGES[0][i], cur: from.slice(), raw: 1, kind: PAGES[0][i][4], ox: 0, oy: 0 };
    });
    function size() {
      var r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      measure(r);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    /* The two free bands: between the header and the headline, and between the button and the meta line. */
    function measure(r) {
      function edge(sel, side, fallback) { var el = hero.querySelector(sel); return el ? el.getBoundingClientRect()[side] - r.top : fallback; }
      var a = W < 900 ? 24 : 84, z = edge(".hl", "top", H * .3) - 20;
      top = [a, Math.max(a + 40, z)];
      var c = edge(".pc", "bottom", H * .68) + 24, d = edge(".mt", "top", H * .9) - 24;
      bot = [c, Math.max(c + 40, d)];
    }
    function mapY(y) { return y < .5 ? top[0] + (y - .10) / .16 * (top[1] - top[0]) : bot[0] + (y - .69) / .17 * (bot[1] - bot[0]); }
    function rect(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function draw(el) {
      ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H);
      var g = W < 700 ? 26 : 40;
      ctx.fillStyle = "rgba(" + BLUE + ",.28)";
      for (var y = g / 2; y < H; y += g) for (var x = g / 2; x < W; x += g) ctx.fillRect(x, y, 1.5, 1.5);
      B.forEach(function (b, i) {
        var k = Math.max(0, Math.min(1, (el - i * STAGGER) / MOVE)), e = ease(k), j;
        for (j = 0; j < 4; j++) b.cur[j] = b.from[j] + (b.to[j] - b.from[j]) * e;
        var bx = b.cur[0] * W, bw = b.cur[2] * W, by = mapY(b.cur[1]), bh = mapY(b.cur[1] + b.cur[3]) - by;
        if (e < 1 && b.raw) { by = b.cur[1] * H * (1 - e) + by * e; bh = Math.max(4, b.cur[3] * H * (1 - e) + bh * e); }
        var dx = bx + bw / 2 - px, dy = by + bh / 2 - py, d = Math.hypot(dx, dy) || 1, f = d < 170 ? (170 - d) / 170 * 26 : 0;
        b.ox += (dx / d * f - b.ox) * .12; b.oy += (dy / d * f - b.oy) * .12;
        var fl = RM.matches ? 0 : Math.sin(el / 420 + i * .9) * 4;
        rect(bx + b.ox, by + b.oy + fl, bw, bh, 10);
        if (b.kind === 1) { ctx.fillStyle = "rgba(" + BLUE + ",.95)"; ctx.fill(); return; }
        if (b.kind === 2) { ctx.fillStyle = "rgba(" + BLUE + ",.2)"; ctx.fill(); }
        ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(" + BLUE + "," + (b.kind === 2 ? ".55" : ".7") + ")"; ctx.stroke();
      });
    }
    function next(now, scatter) {
      if (!scatter) page = (page + 1) % PAGES.length;
      B.forEach(function (b, i) {
        b.from = b.cur.slice(); b.raw = scatter ? 1 : 0;
        if (scatter) { var a = i * 2.39996 + now; b.from = [.5 + Math.cos(a) * .6, .5 + Math.sin(a) * .6, b.cur[2] * .6, b.cur[3] * .6]; }
        b.to = PAGES[page][i]; b.kind = PAGES[page][i][4];
      });
      since = now;
    }
    function frame(now) {
      raf = 0; if (!cv.isConnected) return;
      if (!since || now - last > 500) since = since ? since + (now - last) : now;
      last = now;
      if (now - since > HOLD + MOVE) next(now, false);
      draw(now - since);
      if (vis) raf = requestAnimationFrame(frame);
    }
    function calm() {
      page = (page + 1) % PAGES.length;
      B.forEach(function (b, i) { b.to = PAGES[page][i]; b.from = b.to; b.kind = b.to[4]; });
      cv.style.opacity = "0"; draw(1e6); requestAnimationFrame(function () { cv.style.opacity = "1"; });
    }
    var timer = 0;
    function still() {
      B.forEach(function (b) { b.from = b.to; }); draw(1e6);
      cv.style.transition = "opacity .6s";
      if (!timer) timer = setInterval(function () { if (!cv.isConnected) { clearInterval(timer); return; } if (vis) calm(); }, 3200);
    }
    function start() {
      if (!cv.isConnected) return;
      if (RM.matches) { still(); return; }
      if (!raf && vis) raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function pos(e) { var r = hero.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }
    size(); start();
    if (document.fonts) document.fonts.ready.then(function () { size(); start(); });
    hero.addEventListener("pointermove", pos, { passive: true });
    hero.addEventListener("pointerdown", function (e) { pos(e); if (!RM.matches && !e.target.closest("a,button")) next(performance.now(), true); }, { passive: true });
    hero.addEventListener("pointerleave", function () { px = py = -9999; }, { passive: true });
    hero.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") px = py = -9999; }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting && !document.hidden; vis ? start() : stop(); }).observe(hero);
    document.addEventListener("visibilitychange", function () { vis = !document.hidden; vis ? start() : stop(); });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { size(); start(); }, 150); });
  }
  function scan() { var l = document.querySelectorAll("canvas.hbg"); for (var i = 0; i < l.length; i++) init(l[i]); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
