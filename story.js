/* Daily story: tapping the photo opens one short line a day, with a way to get in touch.
   The ring shows while today's story is unseen. After that the photo goes home (on the home page it replays). */
(function () {
  "use strict";
  var CAL = "https://calendar.app.google/zv5oJGkcNFwUoYGs7", WA = "https://wa.me/201012203073", KEY = "ms2_story";
  /* [ar title, ar line, en title, en line] */
  var Q = [
    ["الزائر مش هيسألك.", "لو ما فهمش إنت بتقدّم إيه من أول شاشة، هيمشي في سكوت.", "Visitors won't ask.", "If the first screen doesn't tell them what you do, they leave quietly."],
    ["موقعك بيبيع وإنت نايم.", "بشرط يقول مين إنت، وليه إنت، وإزاي يوصلك.", "Your site sells while you sleep.", "As long as it says who you are, why you, and how to reach you."],
    ["الشكل الحلو لوحده مش كفاية.", "الموقع اللي بيبيع بيرتّب الكلام قبل ما يلوّنه.", "Good looks aren't enough.", "A site that sells orders the message before it colours it."],
    ["أول انطباع مالوش إعادة.", "خلّي أول حاجة العميل يشوفها تشبه جودة شغلك.", "First impressions don't rerun.", "Make the first thing clients see match the quality of your work."],
    ["البراند مش لوجو.", "هو الإحساس اللي بيفضل عند العميل بعد ما يقفل الصفحة.", "A brand isn't a logo.", "It's the feeling that stays after the tab is closed."],
    ["العميل بيقارنك دلوقتي.", "لما يفتح موقعك وموقع غيرك، يلاقي إيه يخليه يختارك؟", "You're being compared right now.", "Open your site next to theirs. What makes someone pick you?"],
    ["زرار واحد واضح.", "كل ما تكتر الاختيارات، العميل يأجّل. قوله يعمل إيه بالظبط.", "One clear button.", "More choices mean more delay. Tell people exactly what to do."],
    ["الموبايل هو الواجهة.", "لو موقعك متعب على الشاشة الصغيرة، العميل مش هيكمّل.", "The phone is your front door.", "If the site is tiring on a small screen, people won't finish."],
    ["الثقة بتتبني بالتفاصيل.", "صور حقيقية، كلام واضح، ورقم بيرد.", "Trust is built in details.", "Real photos, plain words, and a number that answers."],
    ["صفحتك على السوشيال مش ملكك.", "موقعك هو المكان اللي إنت اللي بتحدد قواعده.", "Your social page is rented.", "Your website is the place where you set the rules."],
    ["لو بتشرح كل مرة من الأول.", "يبقى موقعك لسه ما بيعملش شغله.", "Explaining from zero every time?", "Then your website isn't doing its job yet."],
    ["السعر بيبان غالي لما القيمة مش باينة.", "وضّح العميل بياخد إيه، قبل ما يسأل بكام.", "Price looks high when value is hidden.", "Show what people get before they ask how much."],
    ["الاتساق بيتحفظ.", "نفس اللون ونفس النبرة في كل مكان، والناس هتعرفك من غير اسمك.", "Consistency gets remembered.", "Same colour, same voice everywhere, and people know you without the name."],
    ["ابدأ بالسؤال الصح.", "مش «عايز موقع شكله إيه؟»، لكن «عايز العميل يعمل إيه؟».", "Start with the right question.", "Not \"what should it look like?\" but \"what should a client do?\""]
  ];
  var root = document.documentElement, dlg = null;
  function today() { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function seen() { try { return localStorage.getItem(KEY) === today(); } catch (e) { return false; } }
  function mark() { try { localStorage.setItem(KEY, today()); } catch (e) {} }
  function sync() { root.classList.toggle("st-seen", seen()); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs) k === "text" ? n.textContent = attrs[k] : n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function link(href, cls, text) { return el("a", { href: href, "class": cls, target: "_blank", rel: "noopener noreferrer", text: text }); }
  function close() { if (!dlg) return; var d = dlg; dlg = null; if (d.open) d.close(); d.remove(); }
  function open() {
    var ar = root.lang !== "en", q = Q[Math.floor(Date.parse(today()) / 864e5) % Q.length];
    close();
    var x = el("button", { type: "button", "class": "st-x", "aria-label": ar ? "إغلاق" : "Close", text: "✕" });
    var bar = el("span", {});
    dlg = el("dialog", { "class": "st", "aria-labelledby": "st-t" }, [
      el("div", { "class": "st-in" }, [
        el("div", { "class": "st-bar", "aria-hidden": "true" }, [bar]),
        el("header", {}, [el("img", { src: "img/me.webp", alt: "", width: "36", height: "36" }),
          el("p", {}, [el("strong", { text: ar ? "محمد السيد" : "Muhammad Sayed" }), el("small", { text: ar ? "النهارده" : "Today" })]), x]),
        el("blockquote", {}, [el("h2", { id: "st-t", text: ar ? q[0] : q[2] }), el("p", { text: ar ? q[1] : q[3] })]),
        el("footer", {}, [link(CAL, "st-go", ar ? "احجز مكالمة" : "Book a call"), link(WA, "st-wa", ar ? "كلّمني على واتساب" : "Message me on WhatsApp"),
          link(WA, "st-c", ar ? "© محمد السيد" : "© Muhammad Sayed")])
      ])
    ]);
    var d = dlg;
    x.addEventListener("click", close);
    bar.addEventListener("animationend", close);
    d.addEventListener("close", close);
    d.addEventListener("click", function (e) { if (e.target === d) close(); });
    function hold(on) { return function () { d.classList.toggle("hold", on); }; }
    d.addEventListener("pointerdown", hold(true));
    d.addEventListener("pointerup", hold(false));
    d.addEventListener("pointercancel", hold(false));
    document.body.appendChild(d);
    d.showModal ? d.showModal() : d.setAttribute("open", "");
    mark(); sync();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".dkm, header.top .logo img") : null;
    if (!t) return;
    var home = !/^#\/(work|blog|p\/)/.test(location.hash);
    if (!home && seen()) return;
    e.preventDefault();
    open();
  });
  addEventListener("hashchange", close);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) sync(); });
  sync();
})();
