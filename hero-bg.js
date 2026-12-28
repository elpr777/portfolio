/* Hero background (creative code): silk light threads that gather from a wide spread into one clear point.
   Light pulses travel inward; the pointer bends the threads. Pauses off-screen / hidden tab.
   Always animates, on every device. DPR capped at 2. */
(function () {
  "use strict";
  function init(cv) {
    if (cv.__hb) return; cv.__hb = 1;
    var ctx = cv.getContext("2d", { alpha: false }); if (!ctx) return;
    var hero = cv.parentNode, W = 0, H = 0, raf = 0, vis = true, px = -9999, py = -9999, mx = 0, my = 0, amp = 0;
    var bands = [], grad, N = 34;
    function size() {
      var r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      N = W < 700 ? 26 : 44;
      function edge(sel, side, fb) { var el = hero.querySelector(sel); return el ? el.getBoundingClientRect()[side] - r.top : fb; }
      var hl = edge(".hl", "top", H * .3), pc = edge(".pc", "bottom", H * .66), mt = edge(".mt", "top", H * .88);
      /* [centre y, half height, strength, direction] — the free areas above the headline and below the button */
      bands = [
        [(pc + mt) / 2, Math.max(30, (mt - pc) / 2 - 8), 1, 1],
        [hl * .54, Math.max(22, hl * .30), .55, -1]
      ];
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#14308f"); grad.addColorStop(.32, "#2457ff"); grad.addColorStop(.5, "#a9c0ff");
      grad.addColorStop(.68, "#2457ff"); grad.addColorStop(1, "#14308f");
    }
    function thread(b, i, t) {
      var u = i / (N - 1) * 2 - 1, cy = b[0], half = b[1], steps = 48, s, x, k, pinch, y, dx, dy, f;
      ctx.beginPath();
      for (s = 0; s <= steps; s++) {
        k = s / steps; x = -20 + (W + 40) * k;
        pinch = .04 + .96 * Math.pow(Math.abs(k - .5) * 2, 1.6);
        y = cy + pinch * half * (u * .78 + .22 * Math.sin(k * 7 + i * .37 + t * .9 * b[3]))
          + Math.sin(k * 3.2 - t * .6 * b[3]) * half * .1 * pinch;
        dx = x - mx; dy = y - my; f = amp * Math.exp(-(dx * dx + dy * dy) / 9000);
        y += (dy < 0 ? -1 : 1) * f * 34;
        s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
    }
    function draw(ms) {
      var t = ms / 1000, flow = t * 150;
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      amp += ((px > -9000 ? 1 : 0) - amp) * .08;
      if (px > -9000) { mx += (px - mx) * .14; my += (py - my) * .14; }
      bands.forEach(function (b) {
        var g = ctx.createRadialGradient(W / 2, b[0], 0, W / 2, b[0], Math.max(60, b[1] * 1.6));
        g.addColorStop(0, "rgba(36,87,255," + (.34 * b[2] * (1 + .22 * Math.sin(ms / 900))) + ")"); g.addColorStop(1, "rgba(36,87,255,0)");
        ctx.fillStyle = g; ctx.fillRect(0, b[0] - b[1] * 2, W, b[1] * 4);
        ctx.strokeStyle = grad;
        for (var i = 0; i < N; i++) {
          thread(b, i, t);
          ctx.setLineDash([]); ctx.lineWidth = .8; ctx.globalAlpha = .26 * b[2]; ctx.stroke();
          if (i % 3) continue;
          var seg = W * .14, gap = W * .9 + (i * 53) % 260, off = (i * 197) % 700;
          ctx.setLineDash([seg, gap]); ctx.lineWidth = 1.7; ctx.globalAlpha = .95 * b[2];
          ctx.lineDashOffset = -(flow + off) * b[3]; ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.setLineDash([]);
      });
    }
    function frame(now) {
      raf = 0; if (!cv.isConnected) return;
      draw(now);
      if (vis) raf = requestAnimationFrame(frame);
    }
    function start() { if (cv.isConnected && !raf && vis) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function pos(e) { var r = hero.getBoundingClientRect(); if (px < -9000) { mx = e.clientX - r.left; my = e.clientY - r.top; } px = e.clientX - r.left; py = e.clientY - r.top; }
    function off() { px = py = -9999; }
    size(); draw(0); start();
    if (document.fonts) document.fonts.ready.then(function () { size(); start(); });
    hero.addEventListener("pointermove", pos, { passive: true });
    hero.addEventListener("pointerdown", pos, { passive: true });
    hero.addEventListener("pointerleave", off, { passive: true });
    hero.addEventListener("pointercancel", off, { passive: true });
    hero.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") off(); }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting && !document.hidden; vis ? start() : stop(); }).observe(hero);
    document.addEventListener("visibilitychange", function () { vis = !document.hidden; vis ? start() : stop(); });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { size(); start(); }, 150); });
  }
  function scan() { var l = document.querySelectorAll("canvas.hbg"); for (var i = 0; i < l.length; i++) init(l[i]); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
