/* Gendaphool: a night garden. A canopy of marigold and rose strands with warm bulbs hangs over a
 * lawn; a wooden sign swings in with the event's name, two girls dance between rose bushes, the
 * couple appear in a pink jharokha, fireworks go up, and the details glow in gold. */
(function () {
  "use strict";
  const { h } = IC;
  const W = {
    en: { dance: "Dance with us under the marigolds", from: "With love from" },
    bn: { dance: "গাঁদা ফুলের নিচে আমাদের সাথে নাচুন", from: "ভালোবাসা সহ" },
    hi: { dance: "गेंदे के फूलों तले हमारे साथ नाचिए", from: "प्यार सहित" },
  };
  const w = (d) => W[d.lang] || W.en;

  function canopy() {
    return h("div", { class: "ma-layer gp-canopy" },
      h("div", { class: "gp-beam" }),
      IC.img(MA.marigoldFringe({ n: 26, height: 260, roses: true, bulbs: true, leaves: true, bells: false, band: false, seed: 5 }), { class: "gp-fringe" }));
  }

  function intro(d, open) {
    const T = MA.t(d);
    const sign = MA.hangingSign(MA.eventTitle(d, T.mehndi), { cls: "gp-isign" });
    const btn = h("button", { class: "gp-intro", type: "button", "aria-label": T.tapPlay },
      h("div", { class: "gp-lawn" }), canopy(), sign, h("p", { class: "na-hint" }, T.tapPlay));
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      btn.classList.add("go");
      setTimeout(() => { open(); IC.fx.rain({ count: 50, duration: 3000, kinds: ["marigold", "petal"], colors: ["#f59e0b", "#fbbf24", "#e8577e"] }); }, 900);
      setTimeout(() => btn.classList.add("gone"), 1700);
    });
    return btn;
  }

  function hero(d) {
    const T = MA.t(d), x = w(d), L = IC.L(d);
    const [p1, p2] = IC.people(d);
    const stage = h("section", { class: "na-hero ma-stage gp-stage", "data-step": "sign" });
    let stopFw = null;
    const pages = [
      MA.page("sign", 6000, h("p", { class: "pg-invite" }, d.inviteLine || L.invite)),
      MA.page("dance", 6000, h("p", { class: "pg-line" }, x.dance)),
      MA.page("couple", 6500, h("p", { class: "pg-kicker" }, L.together), h("p", { class: "pg-name" }, p1.name), h("p", { class: "pg-amp" }, "&"), h("p", { class: "pg-name" }, p2.name)),
      MA.page("fw", 5000, h("p", { class: "pg-glow" }, MA.eventTitle(d, T.mehndi))),
      MA.detailsPage(d, "info", 8500),
    ];
    pages[4].prepend(h("p", { class: "pg-glow small" }, MA.eventTitle(d, T.mehndi)));
    if (d.closingLine) pages[4].append(h("p", { class: "pg-rel" }, d.closingLine));
    const fw = (s) => { if (stopFw) stopFw(); stopFw = MA.fireworks(s, { duration: 4200, height: 0.3 }); };
    stage.append(
      h("div", { class: "gp-lawn" }),
      MA.sparkles({ n: 26, cls: "gp-spark" }),
      h("div", { class: "ma-layer gp-grass" }),
      IC.img(MA.jharokhaTrio(), { class: "ma-layer gp-jharokha" }),
      IC.img(MA.coupleFront({ lehenga: "#1f4a2c", lehenga2: "#123220", top: "#1f4a2c", dupatta: "#c2462e", coat: "#2f5a36", coat2: "#1b3a22" }), { class: "ma-layer gp-couple" }),
      IC.img(MA.roseBush({ seed: 3 }), { class: "ma-layer gp-bush b1" }),
      IC.img(MA.roseBush({ seed: 8 }), { class: "ma-layer gp-bush b2" }),
      IC.img(MA.roseBush({ seed: 13 }), { class: "ma-layer gp-bush b3" }),
      MA.svg(MA.dancer({ skirt: "#f6b73c", skirt2: "#e0861f", top: "#f0a030", dupatta: "#ffd98a" }), "ma-layer gp-dancer l"),
      MA.svg(MA.dancer({ skirt: "#f08a3a", skirt2: "#c9531a", top: "#e46f28", dupatta: "#ffc46b", skin: "#d9a582" }), "ma-layer gp-dancer r"),
      IC.img(MA.hennaPlates(), { class: "ma-layer gp-plates" }),
      canopy(),
      h("div", { class: "ma-layer gp-sign-wrap" }, MA.hangingSign(MA.eventTitle(d, T.mehndi), { cls: "gp-sign" })),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage, { fw }) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const T = MA.t(d);
    const card = h("div", { class: "gp-std" },
      IC.img(MA.marigoldFringe({ n: 14, height: 110, roses: true, band: false, min: 0.6, seed: 9 }), { class: "gp-std-fringe" }),
      h("div", { class: "gp-std-in" }, h("p", { class: "pg-glow small" }, MA.eventTitle(d, T.mehndi)), ...MA.dateBlock(d)));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "cusped", photoClass: "cusped",
      map: { bg: "#1f3a1a", block: "#2a4a22", park: "#35602a", water: "#1d4040", road: "#3a5a30", route: "#f59e0b", pin: "#e8577e" },
      receptionArt: () => [IC.img(MA.marigoldFringe({ n: 12, height: 90, band: false, min: 0.6, seed: 4 }), { class: "rc-art gp-rc" })],
      closingArt: () => MA.hangingSign("♥", { cls: "gp-close-sign" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "gendaphool", intro, render });
})();
