/* Qubool: a carved sandstone Mughal arch over a peach courtyard, sheer curtains tied back, a
 * balustrade with rose urns and a peacock. Bismillah glows in a ring, the verse writes itself,
 * two hennaed hands meet at "Qubool hai", and the couple walk in. Below: a carved invitation card,
 * a calendar with the day circled, and a closing dua. */
(function () {
  "use strict";
  const { h } = IC;
  const STONE = { stone: "#c4ab88", stone2: "#9c8262", light: "#e6d5b8" };
  const W = {
    en: { jazak: "JazakAllah Khair", sacred: "are entering the sacred bond of Nikah", cordially: "cordially invite you to the Nikah of" },
    bn: { jazak: "জাযাকাল্লাহু খাইরান", sacred: "পবিত্র নিকাহ বন্ধনে আবদ্ধ হচ্ছেন", cordially: "নিকাহ অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ জানাচ্ছেন" },
    hi: { jazak: "जज़ाकल्लाह ख़ैर", sacred: "निकाह के पवित्र बंधन में बंध रहे हैं", cordially: "निकाह में आपको सादर आमंत्रित करते हैं" },
  };
  const w = (d) => W[d.lang] || W.en;
  const curtain = () => MA.curtain({ color: "#fbf3e4", color2: "#e6d8c0", color3: "#fffaf1", tie: "#c9a34e" });

  function courtyard(cls = "") {
    return h("div", { class: `qb-court ${cls}`, "aria-hidden": "true" },
      h("div", { class: "qb-sky" }),
      IC.img(curtain(), { class: "qb-cur l" }), IC.img(curtain(), { class: "qb-cur r" }),
      IC.img(MA.balustrade(), { class: "qb-bal" }),
      IC.img(MA.urn({ seed: 2 }), { class: "qb-urn l" }), IC.img(MA.urn({ seed: 5 }), { class: "qb-urn r" }),
      h("div", { class: "qb-grass" }),
      IC.img(MA.peacock(), { class: "qb-peacock" }),
      IC.img(MA.roseBand({ seed: 4, height: 50, fill: 1, density: 130, roses: [["#ffe3ea", "#f19fb5", "#c4506f"], ["#ffffff", "#f3e8e2", "#d6bfb6"], ["#ffd9d9", "#e66a6a", "#a8323a"]] }), { class: "qb-border" }));
  }
  const frame = () => IC.img(MA.carvedArch(STONE), { class: "qb-frame" });

  function intro(d, open) {
    return MA.curtainIntro(d, open, {
      cls: "qb-intro",
      curtain: { color: "#fbf3e4", color2: "#e6d8c0", color3: "#fffaf1" },
      back: courtyard(),
      top: frame(),
      center: h("div", { class: "qb-intro-c" }, IC.emblem(d, "qb-emb") || h("p", { class: "qb-intro-t" }, MA.t(d).nikah)),
      hint: NA.t(d).tapOpen,
      rain: { count: 40, duration: 3200, kinds: ["petal"], colors: ["#f19fb5", "#ffffff", "#e66a6a", "#f3dcb0"] },
    });
  }

  function hero(d) {
    const T = NA.t(d), x = w(d), L = IC.L(d);
    const [p1, p2] = IC.people(d);
    const stage = h("section", { class: "na-hero ma-stage qb-stage", "data-step": "bism" });
    const em = IC.emblem(d, "qb-emb");
    const v = NA.verse(d, "pairs", "qb-write");
    const pages = [
      em ? MA.page("bism", 5000, h("div", { class: "qb-ring" }, MA.svg(MA.glitterRing({ color: "#c9a34e", n: 160 }), "qb-glit"), em)) : null,
      v ? MA.page("verse", 5500, v) : null,
      MA.page("qubool", 6500, h("p", { class: "pg-qabool qb-q" }, `${T.qabool}!!`)),
      MA.page("couple", 6500, h("p", { class: "pg-name" }, p1.name), h("p", { class: "pg-amp" }, "&"), h("p", { class: "pg-name" }, p2.name), h("p", { class: "pg-sub" }, x.sacred)),
    ].filter(Boolean);
    stage.append(
      courtyard("in-hero"),
      MA.sparkles({ n: 24, cls: "qb-spark" }),
      h("div", { class: "ma-layer qb-hands" }, IC.img(MA.hands(), { class: "hl" }), IC.img(MA.hands(), { class: "hr" })),
      IC.img(NA.coupleBack({ lehenga: "#efe6d4", lehenga2: "#d9c7a4", coat: "#f6f1e6", coat2: "#d8d0c0" }), { class: "ma-layer qb-couple" }),
      frame(),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  /** The carved invitation card. */
  function card(d) {
    const L = IC.L(d), x = w(d);
    const [p1, p2] = IC.people(d);
    const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M0 0 H300 V120 C 270 120 262 96 240 96 C 232 74 210 66 196 74 C 190 52 170 40 150 40 C 130 40 110 52 104 74 C 90 66 68 74 60 96 C 38 96 30 120 0 120Z" fill="#c4ab88"/>
      <path d="M0 0 H300 V120 C 270 120 262 96 240 96 C 232 74 210 66 196 74 C 190 52 170 40 150 40 C 130 40 110 52 104 74 C 90 66 68 74 60 96 C 38 96 30 120 0 120Z" fill="none" stroke="#9c8262" stroke-width="3" transform="translate(0 4)"/></svg>`;
    return h("section", { class: "sec qb-card-sec" },
      h("div", { class: "qb-card rv" },
        IC.img(head, { class: "qb-card-head" }),
        h("div", { class: "qb-card-top" }, IC.emblem(d, "qb-emb small")),
        h("div", { class: "qb-card-in" },
          p1.parents ? h("p", { class: "qb-parents" }, p1.parents) : null,
          h("p", { class: "qb-cord" }, d.inviteLine || x.cordially),
          h("p", { class: "qb-cname" }, p1.name),
          h("p", { class: "qb-with" }, "&"),
          h("p", { class: "qb-cname" }, p2.name),
          p2.parents ? h("p", { class: "qb-rel" }, IC.fill(p2.rel, p2.parents)) : null),
        IC.img(MA.balustrade(), { class: "qb-card-bal" })));
  }

  function saveTheDate(d) {
    const grid = MA.monthGrid(d, { banner: IC.L(d).saveDate, year: true });
    if (!grid) return null;
    const box = h("div", { class: "qb-std" }, grid,
      d.wedding.time ? h("p", { class: "qb-std-time" }, IC.fmtTime(d.wedding.time, d)) : null,
      d.wedding.venue ? h("p", { class: "qb-std-venue" }, d.wedding.venue) : null,
      d.wedding.address ? h("p", { class: "qb-std-addr" }, d.wedding.address) : null);
    return MA.stdSection(d, box);
  }

  function render(d, root) {
    const x = w(d);
    const s = NA.sections(d, {
      cardVariant: "cusped", photoClass: "cusped",
      map: { bg: "#f6e9d4", block: "#ead8bd", park: "#dfe3c8", water: "#d9e2e2", route: "#7a5f3e", pin: "#9c8262" },
      receptionArt: () => [IC.img(MA.urn({ seed: 7 }), { class: "rc-art qb-rc l" }), IC.img(MA.urn({ seed: 9 }), { class: "rc-art qb-rc r" })],
    });
    const closing = s.closing;
    closing.prepend(h("p", { class: "qb-jazak rv" }, x.jazak), h("p", { class: "qb-duas rv" }, MA.t(d).duas));
    root.append(...[hero(d), card(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, closing].filter(Boolean));
  }

  IC.boot({ id: "qubool", intro, render });
})();
