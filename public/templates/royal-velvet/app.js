/* Royal Velvet — wine velvet book, gold, blush roses, hanging stars and crescents. */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const ROSES = {
    blush: IC.art.rose({ light: "#fbe3e4", mid: "#ef9fab", dark: "#b2475c" }),
    deep: IC.art.rose({ light: "#f1a7b0", mid: "#c74a60", dark: "#6e1f2f" }),
    peach: IC.art.rose({ light: "#fff1e4", mid: "#f4bfa5", dark: "#c06d58" }),
  };
  const rose = (kind, cls) => IC.img(ROSES[kind], { class: `rose ${cls}` });

  // ------------------------------------------------------------ intro: the book
  function intro(d, open) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const book = h("button", { class: "book-wrap", type: "button", "aria-label": L.tapBook },
      h("div", { class: "book" },
        h("div", { class: "book-pages" }),
        h("div", { class: "book-page" },
          h("div", { class: "page-inner" },
            IC.emblem(d, "small"),
            h("p", { class: "page-names" }, p1.name, h("span", null, "&"), p2.name)
          )
        ),
        h("div", { class: "book-cover" },
          h("div", { class: "cover-front" },
            h("div", { class: "cover-frame" },
              IC.emblem(d, "cover"),
              h("p", { class: "cover-names" }, p1.name, h("i", null, "&"), p2.name),
              d.wedding.date ? h("p", { class: "cover-date" }, IC.fmtDate(d.wedding.date, d, { weekday: undefined, month: "short" })) : null
            )
          ),
          h("div", { class: "cover-back" })
        )
      )
    );

    const scene = h("div", { class: "rv-scene" },
      h("div", { class: "layer back" }, rose("blush", "b1"), rose("peach", "b2"), rose("deep", "b3")),
      book,
      h("p", { class: "hint" }, L.tapBook),
      h("div", { class: "layer front" }, rose("deep", "f1"), rose("blush", "f2"))
    );

    // Gentle parallax with device tilt / pointer.
    const move = (x, y) => {
      scene.style.setProperty("--px", x.toFixed(3));
      scene.style.setProperty("--py", y.toFixed(3));
    };
    scene.addEventListener("pointermove", (e) => move(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));

    let done = false;
    book.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 900);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 60, duration: 3000, colors: ["#f2b8c0", "#e48a98", "#f7d9d4", "#c0485a"] });
      }, 1300);
      setTimeout(() => scene.classList.add("gone"), 2100);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const n1 = h("h1", { class: "name" });
    const n2 = h("h1", { class: "name" });
    const t = IC.type(n1, p1.name || "", { delay: 500, speed: 60 });
    IC.type(n2, p2.name || "", { delay: t + 250, speed: 60 });

    const strings = h("div", { class: "garlands anim", "aria-hidden": "true" },
      [5, 7, 4, 8, 6, 9, 5, 7, 4].map((n, i) => IC.img(IC.art.starString(n, i % 2 === 0), { class: "garland", style: { "--i": i } }))
    );

    return h("section", { class: "hero" },
      strings,
      h("div", { class: "arch" },
        d.cover ? h("div", { class: "arch-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "arch-inner" },
          IC.emblem(d, "rv hero-emblem"),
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
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;

    const paper = h("div", { class: "scroll-paper" },
      h("div", { class: "paper-inner" },
        rose("blush", "corner tl"), rose("deep", "corner br"),
        IC.emblem(d, "small"),
        h("p", { class: "std-label" }, L.saveDate),
        h("p", { class: "std-weekday" }, dp.weekday),
        h("p", { class: "std-day gold-text" }, dp.day),
        h("p", { class: "std-month" }, `${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "std-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "std-venue" }, d.wedding.venue) : null
      )
    );
    const roll = h("div", { class: "scroll-roll" });
    const tassel = h("button", { class: "tassel", type: "button", "aria-label": L.pullHint },
      h("span", { class: "cord" }), h("span", { class: "knot" }), h("span", { class: "fringe" })
    );
    const finger = h("div", { class: "finger anim", "aria-hidden": "true" }, "☝");
    const hint = h("p", { class: "pull-hint" }, L.pullHint);
    const scroller = h("div", { class: "scroll-wrap" },
      h("div", { class: "rod" }, h("i"), h("i")),
      paper,
      h("div", { class: "roll-track" }, roll, tassel, finger)
    );

    // pull mechanics
    let p = 0, startY = 0, dragging = false, revealed = false;
    const H = () => paper.scrollHeight || 380;
    const set = (v, animate) => {
      p = Math.max(0, Math.min(1, v));
      scroller.classList.toggle("animate", !!animate);
      scroller.style.setProperty("--p", p.toFixed(4));
      scroller.style.setProperty("--ph", H() + "px");
    };
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      set(1, true);
      scroller.classList.add("open");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = paper.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 90, colors: ["#c9a34e", "#f2dfa4", "#e48a98", "#6e1f2f", "#f7d6d0"] });
      }, 700);
    };
    tassel.addEventListener("pointerdown", (e) => {
      if (revealed) return;
      dragging = true; startY = e.clientY;
      tassel.setPointerCapture(e.pointerId);
    });
    tassel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      set((e.clientY - startY) / H(), false);
      if (p > 0.02) e.preventDefault();
    });
    const release = (e) => {
      if (!dragging) return;
      dragging = false;
      const moved = Math.abs(e.clientY - startY);
      if (p > 0.3 || moved < 6) reveal(); // tap also reveals
      else set(0, true);
    };
    tassel.addEventListener("pointerup", release);
    tassel.addEventListener("pointercancel", release);
    tassel.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), reveal()));
    requestAnimationFrame(() => set(0));

    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      scroller,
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
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p)), { variant: "photos", spread: 0.55, tilt: 35 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const sparkles = h("div", { class: "sparkles anim", "aria-hidden": "true" }, Array.from({ length: 14 }, (_, i) => h("i", { style: { "--i": i } })));
    const card = h("div", { class: "reception-card anim" },
      sparkles,
      rose("deep", "bloom b-tl"), rose("blush", "bloom b-br"),
      h("p", { class: "sec-kicker" }, r.note || ""),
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
      h("div", { class: "rv" }, IC.mapCard(d, { route: "#6e1f2f", pin: "#6e1f2f" }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      IC.emblem(d, "rv"),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b)
    );
  }

  // ------------------------------------------------------------ fixed decor
  function decor() {
    const wrap = h("div", { class: "decor", "aria-hidden": "true" },
      rose("deep", "fx-rose c1"), rose("blush", "fx-rose c2"), rose("peach", "fx-rose c3"), rose("blush", "fx-rose c4")
    );
    return wrap;
  }

  function render(d, root) {
    root.append(
      ...[decor(), hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean)
    );
  }

  // Scroll-linked motion: garlands swing with scroll speed, corner roses drift.
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => {
    target = Math.max(-14, Math.min(14, v * 0.6));
    if (!raf) raf = requestAnimationFrame(step);
    const decor = document.querySelector(".decor");
    if (decor) decor.style.setProperty("--sy", (Math.sin(y / 260) * 10).toFixed(2));
  });
  function step() {
    swing += (target - swing) * 0.15;
    target *= 0.9;
    const g = document.querySelector(".garlands");
    if (g) g.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "royal-velvet", intro, render });
})();
