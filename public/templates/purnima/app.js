/* Purnima — a full-moon night garden. Clouds part and the moon rises over tuberose;
   the date appears in the moon's reflection on a pond of floating candles. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const OWN = {
    en: { open: "Tap the moon", water: "Tap the moon on the water" },
    bn: { open: "চাঁদে ট্যাপ করুন", water: "জলে চাঁদের ছায়ায় ট্যাপ করুন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  const stars = (n, cls = "") => h("div", { class: `stars ${cls}`, "aria-hidden": "true" },
    Array.from({ length: n }, (_, i) => h("i", { style: { "--i": i, left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%` } })));

  /** Tuberose (rajanigandha) stems: tall stalks of small white buds with a pair of leaves. */
  const garden = (cls = "") => h("div", { class: `garden ${cls}`, "aria-hidden": "true" },
    Array.from({ length: 9 }, (_, i) => h("span", { class: "stem", style: { "--i": i, "--h": `${46 + ((i * 29) % 40)}%` } }, h("b"), h("i"))));

  const cloud = (cls) => h("span", { class: `cloud ${cls}`, "aria-hidden": "true" });

  // ------------------------------------------------------------ intro: clouds part
  function intro(d, open) {
    const O = own(d);
    const [p1, p2] = IC.people(d);
    const moonBtn = h("button", { class: "moon-btn", type: "button", "aria-label": O.open },
      h("span", { class: "moon" }), cloud("c1"), cloud("c2"), cloud("c3"));
    const scene = h("div", { class: "pu-scene" },
      stars(36),
      moonBtn,
      h("p", { class: "pu-names" }, p1.name, h("i", null, "&"), p2.name),
      h("p", { class: "hint" }, O.open),
      garden("intro-garden")
    );
    let done = false;
    moonBtn.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("parting");
      setTimeout(() => scene.classList.add("risen"), 900);
      setTimeout(() => scene.classList.add("zoom"), 2400);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 40, kinds: ["petal"], colors: ["#ffffff", "#f6efd6", "#dfe6f5", "#e9d9a6"] });
      }, 2800);
      setTimeout(() => scene.classList.add("gone"), 3400);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const n1 = h("h1", { class: "name" });
    const n2 = h("h1", { class: "name" });
    const t = IC.type(n1, p1.name || "", { delay: 400, speed: 60 });
    IC.type(n2, p2.name || "", { delay: t + 250, speed: 60 });
    return h("section", { class: "hero" },
      stars(28, "anim"),
      h("div", { class: "hero-moon anim" }, d.cover ? h("img", { src: d.cover.src, alt: "" }) : null),
      h("div", { class: "hero-text" },
        IC.emblem(d, "rv"),
        h("p", { class: "together rv d1" }, L.together),
        n1,
        p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
        h("p", { class: "amp" }, "&"),
        n2,
        p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
        h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
      ),
      garden("hero-garden anim"),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const candles = Array.from({ length: 7 }, (_, i) =>
      h("span", { class: "fcandle", style: { "--i": i, left: `${[8, 22, 74, 88, 15, 81, 50][i]}%`, top: `${[30, 66, 26, 62, 84, 86, 92][i]}%` } }, h("b")));
    const pond = h("button", { class: "pond", type: "button", "aria-label": O.water },
      h("span", { class: "reflection" }),
      h("span", { class: "ripples" }, h("i"), h("i"), h("i")),
      ...candles,
      h("span", { class: "pond-date" },
        h("span", { class: "pd-label" }, L.saveDate),
        h("span", { class: "pd-week" }, dp.weekday),
        h("span", { class: "pd-day" }, dp.day),
        h("span", { class: "pd-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("span", { class: "pd-time" }, IC.fmtTime(d.wedding.time, d)) : null)
    );
    const hint = h("p", { class: "pond-hint" }, O.water);
    pond.addEventListener("click", () => {
      if (pond.classList.contains("stirred")) return;
      pond.classList.add("stirred");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = pond.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 50, kinds: ["petal"], colors: ["#ffffff", "#f6efd6", "#e9d9a6"] });
      }, 900);
    });
    return h("section", { class: "sec std" },
      h("div", { class: "small-moon rv", "aria-hidden": "true" }),
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, pond),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events moonlit" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "moonlit")), { variant: "photos", spread: 0.56, tilt: 30 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      stars(14),
      h("div", { class: "rc-moon", "aria-hidden": "true" }),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title" }, L.reception),
      r.date ? h("p", { class: "rc-date" }, IC.fmtDate(r.date, d)) : null,
      r.time ? h("p", { class: "rc-time" }, IC.fmtTime(r.time, d)) : null,
      r.place ? h("p", { class: "rc-place" }, r.place) : null,
      r.dress ? h("p", { class: "rc-dress" }, `${L.dress}: ${r.dress}`) : null
    );
    return h("section", { class: "sec" }, h("div", { class: "rv" }, card));
  }

  function locationSec(d) {
    if (!d.wedding.venue && !d.wedding.address && !d.wedding.mapsUrl) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.location),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#1c2650", block: "#27336a", park: "#1f4a45", water: "#2b4a86", route: "#e9d9a6", pin: "#f6efd6" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      stars(20),
      h("div", { class: "small-moon big rv", "aria-hidden": "true" }),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b),
      garden("closing-garden")
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "purnima", intro, render });
})();
