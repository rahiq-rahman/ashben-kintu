/* Holud Utshov — marigold, turmeric & magenta. Envelope + wax seal, scratch-to-reveal date.
 *
 * Real-photo slots (optional). Drop these into  templates/holud-utsav/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn/procedural version, so nothing breaks.
 *   paper.jpg   warm handmade or cotton paper (page background, cards)
 *   silk.jpg    magenta raw silk or Benarasi texture, close up (envelope, reception card)
 * Colour palettes (Leaf Green, Violet) recolour the drawn version only, so pick
 * photos that suit every colourway you sell, or leave silk.jpg out.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;
  const MARI = [
    IC.art.marigold("#f59e0b", "#ea580c"),
    IC.art.marigold("#fbbf24", "#d97706"),
    IC.art.marigold("#fb7185", "#be123c")
  ];
  const flower = (i, cls, style) => IC.img(MARI[i % 3], { class: cls, style });

  // Marigolds and petals only, no confetti.
  const FALL = ["#f59e0b", "#ea580c", "#fbbf24", "#e11d74"];

  let uid = 0;

  // Mango leaf: shaded blade with a midrib and side veins (a Gaye Holud staple).
  const LEAF = () => {
    const g = "lf" + ++uid;
    return `<svg viewBox="0 0 40 100" aria-hidden="true"><defs>
        <linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#2f5d1e"/><stop offset=".45" stop-color="#5f9a32"/><stop offset=".55" stop-color="#4f8a2a"/><stop offset="1" stop-color="#244a17"/></linearGradient></defs>
      <path d="M20 2C33 20 37 52 30 76 26 88 22 95 20 98 18 95 14 88 10 76 3 52 7 20 20 2z" fill="url(#${g})"/>
      <path d="M20 6V96" stroke="#c9dc8a" stroke-width=".9" opacity=".7"/>
      <path d="M20 26l9-7M20 40l11-7M20 54l11-6M20 68l9-5M20 26l-9-7M20 40l-11-7M20 54l-11-6M20 68l-9-5" stroke="#c9dc8a" stroke-width=".5" fill="none" opacity=".45"/></svg>`;
  };
  const leaf = (cls, style) => h("span", { class: `leaf ${cls}`, svg: LEAF(), style, "aria-hidden": "true" });

  // Alpana motif: a lotus of rice-paste petals with dots, between dotted rules. Static.
  const ALPANA = () => `<svg viewBox="0 0 220 40" aria-hidden="true">
      <g fill="#b0154f" opacity=".85">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path transform="rotate(${i * 45} 110 20)" d="M110 4c3 4 3 8 0 11-3-3-3-7 0-11z"/>`).join("")}</g>
      <circle cx="110" cy="20" r="4" fill="#e09a00"/><circle cx="110" cy="20" r="1.6" fill="#fff7e3"/>
      <g fill="#e09a00">${Array.from({ length: 9 }, (_, i) => `<circle cx="${14 + i * 8}" cy="20" r="${i % 2 ? 1 : 1.7}"/><circle cx="${206 - i * 8}" cy="20" r="${i % 2 ? 1 : 1.7}"/>`).join("")}</g>
      <path d="M82 20c4-6 8-6 10 0-2 6-6 6-10 0zM138 20c-4-6-8-6-10 0 2 6 6 6 10 0z" fill="#b0154f" opacity=".7"/></svg>`;
  const alpana = (cls = "") => h("div", { class: `alpana ${cls}`, svg: ALPANA(), "aria-hidden": "true" });

  // Wax seal: an irregular poured edge, a pressed inner ring.
  const SEAL = () => {
    const g = "sw" + ++uid;
    const pts = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2, r = 46 + [3, -2, 4, 0, -3, 2, 5, -1, 1, -2, 3, 0, 4, -3, 1, 2, -1, 4, 0, -2, 3, 1][i];
      return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
    });
    const d = pts.map((p, i) => {
      const n = pts[(i + 1) % pts.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;
      return (i ? "" : `M${((pts[pts.length - 1][0] + p[0]) / 2).toFixed(1)} ${((pts[pts.length - 1][1] + p[1]) / 2).toFixed(1)}`) + `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }).join("") + "Z";
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
        <radialGradient id="${g}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".35" stop-color="#e9a514"/><stop offset=".75" stop-color="#b86f00"/><stop offset="1" stop-color="#7a4300"/></radialGradient></defs>
      <path d="${d}" fill="url(#${g})"/>
      <circle cx="50" cy="50" r="33" fill="none" stroke="#8a5200" stroke-opacity=".55" stroke-width="2.2"/>
      <circle cx="50" cy="50" r="33" fill="none" stroke="#fff2c4" stroke-opacity=".45" stroke-width="1" transform="translate(.8 1)"/>
      <ellipse cx="36" cy="30" rx="12" ry="6" fill="#fff" opacity=".22" transform="rotate(-30 36 30)"/></svg>`;
  };

  function bunting(n = 11) {
    const cols = ["#c2185b", "#f59e0b", "#2e7d32", "#ea580c", "#7b1fa2"];
    return h("div", { class: "bunting anim", "aria-hidden": "true" },
      Array.from({ length: n }, (_, i) => h("i", { style: { "--c": cols[i % cols.length], "--i": i, "--sag": `${Math.round(Math.sin((i / (n - 1)) * Math.PI) * 10)}px` } }))
    );
  }

  // Approximate Bengali calendar converter (Bangabda) for display badge
  function toBanglaDate(isoDate) {
    if (!isoDate) return null;
    const dt = new Date(isoDate + "T12:00:00");
    if (isNaN(dt)) return null;
    const m = dt.getMonth() + 1, day = dt.getDate(), y = dt.getFullYear();
    const bnMonths = [
      ["পৌষ", 14], ["মাঘ", 13], ["ফাল্গুন", 14], ["চৈত্র", 14],
      ["বৈশাখ", 14], ["জ্যৈষ্ঠ", 15], ["আষাঢ়", 16], ["শ্রাবণ", 16],
      ["ভাদ্র", 16], ["আশ্বিন", 16], ["কার্তিক", 16], ["অগ্রহায়ণ", 15]
    ];
    const [mName, splitDay] = bnMonths[m - 1];
    const prevIdx = (m + 10) % 12;
    const bnMonth = day >= splitDay ? mName : bnMonths[prevIdx][0];
    const bnDay = day >= splitDay ? (day - splitDay + 1) : (day + 16);
    const bnYear = (m > 4 || (m === 4 && day >= 14)) ? y - 593 : y - 594;
    const toBnDigits = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    return `${toBnDigits(bnDay)} ${bnMonth} ${toBnDigits(bnYear)} বঙ্গাব্দ`;
  }

  // ------------------------------------------------------------ intro: envelope
  function intro(d, open) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    const [p1, p2] = IC.people(d);
    const seal = h("button", { class: "seal", type: "button", "aria-label": L.tapSeal },
      h("span", { class: "seal-wax", svg: SEAL(), "aria-hidden": "true" }),
      h("span", { class: "seal-mark" }, a, h("i", null, "&"), b));
    const scene = h("div", { class: "env-scene" },
      bunting(13),
      h("div", { class: "env-garland", "aria-hidden": "true" }, Array.from({ length: 16 }, (_, i) => flower(i, "eg", { "--i": i }))),
      h("div", { class: "envelope" },
        h("div", { class: "env-back" }),
        h("div", { class: "env-card" },
          h("p", { class: "ec-kicker" }, d.wedding.title || "Wedding"),
          h("p", { class: "ec-names" }, p1.name, h("i", null, "&"), p2.name),
          alpana("ec-alpana")
        ),
        h("div", { class: "env-front" }),
        h("div", { class: "env-flap" }),
        h("div", { class: "env-cord-h", "aria-hidden": "true" }),
        h("div", { class: "env-cord-v", "aria-hidden": "true" }),
        seal
      ),
      h("p", { class: "hint" }, L.tapSeal)
    );
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      const r = seal.getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 22, kinds: ["marigold", "petal"], colors: FALL });
      setTimeout(() => scene.classList.add("rise"), 700);
      setTimeout(() => {
        open();
        document.dispatchEvent(new Event("hu:open"));
        IC.fx.rain({ count: 30, kinds: ["marigold", "petal"], colors: FALL });
      }, 1500);
      setTimeout(() => scene.classList.add("gone"), 2200);
    };
    seal.addEventListener("click", go);
    scene.querySelector(".envelope").addEventListener("click", go);
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const ring = h("div", { class: "wreath", "aria-hidden": "true" },
      Array.from({ length: 12 }, (_, i) => leaf("wl", { "--a": `${(i / 12) * 360 + 15}deg` })),
      Array.from({ length: 22 }, (_, i) => flower(i, "wf", { "--a": `${(i / 22) * 360}deg`, "--t": `${(i * 37) % 30 - 15}deg` }))
    );
    const sec = h("section", { class: "hero" },
      bunting(11),
      h("div", { class: "hang", "aria-hidden": "true" }, [6, 9, 5, 8, 6].map((n, i) => IC.img(IC.art.marigoldString(n, true), { class: "hang-s", style: { "--i": i } }))),
      h("div", { class: "hero-inner" },
        IC.emblem(d, "rv small"),
        h("p", { class: "together rv" }, L.together),
        h("div", { class: "frame rv d1" },
          ring,
          h("div", { class: "frame-photo" }, d.cover ? h("img", { src: d.cover.src, alt: "" }) : null)
        ),
        h("h1", { class: "names" }, h("span", { class: "n1" }, p1.name), h("i", null, "&"), h("span", { class: "n2" }, p2.name)),
        h("div", { class: "parents rv d3" },
          p1.parents ? h("p", null, IC.fill(p1.rel, p1.parents)) : null,
          p2.parents ? h("p", null, IC.fill(p2.rel, p2.parents)) : null
        ),
        alpana("rv d3"),
        h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
      )
    );
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("hu:open", reveal, { once: true });
    const whenOpen = () => (document.body.classList.contains("opened") ? reveal() : setTimeout(whenOpen, 250));
    IC.onShow(sec, whenOpen);
    return sec;
  }

  // ------------------------------------------------------------ scratch to reveal
  function saveTheDate(d) {
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const bnDate = toBanglaDate(d.wedding.date);
    const panel = h("div", { class: "ticket-inner" },
      h("p", { class: "t-week" }, dp.weekday),
      h("p", { class: "t-day" }, dp.day),
      h("p", { class: "t-month" }, `${dp.month} ${dp.year}`),
      bnDate ? h("p", { class: "t-bangla" }, bnDate) : null,
      d.wedding.time ? h("p", { class: "t-time" }, IC.fmtTime(d.wedding.time, d)) : null
    );
    const canvas = h("canvas", { class: "scratch", "aria-hidden": "true" });
    const revealBtn = h("button", { class: "reveal-link", type: "button" }, L.scratchHint);
    const ticket = h("div", { class: "ticket" }, panel, canvas);

    let ctx, w, hgt, done = false, moves = 0, last = null;
    const paint = () => {
      const r = ticket.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; hgt = r.height;
      canvas.width = w * dpr; canvas.height = hgt * dpr;
      ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.scale(dpr, dpr);
      const g = ctx.createLinearGradient(0, 0, w, hgt);
      g.addColorStop(0, "#b9790c"); g.addColorStop(0.22, "#f3cf6a"); g.addColorStop(0.4, "#c98a12");
      g.addColorStop(0.58, "#fbe39a"); g.addColorStop(0.78, "#b4740a"); g.addColorStop(1, "#e7b847");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, hgt);
      for (let y = 0; y < hgt; y += 1.2) {
        ctx.globalAlpha = 0.05 + Math.random() * 0.08;
        ctx.fillStyle = Math.random() > 0.5 ? "#fff6d6" : "#6e4300";
        ctx.fillRect(0, y, w, 0.6);
      }
      ctx.globalAlpha = 1;
      const hl = ctx.createRadialGradient(w * 0.3, hgt * 0.25, 0, w * 0.3, hgt * 0.25, w * 0.6);
      hl.addColorStop(0, "rgba(255,250,225,.45)"); hl.addColorStop(1, "rgba(255,250,225,0)");
      ctx.fillStyle = hl; ctx.fillRect(0, 0, w, hgt);
      ctx.fillStyle = "rgba(255,244,205,.55)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "600 14px Montserrat, Mayukh, 'Hind Siliguri', sans-serif";
      ctx.fillText(L.scratchHint, w / 2, hgt / 2 + 1);
      ctx.fillStyle = "#6a3a00";
      ctx.fillText(L.scratchHint, w / 2, hgt / 2);
      ctx.globalCompositeOperation = "destination-out";
    };
    const finish = () => {
      if (done) return;
      done = true;
      canvas.classList.add("cleared");
      revealBtn.hidden = true;
      const r = ticket.getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 36, kinds: ["marigold", "petal"], colors: FALL });
    };
    const scratch = (x, y) => {
      if (!ctx || done) return;
      ctx.lineWidth = 42; ctx.lineCap = "round";
      ctx.beginPath();
      if (last) ctx.moveTo(last.x, last.y); else ctx.moveTo(x, y);
      ctx.lineTo(x, y); ctx.stroke();
      last = { x, y };

      // Spawn metallic foil shavings at scratch coordinates
      if (moves % 3 === 0) {
        const rect = canvas.getBoundingClientRect();
        IC.fx.burst(rect.left + x, rect.top + y, {
          count: 2,
          kinds: ["petal"],
          colors: ["#f3cf6a", "#b9790c", "#fbe39a"]
        });
      }

      if (++moves % 12 === 0) {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let clear = 0, total = 0;
        for (let i = 3; i < data.length; i += 4 * 40) { total++; if (data[i] === 0) clear++; }
        if (clear / total > 0.45) finish();
      }
    };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let down = false;
    canvas.addEventListener("pointerdown", (e) => { down = true; last = null; canvas.setPointerCapture(e.pointerId); const p = pos(e); scratch(p.x, p.y); });
    canvas.addEventListener("pointermove", (e) => { if (down) { const p = pos(e); scratch(p.x, p.y); } });
    canvas.addEventListener("pointerup", () => { down = false; last = null; });
    canvas.addEventListener("pointercancel", () => { down = false; last = null; });
    revealBtn.addEventListener("click", finish);
    IC.onShow(ticket, () => requestAnimationFrame(paint));
    window.addEventListener("resize", () => !done && paint());

    return h("section", { class: "sec std" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      alpana("rv"),
      h("div", { class: "rv" }, ticket),
      revealBtn,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  // ------------------------------------------------------------ woven silk dress code
  function dressCode(d) {
    const dc = d.dressCode || (d.wedding.dress ? { note: d.wedding.dress } : null);
    if (!dc) return null;
    const L = labels(d);
    const swatches = dc.swatches || [
      { name: "কাঁচা হলুদ · Raw Turmeric", color: "#f59e0b", weave: "#fde68a" },
      { name: "আলতা লাল · Alta Crimson", color: "#b0154f", weave: "#fda4af" },
      { name: "কলাপাতা · Banana Leaf", color: "#2e7d32", weave: "#a7f3d0" },
      { name: "ঘিয়ে সিল্ক · Tussar Cream", color: "#f3e5ab", weave: "#ffffff" }
    ];

    const activeLabel = h("p", { class: "dc-active" }, swatches[0].name);
    const grid = h("div", { class: "dc-swatches" },
      swatches.map((s, idx) => {
        const btn = h("button", {
          type: "button",
          class: `silk-swatch ${idx === 0 ? "active" : ""}`,
          style: { "--sw-c": s.color, "--sw-w": s.weave || "#fff8e7" },
          "aria-label": s.name
        });
        btn.addEventListener("click", () => {
          grid.querySelectorAll(".silk-swatch").forEach((el) => el.classList.remove("active"));
          btn.classList.add("active");
          activeLabel.textContent = s.name;
        });
        return btn;
      })
    );

    return h("section", { class: "sec dc-sec" },
      h("h2", { class: "sec-title rv" }, L.dress || "পোশাকের রঙ · Dress Palette"),
      alpana("rv"),
      h("div", { class: "dc-card foil-frame rv" },
        dc.note ? h("p", { class: "dc-note" }, dc.note) : null,
        grid,
        activeLabel,
        (dc.men || dc.women) ? h("div", { class: "dc-roles" },
          dc.women ? h("p", null, h("strong", null, "নারী · Women: "), dc.women) : null,
          dc.men ? h("p", null, h("strong", null, "পুরুষ · Men: "), dc.men) : null
        ) : null
      )
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec fest" },
      h("h2", { class: "sec-title rv" }, L.festivities),
      alpana("rv"),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events", tilt: 18, depth: 100, spread: 0.7 }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      alpana("rv"),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p, i) => h("div", { class: "polaroid", style: { "--r": `${[-3, 2, -1.5, 3, -2][i % 5]}deg` } }, IC.photo(p))), { variant: "photos", tilt: 0, depth: 160, spread: 0.6 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card foil-frame anim" },
      h("div", { class: "rc-garland", "aria-hidden": "true" },
        Array.from({ length: 6 }, (_, i) => leaf("rl", { "--i": i })),
        Array.from({ length: 9 }, (_, i) => flower(i, "rg", { "--i": i }))),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title foil-text" }, L.reception),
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
      alpana("rv"),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#fff3d6", block: "#fde2a7", park: "#cde8b5", water: "#a7dbe0", route: "#c2185b", pin: "#c2185b" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      h("div", { class: "closing-flowers", "aria-hidden": "true" },
        leaf("cl l1"), leaf("cl l2"), leaf("cl l3"), leaf("cl l4"),
        [0, 1, 2, 1, 0].map((k, i) => flower(k, "cf", { "--i": i }))),
      h("p", { class: "closing-msg rv" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d1" }, d.closingLine) : null,
      h("p", { class: "initials rv d2" }, h("span", { class: "foil-text" }, a), h("i", { class: "foil-text" }, "&"), h("span", { class: "foil-text" }, b))
    );
  }

  // ------------------------------------------------------------ ambient audio controller
  function audioController(d) {
    const src = d.music?.src || d.music || d.audio;
    if (!src) return null;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;

    const btn = h("button", {
      class: "audio-pill",
      type: "button",
      "aria-label": "Toggle wedding music",
      "aria-pressed": "false"
    },
      h("span", { class: "ap-disc" }, h("i", null), h("i", null), h("i", null)),
      h("span", { class: "ap-label" }, "সংগীত")
    );

    let playing = false, fadeTimer = null;
    const fadeTo = (targetVol, onDone) => {
      clearInterval(fadeTimer);
      fadeTimer = setInterval(() => {
        const diff = targetVol - audio.volume;
        if (Math.abs(diff) <= 0.04) {
          audio.volume = targetVol;
          clearInterval(fadeTimer);
          if (onDone) onDone();
        } else {
          audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(diff) * 0.04));
        }
      }, 45);
    };

    const play = () => {
      audio.play().then(() => {
        playing = true;
        btn.classList.add("is-playing");
        btn.setAttribute("aria-pressed", "true");
        fadeTo(0.65);
      }).catch(() => {});
    };

    const pause = () => {
      playing = false;
      btn.classList.remove("is-playing");
      btn.setAttribute("aria-pressed", "false");
      fadeTo(0, () => audio.pause());
    };

    btn.addEventListener("click", () => (playing ? pause() : play()));
    document.addEventListener("hu:open", play, { once: true });

    return btn;
  }

  // ------------------------------------------------------------ core.js component wrappers
  const origEventCard = IC.eventCard;
  IC.eventCard = function (ev, d) {
    const card = origEventCard.call(IC, ev, d);
    card.classList.add("hu-event-card", "foil-frame");
    card.prepend(h("span", { class: "ev-corner tl", "aria-hidden": "true" }));
    card.append(h("span", { class: "ev-corner br", "aria-hidden": "true" }));
    return card;
  };

  const origCalendar = IC.calendar;
  IC.calendar = function (d) {
    const cal = origCalendar.call(IC, d);
    cal.classList.add("hu-calendar");
    const activeCell = cal.querySelector(".is-today, .active, [aria-current='date'], td.selected, .cal-day.on");
    if (activeCell) {
      activeCell.classList.add("hu-marked-day");
      activeCell.append(h("span", {
        class: "day-ring",
        "aria-hidden": "true",
        svg: `<svg viewBox="0 0 44 44"><path d="M22 4 C34 3, 41 12, 40 23 C39 34, 30 41, 19 40 C9 39, 3 30, 5 19 C6 10, 14 5, 25 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
      }));
    }
    return cal;
  };

  function render(d, root) {
    root.append(
      ...[
        hero(d),
        saveTheDate(d),
        festivities(d),
        dressCode(d),
        story(d),
        reception(d),
        locationSec(d),
        closing(d)
      ].filter(Boolean)
    );
    const player = audioController(d);
    if (player) document.body.appendChild(player);
  }

  // Garlands swing with scroll speed only.
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => { target = Math.max(-10, Math.min(10, v * 0.4)); if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    swing += (target - swing) * 0.12; target *= 0.9;
    const g = document.querySelector(".hang");
    if (g) g.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  // Dynamic metallic foil reflection via mobile tilt or desktop pointer
  let foilAngle = 115;
  const updateFoil = (deg) => {
    foilAngle = Math.max(65, Math.min(165, deg));
    document.documentElement.style.setProperty("--foil-angle", foilAngle.toFixed(1) + "deg");
  };
  window.addEventListener("pointermove", (e) => {
    const ratio = e.clientX / Math.max(1, window.innerWidth);
    updateFoil(80 + ratio * 70);
  }, { passive: true });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma !== null) updateFoil(115 + e.gamma * 0.9);
  }, { passive: true });

  IC.boot({ id: "holud-utsav", intro, render });
})();