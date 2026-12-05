/* Jharokha — a rose-sandstone haveli front. The lattice shutters of three
   overhanging windows open one by one; a bamboo chik blind rolls up to show the date. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const OWN = {
    en: { open: "Tap the windows to open them", blind: "Tap to roll up the blind" },
    bn: { open: "জানালাগুলো খুলতে ট্যাপ করুন", blind: "পর্দা গুটাতে ট্যাপ করুন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  /** One jharokha: a cusped arch under a stone eave, on carved brackets, with two lattice shutters. */
  const windowEl = (cls, inner) =>
    h("span", { class: `jh-window ${cls}` },
      h("span", { class: "eave" }),
      h("span", { class: "opening" },
        h("span", { class: "glow" }, inner),
        h("span", { class: "shutter l" }), h("span", { class: "shutter r" })),
      h("span", { class: "sill" }, h("i"), h("i")));

  // ------------------------------------------------------------ intro: the haveli front
  function intro(d, open) {
    const O = own(d);
    const [p1, p2] = IC.people(d);
    const facade = h("button", { class: "facade", type: "button", "aria-label": O.open },
      windowEl("side w1", h("span", { class: "lamp" })),
      windowEl("main", h("span", { class: "jh-names" }, p1.name, h("i", null, "&"), p2.name)),
      windowEl("side w3", h("span", { class: "lamp" }))
    );
    const scene = h("div", { class: "jh-scene" },
      h("div", { class: "cornice", "aria-hidden": "true" }),
      d.emblem === "bismillah" ? IC.emblem(d, "jh-emblem") : null,
      facade,
      h("div", { class: "plinth", "aria-hidden": "true" }),
      h("p", { class: "hint" }, O.open)
    );
    let done = false;
    facade.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("open-1");
      setTimeout(() => scene.classList.add("open-2"), 450);
      setTimeout(() => scene.classList.add("open-3"), 900);
      setTimeout(() => scene.classList.add("zoom"), 2000);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 50, kinds: ["petal"], colors: ["#f3c7b4", "#e8a58c", "#fff4e8", "#d4a24c"] });
      }, 2400);
      setTimeout(() => scene.classList.add("gone"), 3000);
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
      h("div", { class: "cornice", "aria-hidden": "true" }),
      h("div", { class: "arch-outline" }, h("div", { class: "arch-frame" },
        d.cover ? h("div", { class: "af-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "af-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          n1,
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("p", { class: "amp" }, "&"),
          n2,
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        )
      )),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const btn = h("button", { class: "chik-btn", type: "button", "aria-label": O.blind },
      h("span", { class: "eave" }),
      h("span", { class: "chik-window" },
        h("span", { class: "chik-date" },
          h("span", { class: "cd-label" }, L.saveDate),
          h("span", { class: "cd-week" }, dp.weekday),
          h("span", { class: "cd-day" }, dp.day),
          h("span", { class: "cd-month" }, `${dp.month} ${dp.year}`),
          d.wedding.time ? h("span", { class: "cd-time" }, IC.fmtTime(d.wedding.time, d)) : null),
        h("span", { class: "chik" }, h("span", { class: "chik-roll" }), h("span", { class: "chik-cord" }))),
      h("span", { class: "sill" }, h("i"), h("i"))
    );
    const hint = h("p", { class: "chik-hint" }, O.blind);
    btn.addEventListener("click", () => {
      if (btn.classList.contains("up")) return;
      btn.classList.add("up");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = btn.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 70, kinds: ["petal", "confetti"], colors: ["#f3c7b4", "#d4a24c", "#fff4e8", "#1f6f6b"] });
      }, 900);
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "carved-rule rv" }),
      h("div", { class: "rv" }, btn),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec stone" },
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "carved-rule rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events cusped" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "carved-rule rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "cusped")), { variant: "photos", spread: 0.56, tilt: 30 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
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
      h("div", { class: "carved-rule rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f8efe6", block: "#ead7c8", park: "#d6e3d4", water: "#bdd8d6", route: "#5c2a1f", pin: "#1f6f6b" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      h("div", { class: "closing-arch rv", "aria-hidden": "true" }),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "jharokha", intro, render });
})();
