/* Mehrab — a carved ivory horseshoe arch over maroon velvet. Tap the chandelier: it lowers and
 * lights, the arch glows, and the couple walk in from behind. Text pages fade in one at a time. */
(function () {
  "use strict";
  const { h } = IC;
  const R = NA.ROSES;
  const PINK = { light: "#fff0f3", mid: "#f0a9b8", dark: "#c0607a", leaf: "#6f7d5e" };
  const flowers = (cls) => IC.img(NA.roseCluster([PINK, R.ivory, R.blush, PINK], { leaf: "#6f7d5e", leaf2: "#4f5c41" }), { class: `mh-flowers ${cls}` });
  const frame = () => IC.img(NA.moorishFrame(), { class: "mh-frame" });

  // ------------------------------------------------------------ intro
  function intro(d, open) {
    const T = NA.t(d);
    const chand = h("button", { class: "mh-chand-btn", type: "button", "aria-label": T.tapCandles }, IC.img(NA.chandelier(), { class: "chand" }));
    const scene = h("div", { class: "mh-scene" },
      h("div", { class: "mh-velvet" }), h("div", { class: "mh-glow" }),
      h("div", { class: "mh-chand-wrap" }, chand),
      h("div", { class: "mh-intro-names" }, ...(() => { const [a, b] = IC.people(d); return [a.name, h("i", null, "&"), b.name]; })()),
      IC.img(NA.coupleBack(), { class: "mh-couple" }),
      frame(), flowers("f-l"), flowers("f-r"),
      h("p", { class: "na-hint" }, T.tapCandles));
    let done = false;
    chand.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("lit");
      setTimeout(() => scene.classList.add("walk"), 900);
      setTimeout(() => { open(); IC.fx.rain({ count: 36, duration: 3000, kinds: ["petal"], colors: ["#f0a9b8", "#fff0f3", "#c0607a", "#f3dcb0"] }); }, 3000);
      setTimeout(() => scene.classList.add("gone"), 3400);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    return h("section", { class: "na-hero mh-hero" },
      h("div", { class: "mh-velvet" }), h("div", { class: "mh-glow on" }),
      h("div", { class: "mh-chand-wrap on", "aria-hidden": "true" }, IC.img(NA.chandelier(), { class: "chand" })),
      h("div", { class: "na-copy" }, NA.pages(NA.couplePages(d, { verse: "mercy" }), { interval: 4600 })),
      IC.img(NA.coupleBack(), { class: "mh-couple in" }),
      frame(), flowers("f-l"), flowers("f-r"),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
  }

  // ------------------------------------------------------------ save the date: light the chandelier
  function saveTheDate(d) {
    const L = IC.L(d), T = NA.t(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const wrap = h("div", { class: "mh-std" });
    const btn = h("button", { class: "mh-std-chand", type: "button", "aria-label": T.tapCandles }, IC.img(NA.chandelier(), { class: "chand" }));
    const hint = h("p", { class: "std-hint" }, T.tapCandles);
    wrap.append(h("div", { class: "mh-std-rays" }), btn,
      h("div", { class: "mh-std-arch" },
        h("p", { class: "date-label" }, L.saveDate),
        h("p", { class: "date-week" }, dp.weekday),
        h("p", { class: "date-day" }, dp.day),
        h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null));
    const light = () => {
      if (wrap.classList.contains("lit")) return;
      wrap.classList.add("lit");
      hint.classList.add("gone");
      const r = btn.getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.6, { count: 40, kinds: ["petal"], colors: ["#f0a9b8", "#fff0f3", "#f3dcb0"] });
    };
    btn.addEventListener("click", light);
    return h("section", { class: "sec std" }, h("div", { class: "rv" }, wrap), hint,
      h("div", { class: "rv" }, IC.countdown(d)), h("div", { class: "rv" }, IC.calendar(d)));
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "cusped", photoClass: "cusped",
      map: { bg: "#f6ece4", block: "#e9d7cc", park: "#dfe3d0", water: "#d9e2e6", route: "#6b1424", pin: "#6b1424" },
      receptionArt: () => [flowers("rc-art rc-l"), flowers("rc-art rc-r")],
      closingArt: () => IC.img(NA.chandelier(), { class: "chand closing-chand" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "mehrab", intro, render });
})();
