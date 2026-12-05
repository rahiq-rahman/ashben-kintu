/* Shamiana — a striped wedding canopy: pull the rope to part the curtains,
   tuberose strings beside the stage, fairy lights the guest switches on. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const OWN = {
    en: { pull: "Pull the rope to open", lights: "Tap to switch on the lights" },
    bn: { pull: "খুলতে দড়িটি টানুন", lights: "আলো জ্বালাতে ট্যাপ করুন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  /** A sagging string of fairy lights (SVG). `n` bulbs, drawn across `w`. */
  function lights(n = 13, cls = "") {
    const w = 400, sag = 34;
    const pts = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return [t * w, 8 + 4 * sag * t * (1 - t)];
    });
    let s = `<svg viewBox="0 0 ${w} ${sag + 30}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q ${w / 2} ${sag * 2 + 6} ${w} 6" fill="none" stroke="#3b2a1a" stroke-width="1.2"/>`;
    pts.forEach(([x, y], i) => {
      s += `<g class="bulb" style="--i:${i}"><rect x="${x - 2}" y="${y - 4}" width="4" height="5" fill="#5b4630"/><circle cx="${x}" cy="${y + 6}" r="4.6"/></g>`;
    });
    return h("div", { class: `lights ${cls}`, svg: s + "</svg>" });
  }

  /** Vertical strings of tuberose (rajanigandha) flowers, as hung beside a wedding stage. */
  const tuberose = (count, cls) =>
    h("div", { class: `tuberose ${cls}`, "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => h("i", { style: { "--i": i } })));

  // ------------------------------------------------------------ intro: the canopy curtains
  function intro(d, open) {
    const L = labels(d), O = own(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const curtains = h("button", { class: "curtains", type: "button", "aria-label": O.pull },
      h("span", { class: "curtain left" }), h("span", { class: "curtain right" }),
      h("span", { class: "rope", "aria-hidden": "true" }, h("i"), h("b"))
    );
    const scene = h("div", { class: "sh-scene" },
      h("div", { class: "stage" },
        tuberose(5, "l"), tuberose(5, "r"),
        h("div", { class: "stage-inner" },
          IC.emblem(d, "stage-emblem"),
          h("p", { class: "stage-names" }, p1.name, h("i", null, "&"), p2.name),
          dp ? h("p", { class: "stage-date" }, `${dp.day} ${dp.month} ${dp.year}`) : null
        )
      ),
      curtains,
      h("div", { class: "valance", "aria-hidden": "true" }),
      lights(15, "top"),
      h("p", { class: "hint" }, O.pull)
    );
    let done = false;
    curtains.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("lit"), 500);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 50, kinds: ["petal"], colors: ["#ffffff", "#fbf3dd", "#f2d7a0", "#e8a23a"] });
      }, 1700);
      setTimeout(() => scene.classList.add("gone"), 2400);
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
      h("div", { class: "valance", "aria-hidden": "true" }),
      lights(13, "hero-lights anim on"),
      tuberose(4, "l anim"), tuberose(4, "r anim"),
      h("div", { class: "backdrop" },
        d.cover ? h("div", { class: "bd-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "bd-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          n1,
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("p", { class: "amp" }, "&"),
          n2,
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        )
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const btn = h("button", { class: "switch-btn", type: "button", "aria-label": O.lights },
      lights(11, "std-lights"),
      h("div", { class: "std-card" },
        h("p", { class: "std-label" }, L.saveDate),
        h("p", { class: "std-week" }, dp.weekday),
        h("p", { class: "std-day" }, dp.day),
        h("p", { class: "std-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "std-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "std-venue" }, d.wedding.venue) : null
      )
    );
    const hint = h("p", { class: "std-hint" }, O.lights);
    btn.addEventListener("click", () => {
      if (btn.classList.contains("on")) return;
      btn.classList.add("on");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = btn.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.35, { count: 70, kinds: ["confetti", "petal"], colors: ["#fff4c7", "#e8a23a", "#ffffff", "#c8536b"] });
      }, 350);
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, btn),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec striped" },
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "scalloped")), { variant: "photos", spread: 0.56, tilt: 30 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      h("div", { class: "valance small", "aria-hidden": "true" }),
      lights(9, "rc-lights"),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title" }, L.reception),
      r.date ? h("p", { class: "rc-date" }, IC.fmtDate(r.date, d)) : null,
      r.time ? h("p", { class: "rc-time" }, IC.fmtTime(r.time, d)) : null,
      r.place ? h("p", { class: "rc-place" }, r.place) : null,
      r.dress ? h("p", { class: "rc-dress" }, `${L.dress}: ${r.dress}`) : null
    );
    IC.onShow(card, () => card.classList.add("on"));
    return h("section", { class: "sec" }, h("div", { class: "rv" }, card));
  }

  function locationSec(d) {
    if (!d.wedding.venue && !d.wedding.address && !d.wedding.mapsUrl) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.location),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f6efe0", block: "#e6dcc6", park: "#cfe0cf", water: "#b9d9da", route: "#0b4a4e", pin: "#c8536b" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      lights(11, "closing-lights anim on"),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "shamiana", intro, render });
})();
