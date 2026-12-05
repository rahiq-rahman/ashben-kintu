/* Emerald Nikah — emerald & gold, Mughal arch doors, glowing lantern reveal. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const LANTERN_SRC = `<svg viewBox="0 0 120 230" aria-hidden="true">
    <defs>
      <linearGradient id="lg-gold" x1="0" x2="1"><stop offset="0" stop-color="#8f6b22"/><stop offset=".5" stop-color="#f4e2a8"/><stop offset="1" stop-color="#8f6b22"/></linearGradient>
      <radialGradient id="lg-glow" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#fff7d1"/><stop offset=".5" stop-color="#ffd46b"/><stop offset="1" stop-color="#e09a00"/></radialGradient>
    </defs>
    <line x1="60" y1="0" x2="60" y2="30" stroke="url(#lg-gold)" stroke-width="2"/>
    <circle cx="60" cy="34" r="6" fill="none" stroke="url(#lg-gold)" stroke-width="3"/>
    <path d="M40 58 Q60 30 80 58 Z" fill="url(#lg-gold)"/>
    <rect x="34" y="58" width="52" height="8" rx="2" fill="url(#lg-gold)"/>
    <path class="panes" d="M38 66 H82 L92 110 L82 160 H38 L28 110 Z" fill="#123d33"/>
    <g fill="none" stroke="url(#lg-gold)" stroke-width="2.5">
      <path d="M38 66 H82 L92 110 L82 160 H38 L28 110 Z"/>
      <path d="M60 66 V160 M28 110 H92"/>
      <path d="M44 80 q16 -14 32 0 M44 145 q16 14 32 0" stroke-width="1.5"/>
    </g>
    <g class="flame"><path d="M60 92 c 8 10 10 16 10 21 a 10 10 0 0 1 -20 0 c 0 -5 3 -10 10 -21z" fill="#fff3c0"/></g>
    <rect x="34" y="160" width="52" height="8" rx="2" fill="url(#lg-gold)"/>
    <path d="M42 168 L60 196 L78 168 Z" fill="url(#lg-gold)"/>
    <line x1="60" y1="196" x2="60" y2="222" stroke="url(#lg-gold)" stroke-width="2"/>
    <circle cx="60" cy="225" r="4" fill="url(#lg-gold)"/>
  </svg>`;

  const STAR = '<svg viewBox="0 0 100 100"><path d="M50 4 61 30 89 22 76 48 96 70 68 72 66 98 50 78 34 98 32 72 4 70 24 48 11 22 39 30Z" fill="none" stroke="#c9a34e" stroke-width="2"/></svg>';

  let lid = 0;
  const lantern = (cls = "") => {
    const n = "l" + ++lid;
    return h("div", { class: `lantern ${cls}`, svg: LANTERN_SRC.replace(/lg-gold/g, n + "g").replace(/lg-glow/g, n + "w") });
  };

  // ------------------------------------------------------------ intro: arch doors
  function intro(d, open) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const door = (side) => h("div", { class: `door ${side}` }, h("div", { class: "door-panel" }, h("span", { class: "knob" })));
    const gate = h("button", { class: "gate", type: "button", "aria-label": L.tapDoors },
      h("div", { class: "gate-light" },
        h("p", { class: "gl-names" }, p1.name, h("i", null, "&"), p2.name)
      ),
      door("left"), door("right")
    );
    const scene = h("div", { class: "door-scene" },
      h("div", { class: "stars", "aria-hidden": "true" }, Array.from({ length: 30 }, (_, i) => h("i", { style: { "--i": i, left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%` } }))),
      lantern("hang l1"), lantern("hang l2"),
      d.emblem === "bismillah" ? IC.emblem(d, "gate-emblem") : null,
      h("div", { class: "arch-wrap" }, gate),
      h("p", { class: "hint" }, L.tapDoors)
    );
    let done = false;
    gate.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 1000);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 45, kinds: ["petal", "confetti"], colors: ["#f4e2a8", "#c9a34e", "#ffffff", "#e9d8a6"] });
      }, 1500);
      setTimeout(() => scene.classList.add("gone"), 2200);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const n1 = h("h1", { class: "name" });
    const n2 = h("h1", { class: "name" });
    const t = IC.type(n1, p1.name || "", { delay: 500, speed: 60 });
    IC.type(n2, p2.name || "", { delay: t + 250, speed: 60 });
    return h("section", { class: "hero" },
      h("div", { class: "stars anim", "aria-hidden": "true" }, Array.from({ length: 24 }, (_, i) => h("i", { style: { "--i": i, left: `${(i * 41) % 100}%`, top: `${(i * 29) % 100}%` } }))),
      lantern("hang h1 anim"), lantern("hang h2 anim"),
      h("div", { class: "m-arch" },
        d.cover ? h("div", { class: "m-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "m-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          n1,
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("div", { class: "crescent", "aria-hidden": "true" }),
          n2,
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        )
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  // ------------------------------------------------------------ lantern reveal
  function saveTheDate(d) {
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const lamp = h("button", { class: "lamp-btn", type: "button", "aria-label": L.lanternHint }, lantern("big"));
    const card = h("div", { class: "date-arch", "aria-live": "polite" },
      h("p", { class: "da-label" }, L.saveDate),
      h("p", { class: "da-week" }, dp.weekday),
      h("p", { class: "da-day" }, dp.day),
      h("p", { class: "da-month" }, `${dp.month} ${dp.year}`),
      d.wedding.time ? h("p", { class: "da-time" }, IC.fmtTime(d.wedding.time, d)) : null
    );
    const hint = h("p", { class: "lamp-hint" }, L.lanternHint);
    const wrap = h("div", { class: "lamp-wrap" }, h("div", { class: "rays", "aria-hidden": "true" }), lamp, card);
    lamp.addEventListener("click", () => {
      if (wrap.classList.contains("lit")) return;
      wrap.classList.add("lit");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = lamp.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 80, kinds: ["confetti", "petal"], colors: ["#f4e2a8", "#c9a34e", "#ffffff", "#ffd46b"] });
      }, 300);
    });
    return h("section", { class: "sec std dark" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, wrap),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("div", { class: "star-mark", svg: STAR, "aria-hidden": "true" }),
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events arched" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("div", { class: "star-mark", svg: STAR, "aria-hidden": "true" }),
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "arched")), { variant: "photos", spread: 0.58, tilt: 32 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      lantern("rc-l l"), lantern("rc-l r"),
      h("div", { class: "rc-stars", "aria-hidden": "true" }, Array.from({ length: 12 }, (_, i) => h("i", { style: { "--i": i, left: `${(i * 31) % 100}%`, top: `${(i * 47) % 100}%` } }))),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title gold-text" }, L.reception),
      r.date ? h("p", { class: "rc-date" }, IC.fmtDate(r.date, d)) : null,
      r.time ? h("p", { class: "rc-time" }, IC.fmtTime(r.time, d)) : null,
      r.place ? h("p", { class: "rc-place" }, r.place) : null,
      r.dress ? h("p", { class: "rc-dress" }, `${L.dress}: ${r.dress}`) : null
    );
    IC.onShow(card, () => card.classList.add("bloomed"));
    return h("section", { class: "sec" }, h("div", { class: "rv" }, card));
  }

  function locationSec(d) {
    if (!d.wedding.venue && !d.wedding.address && !d.wedding.mapsUrl) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.location),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f4efe1", block: "#e4dcc4", park: "#c9dcc0", water: "#b7d3cf", route: "#0f4c3a", pin: "#0f4c3a" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing dark" },
      h("div", { class: "crescent big rv", "aria-hidden": "true" }),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  // Lanterns sway with scroll speed
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => { target = Math.max(-10, Math.min(10, v * 0.45)); if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    swing += (target - swing) * 0.12; target *= 0.9;
    document.documentElement.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "emerald-nikah", intro, render });
})();
