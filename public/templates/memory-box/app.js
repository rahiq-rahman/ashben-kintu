/* Memory Box — an anniversary keepsake box: the bow unties, the lid lifts,
   polaroids rise out. The date waits inside a folded letter. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  // Anniversary wording (the shared labels are written for weddings).
  const OWN = {
    en: { open: "Tap the box to open it", letter: "Tap the letter to open it", together: "Celebrating", invite: "invite you to celebrate their anniversary with them", festivities: "The celebration", story: "Our years together", saveDate: "Save the date" },
    bn: { open: "বাক্সটি খুলতে ট্যাপ করুন", letter: "চিঠিটি খুলতে ট্যাপ করুন", together: "বিবাহবার্ষিকী উদযাপন", invite: "তাঁদের বিবাহবার্ষিকী উদযাপনে আপনাকে সপরিবারে আমন্ত্রণ জানাচ্ছেন", festivities: "উদযাপন", story: "একসাথে পথচলা", saveDate: "তারিখটি মনে রাখবেন" },
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  const BOW = `<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="#e59a9a" stroke="#c46f73" stroke-width="2" stroke-linejoin="round">
    <path d="M60 36 C 40 6 8 6 10 30 C 12 52 40 46 60 36Z"/><path d="M60 36 C 80 6 112 6 110 30 C 108 52 80 46 60 36Z"/>
    <path d="M56 38 L 40 68 L 50 64 L 56 70 L 60 40Z"/><path d="M64 38 L 80 68 L 70 64 L 64 70 L 60 40Z"/></g>
    <rect x="52" y="28" width="16" height="16" rx="5" fill="#d98587" stroke="#c46f73" stroke-width="2"/></svg>`;

  const polaroid = (src, caption, cls = "") =>
    h("figure", { class: `polaroid ${cls}` },
      src ? h("img", { src, alt: "", loading: "lazy", decoding: "async" }) : h("span", { class: "pol-blank" }),
      caption ? h("figcaption", null, caption) : null);

  // ------------------------------------------------------------ intro: the keepsake box
  function intro(d, open) {
    const O = own(d);
    const [p1, p2] = IC.people(d);
    const pics = d.photos.slice(0, 3);
    while (pics.length < 3) pics.push({ src: "", caption: "" });
    const box = h("button", { class: "box", type: "button", "aria-label": O.open },
      h("span", { class: "rise" }, pics.map((p, i) => polaroid(p.src, i === 1 ? `${p1.name} & ${p2.name}` : "", `r${i}`))),
      h("span", { class: "box-body" }, h("span", { class: "tag" }, p1.name, h("i", null, "&"), p2.name)),
      h("span", { class: "lid" }, h("span", { class: "bow", svg: BOW }))
    );
    const scene = h("div", { class: "mb-scene" },
      h("div", { class: "box-wrap" }, box),
      h("p", { class: "hint" }, O.open)
    );
    let done = false;
    box.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("untie");
      setTimeout(() => scene.classList.add("lift"), 450);
      setTimeout(() => scene.classList.add("rise-up"), 950);
      setTimeout(() => scene.classList.add("zoom"), 2100);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 45, kinds: ["petal", "confetti"], colors: ["#e59a9a", "#f6d5cf", "#ffffff", "#9db39a"] });
      }, 2500);
      setTimeout(() => scene.classList.add("gone"), 3100);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const O = own(d);
    const [p1, p2] = IC.people(d);
    const n1 = h("h1", { class: "name" });
    const n2 = h("h1", { class: "name" });
    const t = IC.type(n1, p1.name || "", { delay: 400, speed: 60 });
    IC.type(n2, p2.name || "", { delay: t + 250, speed: 60 });
    const photos = d.photos.slice(0, 3);
    return h("section", { class: "hero" },
      h("div", { class: "hero-stack anim" }, photos.map((p, i) => polaroid(p.src, i === 0 ? p.caption : "", `hs${i}`))),
      h("div", { class: "hero-card" },
        IC.emblem(d, "rv"),
        h("p", { class: "together rv d1" }, O.together),
        n1,
        h("p", { class: "amp" }, "&"),
        n2,
        h("p", { class: "invite-line rv d3" }, d.inviteLine || O.invite)
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  function saveTheDate(d) {
    const L = labels(d), O = own(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const letter = h("button", { class: "letter", type: "button", "aria-label": O.letter },
      h("span", { class: "sheet" },
        h("span", { class: "sh-label" }, d.wedding.title || O.saveDate),
        h("span", { class: "sh-week" }, dp.weekday),
        h("span", { class: "sh-day" }, dp.day),
        h("span", { class: "sh-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("span", { class: "sh-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("span", { class: "sh-venue" }, d.wedding.venue) : null
      ),
      h("span", { class: "fold top" }, h("span", { class: "fold-face" }, h("span", { class: "seal" }, IC.initials(d).join("")))),
      h("span", { class: "fold bottom" }, h("span", { class: "fold-face" }))
    );
    const hint = h("p", { class: "letter-hint" }, O.letter);
    letter.addEventListener("click", () => {
      if (letter.classList.contains("open")) return;
      letter.classList.add("open");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = letter.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 60, kinds: ["petal", "confetti"], colors: ["#e59a9a", "#22304a", "#9db39a", "#f6d5cf"] });
      }, 700);
    });
    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, O.saveDate),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, letter),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const O = own(d);
    return h("section", { class: "sec kraft" },
      h("h2", { class: "sec-title rv" }, O.festivities),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const O = own(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, O.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => polaroid(p.src, p.caption, "in-carousel")), { variant: "photos", spread: 0.56, tilt: 26 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      h("span", { class: "ribbon-v", "aria-hidden": "true" }),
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
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f6efe4", block: "#e6dacb", park: "#d4e0cf", water: "#c7d3e2", route: "#22304a", pin: "#d46f74" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      h("span", { class: "bow closing-bow rv", svg: BOW }),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  IC.boot({ id: "memory-box", intro, render });
})();
