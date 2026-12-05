/* Banafsha — a cream gatefold with wisteria and a lilac wax seal. Inside: a scalloped Mughal arch
 * page, curtains that draw back, and a line-art palace that sketches itself in lilac ink. */
(function () {
  "use strict";
  const { h } = IC;
  const R = NA.ROSES;
  const wisteria = (cls) => IC.img(NA.wisteria(), { class: `bn-wis ${cls}` });
  const lilacs = (cls) => IC.img(NA.roseCluster([R.lilac, R.ivory, R.blush, R.lilac], { leaf: "#8fa27d", leaf2: "#6c7f5c", bud: "#efe6f8" }), { class: `bn-flowers ${cls}` });

  /** The palace drawing, inlined so its strokes can animate. Draws when first seen (after opening). */
  function palace(cls = "") {
    const el = h("div", { class: `bn-palace ${cls}`, "aria-hidden": "true", svg: NA.palace() });
    const still = new URLSearchParams(location.search).has("nofx") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) el.classList.add("drawn");
    else IC.onShow(el, () => el.classList.add("go"));
    return el;
  }

  // ------------------------------------------------------------ intro: the gatefold
  function intro(d, open) {
    const L = IC.L(d);
    const [p1, p2] = IC.people(d);
    const face = () => h("div", { class: "face" }, IC.img(NA.wisteria(), { class: "face-wis" }), h("div", { class: "face-line" }));
    const fold = h("button", { class: "na-fold", type: "button", "aria-label": L.tapSeal },
      h("div", { class: "na-inside bn-peek" }, h("p", { class: "bn-peek-names" }, p1.name, h("i", null, "&"), p2.name)),
      h("div", { class: "na-flap l" }, face()),
      h("div", { class: "na-flap r" }, face()),
      NA.seal(d, { color: "#b49ad6", color2: "#6e528f" }));
    const scene = h("div", { class: "na-gate bn-gate" }, lilacs("g-tl"), lilacs("g-br"), fold, h("p", { class: "na-hint" }, L.tapSeal));
    let done = false;
    fold.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 1500);
      setTimeout(() => { open(); IC.fx.rain({ count: 44, duration: 3400, kinds: ["petal"], colors: ["#c8b3e3", "#efe6f8", "#f2c4c8", "#a58bc9"] }); }, 1800);
      setTimeout(() => scene.classList.add("gone"), 2600);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    return h("section", { class: "na-hero bn-hero" },
      h("div", { class: "bn-window", "aria-hidden": "true" },
        h("div", { class: "bn-drape l" }), h("div", { class: "bn-drape r" })),
      IC.img(NA.mughalFrame({ paper: "#fbf7ef", line: "#b9a3d8" }), { class: "bn-frame" }),
      wisteria("w-l"), wisteria("w-r"),
      h("div", { class: "na-copy" }, NA.pages(NA.couplePages(d, { verse: "pairs", qabool: true }), { interval: 4600 })),
      palace("hero-palace"),
      lilacs("f-bl"), lilacs("f-br"),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
  }

  // ------------------------------------------------------------ save the date: behind the palace doors
  function saveTheDate(d) {
    const L = IC.L(d), T = NA.t(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const doors = h("button", { class: "bn-doors", type: "button", "aria-label": T.tapHandles },
      h("span", { class: "bn-door l" }, h("i")), h("span", { class: "bn-door r" }, h("i")));
    const gate = h("div", { class: "bn-gateway" },
      h("div", { class: "bn-dateface" },
        h("p", { class: "date-label" }, L.saveDate),
        h("p", { class: "date-week" }, dp.weekday),
        h("p", { class: "date-day" }, dp.day),
        h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null),
      doors);
    const hint = h("p", { class: "std-hint" }, T.tapHandles);
    doors.addEventListener("click", () => {
      if (gate.classList.contains("open")) return;
      gate.classList.add("open");
      hint.classList.add("gone");
      setTimeout(() => { const r = gate.getBoundingClientRect(); IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 60, kinds: ["petal"], colors: ["#c8b3e3", "#efe6f8", "#f2c4c8"] }); }, 600);
    });
    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      h("div", { class: "rv" }, gate), hint,
      h("div", { class: "rv" }, IC.countdown(d)), h("div", { class: "rv" }, IC.calendar(d)));
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "cusped", photoClass: "cusped",
      map: { bg: "#f7f3fa", block: "#e6ddef", park: "#dde8d6", water: "#d8e3ec", route: "#6e5a86", pin: "#6e5a86" },
      receptionArt: () => [wisteria("rc-art rc-l"), wisteria("rc-art rc-r")],
      closingArt: () => palace("closing-palace"),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "banafsha", intro, render });
})();
