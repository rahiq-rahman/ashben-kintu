/* Gulnar — an ivory gatefold painted with rose vines, tied with a satin ribbon and a gold seal.
 * Inside: a rose-framed page, a chandelier, and the couple seated either side of a floral arch. */
(function () {
  "use strict";
  const { h } = IC;
  const R = NA.ROSES;
  const VINE = () => `url("${IC.svgUrl(NA.vineTile())}")`;
  const cluster = (cls, kinds = [R.red, R.ivory, R.blush]) => IC.img(NA.roseCluster(kinds), { class: `gl-roses ${cls}` });

  const BOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 104"><defs>
    <linearGradient id="gbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".6" stop-color="#f1e7d6"/><stop offset="1" stop-color="#d9cbb2"/></linearGradient></defs>
    <path d="M75 50 C 52 22 14 18 10 40 C 6 60 44 64 75 52Z" fill="url(#gbw)" stroke="#d2c2a6" stroke-width="1"/>
    <path d="M75 50 C 98 22 136 18 140 40 C 144 60 106 64 75 52Z" fill="url(#gbw)" stroke="#d2c2a6" stroke-width="1"/>
    <path d="M70 56 C 60 74 48 92 36 102 L 50 100 L 56 92 C 64 80 70 68 76 58Z" fill="url(#gbw)" stroke="#d2c2a6" stroke-width="1"/>
    <path d="M80 56 C 90 74 102 92 114 102 L 100 100 L 94 92 C 86 80 80 68 74 58Z" fill="url(#gbw)" stroke="#d2c2a6" stroke-width="1"/>
    <path d="M30 40 C 44 36 58 40 70 48 M120 40 C 106 36 92 40 80 48" fill="none" stroke="#e1d5bf" stroke-width="1.2"/>
    <ellipse cx="75" cy="52" rx="11" ry="9" fill="url(#gbw)" stroke="#d2c2a6" stroke-width="1"/></svg>`;

  /** A floral arch with a sheer drape, standing between the couple. */
  function floralArch() {
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260"><defs><linearGradient id="gdr" x1="0" x2="1"><stop offset="0" stop-color="#fffdf8" stop-opacity=".95"/><stop offset=".5" stop-color="#f4ede0" stop-opacity=".7"/><stop offset="1" stop-color="#fffdf8" stop-opacity=".95"/></linearGradient></defs>`;
    s += `<path d="M30 260 V90 C 30 40 130 40 130 90 V260Z" fill="url(#gdr)"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${42 + i * 9.5} 70 C ${40 + i * 9.5} 140 ${46 + i * 9.5} 200 ${42 + i * 9.5} 260" stroke="#e8dcc6" stroke-width="1" fill="none"/>`;
    const pts = [];
    for (let k = 0; k <= 22; k++) {
      const t = k / 22, a = Math.PI * t;
      if (t < 0.3) pts.push([24, 254 - (t / 0.3) * 164]);
      else if (t > 0.7) pts.push([136, 90 + ((t - 0.7) / 0.3) * 164]);
      else { const u = (t - 0.3) / 0.4; pts.push([80 - Math.cos(Math.PI * u) * 56, 90 - Math.sin(Math.PI * u) * 52]); }
    }
    const kinds = [R.red, R.ivory, R.red, R.blush];
    pts.forEach(([x, y], i) => {
      const sz = 30 - (i % 3) * 4;
      s += `<path transform="translate(${x} ${y}) rotate(${i * 47})" d="M0 0 C 8 -6 18 -5 24 0 C 18 5 8 6 0 0Z" fill="#7d8f6c"/>`;
      s += `<image href="${IC.svgUrl(IC.art.rose(kinds[i % 4]))}" x="${x - sz / 2}" y="${y - sz / 2}" width="${sz}" height="${sz}"/>`;
    });
    return s + `</svg>`;
  }

  // ------------------------------------------------------------ intro: the gatefold
  function intro(d, open) {
    const L = IC.L(d), T = NA.t(d);
    const [p1, p2] = IC.people(d);
    const face = () => h("div", { class: "face", style: { backgroundImage: `${VINE()}, linear-gradient(135deg, #fffdf8, #f5eee0)` } });
    const fold = h("button", { class: "na-fold", type: "button", "aria-label": L.tapSeal },
      h("div", { class: "na-inside gl-peek" },
        h("div", { class: "gl-peek-names" }, p1.name, h("i", null, "&"), p2.name)),
      h("div", { class: "na-flap l" }, face()),
      h("div", { class: "na-flap r" }, face()),
      h("div", { class: "na-band gl-band" }),
      IC.img(BOW, { class: "na-bow" }),
      NA.seal(d, { color: "#d8b45f", color2: "#8f6b22" }));
    const scene = h("div", { class: "na-gate gl-gate" },
      cluster("gate-c1"), cluster("gate-c2", [R.ivory, R.red]),
      fold, h("p", { class: "na-hint" }, L.tapSeal));
    let done = false;
    fold.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 1500);
      setTimeout(() => { open(); IC.fx.rain({ count: 50, duration: 3200, kinds: ["petal"], colors: ["#c43b3b", "#f3b3b3", "#fffaf0", "#e9dcc4"] }); }, 1800);
      setTimeout(() => scene.classList.add("gone"), 2600);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero: the page inside
  function hero(d) {
    return h("section", { class: "na-hero gl-hero" },
      h("div", { class: "gl-edge l", style: { backgroundImage: VINE() }, "aria-hidden": "true" }),
      h("div", { class: "gl-edge r", style: { backgroundImage: VINE() }, "aria-hidden": "true" }),
      h("div", { class: "gl-frame", "aria-hidden": "true" },
        cluster("c-tl"), cluster("c-tm", [R.ivory, R.red, R.ivory]), cluster("c-tr", [R.red, R.blush]),
        cluster("c-bl", [R.ivory, R.red]), cluster("c-br", [R.red, R.ivory, R.blush])),
      h("div", { class: "gl-top", "aria-hidden": "true" }, IC.img(NA.chandelier(), { class: "chand" })),
      h("div", { class: "na-copy" }, NA.pages(NA.couplePages(d, { verse: "pairs", qabool: true }))),
      h("div", { class: "gl-stage", "aria-hidden": "true" },
        IC.img(NA.brideSeated(), { class: "gl-bride" }),
        IC.img(floralArch(), { class: "gl-arch" }),
        IC.img(NA.groomSeated(), { class: "gl-groom" })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
  }

  // ------------------------------------------------------------ save the date: a card tied with ribbon
  function saveTheDate(d) {
    const L = IC.L(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const seal = NA.seal(d, { color: "#d8b45f", color2: "#8f6b22", cls: "small" });
    const btn = h("button", { class: "gl-tie", type: "button", "aria-label": L.tapSeal }, h("span", { class: "gl-tie-band" }), seal);
    const card = h("div", { class: "gl-card" },
      h("div", { class: "gl-card-in" },
        h("p", { class: "date-label" }, L.saveDate),
        h("p", { class: "date-week" }, dp.weekday),
        h("p", { class: "date-day" }, dp.day),
        h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null),
      h("div", { class: "gl-card-cover", style: { backgroundImage: `${VINE()}, linear-gradient(135deg, #fffdf8, #f3ebdc)` } }),
      btn);
    const hint = h("p", { class: "std-hint" }, L.tapSeal);
    btn.addEventListener("click", () => {
      if (card.classList.contains("open")) return;
      card.classList.add("open");
      hint.classList.add("gone");
      setTimeout(() => { const r = card.getBoundingClientRect(); IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 70, kinds: ["petal"], colors: ["#c43b3b", "#f3b3b3", "#fffaf0", "#d8b45f"] }); }, 700);
    });
    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      h("div", { class: "rv" }, card), hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d)));
  }

  function render(d, root) {
    const s = NA.sections(d, {
      map: { bg: "#fbf6ec", block: "#efe4d2", park: "#dfe6d2", water: "#d6e2e4", route: "#7a2430", pin: "#7a2430" },
      receptionArt: () => [cluster("rc-art rc-l"), cluster("rc-art rc-r", [R.ivory, R.red])],
      closingArt: () => IC.img(NA.chandelier(), { class: "chand closing-chand" }),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "gulnar", intro, render });
})();
