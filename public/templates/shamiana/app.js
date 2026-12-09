/* Shamiana — a striped wedding canopy: pull the rope to part the curtains,
   tuberose strings beside the stage, fairy lights the guest switches on.
 *
 * Real-photo slots (optional). Drop these into  templates/shamiana/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn/procedural version, so nothing breaks.
 *   paper.jpg      ivory card stock or cotton paper (backdrop card, page background)
 *   gold-foil.jpg  gold leaf foil texture (frames and gold lettering)
 * The canopy itself stays drawn so every colourway (Maroon, Royal Blue) still works.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const OWN = {
    en: { pull: "Pull the rope to open", lights: "Tap to switch on the lights" },
    bn: { pull: "খুলতে দড়িটি টানুন", lights: "আলো জ্বালাতে ট্যাপ করুন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  // Tuberose, jasmine and a few saffron petals, no confetti.
  const PETALS = ["#ffffff", "#fbf3dd", "#f2d7a0", "#e8a23a"];
  let uid = 0;

  /** A sagging string of fairy lights: twisted wire, brass caps, glass bulbs with a filament. */
  function lights(n = 13, cls = "") {
    const w = 400, sag = 34, g = "fl" + ++uid;
    const pts = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return [t * w, 8 + 4 * sag * t * (1 - t)];
    });
    let s = `<svg viewBox="0 0 ${w} ${sag + 30}" preserveAspectRatio="none" aria-hidden="true"><defs>
        <radialGradient id="${g}o" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".4" stop-color="#e9e4d6" stop-opacity=".55"/><stop offset="1" stop-color="#8f8670" stop-opacity=".55"/></radialGradient>
        <radialGradient id="${g}n" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fffdf0"/><stop offset=".45" stop-color="#ffe9a6"/><stop offset="1" stop-color="#f3b54a"/></radialGradient>
        <linearGradient id="${g}c" x1="0" x2="1"><stop offset="0" stop-color="#5c4413"/><stop offset=".4" stop-color="#d8b765"/><stop offset="1" stop-color="#6e531c"/></linearGradient>
      </defs>
      <path d="M0 6 Q ${w / 2} ${sag * 2 + 6} ${w} 6" fill="none" stroke="#1f2a1c" stroke-width="1.4"/>
      <path d="M0 6 Q ${w / 2} ${sag * 2 + 6} ${w} 6" fill="none" stroke="#4d5a3e" stroke-width=".6" stroke-dasharray="2 2"/>`;
    pts.forEach(([x, y], i) => {
      s += `<g class="bulb" style="--i:${i}">
        <rect x="${x - 2.1}" y="${y - 4}" width="4.2" height="5.4" rx="1" fill="url(#${g}c)"/>
        <ellipse class="glass" cx="${x}" cy="${y + 6.4}" rx="4" ry="5" fill="url(#${g}o)"/>
        <ellipse class="glow" cx="${x}" cy="${y + 6.4}" rx="4" ry="5" fill="url(#${g}n)"/>
        <path d="M${x - 1.2} ${y + 2}v3.4l1.2 1.6 1.2-1.6V${y + 2}" fill="none" stroke="#7a6a48" stroke-width=".5"/>
        <ellipse cx="${x - 1.4}" cy="${y + 4.4}" rx=".9" ry="1.6" fill="#fff" opacity=".7"/></g>`;
    });
    return h("div", { class: `lights ${cls}`, svg: s + "</svg>" });
  }

  /** Vertical strings of tuberose (rajanigandha) florets, as hung beside a wedding stage. */
  const tuberose = (count, cls) =>
    h("div", { class: `tuberose ${cls}`, "aria-hidden": "true" }, Array.from({ length: count }, (_, i) => h("i", { style: { "--i": i } })));

  // Gold ornament between two rules: a paisley pair around a small flower. Static.
  const foilDef = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a5a12"/><stop offset=".28" stop-color="#f1cf7e"/><stop offset=".45" stop-color="#c0821f"/>
      <stop offset=".62" stop-color="#fbe2a6"/><stop offset=".8" stop-color="#b07418"/><stop offset="1" stop-color="#7a4e10"/></linearGradient>`;
  const ORN = () => {
    const f = "or" + ++uid;
    return `<svg viewBox="0 0 220 34" aria-hidden="true"><defs>${foilDef(f)}</defs>
      <g fill="url(#${f})"><rect x="6" y="16.3" width="70" height="1.4"/><rect x="144" y="16.3" width="70" height="1.4"/></g>
      <g fill="url(#${f})">
        <path d="M80 17c0-7 7-11 13-8 4 2 5 7 1 9-3 1-5-1-4-3-4 1-4 6 1 8-6 2-11-1-11-6z"/>
        <path d="M140 17c0-7-7-11-13-8-4 2-5 7-1 9 3 1 5-1 4-3 4 1 4 6-1 8 6 2 11-1 11-6z"/>
        <path d="M110 6c3 4 3 8 0 11-3-3-3-7 0-11zM110 28c3-4 3-8 0-11-3 3-3 7 0 11zM99 17c4-3 8-3 11 0-3 3-7 3-11 0zM121 17c-4-3-8-3-11 0 3 3 7 3 11 0z"/>
        <circle cx="110" cy="17" r="2"/></g></svg>`;
  };
  const ornament = (cls = "") => h("div", { class: `ornament ${cls}`, svg: ORN(), "aria-hidden": "true" });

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
        document.dispatchEvent(new Event("sh:open"));
        IC.fx.rain({ count: 28, kinds: ["petal"], colors: PETALS });
      }, 1700);
      setTimeout(() => scene.classList.add("gone"), 2400);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const sec = h("section", { class: "hero" },
      h("div", { class: "valance", "aria-hidden": "true" }),
      lights(13, "hero-lights anim on"),
      tuberose(4, "l anim"), tuberose(4, "r anim"),
      h("div", { class: "backdrop foil-frame" },
        d.cover ? h("div", { class: "bd-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "bd-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          h("h1", { class: "name n1" }, p1.name || ""),
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("p", { class: "amp" }, "&"),
          h("h1", { class: "name n2" }, p2.name || ""),
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          ornament("bd-orn rv d3"),
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        )
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
    // Names come into focus once the curtains part, instead of typing out.
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("sh:open", reveal, { once: true });
    // Also covers ?open links and the builder preview, where the intro is skipped (core marks body.opened).
    const whenOpen = () => (document.body.classList.contains("opened") ? reveal() : setTimeout(whenOpen, 250));
    IC.onShow(sec, whenOpen);
    return sec;
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const btn = h("button", { class: "switch-btn", type: "button", "aria-label": O.lights },
      lights(11, "std-lights"),
      h("div", { class: "std-card foil-frame" },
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
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.35, { count: 30, kinds: ["petal"], colors: PETALS });
      }, 350);
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      ornament("rv"),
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
      ornament("rv"),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      ornament("rv"),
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
      h("h2", { class: "rc-title foil-text" }, L.reception),
      ornament("rc-orn"),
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
      ornament("rv"),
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
      ornament("rv d2"),
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "shamiana", intro, render });
})();
