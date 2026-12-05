/* Mayoon: golden-hour bokeh. Under a canopy of leaves, yellow blooms, beads and lanterns, the bride
 * sits on a flower swing in haldi yellow. Her name rises in gold, the event in green, then the day,
 * time and place. */
(function () {
  "use strict";
  const { h } = IC;

  function canopy() {
    const R = MA.rnd(5);
    const lanterns = [8, 24, 70, 86].map((x, i) => MA.svg(MA.lantern({ chain: 14 + (i % 2) * 26 }), "ma-layer my-lantern", { style: `left:${x}%;--d:${-i * 0.7}s` }));
    return h("div", { class: "ma-layer my-canopy" },
      IC.img(MA.roseBand({ roses: [["#fff6cf", "#f5d66a", "#c99a1c"], ["#fffbe6", "#f7e7a6", "#d2b24a"], ["#ffffff", "#f4ecd2", "#cdbd8a"]], leaf: "#5f8a3a", density: 260, seed: 3, height: 100, drips: 12 }), { class: "my-leaves" }),
      IC.img(MA.beadStrands({ n: 16 }), { class: "my-beads l" }), IC.img(MA.beadStrands({ n: 16 }), { class: "my-beads r" }),
      ...lanterns);
  }

  function intro(d, open) {
    const T = MA.t(d), p = MA.honoree(d, "bride");
    const btn = h("button", { class: "my-intro", type: "button", "aria-label": T.tapPlay },
      h("div", { class: "my-sky" }), MA.bokeh({ n: 26 }), canopy(),
      h("div", { class: "my-medal" }, h("span", null, p.name.charAt(0).toUpperCase())),
      h("p", { class: "na-hint" }, T.tapPlay));
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      btn.classList.add("go");
      setTimeout(() => { open(); IC.fx.rain({ count: 50, duration: 3200, kinds: ["marigold", "petal"], colors: ["#f7d046", "#fbbf24", "#fff4b8"] }); }, 800);
      setTimeout(() => btn.classList.add("gone"), 1600);
    });
    return btn;
  }

  function hero(d) {
    const T = MA.t(d);
    const p = MA.honoree(d, "bride");
    const dp = IC.dateParts(d.wedding.date, d);
    const stage = h("section", { class: "na-hero ma-stage my-stage", "data-step": "bride" });
    const [a, j, b] = MA.possessive(d, p.name, MA.eventTitle(d, T.mayoon));
    const pages = [
      MA.page("bride", 4500, h("p", { class: "my-kicker" }, d.inviteLine || T.invited)),
      MA.page("title", 7000, h("p", { class: "my-name" }, `${a}${j ? " " + j : ""}`), h("p", { class: "my-event" }, b)),
      MA.page("info", 9000,
        dp ? h("p", { class: "my-date" }, dp.weekday, h("br"), `${dp.day} ${dp.month} ${dp.year}`) : null,
        d.wedding.time ? h("p", { class: "my-date" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "my-vlabel" }, IC.L(d).location) : null,
        d.wedding.venue ? h("p", { class: "my-venue" }, d.wedding.venue) : null,
        d.wedding.address ? h("p", { class: "my-addr" }, d.wedding.address) : null),
    ];
    stage.append(
      h("div", { class: "my-sky" }), MA.bokeh({ n: 30 }),
      IC.img(MA.flowerSwing(), { class: "ma-layer my-swing" }),
      IC.img(MA.brideBench(), { class: "ma-layer my-bride" }),
      MA.svg(MA.lantern({ chain: 0 }), "ma-layer my-floor-l a"), MA.svg(MA.lantern({ chain: 0 }), "ma-layer my-floor-l b"),
      IC.img(MA.roseBush({ roses: [["#fff6cf", "#f5d66a", "#c99a1c"], ["#fffbe6", "#f7e7a6", "#d2b24a"]], leaf: "#5f8a3a", dark: "#3f6a22", seed: 4 }), { class: "ma-layer my-bush l" }),
      IC.img(MA.roseBush({ roses: [["#fff6cf", "#f5d66a", "#c99a1c"], ["#ffffff", "#f4ecd2", "#cdbd8a"]], leaf: "#5f8a3a", dark: "#3f6a22", seed: 9 }), { class: "ma-layer my-bush r" }),
      canopy(),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "my-std" }, MA.bokeh({ n: 10, seed: 3 }), h("div", { class: "my-std-in" }, ...MA.dateBlock(d)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#fbf1d2", block: "#f3e2b0", park: "#dfe6b8", water: "#e3e6d0", route: "#2f6b2a", pin: "#c99a1c" },
      receptionArt: () => [IC.img(MA.beadStrands({ n: 20 }), { class: "rc-art my-rc" })],
      closingArt: () => MA.svg(MA.lantern(), "my-close-lantern"),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "mayoon", intro, render });
})();
