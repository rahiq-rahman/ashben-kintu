/* Royal Velvet — wine velvet book, gold leaf, blush roses, brass crescents.
 *
 * Real-photo slots (optional). Drop these into  templates/royal-velvet/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn/procedural version, so nothing breaks.
 *   velvet.jpg     crushed wine velvet, close up (book cover, reception card)
 *   paper.jpg      ivory cotton or handmade paper (page background, the scroll)
 *   gold-foil.jpg  gold leaf foil texture (gold lettering and frames)
 * Colour palettes (Plum, Navy) recolour the drawn version only, so pick photos
 * that suit every colourway you sell, or leave velvet.jpg out.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const ROSES = {
    blush: IC.art.rose({ light: "#fbe3e4", mid: "#ef9fab", dark: "#b2475c" }),
    deep: IC.art.rose({ light: "#f1a7b0", mid: "#c74a60", dark: "#6e1f2f" }),
    peach: IC.art.rose({ light: "#fff1e4", mid: "#f4bfa5", dark: "#c06d58" }),
  };
  const rose = (kind, cls) => IC.img(ROSES[kind], { class: `rose ${cls}` });

  // Rose petals only, no confetti.
  const PETALS = ["#f2b8c0", "#e9a0ab", "#f7d9d4", "#c0485a", "#fbe9e4"];

  // ------------------------------------------------------------ drawn ornaments
  let uid = 0;
  // Gold-leaf gradient, used by every stamped ornament.
  const foilDef = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a6420"/><stop offset=".28" stop-color="#e9d08c"/><stop offset=".45" stop-color="#b38a3a"/>
      <stop offset=".62" stop-color="#f7e8b6"/><stop offset=".8" stop-color="#a47c2e"/><stop offset="1" stop-color="#6e4e16"/></linearGradient>`;

  // Floral knot between two rules: a small four-petal flower with leaf sprigs. Static.
  const KNOT = () => {
    const f = "kn" + ++uid;
    return `<svg viewBox="0 0 220 34" aria-hidden="true"><defs>${foilDef(f)}</defs>
      <g fill="none" stroke="url(#${f})" stroke-linecap="round">
        </g><g fill="url(#${f})"><rect x="6" y="16.4" width="68" height="1.2"/><rect x="146" y="16.4" width="68" height="1.2"/></g><g fill="none" stroke="url(#${f})" stroke-linecap="round">
        <path d="M74 17c6-6 12-6 16 0M146 17c-6-6-12-6-16 0M74 17c6 6 12 6 16 0M146 17c-6 6-12 6-16 0" stroke-width="1"/>
      </g>
      <g fill="url(#${f})">
        <path d="M110 4c4 4 4 9 0 13-4-4-4-9 0-13zM110 30c4-4 4-9 0-13-4 4-4 9 0 13zM97 17c4-4 9-4 13 0-4 4-9 4-13 0zM123 17c-4-4-9-4-13 0 4 4 9 4 13 0z"/>
        <circle cx="110" cy="17" r="2.2"/><circle cx="92" cy="17" r="1.3"/><circle cx="128" cy="17" r="1.3"/>
      </g></svg>`;
  };
  const knot = (cls = "") => h("div", { class: `knot ${cls}`, svg: KNOT(), "aria-hidden": "true" });

  // Stamped corner flourish for the book cover and reception card (rotated per corner in CSS).
  const CORNER = () => {
    const f = "cn" + ++uid;
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><defs>${foilDef(f)}</defs>
      <g fill="none" stroke="url(#${f})" stroke-width="1.2" stroke-linecap="round">
        <path d="M4 40V8a4 4 0 0 1 4-4h32"/><path d="M10 30c0-12 8-20 20-20"/>
        <path d="M10 30c5 0 8-3 8-8M30 10c0 5-3 8-8 8"/>
      </g>
      <g fill="url(#${f})"><circle cx="8" cy="8" r="2.4"/><path d="M18 18c3-1 5 1 4 4-3 1-5-1-4-4z"/></g></svg>`;
  };
  const corners = () => ["tl", "tr", "bl", "br"].map((c) => h("span", { class: `corner-orn ${c}`, svg: CORNER(), "aria-hidden": "true" }));

  // Hanging brass crescent and star on a chain: cylindrical metal shading, not a flat fill.
  const CRESCENT_HANG = (len) => {
    const m = "cm" + ++uid, b = "cb" + uid;
    const links = Array.from({ length: Math.round(len / 8) }, (_, i) =>
      `<ellipse cx="20" cy="${4 + i * 8}" rx="${i % 2 ? 1 : 2.4}" ry="4.2" fill="none" stroke="url(#${b})" stroke-width="${i % 2 ? 2.2 : 1.8}"/>`).join("");
    const y = len + 4;
    return `<svg viewBox="0 0 40 ${y + 52}" aria-hidden="true"><defs>
        <linearGradient id="${m}" x1="0" x2="1"><stop offset="0" stop-color="#4a340d"/><stop offset=".22" stop-color="#9c7629"/><stop offset=".38" stop-color="#f1dc9c"/>
          <stop offset=".52" stop-color="#b48c3d"/><stop offset=".78" stop-color="#6f5020"/><stop offset="1" stop-color="#3a2a0a"/></linearGradient>
        <linearGradient id="${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e1a6"/><stop offset=".5" stop-color="#b08a3c"/><stop offset="1" stop-color="#5e4313"/></linearGradient>
      </defs>${links}
      <circle cx="20" cy="${y + 2}" r="3" fill="url(#${m})"/>
      <path d="M26.5 ${y + 8}A16 16 0 1 0 26.5 ${y + 44}A12.5 12.5 0 1 1 26.5 ${y + 8}Z" fill="url(#${m})" stroke="#4a340d" stroke-width=".6"/>
      <path d="M27 ${y + 20}l1.3 3 3.2.3-2.4 2.1.75 3.1L27 ${y + 26.8}l-2.85 1.7.75-3.1-2.4-2.1 3.2-.3z" fill="url(#${b})" stroke="#5e4313" stroke-width=".4"/>
      <circle cx="12" cy="${y + 50}" r="1.6" fill="url(#${b})"/></svg>`;
  };
  const crescent = (cls, len) => h("div", { class: `hang-cres ${cls}`, svg: CRESCENT_HANG(len), "aria-hidden": "true" });

  // A few soft, irregular glints of light (not a uniform grid of scaling dots).
  const glints = (n, seed, cls = "glints") =>
    h("div", { class: cls, "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => {
      const r = (k) => ((i + 1) * k * seed) % 100;
      return h("i", { style: { "--i": i, "--s": (1 + (r(13) % 3) * 0.7).toFixed(1) + "px", "--o": (0.3 + (r(7) % 6) / 10).toFixed(2),
        left: `${4 + r(37) * 0.92}%`, top: `${6 + r(53) * 0.88}%` } });
    }));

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
            h("div", { class: "cover-frame foil-frame" },
              corners(),
              IC.emblem(d, "cover"),
              h("p", { class: "cover-names" }, h("span", { class: "foil-text" }, p1.name), h("i", { class: "foil-text" }, "&"), h("span", { class: "foil-text" }, p2.name)),
              d.wedding.date ? h("p", { class: "cover-date" }, IC.fmtDate(d.wedding.date, d, { weekday: undefined, month: "short" })) : null
            )
          ),
          h("div", { class: "cover-back" })
        ),
        h("span", { class: "ribbon", "aria-hidden": "true" })
      )
    );

    const scene = h("div", { class: "rv-scene" },
      h("div", { class: "layer back" }, rose("blush", "b1"), rose("peach", "b2"), rose("deep", "b3")),
      book,
      h("p", { class: "hint" }, L.tapBook),
      h("div", { class: "layer front" }, rose("deep", "f1"), rose("blush", "f2"))
    );

    // Gentle parallax with the pointer.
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
        document.dispatchEvent(new Event("rv:open"));
        IC.fx.rain({ count: 30, duration: 3000, kinds: ["petal"], colors: PETALS });
      }, 1300);
      setTimeout(() => scene.classList.add("gone"), 2100);
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const sec = h("section", { class: "hero" },
      crescent("hc1", 96), crescent("hc2", 150),
      h("div", { class: "arch foil-frame" },
        d.cover ? h("div", { class: "arch-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "arch-inner" },
          IC.emblem(d, "rv hero-emblem"),
          h("p", { class: "together rv d1" }, L.together),
          h("h1", { class: "name n1" }, p1.name || ""),
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("p", { class: "amp foil-text" }, "&"),
          h("h1", { class: "name n2" }, p2.name || ""),
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        )
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
    // Names come into focus once the book opens, instead of typing out letter by letter.
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("rv:open", reveal, { once: true });
    // Also covers ?open links and the builder preview, where the intro is skipped (core marks body.opened).
    const whenOpen = () => (document.body.classList.contains("opened") ? reveal() : setTimeout(whenOpen, 250));
    IC.onShow(sec, whenOpen);
    return sec;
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
        h("p", { class: "std-day foil-text" }, dp.day),
        h("p", { class: "std-month" }, `${dp.month} ${dp.year}`),
        knot("std-knot"),
        d.wedding.time ? h("p", { class: "std-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "std-venue" }, d.wedding.venue) : null
      )
    );
    const roll = h("div", { class: "scroll-roll" });
    const tassel = h("button", { class: "tassel", type: "button", "aria-label": L.pullHint },
      h("span", { class: "cord" }), h("span", { class: "knot-bead" }), h("span", { class: "fringe" })
    );
    // A drawn "pull down" cue instead of an emoji finger.
    const cue = h("div", { class: "pull-cue anim", "aria-hidden": "true" }, h("span"), h("span"));
    const hint = h("p", { class: "pull-hint" }, L.pullHint);
    const scroller = h("div", { class: "scroll-wrap" },
      h("div", { class: "rod" }, h("i"), h("i")),
      paper,
      h("div", { class: "roll-track" }, roll, tassel, cue)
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
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 34, kinds: ["petal"], colors: PETALS });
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
      knot("rv"),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      knot("rv"),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p)), { variant: "photos", spread: 0.55, tilt: 35 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card foil-frame anim" },
      glints(9, 13, "glints anim"),
      corners(),
      rose("deep", "bloom b-tl"), rose("blush", "bloom b-br"),
      h("p", { class: "sec-kicker" }, r.note || ""),
      h("h2", { class: "rc-title foil-text" }, L.reception),
      knot("rc-knot"),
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
      knot("rv"),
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
      knot("rv d2"),
      h("p", { class: "initials rv d3" }, h("span", { class: "foil-text" }, a), h("i", { class: "foil-text" }, "&"), h("span", { class: "foil-text" }, b))
    );
  }

  // ------------------------------------------------------------ fixed decor
  function decor() {
    return h("div", { class: "decor", "aria-hidden": "true" },
      rose("deep", "fx-rose c1"), rose("blush", "fx-rose c2"), rose("peach", "fx-rose c3"), rose("blush", "fx-rose c4")
    );
  }

  function render(d, root) {
    root.append(
      ...[decor(), hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean)
    );
  }

  // Scroll-linked motion: the brass crescents swing with scroll speed, corner roses drift.
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => {
    target = Math.max(-9, Math.min(9, v * 0.4));
    if (!raf) raf = requestAnimationFrame(step);
    const decor = document.querySelector(".decor");
    if (decor) decor.style.setProperty("--sy", (Math.sin(y / 260) * 10).toFixed(2));
  });
  function step() {
    swing += (target - swing) * 0.1;
    target *= 0.9;
    document.documentElement.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "royal-velvet", intro, render });
})();
