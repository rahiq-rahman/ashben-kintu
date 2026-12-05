/* Shaam-e-Mehndi: a navy watercolour night. Orange and pink drapes, a crystal chandelier and fairy
 * lights frame a marigold-and-sunflower stage where the bride sits in green. The camera moves in
 * as her friends apply mehndi, glowing words drift past, then it settles on the details: a welcome
 * easel, a chhatri signpost and the rug. */
(function () {
  "use strict";
  const { h } = IC;
  const W = {
    en: { l1: "Henna on her hands, laughter all around", l2: "Join us as our bride gets her mehndi", l3: "An evening of colour, music and joy", welcome: ["Welcome", "to the", "Mehndi"] },
    bn: { l1: "হাতে মেহেদি, চারপাশে হাসি", l2: "কনের মেহেদি সন্ধ্যায় আমাদের সাথে থাকুন", l3: "রং, গান আর আনন্দের এক সন্ধ্যা", welcome: ["স্বাগতম", "মেহেদি", "সন্ধ্যায়"] },
    hi: { l1: "हाथों में मेहंदी, चारों ओर हँसी", l2: "दुल्हन की मेहंदी में हमारे साथ शामिल हों", l3: "रंग, संगीत और खुशियों की एक शाम", welcome: ["स्वागत", "मेहंदी", "समारोह में"] },
  };
  const w = (d) => W[d.lang] || W.en;
  const SWAGS = () => MA.swags({ layers: [
    { color: "#f2672a", color2: "#b8391a", drop: 58, n: 3, y: 0 },
    { color: "#ec3f86", color2: "#a81a59", drop: 46, n: 4, y: 22 },
    { color: "#ffa23a", color2: "#d4661a", drop: 30, n: 5, y: 40 },
  ] });

  function sofa() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 90"><g fill="#fbf7f0" stroke="#d6cbb8" stroke-width="1.2">
      <path d="M30 40 C 30 10 70 6 90 18 C 110 4 190 4 210 18 C 230 6 270 10 270 40 V70 H30Z"/>
      <path d="M10 44 C 10 30 34 30 34 44 V80 H10Z M266 44 C 266 30 290 30 290 44 V80 H266Z"/><rect x="26" y="62" width="248" height="16" rx="3"/>
      <path d="M40 78 v10 M260 78 v10" stroke-width="4"/></g>
      ${[60, 100, 150, 200, 240].map((x) => `<circle cx="${x}" cy="30" r="3" fill="none" stroke="#d6cbb8"/>`).join("")}
      <ellipse cx="80" cy="56" rx="16" ry="11" fill="#e2407a"/><ellipse cx="220" cy="56" rx="16" ry="11" fill="#f2a72a"/></svg>`;
  }
  function floor() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" preserveAspectRatio="none">
      <rect width="400" height="200" fill="#6d1f2a"/>
      ${Array.from({ length: 14 }, (_, i) => `<path d="M${-20 + i * 32} 200 L ${40 + i * 24} 0" stroke="#a33a2e" stroke-width="6" opacity=".35"/>`).join("")}
      ${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % 400}" cy="${(i * 71) % 200}" r="${3 + (i % 3) * 2}" fill="${["#e8a33a", "#2f6b8a", "#c43b56"][i % 3]}" opacity=".55"/>`).join("")}
      <path d="M150 0 H250 L 300 200 H100Z" fill="#fbf4ea"/><path d="M150 0 L 100 200 M250 0 L 300 200" stroke="#e2c58a" stroke-width="3"/>
      ${[[24, 60, "#b8233f"], [70, 120, "#e6a42a"], [10, 160, "#2f6b4a"], [330, 70, "#b8233f"], [360, 130, "#e6a42a"], [300, 170, "#7a2a6a"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="44" height="26" rx="10" fill="${c}"/><rect x="${x + 4}" y="${y + 4}" width="36" height="18" rx="8" fill="none" stroke="#f3d27a" stroke-dasharray="2 2"/>`).join("")}</svg>`;
  }

  // ------------------------------------------------------------ intro: drapes part
  function intro(d, open) {
    const p = MA.honoree(d, "bride");
    return MA.curtainIntro(d, open, {
      cls: "sm-intro",
      curtain: { color: "#ec3f86", color2: "#a81a59", color3: "#ff7fb0" },
      top: h("div", { class: "sm-intro-top" }, MA.svg(SWAGS(), "sm-swags"), IC.img(NA.chandelier(), { class: "chand sm-ichand" })),
      center: h("div", { class: "sm-intro-name" }, h("span", null, p.name), h("i", null, MA.eventTitle(d, MA.t(d).mehndi))),
      rain: { count: 40, duration: 3000, kinds: ["marigold", "petal"], colors: ["#f59e0b", "#ec3f86", "#ffd166"] },
    });
  }

  // ------------------------------------------------------------ hero: the stage
  function hero(d) {
    const L = IC.L(d), T = MA.t(d), x = w(d);
    const stage = h("section", { class: "na-hero ma-stage sm-stage", "data-step": "wide" });
    const pages = [
      MA.page("wide", 6500, MA.glow("sm-g1"), MA.honorTitle(d, "bride", T.mehndi)),
      MA.page("zoom", 6000, MA.glow("sm-g2"), h("p", { class: "pg-line" }, x.l1)),
      MA.page("bride", 6000, MA.glow("sm-g3"), h("p", { class: "pg-line" }, x.l2)),
      MA.detailsPage(d, "info", 8000, []),
      MA.page("await", 6000, h("p", { class: "pg-kicker" }, x.l3), h("p", { class: "pg-await-t" }, T.awaiting), d.closingLine ? h("p", { class: "pg-rel" }, d.closingLine) : null),
    ];
    pages[3].prepend(h("p", { class: "pg-kicker" }, x.l3), MA.honorTitle(d, "bride", T.mehndi));
    stage.append(
      h("div", { class: "sm-sky" }),
      h("div", { class: "ma-cam" },
        IC.img(floor(), { class: "ma-layer sm-floor" }),
        IC.img(MA.flowerWall({ panel: "#ffffff" }), { class: "ma-layer sm-wall" }),
        IC.img(sofa(), { class: "ma-layer sm-sofa" }),
        IC.img(MA.brideFront(), { class: "ma-layer sm-bride" }),
        IC.img(MA.kneeling(), { class: "ma-layer sm-friend l" }),
        IC.img(MA.kneeling({ dress: "#f3b6c6", dress2: "#e48aa4", dupatta: "#fbe3ea" }), { class: "ma-layer sm-friend r" }),
        IC.img(MA.matka(), { class: "ma-layer sm-pot l" }), IC.img(MA.matka(), { class: "ma-layer sm-pot r" }),
        IC.img(MA.hennaPlates(), { class: "ma-layer sm-plates" })),
      h("div", { class: "ma-layer sm-top" },
        MA.svg(MA.fairyLights({ rows: [[52, 18], [66, 14]], n: 30 }), "sm-lights"),
        MA.svg(SWAGS(), "sm-swags"),
        IC.img(NA.chandelier(), { class: "chand sm-chand" })),
      h("div", { class: "ma-layer sm-props", "data-show": "" },
        MA.signpost([{ text: x.welcome[0], color: "#f28a1b" }, { text: x.welcome[1], color: "#e2407a" }, { text: x.welcome[2], color: "#2f8f8a" }, { text: "♥", color: "#f2c14e", ink: "#b8233f" }], { cls: "sm-sign", umbrella: {} }),
        MA.easel(MA.possessive(d, MA.honoree(d, "bride").name, MA.eventTitle(d, T.mehndi)).filter(Boolean), { cls: "sm-easel" })),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  // ------------------------------------------------------------ save the date: a framed date under drapes
  function saveTheDate(d) {
    const card = h("div", { class: "sm-std" }, MA.svg(SWAGS(), "sm-std-swags"), h("div", { class: "sm-std-in" }, ...MA.dateBlock(d)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#1b2442", block: "#243058", park: "#22402e", water: "#1d3a52", road: "#2c3a66", route: "#f2a72a", pin: "#ec3f86" },
      receptionArt: () => [MA.svg(SWAGS(), "rc-art sm-rc-swags")],
      closingArt: () => IC.img(NA.chandelier(), { class: "chand closing-chand" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "shaam-e-mehndi", intro, render });
})();
