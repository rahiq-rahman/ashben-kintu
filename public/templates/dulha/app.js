/* Dulha: the groom's Mehndi. Marigold-yellow curtains frame a wooden stage where the groom dances
 * beside a dhol and bowls of haldi; then the curtains melt into deep green under marigold bunting
 * and jasmine strings, an orange mandala turns, and the details appear beside a welcome signpost. */
(function () {
  "use strict";
  const { h } = IC;
  const CUR = { color: "#f6c21c", color2: "#d99a06", color3: "#ffe27a" };
  const W = {
    en: { join: "Please join us to celebrate the", of: "of" },
    bn: { join: "উদযাপনে আমাদের সাথে যোগ দিন", of: "" },
    hi: { join: "जश्न में हमारे साथ शामिल हों", of: "" },
  };
  const w = (d) => W[d.lang] || W.en;

  function bunting() {
    return h("div", { class: "ma-layer dl-top" },
      IC.img(MA.marigoldFringe({ n: 16, height: 70, band: true, bandColor: "#2f7a32", min: 0.7, leaves: true, seed: 4 }), { class: "dl-bunting" }),
      MA.svg(MA.lightStrands({ n: 22, color: "#ffffff" }), "dl-jasmine"));
  }

  function intro(d, open) {
    const g = MA.honoree(d, "groom");
    return MA.curtainIntro(d, open, {
      cls: "dl-intro",
      curtain: CUR,
      back: h("div", { class: "dl-green" }),
      top: IC.img(MA.marigoldFringe({ n: 26, height: 90, band: true, bandColor: "#f6c21c", min: 0.6, seed: 8 }), { class: "dl-ifringe" }),
      center: h("div", { class: "dl-intro-t" }, h("p", null, g.name), h("i", null, MA.eventTitle(d, MA.t(d).mehndi))),
      rain: { count: 50, duration: 3000, kinds: ["marigold"], colors: ["#f6c21c", "#f59e0b", "#ea580c"] },
    });
  }

  function hero(d) {
    const T = MA.t(d), x = w(d);
    const g = MA.honoree(d, "groom");
    const dp = IC.dateParts(d.wedding.date, d);
    const title = MA.eventTitle(d, T.mehndi);
    const stage = h("section", { class: "na-hero ma-stage dl-stage", "data-step": "dance" });
    const pages = [
      MA.page("dance", 7000, MA.honorTitle(d, "groom", T.mehndi, { ki: true })),
      MA.page("invite", 9500,
        h("p", { class: "dl-join" }, d.inviteLine || x.join),
        h("p", { class: "dl-title" }, title),
        x.of ? h("p", { class: "dl-of" }, x.of) : null,
        h("p", { class: "dl-name" }, g.name),
        dp ? h("p", { class: "dl-pill" }, `${dp.weekday}, ${dp.day} ${dp.month} ${dp.year}`) : null,
        d.wedding.time ? h("p", { class: "dl-det" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "dl-det" }, d.wedding.venue) : null),
    ];
    stage.append(
      h("div", { class: "dl-green" }),
      MA.svg(MA.mandala({ color: "#d9822b", rings: 6, width: 1.6 }), "ma-layer dl-mandala"),
      h("div", { class: "ma-layer dl-room" },
        h("div", { class: "dl-wall" }),
        IC.img(MA.garlandStrand({ height: 420 }), { class: "dl-pillar l" }), IC.img(MA.garlandStrand({ height: 420 }), { class: "dl-pillar r" }),
        IC.img(MA.curtain(Object.assign({ tie: "#e2266b" }, CUR)), { class: "dl-cur l" }),
        IC.img(MA.curtain(Object.assign({ tie: "#e2266b" }, CUR)), { class: "dl-cur r" }),
        h("div", { class: "dl-boards" }),
        MA.svg(MA.groomDance(), "dl-groom"),
        IC.img(MA.dhol({ body: "#d6261f", body2: "#7a1010" }), { class: "dl-dhol" }),
        IC.img(MA.hennaPlates(), { class: "dl-plates" }),
        IC.img(MA.marigoldFringe({ n: 26, height: 90, band: true, bandColor: "#f6c21c", min: 0.6, seed: 8 }), { class: "dl-rfringe" })),
      bunting(),
      IC.img(MA.garlandStrand({ height: 260 }), { class: "ma-layer dl-g g1" }), IC.img(MA.garlandStrand({ height: 200 }), { class: "ma-layer dl-g g2" }),
      MA.signpost([{ text: T.welcome, color: "#e2266b" }, { text: title, color: "#c9a12a" }, { text: T.ceremony, color: "#f07a1a" }], { cls: "dl-sign" }),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "dl-std" }, MA.svg(MA.mandala({ color: "#d9822b", rings: 6, width: 1.6 }), "dl-std-m"), h("div", { class: "dl-std-in" }, ...MA.dateBlock(d)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#1d4a26", block: "#245a2e", park: "#2f6b36", water: "#1d4a50", road: "#2a6034", route: "#f6c21c", pin: "#e2266b" },
      receptionArt: () => [IC.img(MA.marigoldFringe({ n: 12, height: 70, bandColor: "#2f7a32", min: 0.7, seed: 6 }), { class: "rc-art dl-rc" })],
      closingArt: () => IC.img(MA.dhol({ body: "#d6261f", body2: "#7a1010" }), { class: "dl-close-dhol" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "dulha", intro, render });
})();
