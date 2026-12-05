/* Candle Wish — a birthday invitation for one person. Blow out the candles to open,
   pop a balloon for the date, a letter, six flip-over memories, wishes from family. */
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
  /** Flags on a sagging string: deeper in the middle. */
  const bunting = () => h("div", { class: "bunting", "aria-hidden": "true" },
    Array.from({ length: 11 }, (_, i) => h("i", { style: { "--i": i, "--y": `${Math.round((1 - ((i - 5) / 5) ** 2) * 14)}px` } })));
  const PARTY = ["#ff7a59", "#ffc94d", "#7ed6b2", "#8fb8ff", "#f49ac1", "#ffffff"];

  // ------------------------------------------------------------ intro: the cake
  function cake(count) {
    return h("span", { class: "cake", "aria-hidden": "true" },
      h("span", { class: "candles" }, Array.from({ length: count }, (_, i) =>
        h("span", { class: "candle", style: { "--i": i } }, h("span", { class: "flame" }), h("span", { class: "smoke" })))),
      h("span", { class: "tier top" }, h("span", { class: "drip" })),
      h("span", { class: "tier bottom" }, h("span", { class: "drip" }), h("span", { class: "dots" })),
      h("span", { class: "plate" })
    );
  }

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
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 90, kinds: ["confetti"], colors: PARTY });
      }, 700);
      setTimeout(() => scene.classList.add("zoom"), 1500);
      setTimeout(() => { open(); IC.fx.rain({ count: 50, kinds: ["confetti"], colors: PARTY }); }, 1900);
      setTimeout(() => scene.classList.add("gone"), 2500);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  const sticker = (p, cls = "") => h("figure", { class: `sticker ${cls}` }, h("img", { src: p.src, alt: p.caption || "", loading: "lazy", decoding: "async" }));

  function hero(d) {
    const O = own(d);
    const c = d.celebrant;
    const name = h("h1", { class: "name" });
    IC.type(name, c.name || "", { delay: 400, speed: 70 });
    return h("section", { class: "hero" },
      bunting(),
      d.cover ? sticker(d.cover, "hero-sticker anim") : null,
      h("div", { class: "hero-text" },
        IC.emblem(d, "rv"),
        c.age ? h("p", { class: "age-badge rv d1" }, h("b", null, num(c.age, d)), h("span", null, O.age)) : null,
        name,
        h("p", { class: "line rv d2" }, c.line || (c.age ? O.turnsShort(num(c.age, d)) : "")),
        h("p", { class: "invite-line rv d3" }, d.inviteLine || O.invite)
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const btn = h("button", { class: "balloon-btn", type: "button", "aria-label": O.balloon },
      h("span", { class: "balloon", "aria-hidden": "true" }, h("span", { class: "knot" }), h("span", { class: "string" })),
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
      IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 80, kinds: ["confetti"], colors: PARTY });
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
        h("li", { class: "wish rv", style: { "--c": PARTY[i % 5] } }, h("p", null, w.text), w.from ? h("b", null, w.from) : null)))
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
