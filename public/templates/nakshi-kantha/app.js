/* Nakshi Kantha — a folded, hand-stitched quilt that opens flap by flap.
   Running stitches in indigo, red and turmeric; shapla, fish, paisley and boat motifs. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const OWN = {
    en: { unfold: "Tap the kantha to unfold it", stitch: "Tap to stitch the date" },
    bn: { unfold: "কাঁথাটি খুলতে ট্যাপ করুন", stitch: "তারিখ সেলাই করতে ট্যাপ করুন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  // Motifs drawn as running stitches (dashed strokes), the way kantha is embroidered.
  const st = (c, w = 2.2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="4 3" stroke-linecap="round" stroke-linejoin="round"`;
  const MOTIF = {
    shapla: (c = "#b8322a", c2 = "#1e2b63") => `<svg viewBox="0 0 100 100" aria-hidden="true">
      ${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 50 C 42 36 44 18 50 8 C 56 18 58 36 50 50Z" ${st(c)}/>`).join("")}
      <circle cx="50" cy="50" r="8" ${st(c2)}/><circle cx="50" cy="50" r="2.5" fill="${c2}"/></svg>`,
    fish: (c = "#1e2b63", c2 = "#e3a21b") => `<svg viewBox="0 0 120 60" aria-hidden="true">
      <path d="M10 30 C 30 6 70 6 92 30 C 70 54 30 54 10 30Z" ${st(c)}/><path d="M92 30 L112 14 L108 30 L112 46Z" ${st(c)}/>
      <circle cx="28" cy="27" r="3" fill="${c}"/>${[40, 52, 64, 76].map((x) => `<path d="M${x} 18 q 6 12 0 24" ${st(c2, 1.8)}/>`).join("")}</svg>`,
    paisley: (c = "#3f7a3a", c2 = "#b8322a") => `<svg viewBox="0 0 80 110" aria-hidden="true">
      <path d="M40 100 C 8 92 6 52 26 32 C 40 18 60 14 64 4 C 76 30 74 70 56 88 C 52 92 46 98 40 100Z" ${st(c)}/>
      <path d="M40 86 C 22 80 22 56 34 44 C 44 34 54 32 58 24 C 64 44 60 64 50 76Z" ${st(c2, 1.8)}/><circle cx="42" cy="64" r="5" ${st(c, 1.8)}/></svg>`,
    boat: (c = "#1e2b63", c2 = "#b8322a") => `<svg viewBox="0 0 140 90" aria-hidden="true">
      <path d="M10 56 C 40 74 100 74 130 56 L 120 50 C 96 60 44 60 20 50Z" ${st(c)}/><path d="M70 54 V 10" ${st(c)}/>
      <path d="M72 12 C 96 20 104 36 104 50 L 72 50Z" ${st(c2)}/><path d="M6 80 q 10 -6 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0" ${st("#3f7a3a", 1.6)}/></svg>`,
  };
  const motif = (name, cls, ...colors) => h("div", { class: `motif ${cls || ""}`, svg: MOTIF[name](...colors) });

  // ------------------------------------------------------------ intro: the folded kantha
  function intro(d, open) {
    const O = own(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const flap = (side, m) => h("span", { class: `flap ${side}` }, h("span", { class: "flap-cloth" }, motif(m, "flap-motif")));
    const quilt = h("button", { class: "quilt", type: "button", "aria-label": O.unfold },
      h("span", { class: "face" },
        motif("shapla", "face-motif"),
        h("span", { class: "face-names" }, p1.name, h("i", null, "&"), p2.name),
        dp ? h("span", { class: "face-date" }, `${dp.day} ${dp.month} ${dp.year}`) : null
      ),
      flap("b", "boat"), flap("t", "fish"), flap("r", "paisley"), flap("l", "paisley")
    );
    const scene = h("div", { class: "kt-scene" },
      motif("fish", "drift f1"), motif("paisley", "drift f2"), motif("shapla", "drift f3"),
      h("div", { class: "quilt-wrap" }, quilt),
      h("p", { class: "hint" }, O.unfold)
    );
    let done = false;
    quilt.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("step1");
      setTimeout(() => scene.classList.add("step2"), 650);
      setTimeout(() => scene.classList.add("zoom"), 1500);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 50, kinds: ["marigold", "petal"], colors: ["#e3a21b", "#f2c14e", "#b8322a", "#ffffff"] });
      }, 1900);
      setTimeout(() => scene.classList.add("gone"), 2500);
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
      h("div", { class: "hero-cloth" },
        motif("fish", "corner c-tl"), motif("fish", "corner c-br"), motif("paisley", "corner c-tr"), motif("paisley", "corner c-bl"),
        d.cover ? h("div", { class: "hero-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "hero-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          n1,
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          motif("shapla", "amp-motif"),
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
    // The border is a dashed "stitch" line revealed by an animated mask, as if being sewn.
    const frame = `<svg class="stitch-frame" viewBox="0 0 300 380" preserveAspectRatio="none" aria-hidden="true">
      <defs><mask id="kt-sew"><rect x="10" y="10" width="280" height="360" rx="18" fill="none" stroke="#fff" stroke-width="8" pathLength="100" class="sew"/></mask></defs>
      <rect x="10" y="10" width="280" height="360" rx="18" fill="none" stroke="#b8322a" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" mask="url(#kt-sew)"/>
      <rect x="22" y="22" width="256" height="336" rx="12" fill="none" stroke="#1e2b63" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" mask="url(#kt-sew)"/></svg>`;
    const btn = h("button", { class: "sew-btn", type: "button", "aria-label": O.stitch },
      h("span", { class: "frame-holder", svg: frame }),
      h("span", { class: "needle", "aria-hidden": "true" }),
      h("span", { class: "sew-content" },
        h("span", { class: "sew-label" }, L.saveDate),
        h("span", { class: "sew-week" }, dp.weekday),
        h("span", { class: "sew-day" }, dp.day),
        h("span", { class: "sew-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("span", { class: "sew-time" }, IC.fmtTime(d.wedding.time, d)) : null
      )
    );
    const hint = h("p", { class: "sew-hint" }, O.stitch);
    btn.addEventListener("click", () => {
      if (btn.classList.contains("sewn")) return;
      btn.classList.add("sewn");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = btn.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 70, kinds: ["marigold", "confetti"], colors: ["#e3a21b", "#b8322a", "#1e2b63", "#3f7a3a"] });
      }, 1500);
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "stitch-rule rv" }),
      h("div", { class: "rv" }, btn),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec band" },
      motif("boat", "sec-motif rv"),
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "stitch-rule rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events stitched" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      motif("shapla", "sec-motif rv"),
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "stitch-rule rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "patch")), { variant: "photos", spread: 0.56, tilt: 30 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      motif("paisley", "rc-m l", "#e3a21b", "#f7f0e1"), motif("paisley", "rc-m r", "#e3a21b", "#f7f0e1"),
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
      h("div", { class: "stitch-rule rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f7f0e1", block: "#e9dfc9", park: "#d3e2c6", water: "#c4d3e6", route: "#b8322a", pin: "#1e2b63" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      motif("boat", "closing-boat rv", "#f7f0e1", "#e3a21b"),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "nakshi-kantha", intro, render });
})();
