/* Candle Wish — a birthday invitation for one person. Blow out the candles to open,
   pop a balloon for the date, a letter, six flip-over memories, wishes from family.
 *
 * Real-photo slots (optional). Drop these into  templates/candle-wish/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn/procedural version, so nothing breaks.
 *   paper.jpg   warm off-white paper or card stock (page background, letter, cards)
 *   kraft.jpg   brown kraft paper (the band behind the party details)
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const num = (n, d) => (d.lang === "bn" ? Number(n).toLocaleString("bn-BD") : String(n));
  const OWN = {
    en: {
      blow: "Tap to blow out the candles",
      turning: (n, a) => (a ? `${n} is turning ${a}` : `It's ${n}'s birthday`),
      invite: "Come and celebrate with us!",
      balloon: "Tap the balloon",
      letter: (n) => `A letter for ${n}`,
      memories: "Little memories",
      memHint: "Tap a photo to turn it over",
      wishes: "Wishes from family",
      party: "The party",
      age: "years",
      turnsShort: (a) => `is turning ${a}!`,
    },
    bn: {
      blow: "মোমবাতি নেভাতে ট্যাপ করুন",
      turning: (n, a) => (a ? `${n} ${a} বছরে পা দিচ্ছে` : `আজ ${n}-এর জন্মদিন`),
      invite: "আমাদের সাথে আনন্দ করতে আসুন!",
      balloon: "বেলুনে ট্যাপ করুন",
      letter: (n) => `${n}-এর জন্য একটি চিঠি`,
      memories: "ছোট্ট স্মৃতিগুলো",
      memHint: "ছবি উল্টাতে ট্যাপ করুন",
      wishes: "পরিবারের শুভকামনা",
      party: "আয়োজন",
      age: "বছর",
      turnsShort: (a) => `${a} বছরে পা দিচ্ছে!`,
    },
  };
  const own = (d) => OWN[d.lang] || OWN.en;
  /** Paper flags on a sagging string: deeper in the middle. */
  const bunting = () => h("div", { class: "bunting", "aria-hidden": "true" },
    Array.from({ length: 11 }, (_, i) => h("i", { style: { "--i": i, "--y": `${Math.round((1 - ((i - 5) / 5) ** 2) * 14)}px` } })));
  const PARTY = ["#ff7a59", "#ffc94d", "#7ed6b2", "#8fb8ff", "#f49ac1", "#ffffff"];

  let uid = 0;

  // ------------------------------------------------------------ the cake, drawn
  // Two rounded tiers with cylindrical shading, glossy drips, sprinkles and pearls, on a stand.
  const CAKE_SVG = () => {
    const n = "ck" + ++uid;
    const sprinkles = (cx, cy, rx, ry, count, seed) => Array.from({ length: count }, (_, i) => {
      const a = ((i * 137.5 + seed) % 360) * Math.PI / 180, r = ((i * 53 + seed) % 100) / 100;
      const x = cx + Math.cos(a) * rx * Math.sqrt(r) * 0.92, y = cy + Math.sin(a) * ry * Math.sqrt(r) * 0.85;
      const c = ["#ff7a59", "#7ed6b2", "#8fb8ff", "#ffc94d", "#ffffff"][i % 5];
      return `<rect x="${(x - 2.6).toFixed(1)}" y="${(y - 0.9).toFixed(1)}" width="5.2" height="1.8" rx=".9" fill="${c}" transform="rotate(${(i * 71) % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }).join("");
    const pearls = (x0, x1, y, step, r) => Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i) =>
      `<circle cx="${x0 + i * step}" cy="${y}" r="${r}" fill="url(#${n}p)"/>`).join("");
    // a frosting edge that drips down the side
    const drips = (x0, x1, y, depthSeed, cream) => {
      let d = `M${x0} ${y}`;
      const w = x1 - x0, k = 9;
      for (let i = 0; i < k; i++) {
        const a = x0 + (w * i) / k, b = x0 + (w * (i + 1)) / k, m = (a + b) / 2, dep = 8 + ((i * depthSeed) % 5) * 4;
        d += `C${a + 2} ${y} ${m - 5} ${y + dep} ${m} ${y + dep}S${b - 2} ${y} ${b} ${y}`;
      }
      return `<path d="${d}V${y - 4}H${x0}Z" fill="${cream}"/>`;
    };
    return `<svg viewBox="0 0 240 230" aria-hidden="true"><defs>
        <linearGradient id="${n}a" x1="0" x2="1"><stop offset="0" stop-color="#d9553a"/><stop offset=".22" stop-color="#ff8a6c"/><stop offset=".42" stop-color="#ffa48b"/><stop offset=".75" stop-color="#f26d4f"/><stop offset="1" stop-color="#c9462d"/></linearGradient>
        <linearGradient id="${n}b" x1="0" x2="1"><stop offset="0" stop-color="#e6bfa6"/><stop offset=".25" stop-color="#fbe3d1"/><stop offset=".45" stop-color="#fff0e3"/><stop offset=".78" stop-color="#f2d2bc"/><stop offset="1" stop-color="#d9ad92"/></linearGradient>
        <linearGradient id="${n}c" x1="0" x2="1"><stop offset="0" stop-color="#f2e6d6"/><stop offset=".4" stop-color="#fffaf3"/><stop offset="1" stop-color="#eadbc8"/></linearGradient>
        <linearGradient id="${n}k" x1="0" x2="1"><stop offset="0" stop-color="#e07aa8"/><stop offset=".35" stop-color="#ffc2dc"/><stop offset="1" stop-color="#d46b9c"/></linearGradient>
        <radialGradient id="${n}p" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ffe7a0"/><stop offset="1" stop-color="#d9a21e"/></radialGradient>
        <linearGradient id="${n}s" x1="0" x2="1"><stop offset="0" stop-color="#cfc6bd"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".7" stop-color="#eee6dd"/><stop offset="1" stop-color="#bdb2a7"/></linearGradient>
        <radialGradient id="${n}h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="218" rx="96" ry="9" fill="url(#${n}h)"/>
      <!-- stand -->
      <path d="M100 214h40l-6-14h-28z" fill="url(#${n}s)"/>
      <ellipse cx="120" cy="200" rx="112" ry="11" fill="url(#${n}s)"/><ellipse cx="120" cy="197" rx="108" ry="9" fill="#fbf7f2"/>
      <!-- bottom tier -->
      <ellipse cx="120" cy="194" rx="92" ry="10" fill="#b8432c" opacity=".35"/>
      <path d="M28 124v68a92 10 0 0 0 184 0v-68z" fill="url(#${n}a)"/>
      <ellipse cx="120" cy="124" rx="92" ry="12" fill="url(#${n}c)"/>
      ${drips(28, 212, 124, 3, `url(#${n}c)`)}
      ${pearls(36, 204, 186, 12, 3.4)}
      ${sprinkles(120, 124, 88, 10, 20, 11)}
      <!-- top tier -->
      <ellipse cx="120" cy="122" rx="62" ry="8" fill="#9a6b55" opacity=".3"/>
      <path d="M58 70v50a62 8 0 0 0 124 0v-50z" fill="url(#${n}b)"/>
      <ellipse cx="120" cy="70" rx="62" ry="9" fill="url(#${n}k)"/>
      ${drips(58, 182, 70, 2, `url(#${n}k)`)}
      ${pearls(66, 176, 114, 11, 2.8)}
      <ellipse cx="96" cy="66" rx="22" ry="3" fill="#fff" opacity=".35"/>
      <path d="M40 132v48" stroke="#fff" stroke-opacity=".25" stroke-width="6" stroke-linecap="round"/>
    </svg>`;
  };

  // Candles: spiral-striped wax with a drip; a flame with a blue base, a white core and a halo.
  function cake(count) {
    return h("span", { class: "cake", "aria-hidden": "true" },
      h("span", { class: "cake-art", svg: CAKE_SVG() }),
      h("span", { class: "candles" }, Array.from({ length: count }, (_, i) =>
        h("span", { class: "candle", style: { "--i": i } },
          h("span", { class: "wick" }),
          h("span", { class: "flame" }, h("i")),
          h("span", { class: "smoke" }), h("span", { class: "smoke s2" }))))
    );
  }

  // Rosette sticker for the age: scalloped card with a stitched ring.
  const ROSETTE = () => {
    const n = "rs" + ++uid;
    const pts = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2, r = i % 2 ? 44 : 49;
      return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
    }).join(" ");
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
        <radialGradient id="${n}" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#ffe08a"/><stop offset=".6" stop-color="#ffc94d"/><stop offset="1" stop-color="#e9a821"/></radialGradient></defs>
      <polygon points="${pts}" fill="url(#${n})" stroke="#e0a11a" stroke-width=".6" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="#fff6dc" stroke-width="1.2" stroke-dasharray="2.4 2.4"/></svg>`;
  };

  // Latex balloon: a shaded body, a soft window highlight, a tied knot and a curled ribbon.
  const BALLOON = () => {
    const n = "bl" + ++uid;
    return `<svg viewBox="0 0 170 330" aria-hidden="true"><defs>
        <radialGradient id="${n}" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#ffb8a3"/><stop offset=".35" stop-color="#ff8a6c"/><stop offset=".75" stop-color="#ee6343"/><stop offset="1" stop-color="#b9432a"/></radialGradient>
        <radialGradient id="${n}r" cx=".7" cy=".8" r=".4"><stop offset="0" stop-color="#ffd6c8" stop-opacity=".55"/><stop offset="1" stop-color="#ffd6c8" stop-opacity="0"/></radialGradient></defs>
      <path d="M85 4C40 4 8 40 8 88c0 52 40 98 72 114h10c32-16 72-62 72-114C162 40 130 4 85 4z" fill="url(#${n})"/>
      <path d="M85 4C40 4 8 40 8 88c0 52 40 98 72 114h10c32-16 72-62 72-114C162 40 130 4 85 4z" fill="url(#${n}r)"/>
      <path d="M44 40c10-14 26-20 38-20-14 6-26 16-32 30-4 2-8-4-6-10z" fill="#fff" opacity=".55"/>
      <ellipse cx="46" cy="64" rx="4" ry="6" fill="#fff" opacity=".35" transform="rotate(25 46 64)"/>
      <path d="M78 202l7 4 7-4 2 9c-6 3-12 3-18 0z" fill="#c9482e"/>
      <path d="M85 212c-10 14 12 22 2 36s-14 20-2 34 10 22 0 44" fill="none" stroke="#7a6680" stroke-width="1.4" stroke-linecap="round" opacity=".7"/></svg>`;
  };

  // ------------------------------------------------------------ intro: the cake
  function intro(d, open) {
    const O = own(d);
    const c = d.celebrant;
    const count = Math.max(1, Math.min(7, c.age || 3));
    const btn = h("button", { class: "cake-btn", type: "button", "aria-label": O.blow }, cake(count));
    const scene = h("div", { class: "cw-scene" },
      bunting(),
      h("p", { class: "cw-title" }, O.turning(c.name || "…", c.age ? num(c.age, d) : "")),
      btn,
      h("p", { class: "hint" }, O.blow)
    );
    let done = false;
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("blown");
      setTimeout(() => {
        const r = btn.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 46, kinds: ["confetti"], colors: PARTY });
      }, 900);
      setTimeout(() => scene.classList.add("zoom"), 1700);
      setTimeout(() => { open(); document.dispatchEvent(new Event("cw:open")); IC.fx.rain({ count: 26, kinds: ["confetti"], colors: PARTY }); }, 2100);
      setTimeout(() => scene.classList.add("gone"), 2700);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  const sticker = (p, cls = "") => h("figure", { class: `sticker ${cls}` }, h("img", { src: p.src, alt: p.caption || "", loading: "lazy", decoding: "async" }));

  function hero(d) {
    const O = own(d);
    const c = d.celebrant;
    const sec = h("section", { class: "hero" },
      bunting(),
      d.cover ? sticker(d.cover, "hero-sticker") : null,
      h("div", { class: "hero-text" },
        IC.emblem(d, "rv"),
        c.age ? h("p", { class: "age-badge rv d1" }, h("span", { class: "rosette", svg: ROSETTE(), "aria-hidden": "true" }), h("b", null, num(c.age, d)), h("span", null, O.age)) : null,
        h("h1", { class: "name" }, c.name || ""),
        h("p", { class: "line rv d2" }, c.line || (c.age ? O.turnsShort(num(c.age, d)) : "")),
        h("p", { class: "invite-line rv d3" }, d.inviteLine || O.invite)
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
    // The name comes into focus once the candles are out, instead of typing out.
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("cw:open", reveal, { once: true });
    // Also covers ?open links and the builder preview, where the intro is skipped (core marks body.opened).
    const whenOpen = () => (document.body.classList.contains("opened") ? reveal() : setTimeout(whenOpen, 250));
    IC.onShow(sec, whenOpen);
    return sec;
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const btn = h("button", { class: "balloon-btn", type: "button", "aria-label": O.balloon },
      h("span", { class: "balloon", svg: BALLOON(), "aria-hidden": "true" }),
      h("span", { class: "date-card" },
        h("span", { class: "dc-label" }, d.wedding.title || L.saveDate),
        h("span", { class: "dc-week" }, dp.weekday),
        h("span", { class: "dc-day" }, dp.day),
        h("span", { class: "dc-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("span", { class: "dc-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("span", { class: "dc-venue" }, d.wedding.venue) : null
      )
    );
    const hint = h("p", { class: "balloon-hint" }, O.balloon);
    btn.addEventListener("click", () => {
      if (btn.classList.contains("popped")) return;
      btn.classList.add("popped");
      hint.classList.add("gone");
      const r = btn.querySelector(".balloon").getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 40, kinds: ["confetti"], colors: PARTY });
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "wavy rv" }),
      h("div", { class: "rv" }, btn),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function letter(d) {
    if (!d.letter.trim()) return null;
    const O = own(d);
    return h("section", { class: "sec letter-sec" },
      h("h2", { class: "sec-title rv" }, O.letter(d.celebrant.name || "")),
      h("div", { class: "wavy rv" }),
      h("div", { class: "note rv" }, d.letter.split(/\n{2,}/).map((para) => h("p", null, para.trim())),
        d.closingLine ? h("p", { class: "sign" }, d.closingLine) : null)
    );
  }

  function memories(d) {
    const pics = d.photos.slice(0, 6);
    if (!pics.length) return null;
    const O = own(d);
    return h("section", { class: "sec memories" },
      h("h2", { class: "sec-title rv" }, O.memories),
      h("div", { class: "wavy rv" }),
      h("div", { class: "mem-grid" }, pics.map((p, i) => {
        const card = h("button", { class: "mem rv", type: "button", style: { "--r": `${[-4, 3, -2, 4, -3, 2][i]}deg` }, "aria-label": p.caption || O.memHint },
          h("span", { class: "mem-in" },
            h("span", { class: "mem-front" }, h("img", { src: p.src, alt: "", loading: "lazy", decoding: "async" })),
            h("span", { class: "mem-back" }, p.caption || "♥")));
        card.addEventListener("click", () => card.classList.toggle("flipped"));
        return card;
      })),
      h("p", { class: "mem-hint" }, O.memHint)
    );
  }

  function party(d) {
    if (!d.events.length) return null;
    const O = own(d);
    return h("section", { class: "sec band" },
      h("h2", { class: "sec-title rv" }, O.party),
      h("div", { class: "wavy rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function wishes(d) {
    if (!d.wishes.length) return null;
    const O = own(d);
    return h("section", { class: "sec wishes" },
      h("h2", { class: "sec-title rv" }, O.wishes),
      h("div", { class: "wavy rv" }),
      h("ul", { class: "wish-list" }, d.wishes.map((w, i) =>
        h("li", { class: "wish rv", style: { "--c": PARTY[i % 5], "--r": `${[-1.2, 0.8, -0.6, 1, -0.9][i % 5]}deg` } }, h("p", null, w.text), w.from ? h("b", null, w.from) : null)))
    );
  }

  function locationSec(d) {
    if (!d.wedding.venue && !d.wedding.address && !d.wedding.mapsUrl) return null;
    const L = labels(d);
    return h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.location),
      h("div", { class: "wavy rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#fff6ea", block: "#f3e2cf", park: "#d6f0e2", water: "#cfe2ff", route: "#ff7a59", pin: "#3d1f4a" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    return h("section", { class: "sec closing" },
      h("div", { class: "mini-cake rv" }, cake(1)),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine && !d.letter.trim() ? h("p", { class: "families rv d2" }, d.closingLine) : null
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), letter(d), memories(d), party(d), wishes(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "candle-wish", intro, render });
})();
