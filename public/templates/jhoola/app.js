/* Jhoola: a Dholki card in cream, sage and rose pink. A lace mandala turns slowly behind a sage
 * banner; the couple sway on a jhoola beside two garlanded dhols. The banner grows into a tall
 * arch that holds the details, then settles back to "awaiting to welcome you". */
(function () {
  "use strict";
  const { h } = IC;
  const ROSES = [["#ffd3e0", "#f2709a", "#c2305e"], ["#ffe3ec", "#f7a3bd", "#d0587d"], ["#fff2f4", "#f6c6d2", "#d48aa0"]];
  const short = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-"); return `${d}.${m}.${y.slice(2)}`; };

  const banner = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M0 0 H262 C 262 30 252 44 240 50 C 262 58 270 76 270 92 C 286 96 296 100 300 100 C 296 100 286 104 270 108 C 270 124 262 142 240 150 C 252 156 262 170 262 200 H0Z" fill="#8f9a72"/></svg>`;
  const arch = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 520" preserveAspectRatio="none"><path d="M0 520 V150 C 0 40 80 0 150 0 C 220 0 300 40 300 150 V520Z" fill="#8f9a72"/><path d="M16 520 V156 C 16 56 86 16 150 16 C 214 16 284 56 284 156 V520Z" fill="#fbf6e6"/></svg>`;

  function title(d) {
    const [p1, p2] = IC.people(d);
    const t = MA.eventTitle(d, MA.t(d).dholki);
    return [h("p", { class: "jh-names" }, `${p1.name} & ${p2.name}`), h("p", { class: "jh-title" }, t)];
  }

  function intro(d, open) {
    const T = MA.t(d);
    const btn = h("button", { class: "jh-intro", type: "button", "aria-label": T.tapSwing },
      MA.svg(MA.mandala({ color: "#efc3cc", rings: 7 }), "jh-mandala big"),
      IC.img(MA.roseBand({ roses: ROSES, seed: 2, density: 200, leaf: "#6f8a4a" }), { class: "jh-roses-top" }),
      h("div", { class: "jh-intro-card" }, IC.img(banner(), { class: "jh-banner-img" }), h("div", { class: "jh-intro-t" }, ...title(d), h("p", { class: "jh-date" }, short(d.wedding.date)))),
      h("p", { class: "na-hint" }, T.tapSwing));
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      btn.classList.add("go");
      setTimeout(() => { open(); IC.fx.rain({ count: 36, duration: 2800, kinds: ["petal"], colors: ["#f2709a", "#f7a3bd", "#fff2f4"] }); }, 900);
      setTimeout(() => btn.classList.add("gone"), 1700);
    });
    return btn;
  }

  function hero(d) {
    const L = IC.L(d), T = MA.t(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const stage = h("section", { class: "na-hero ma-stage jh-stage", "data-step": "title" });
    const pages = [
      MA.page("title", 6500, ...title(d), h("p", { class: "jh-rule" }), h("p", { class: "jh-date" }, short(d.wedding.date))),
      MA.page("arch", 9000,
        h("p", { class: "jh-the" }, "~"), h("p", { class: "jh-a-title" }, MA.eventTitle(d, T.dholki)),
        h("p", { class: "jh-a-sub" }, d.inviteLine || L.invite),
        h("p", { class: "jh-flour" }),
        dp ? h("div", { class: "jh-when" }, h("span", null, dp.weekday), h("b", null, dp.day), h("span", null, d.wedding.time ? IC.fmtTime(d.wedding.time, d) : dp.month)) : null,
        dp ? h("p", { class: "jh-month" }, `${dp.month} ${dp.year}`) : null,
        h("p", { class: "jh-flour" }),
        d.wedding.venue ? h("p", { class: "jh-venue" }, d.wedding.venue) : null,
        d.wedding.address ? h("p", { class: "jh-addr" }, d.wedding.address) : null),
      MA.page("await", 7000,
        h("p", { class: "jh-await" }, T.awaiting), p1.parents ? h("p", { class: "jh-host" }, p1.parents) : null,
        h("p", { class: "jh-rule" }),
        p2.parents ? h("p", { class: "jh-await sm" }, L.together) : null, p2.parents ? h("p", { class: "jh-host" }, p2.parents) : null),
    ];
    stage.append(
      h("div", { class: "jh-paper" }),
      MA.svg(MA.mandala({ color: "#efc3cc", rings: 7 }), "ma-layer jh-mandala"),
      IC.img(banner(), { class: "ma-layer jh-banner" }),
      IC.img(arch(), { class: "ma-layer jh-arch" }),
      MA.svg(MA.coupleSwing(), "ma-layer jh-swing"),
      IC.img(MA.umbrella({ color: "#e2266b", color2: "#a3124b", band: "#ffd34d", pole: 110 }), { class: "ma-layer jh-umb u1" }),
      IC.img(MA.umbrella({ color: "#f2a21c", color2: "#d6261f", band: "#ffe08a", pole: 130 }), { class: "ma-layer jh-umb u2" }),
      IC.img(MA.dhol({ body: "#d9a441", body2: "#8a5a1a" }), { class: "ma-layer jh-dhol d1" }),
      IC.img(MA.dhol({ body: "#c98a32", body2: "#7a4a12" }), { class: "ma-layer jh-dhol d2" }),
      IC.img(MA.roseBand({ roses: ROSES, seed: 2, density: 200, leaf: "#6f8a4a" }), { class: "ma-layer jh-roses-top" }),
      IC.img(MA.roseBand({ roses: ROSES, seed: 6, density: 160, leaf: "#6f8a4a", height: 60, fill: 1 }), { class: "ma-layer jh-roses-bot" }),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "jh-std" }, IC.img(arch(), { class: "jh-std-arch" }), h("div", { class: "jh-std-in" }, ...MA.dateBlock(d)),
      IC.img(MA.dhol({ body: "#d9a441", body2: "#8a5a1a" }), { class: "jh-std-dhol" }));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#fbf3ea", block: "#f1e1d6", park: "#dfe4cc", water: "#e6dfe8", route: "#c2305e", pin: "#8f9a72" },
      receptionArt: () => [IC.img(MA.roseBand({ roses: ROSES, seed: 9, density: 120, leaf: "#6f8a4a" }), { class: "rc-art jh-rc" })],
      closingArt: () => MA.svg(MA.mandala({ color: "#efc3cc", rings: 5 }), "jh-close-mandala"),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "jhoola", intro, render });
})();
