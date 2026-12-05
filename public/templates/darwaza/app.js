/* Darwaza — embossed ivory double doors with gold handles. They swing open onto an ivory arch on a
 * panelled wall: a chandelier, gold candelabras, burgundy and white roses, and the couple's photo. */
(function () {
  "use strict";
  const { h } = IC;
  const R = NA.ROSES;
  const roses = (cls) => IC.img(NA.roseCluster([R.burgundy, R.ivory, R.burgundy, R.ivory], { leaf: "#6f7d5e", leaf2: "#4f5c41", bud: "#fbf6ee" }), { class: `dz-roses ${cls}` });
  const candela = (cls) => IC.img(NA.candelabra(), { class: `candela ${cls}` });

  const door = (side) => h("div", { class: `dz-door ${side}` },
    h("span", { class: "dz-panel top" }), h("span", { class: "dz-panel mid" }), h("span", { class: "dz-panel low" }),
    h("span", { class: "dz-handle" }));

  // ------------------------------------------------------------ intro: the doors
  function intro(d, open) {
    const T = NA.t(d);
    const [p1, p2] = IC.people(d);
    const doors = h("button", { class: "dz-doors", type: "button", "aria-label": T.tapHandles },
      h("div", { class: "dz-beyond" }, IC.img(NA.chandelier(), { class: "chand" })),
      door("l"), door("r"));
    const scene = h("div", { class: "dz-scene" },
      h("div", { class: "dz-lintel" }, h("p", { class: "dz-lintel-names" }, p1.name, h("i", null, "&"), p2.name)),
      doors, h("p", { class: "na-hint" }, T.tapHandles));
    let done = false;
    doors.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 1500);
      setTimeout(() => { open(); IC.fx.rain({ count: 60, duration: 5000, kinds: ["petal"], colors: ["#9e2a3c", "#e9a3ad", "#fffdf8", "#f3e9da"] }); }, 1900);
      setTimeout(() => scene.classList.add("gone"), 2700);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    const cover = d.photos[d.coverIndex] || d.photos[0];
    return h("section", { class: "na-hero dz-hero" },
      h("div", { class: "dz-wall", "aria-hidden": "true" }),
      h("div", { class: "dz-arch" },
        IC.img(NA.chandelier(), { class: "chand" }),
        h("div", { class: "dz-copy" }, NA.pages(NA.couplePages(d, { verse: "mercy" }), { interval: 4600 })),
        cover ? h("figure", { class: "dz-photo" }, h("img", { src: cover.src, alt: cover.caption || "", decoding: "async" })) : null),
      roses("r-tl"), roses("r-br"),
      candela("c-l"), candela("c-r"),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span")));
  }

  // ------------------------------------------------------------ save the date: light the candles
  function saveTheDate(d) {
    const L = IC.L(d), T = NA.t(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const box = h("div", { class: "dz-std" },
      h("button", { class: "dz-light l", type: "button", "aria-label": T.tapCandle }, candela("")),
      h("div", { class: "dz-std-card" },
        h("p", { class: "date-label" }, L.saveDate),
        h("p", { class: "date-week" }, dp.weekday),
        h("p", { class: "date-day" }, dp.day),
        h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null),
      h("button", { class: "dz-light r", type: "button", "aria-label": T.tapCandle }, candela("")));
    const hint = h("p", { class: "std-hint" }, T.tapCandle);
    box.querySelectorAll(".dz-light").forEach((b) => b.addEventListener("click", () => {
      if (box.classList.contains("lit")) return;
      box.classList.add("lit");
      hint.classList.add("gone");
      const r = box.getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 50, kinds: ["petal"], colors: ["#9e2a3c", "#e9a3ad", "#fffdf8"] });
    }));
    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      h("div", { class: "rv" }, box), hint,
      h("div", { class: "rv" }, IC.countdown(d)), h("div", { class: "rv" }, IC.calendar(d)));
  }

  function render(d, root) {
    const s = NA.sections(d, {
      map: { bg: "#f5f0e8", block: "#e7ddd0", park: "#dfe3d0", water: "#d9e2e4", route: "#6b1a2b", pin: "#6b1a2b" },
      receptionArt: () => [roses("rc-art rc-l"), roses("rc-art rc-r")],
      closingArt: () => h("div", { class: "dz-closing-art" }, candela(""), IC.img(NA.chandelier(), { class: "chand" }), candela("")),
    });
    root.append(...[hero(d), saveTheDate(d), s.festivities, s.story, s.reception, s.location, s.closing].filter(Boolean));
  }

  IC.boot({ id: "darwaza", intro, render });
})();
