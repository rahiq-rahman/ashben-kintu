/* Dholak: a dark-green stage between marigold-yellow curtains tied back with pink, under a fringe
 * of marigolds and bells. Dhols and bowls of haldi and henna sit on the boards; a ring of glitter
 * in the middle changes its words: you're invited, the ceremony, the couple, the details. */
(function () {
  "use strict";
  const { h } = IC;
  const CUR = { color: "#f6c21c", color2: "#d99a06", color3: "#ffe27a" };

  function fringe() {
    return h("div", { class: "ma-layer dk-top" },
      IC.img(MA.marigoldFringe({ n: 30, height: 120, bells: true, band: true, bandColor: "#f6c21c", min: 0.5, seed: 21 }), { class: "dk-fringe" }));
  }

  function intro(d, open) {
    const T = MA.t(d);
    return MA.curtainIntro(d, open, {
      cls: "dk-intro",
      curtain: CUR,
      back: h("div", { class: "dk-bg" }),
      top: fringe(),
      center: h("div", { class: "dk-intro-ring" }, MA.svg(MA.glitterRing(), "dk-glit"), h("p", null, T.invited)),
      rain: { count: 50, duration: 3000, kinds: ["marigold", "petal"], colors: ["#f6c21c", "#f59e0b", "#e2266b"] },
    });
  }

  function hero(d) {
    const T = MA.t(d), L = IC.L(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const stage = h("section", { class: "na-hero ma-stage dk-stage", "data-step": "invited" });
    const title = MA.eventTitle(d, T.mehndi);
    const pages = [
      MA.page("invited", 4800, h("p", { class: "dk-big" }, T.invited)),
      MA.page("title", 4800, h("p", { class: "dk-big" }, title)),
      MA.page("names", 6000, h("p", { class: "dk-big" }, p1.name, h("i", null, "&"), p2.name)),
      MA.page("info", 8500,
        dp ? h("span", { class: "dk-ico", svg: IC.icons.calendar }) : null,
        dp ? h("p", { class: "dk-line" }, `${dp.weekday}, ${dp.day} ${dp.month} ${dp.year}`) : null,
        d.wedding.time ? h("p", { class: "dk-line" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("span", { class: "dk-ico", svg: IC.icons.pin }) : null,
        d.wedding.venue ? h("p", { class: "dk-line" }, d.wedding.venue) : null),
    ];
    stage.append(
      h("div", { class: "dk-bg" }),
      MA.sparkles({ n: 18, cls: "dk-spark" }),
      IC.img(MA.curtain(Object.assign({ tie: "#e2266b" }, CUR)), { class: "ma-layer dk-cur l" }),
      IC.img(MA.curtain(Object.assign({ tie: "#e2266b" }, CUR)), { class: "ma-layer dk-cur r" }),
      MA.svg(MA.glitterRing({ n: 260 }), "ma-layer dk-ring"),
      h("div", { class: "ma-layer dk-floor" }),
      IC.img(MA.dhol({ body: "#b5651d", body2: "#5e3410" }), { class: "ma-layer dk-dhol l" }),
      IC.img(MA.dhol({ body: "#b5651d", body2: "#5e3410" }), { class: "ma-layer dk-dhol r" }),
      IC.img(MA.hennaPlates(), { class: "ma-layer dk-plates" }),
      IC.img(MA.coupleFront({ lehenga: "#7a8a3a", lehenga2: "#5a6a24", top: "#7a8a3a", dupatta: "#8e1d4a", coat: "#f3ead8", coat2: "#cdbf9f", trousers: "#f3ead8" }), { class: "ma-layer dk-couple" }),
      MA.signpost([{ text: MA.t(d).welcome, color: "#f6c21c", ink: "#5a2a00" }, { text: title, color: "#1aa3c8" }, { text: "♥", color: "#e2266b" }, { text: p1.name, color: "#4f9a35" }], { cls: "dk-sign" }),
      fringe(),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "dk-std" }, MA.svg(MA.glitterRing({ n: 200 }), "dk-std-ring"), h("div", { class: "dk-std-in" }, ...MA.dateBlock(d)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#123a22", block: "#1a4a2c", park: "#2a5a30", water: "#163a44", road: "#1f5030", route: "#f6c21c", pin: "#e2266b" },
      receptionArt: () => [IC.img(MA.marigoldFringe({ n: 16, height: 80, bells: true, bandColor: "#f6c21c", min: 0.6, seed: 2 }), { class: "rc-art dk-rc" })],
      closingArt: () => IC.img(MA.dhol({ body: "#b5651d", body2: "#5e3410" }), { class: "dk-close-dhol" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "dholak", intro, render });
})();
