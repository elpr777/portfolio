/* Arabic project names: kashida so every name in the work list has the same width as «كورت ناين». */
(function () {
  "use strict";
  var K = "\u0640", REF = "كورت ناين", REF_KASHIDA = 5;
  /* "|" marks where the kashida goes (always after a letter that joins forward). */
  var SPOT = ["س|رايا", "أوري|ل", "ه|يز", "رُك|ن", "ح|لا", "مَش|ق", "ن|لّا", "ك|ورت ناين", "بلي|نك", "مف|تاح", "نب|ض", "ص|ار", "مس|ار", "أفاني|ن", "حص|اد النيل"];
  var map = {};
  SPOT.forEach(function (s) { map[s.replace("|", "")] = s; });

  function build(name, n) { return map[name].replace("|", new Array(n + 1).join(K)); }
  function width(el, text) { el.textContent = text; return el.offsetWidth; }

  function fit() {
    var list = [].slice.call(document.querySelectorAll(".row h3")), items = [], ref = null;
    list.forEach(function (h) {
      var name = h.getAttribute("data-name") || h.textContent.trim();
      if (!Object.prototype.hasOwnProperty.call(map, name)) return;
      var span = h.firstElementChild;
      if (!span) {
        h.setAttribute("data-name", name); h.setAttribute("aria-label", name);
        h.textContent = ""; span = h.appendChild(document.createElement("span"));
        span.setAttribute("aria-hidden", "true");
        span.style.cssText = "display:inline-block;white-space:nowrap;transform-origin:right";
      }
      span.style.transform = "";
      items.push({ name: name, span: span });
      if (name === REF) ref = span;
    });
    if (!ref) return;
    var target = width(ref, build(REF, REF_KASHIDA));
    if (!target) return;
    items.forEach(function (it) {
      var base = width(it.span, build(it.name, 0));
      var step = (width(it.span, build(it.name, 10)) - base) / 10;
      var n = step > 0 ? Math.max(0, Math.floor((target - base) / step)) : 0;
      var w = width(it.span, build(it.name, n));
      it.span.style.transform = "scaleX(" + (target / w) + ")";
    });
  }

  var queued = 0;
  function queue() { if (!queued) queued = requestAnimationFrame(function () { queued = 0; fit(); }); }
  function needs() {
    return [].some.call(document.querySelectorAll(".row h3"), function (h) { return !h.firstElementChild && map[h.textContent.trim()]; });
  }
  new MutationObserver(function () { if (needs()) queue(); }).observe(document.getElementById("app"), { childList: true, subtree: true });
  addEventListener("resize", queue);
  if (document.fonts) { document.fonts.ready.then(queue); document.fonts.addEventListener("loadingdone", queue); }
  queue();
})();
