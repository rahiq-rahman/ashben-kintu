/* Lifafa: a deep-red damask envelope closed with a wax seal. Break the seal and the flap lifts on a
 * garden where the couple stand under a great arch of roses; then ivory cards edged in gold
 * flourishes slide up one after another: the Nikah, then the reception. */
(function () {
  "use strict";
  const { h } = IC;
  const DAMASK = () => `url("${IC.svgUrl(MA.damask({ color: "#000000", opacity: 0.14 }))}")`;
  const ROSES = [["#ffffff", "#f6e7e4", "#d9b8b5"], ["#ffe1ea", "#f5a9be", "#c9607e"], ["#fff7ef", "#f3dccb", "#caa58a"]];

  function envelope(d, cls = "") {
    const [a, b] = IC.initials(d);
    return h("div", { class: `lf-env ${cls}`, style: { "--damask": DAMASK() }, "aria-hidden": "true" },
      h("div", { class: "lf-flap l" }, h("i")), h("div", { class: "lf-flap r" }, h("i")), h("div", { class: "lf-flap b" }, h("i")),
      h("div", { class: "lf-flap t" }, h("i")),
      h("div", { class: "lf-wax" }, IC.img(sealArt()), h("span", null, a, h("i", null, "&"), b)));
  }
  function sealArt() {
    let blob = "";
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = 46 + (i % 3 === 0 ? 4 : i % 2 ? -2 : 1); blob += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="lfw" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#e2585e"/><stop offset=".45" stop-color="#b3202c"/><stop offset="1" stop-color="#6e0d16"/></radialGradient></defs>
      <path d="${blob}Z" fill="url(#lfw)"/><circle cx="50" cy="50" r="34" fill="none" stroke="#6e0d16" stroke-width="3" opacity=".7"/><circle cx="50" cy="50" r="31" fill="none" stroke="#f08a8f" stroke-width="1" opacity=".5"/>
      ${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 20 c 3 3 3 5 0 7 c -3 -2 -3 -4 0 -7z" fill="#e2585e" opacity=".6"/>`).join("")}</svg>`;
  }

  function intro(d, open) {
    const L = IC.L(d);
    const btn = h("button", { class: "lf-intro", type: "button", "aria-label": L.tapSeal }, envelope(d), h("p", { class: "na-hint" }, L.tapSeal));
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      btn.classList.add("opening");
      setTimeout(() => btn.classList.add("lift"), 900);
      setTimeout(() => { open(); IC.fx.rain({ count: 46, duration: 3200, kinds: ["petal"], colors: ["#b3202c", "#f5a9be", "#ffffff", "#e2585e"] }); }, 1900);
      setTimeout(() => btn.classList.add("gone"), 2700);
    });
    return btn;
  }

  function monogram(d) {
    const [a, b] = IC.initials(d);
    return h("div", { class: "lf-mono" }, MA.svg(MA.flourishFrame({ color: "#b8954a" }), "lf-mono-ring"), h("span", null, a, h("i", null, b)));
  }

  function hero(d) {
    const L = IC.L(d), T = NA.t(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const r = d.reception;
    const stage = h("section", { class: "na-hero ma-stage lf-stage", "data-step": "arch" });
    const when = (date, time) => {
      const q = IC.dateParts(date, d);
      return q ? h("div", { class: "lf-when" }, h("span", null, q.month, h("br"), q.year), h("b", null, q.day), h("span", null, time ? IC.fmtTime(time, d) : q.weekday)) : null;
    };
    const pages = [
      MA.page("arch", 6500, h("p", { class: "pg-kicker" }, L.together), h("p", { class: "lf-names" }, p1.name, h("i", null, " & "), p2.name)),
      MA.page("nikah", 9500, monogram(d),
        h("p", { class: "lf-title" }, MA.eventTitle(d, MA.t(d).nikah)),
        h("p", { class: "lf-inv" }, d.inviteLine || L.invite),
        h("p", { class: "lf-name" }, p1.name), p1.parents ? h("p", { class: "lf-rel" }, IC.fill(p1.rel, p1.parents)) : null,
        h("p", { class: "lf-with" }, d.lang === "en" ? "with" : "&"),
        h("p", { class: "lf-name" }, p2.name), p2.parents ? h("p", { class: "lf-rel" }, IC.fill(p2.rel, p2.parents)) : null,
        when(d.wedding.date, d.wedding.time),
        dp ? h("p", { class: "lf-wk" }, dp.weekday) : null,
        d.wedding.venue ? h("p", { class: "lf-venue" }, d.wedding.venue) : null,
        d.wedding.address ? h("p", { class: "lf-rel" }, d.wedding.address) : null),
      r.enabled ? MA.page("reception", 8500, monogram(d),
        h("p", { class: "lf-title" }, r.note || L.reception),
        h("p", { class: "lf-inv" }, L.invite),
        h("p", { class: "lf-name" }, p1.name), h("p", { class: "lf-with" }, "&"), h("p", { class: "lf-name" }, p2.name),
        when(r.date, r.time),
        r.place ? h("p", { class: "lf-venue" }, r.place) : null,
        r.dress ? h("p", { class: "lf-rel" }, `${L.dress}: ${r.dress}`) : null) : null,
    ].filter(Boolean);
    stage.append(
      h("div", { class: "lf-sky" }),
      h("div", { class: "lf-trees l" }), h("div", { class: "lf-trees r" }),
      h("div", { class: "lf-lawn" }),
      IC.img(MA.floralArch({ shape: "round", strands: true, roses: ROSES, density: 90 }), { class: "ma-layer lf-arch" }),
      IC.img(NA.coupleBack({ lehenga: "#b3202c", lehenga2: "#6e0d16", coat: "#f3ead6", coat2: "#d9cbb0" }), { class: "ma-layer lf-couple" }),
      h("div", { class: "ma-layer lf-card" }, MA.svg(MA.flourishFrame(), "lf-frame")),
      h("div", { class: "na-copy" }, NA.pages(pages, { onChange: MA.onStep(stage) })),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
    return stage;
  }

  function saveTheDate(d) {
    const card = h("div", { class: "lf-std" }, MA.svg(MA.flourishFrame(), "lf-frame"), h("div", { class: "lf-std-in" }, ...MA.dateBlock(d)), NA.seal(d, { color: "#b3202c", color2: "#6e0d16", cls: "lf-std-seal" }));
    return MA.stdSection(d, card);
  }

  function render(d, root) {
    const s = NA.sections(d, {
      cardVariant: "arched", photoClass: "arched",
      map: { bg: "#f8f1e4", block: "#eee2cf", park: "#dfe6d0", water: "#d9e4ea", route: "#b3202c", pin: "#b3202c" },
      receptionArt: () => [MA.svg(MA.flourishFrame(), "rc-art lf-rc-frame")],
      closingArt: () => h("div", { class: "lf-close-env" }, envelope(d, "small")),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "lifafa", intro, render });
})();
