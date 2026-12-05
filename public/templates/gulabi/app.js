/* Gulabi: an embossed blush card tied with a satin ribbon and a bow seal. Inside, a stage of white
 * voile and tiny lights under a ceiling of roses: the couple sit either side of a floral arch among
 * candles, then stand together at "Qubool hai"; a blush arch panel carries the invitation and a
 * calendar with a beating heart on the day. */
(function () {
  "use strict";
  const { h } = IC;
  const ROSES = [["#ffffff", "#f6e6e6", "#d8b8b8"], ["#ffe3ec", "#f4a7bd", "#c45d7c"], ["#fff5e9", "#efd7c3", "#c49c80"]];
  const EMB = () => `url("${IC.svgUrl(MA.emboss({ color: "#ffffff", shadow: "#e5cfd3" }))}")`;
  const W = {
    en: { inv: "Nikah Invitation" },
    bn: { inv: "নিকাহর আমন্ত্রণ" },
    hi: { inv: "निकाह निमंत्रण" },
  };
  const w = (d) => W[d.lang] || W.en;

  const BOWSEAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="gbs" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fbe1e6"/><stop offset=".45" stop-color="#e7a9b6"/><stop offset="1" stop-color="#b86a7c"/></radialGradient></defs>
    <path d="M50 4 C 64 6 70 2 80 12 C 90 22 96 32 96 50 C 94 66 98 72 86 84 C 74 96 62 94 50 96 C 36 96 26 98 16 86 C 4 74 6 64 4 50 C 4 34 2 24 14 14 C 26 4 36 4 50 4Z" fill="url(#gbs)"/>
    <circle cx="50" cy="50" r="32" fill="none" stroke="#b86a7c" stroke-width="2.4" opacity=".6"/>
    <g fill="none" stroke="#a85669" stroke-width="2.6" stroke-linecap="round"><path d="M50 48 C 40 34 26 36 28 46 C 30 56 44 52 50 48Z"/><path d="M50 48 C 60 34 74 36 72 46 C 70 56 56 52 50 48Z"/><path d="M48 50 C 44 60 40 68 34 74 M52 50 C 56 60 60 68 66 74"/><circle cx="50" cy="49" r="3.5"/></g></svg>`;

  function intro(d, open) {
    const T = NA.t(d);
    const half = (side) => h("div", { class: `gb-half ${side}`, style: { backgroundImage: `${EMB()}, linear-gradient(135deg, #fbf6f6, #efe6e8)` } });
    const btn = h("button", { class: "gb-intro", type: "button", "aria-label": T.tapOpen },
      half("l"), half("r"), h("div", { class: "gb-ribbon" }),
      h("div", { class: "gb-seal" }, IC.img(BOWSEAL)),
      h("p", { class: "na-hint" }, T.tapOpen));
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      btn.classList.add("opening");
      setTimeout(() => { open(); IC.fx.rain({ count: 44, duration: 3400, kinds: ["petal"], colors: ["#f4a7bd", "#ffffff", "#e7a9b6", "#fbe1e6"] }); }, 1500);
      setTimeout(() => btn.classList.add("gone"), 2300);
    });
    return btn;
  }

  function hero(d) {
    const L = IC.L(d), T = NA.t(d), M = MA.t(d), x = w(d);
    const [p1, p2] = IC.people(d);
    const stage = h("section", { class: "na-hero ma-stage gb-stage", "data-step": "bism" });
    const grid = MA.monthGrid(d, { mark: "heart", year: true, cls: "gb-month" });
    const pages = [
      MA.page("bism", 5500, IC.emblem(d, "gb-emb"), h("p", { class: "gb-title" }, x.inv)),
      NA.showVerse(d) ? MA.page("verse", 5500, NA.verse(d, "pairs")) : null,
      MA.page("qubool", 7000, h("p", { class: "gb-names" }, `${p1.name} & ${p2.name}`), h("p", { class: "pg-sub" }, T.joining), h("p", { class: "pg-qabool" }, T.qabool)),
      MA.page("panel", 9500, IC.emblem(d, "gb-emb small"),
        p1.parents ? h("p", { class: "gb-par" }, p1.parents) : null,
        h("p", { class: "gb-inv" }, d.inviteLine || L.invite),
        h("p", { class: "gb-nm" }, p1.name), h("p", { class: "pg-amp small" }, "with"), h("p", { class: "gb-nm" }, p2.name),
        p2.parents ? h("p", { class: "gb-rel" }, IC.fill(p2.rel, p2.parents)) : null),
      grid ? MA.page("cal", 7500, grid,
        d.wedding.time ? h("p", { class: "gb-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "gb-venue" }, d.wedding.venue) : null) : null,
      MA.page("thanks", 6000, h("p", { class: "gb-small" }, M.presence), h("p", { class: "gb-title" }, M.thanks)),
    ].filter(Boolean);
    if (d.lang !== "en") pages.forEach((p) => p.querySelectorAll(".pg-amp.small").forEach((a) => (a.textContent = "&")));
    stage.append(
      h("div", { class: "gb-room" }),
      IC.img(MA.sheer({ color: "#ffffff", edge: "#efe1e1" }), { class: "ma-layer gb-sheer" }),
      MA.svg(MA.lightStrands({ n: 16 }), "ma-layer gb-strands"),
      h("div", { class: "gb-floor" }),
      IC.img(MA.floralArch({ roses: ROSES, density: 80 }), { class: "ma-layer gb-arch" }),
      IC.img(NA.brideSeated({ dress: "#f3d3d8", dress2: "#e4aab6", veil: "#f7c6d0", skin: "#efc3a6" }), { class: "ma-layer gb-bride" }),
      IC.img(NA.groomSeated({ coat: "#c9c9cd", coat2: "#a6a6ac", trousers: "#f7f4ee", skin: "#d9a582" }), { class: "ma-layer gb-groom" }),
      IC.img(MA.coupleFront({ lehenga: "#f6e9ea", lehenga2: "#e8cfd3", top: "#f6e9ea", dupatta: "#f4a7bd", coat: "#c9c9cd", coat2: "#9e9ea6", trousers: "#f7f4ee" }), { class: "ma-layer gb-stand" }),
      MA.svg(MA.candles(), "ma-layer gb-candles l"), MA.svg(MA.candles({ list: [[20, 40, 9], [40, 76, 10], [62, 54, 9], [84, 90, 11], [106, 46, 9], [128, 70, 8]] }), "ma-layer gb-candles r"),
      h("div", { class: "ma-layer gb-panel" }),
      IC.img(MA.roseBand({ roses: ROSES, density: 220, seed: 12, height: 90, drips: 10 }), { class: "ma-layer gb-ceiling" }),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "gb-std", style: { backgroundImage: `${EMB()}, linear-gradient(135deg, #fbf6f6, #f3e6e8)` } },
      h("div", { class: "gb-std-ribbon" }), h("div", { class: "gb-std-in" }, ...MA.dateBlock(d)), h("div", { class: "gb-std-seal" }, IC.img(BOWSEAL)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#f8eeee", block: "#f0dfe1", park: "#e2e8d6", water: "#e2e6ee", route: "#c45d7c", pin: "#c45d7c" },
      receptionArt: () => [IC.img(MA.roseBand({ roses: ROSES, density: 120, seed: 3, height: 70 }), { class: "rc-art gb-rc" })],
      closingArt: () => MA.svg(MA.candles(), "gb-close-candles"),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "gulabi", intro, render });
})();
