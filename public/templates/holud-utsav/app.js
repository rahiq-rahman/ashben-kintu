/* Holud Utshov — marigold, turmeric & magenta. Envelope + wax seal, scratch-to-reveal date. */
(function () {
  "use strict";
  const { h, L: labels } = IC;
  const MARI = [IC.art.marigold("#f59e0b", "#ea580c"), IC.art.marigold("#fbbf24", "#d97706"), IC.art.marigold("#fb7185", "#be123c")];
  const flower = (i, cls, style) => IC.img(MARI[i % 3], { class: cls, style });

  function bunting(n = 11) {
    const cols = ["#c2185b", "#f59e0b", "#2e7d32", "#ea580c", "#7b1fa2"];
    return h("div", { class: "bunting anim", "aria-hidden": "true" },
      Array.from({ length: n }, (_, i) => h("i", { style: { "--c": cols[i % cols.length], "--i": i } }))
    );
  }

  // ------------------------------------------------------------ intro: envelope
  function intro(d, open) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    const [p1, p2] = IC.people(d);
    const seal = h("button", { class: "seal", type: "button", "aria-label": L.tapSeal }, h("span", null, a, h("i", null, "&"), b));
    const scene = h("div", { class: "env-scene" },
      bunting(13),
      h("div", { class: "env-garland", "aria-hidden": "true" }, Array.from({ length: 16 }, (_, i) => flower(i, "eg", { "--i": i }))),
      h("div", { class: "envelope" },
        h("div", { class: "env-back" }),
        h("div", { class: "env-card" },
          h("p", { class: "ec-kicker" }, d.wedding.title || "Wedding"),
          h("p", { class: "ec-names" }, p1.name, h("i", null, "&"), p2.name)
        ),
        h("div", { class: "env-front" }),
        h("div", { class: "env-flap" }),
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
      IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 40, kinds: ["marigold", "petal"], colors: ["#f59e0b", "#ea580c", "#fbbf24", "#c2185b"] });
      setTimeout(() => scene.classList.add("rise"), 700);
      setTimeout(() => {
        open();
        IC.fx.rain({ count: 55, kinds: ["marigold", "petal"], colors: ["#f59e0b", "#ea580c", "#fbbf24", "#e11d74"] });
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
      Array.from({ length: 22 }, (_, i) => flower(i, "wf", { "--a": `${(i / 22) * 360}deg` }))
    );
    return h("section", { class: "hero" },
      bunting(11),
      h("div", { class: "hang anim", "aria-hidden": "true" }, [6, 9, 5, 8, 6].map((n, i) => IC.img(IC.art.marigoldString(n, true), { class: "hang-s", style: { "--i": i } }))),
      h("div", { class: "hero-inner" },
        IC.emblem(d, "rv small"),
        h("p", { class: "together rv" }, L.together),
        h("div", { class: "frame rv d1" },
          ring,
          h("div", { class: "frame-photo" }, d.cover ? h("img", { src: d.cover.src, alt: "" }) : null)
        ),
        h("h1", { class: "names rv d2" }, h("span", null, p1.name), h("i", null, "&"), h("span", null, p2.name)),
        h("div", { class: "parents rv d3" },
          p1.parents ? h("p", null, IC.fill(p1.rel, p1.parents)) : null,
          p2.parents ? h("p", null, IC.fill(p2.rel, p2.parents)) : null
        ),
        h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
      )
    );
  }

  // ------------------------------------------------------------ scratch to reveal
  function saveTheDate(d) {
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const panel = h("div", { class: "ticket-inner" },
      h("p", { class: "t-week" }, dp.weekday),
      h("p", { class: "t-day" }, dp.day),
      h("p", { class: "t-month" }, `${dp.month} ${dp.year}`),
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
      g.addColorStop(0, "#f7d774"); g.addColorStop(0.45, "#d9a520"); g.addColorStop(0.55, "#fbe7a1"); g.addColorStop(1, "#c98a12");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, hgt);
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < 260; i++) { ctx.fillStyle = i % 2 ? "#fff" : "#8a5a00"; ctx.fillRect(Math.random() * w, Math.random() * hgt, 1.5, 1.5); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#7a2e00"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "600 15px Montserrat, 'Hind Siliguri', sans-serif";
      ctx.fillText("✦  " + L.scratchHint + "  ✦", w / 2, hgt / 2);
      ctx.globalCompositeOperation = "destination-out";
    };
    const finish = () => {
      if (done) return;
      done = true;
      canvas.classList.add("cleared");
      revealBtn.hidden = true;
      const r = ticket.getBoundingClientRect();
      IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 90, kinds: ["marigold", "confetti", "petal"], colors: ["#f59e0b", "#ea580c", "#c2185b", "#2e7d32", "#fbbf24"] });
    };
    const scratch = (x, y) => {
      if (!ctx || done) return;
      ctx.lineWidth = 42; ctx.lineCap = "round";
      ctx.beginPath();
      if (last) ctx.moveTo(last.x, last.y); else ctx.moveTo(x, y);
      ctx.lineTo(x, y); ctx.stroke();
      last = { x, y };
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
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, ticket),
      revealBtn,
      h("div", { class: "rv" }, IC.countdown(d)),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec fest" },
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events", tilt: 18, depth: 100, spread: 0.7 }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p, i) => h("div", { class: "polaroid", style: { "--r": `${[-3, 2, -1.5, 3, -2][i % 5]}deg` } }, IC.photo(p))), { variant: "photos", tilt: 0, depth: 160, spread: 0.6 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      h("div", { class: "rc-garland", "aria-hidden": "true" }, Array.from({ length: 9 }, (_, i) => flower(i, "rg", { "--i": i }))),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title" }, L.reception),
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
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#fff3d6", block: "#fde2a7", park: "#cde8b5", water: "#a7dbe0", route: "#c2185b", pin: "#c2185b" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing" },
      h("div", { class: "closing-flowers", "aria-hidden": "true" }, [0, 1, 2, 1, 0].map((k, i) => flower(k, "cf", { "--i": i }))),
      h("p", { class: "closing-msg rv" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d1" }, d.closingLine) : null,
      h("p", { class: "initials rv d2" }, a, h("i", null, "&"), b)
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  // Garland swing with scroll speed
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => { target = Math.max(-12, Math.min(12, v * 0.5)); if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    swing += (target - swing) * 0.15; target *= 0.9;
    const g = document.querySelector(".hang");
    if (g) g.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "holud-utsav", intro, render });
})();
