/* Emerald Nikah — emerald & gold, carved Mughal doors, brass lantern reveal.
 *
 * Real-photo slots (optional). Drop these into  templates/emerald-nikah/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn version, so nothing breaks.
 *   lantern.png    brass lantern, on transparent OR pure black background
 *   florals.png    white floral spray, on transparent OR pure black background
 *   doors.jpg      closed carved double doors, straight-on (split in half in code)
 *   glow.jpg       warm golden bokeh / candlelight (seen behind the doors)
 *   marble.jpg     dark emerald marble or velvet (dark sections)
 *   paper.jpg      ivory cotton paper (light sections)
 *   gold-foil.jpg  gold leaf foil texture (gold lettering and frames)
 * Black backgrounds are removed with a screen blend, so no cut-outs are needed.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;

  const BASE = ((document.currentScript && document.currentScript.src) || "/templates/emerald-nikah/app.js")
    .replace(/[^/]*$/, "") + "assets/";

  // ------------------------------------------------------------ drawn fallbacks
  // Brass lantern: cylindrical metal shading, pierced dome, arched amber glass, candle.
  // "$" is replaced with a per-instance prefix so gradient ids never collide.
  const LANTERN_SRC = `<svg viewBox="0 0 120 232" aria-hidden="true">
    <defs>
      <linearGradient id="$m" x1="0" x2="1">
        <stop offset="0" stop-color="#3b2a0d"/><stop offset=".16" stop-color="#7d5c22"/><stop offset=".3" stop-color="#e6cf92"/>
        <stop offset=".4" stop-color="#b48c3d"/><stop offset=".62" stop-color="#6f5020"/><stop offset=".84" stop-color="#b89448"/><stop offset="1" stop-color="#33240a"/>
      </linearGradient>
      <linearGradient id="$b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e1a6"/><stop offset=".45" stop-color="#b08a3c"/><stop offset="1" stop-color="#4e3810"/></linearGradient>
      <radialGradient id="$g" cx=".5" cy=".7" r=".75"><stop offset="0" stop-color="#fff4cf"/><stop offset=".3" stop-color="#ffcf6e"/><stop offset=".7" stop-color="#d8861a"/><stop offset="1" stop-color="#6e3606"/></radialGradient>
      <radialGradient id="$f" cx=".5" cy=".65" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fff0b0"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient>
    </defs>
    <g fill="none" stroke="url(#$b)" stroke-width="2">
      <ellipse cx="60" cy="5" rx="2.6" ry="4.6"/><ellipse cx="60" cy="13" rx="1" ry="4.6" stroke-width="2.4"/><ellipse cx="60" cy="21" rx="2.6" ry="4.6"/><ellipse cx="60" cy="29" rx="1" ry="4.6" stroke-width="2.4"/>
    </g>
    <circle cx="60" cy="38" r="4.6" fill="none" stroke="url(#$b)" stroke-width="2.4"/>
    <path d="M57 42.5h6l-.8 5.5h-4.4z" fill="url(#$m)"/>
    <path d="M35 80C35 67 47 63 53 57c3-3 5-6 7-9 2 3 4 6 7 9 6 6 18 10 18 23z" fill="url(#$m)"/>
    <g class="holes" fill="#ffd27a">
      <circle cx="60" cy="62" r="1.3"/><circle cx="54" cy="68" r="1.4"/><circle cx="66" cy="68" r="1.4"/><circle cx="60" cy="71" r="1.6"/>
      <circle cx="47" cy="74" r="1.3"/><circle cx="73" cy="74" r="1.3"/><circle cx="54" cy="76" r="1.5"/><circle cx="66" cy="76" r="1.5"/><circle cx="41" cy="77" r="1"/><circle cx="79" cy="77" r="1"/>
    </g>
    <rect x="31" y="80" width="58" height="6" rx="1.5" fill="url(#$b)"/>
    <rect x="33" y="86" width="54" height="2.5" fill="#4a3511"/>
    <!-- glass -->
    <path d="M44 89h32v70H44z" fill="url(#$g)"/>
    <path d="M33 91l11-2v70l-11-2z" fill="url(#$g)"/><path d="M87 91l-11-2v70l11-2z" fill="url(#$g)"/>
    <!-- candle + flame, seen through the glass -->
    <rect x="56" y="138" width="8" height="19" rx="1" fill="#efe3c4" opacity=".9"/>
    <g class="flame"><ellipse cx="60" cy="128" rx="14" ry="16" fill="url(#$f)"/><path d="M60 119c3.6 5 5.4 8.6 5.4 11.4a5.4 5.4 0 0 1-10.8 0c0-2.8 1.8-6.4 5.4-11.4z" fill="#fffbe6"/></g>
    <!-- unlit shade over the glass -->
    <path class="shade" d="M33 91l11-2h32l11 2v66l-11 2H44l-11-2z" fill="#0c211b"/>
    <!-- pierced metal frames with pointed-arch windows -->
    <path fill-rule="evenodd" fill="url(#$m)" d="M44 89h32v70H44zM48.5 155v-41c0-8 5.5-13 11.5-17 6 4 11.5 9 11.5 17v41z"/>
    <path fill-rule="evenodd" fill="url(#$m)" d="M33 91l11-2v70l-11-2zM36 153v-37c0-6 2.4-10 5-13 1 1.2 1.2 1.6 1.2 2.2V155z" opacity=".95"/>
    <path fill-rule="evenodd" fill="url(#$m)" d="M87 91l-11-2v70l11-2zM84 153v-37c0-6-2.4-10-5-13-1 1.2-1.2 1.6-1.2 2.2V155z" opacity=".95"/>
    <g fill="none" stroke="url(#$m)" stroke-width="1.1" opacity=".9">
      <path d="M48.5 122c4 3 7.5 4 11.5 4s7.5-1 11.5-4M48.5 146c4-3 7.5-4 11.5-4s7.5 1 11.5 4M60 98v18"/>
    </g>
    <path d="M33 91l11-2v70l-11-2z" fill="#000" opacity=".32"/><path d="M87 91l-11-2v70l11-2z" fill="#000" opacity=".18"/>
    <rect x="42.6" y="88" width="2.8" height="72" fill="url(#$b)"/><rect x="74.6" y="88" width="2.8" height="72" fill="url(#$b)"/>
    <rect x="31" y="159" width="58" height="6" rx="1.5" fill="url(#$b)"/>
    <path d="M33 165h54c-2 12-13 20-27 24-14-4-25-12-27-24z" fill="url(#$m)"/>
    <g class="holes" fill="#ffd27a"><circle cx="48" cy="171" r="1.2"/><circle cx="60" cy="173" r="1.5"/><circle cx="72" cy="171" r="1.2"/><circle cx="54" cy="179" r="1.1"/><circle cx="66" cy="179" r="1.1"/></g>
    <path d="M56.5 189h7l-1.5 7h-4z" fill="url(#$b)"/>
    <circle cx="60" cy="200" r="4" fill="url(#$m)"/>
    <path d="M60 204c2 4 2.4 9 0 16-2.4-7-2-12 0-16z" fill="url(#$b)"/>
  </svg>`;

  // Crescent and star, cut from two circles (not a box-shadow).
  const CRESCENT = `<svg viewBox="0 0 40 40" aria-hidden="true"><defs>${foilDef("cf")}</defs>
    <path d="M19.41 4.01A16 16 0 1 0 34.76 26.18 13.5 13.5 0 0 1 19.41 4.01z" fill="url(#cf)"/>
    <path d="M29.5 9.2l1.05 2.6 2.8.2-2.15 1.8.68 2.72-2.38-1.48-2.38 1.48.68-2.72-2.15-1.8 2.8-.2z" fill="url(#cf)"/></svg>`;

  // Khatam (8-point star) ornament with flanking rules — static, no spin.
  const KHATAM = `<svg viewBox="0 0 220 40" aria-hidden="true"><defs>${foilDef("kf")}</defs>
    <g fill="none" stroke="url(#kf)">
      <path d="M8 20h76M136 20h76" stroke-width="1"/><path d="M70 16l6 4-6 4M150 16l-6 4 6 4" stroke-width="1"/>
      <g transform="translate(90 0) scale(.4)" stroke-width="2.6">
        <path d="M50 6L62.89 18.89H81.11V37.11L94 50 81.11 62.89V81.11H62.89L50 94 37.11 81.11H18.89V62.89L6 50 18.89 37.11V18.89H37.11z"/>
        <path d="M50 20L58.79 28.79H71.21V41.21L80 50 71.21 58.79V71.21H58.79L50 80 41.21 71.21H28.79V58.79L20 50 28.79 41.21V28.79H41.21z" stroke-width="1.6"/>
      </g>
    </g><circle cx="110" cy="20" r="2.6" fill="url(#kf)"/></svg>`;

  function foilDef(id) {
    return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a6420"/><stop offset=".28" stop-color="#e9d08c"/><stop offset=".45" stop-color="#b38a3a"/>
      <stop offset=".62" stop-color="#f7e8b6"/><stop offset=".8" stop-color="#a47c2e"/><stop offset="1" stop-color="#6e4e16"/></linearGradient>`;
  }

  // ------------------------------------------------------------ photo slots
  // Probe each optional photo once; mark <html> so CSS can switch layers on.
  const has = {};
  ["lantern.png", "florals.png", "doors.jpg"].forEach((f) => {
    const key = f.split(".")[0];
    const img = new Image();
    has[key] = new Promise((res) => { img.onload = () => res(true); img.onerror = () => res(false); });
    img.src = BASE + f;
    has[key].then((ok) => ok && document.documentElement.classList.add("has-" + key));
  });

  let lid = 0;
  const lantern = (cls = "") => {
    const n = "l" + ++lid;
    const el = h("div", { class: `lantern ${cls}`, svg: LANTERN_SRC.replace(/\$/g, n) });
    const photo = document.createElement("img");
    photo.className = "lantern-photo";
    photo.alt = "";
    photo.decoding = "async";
    has.lantern.then((ok) => { if (ok) { photo.src = BASE + "lantern.png"; el.append(photo); } });
    return el;
  };

  const florals = (cls) => h("div", { class: `florals ${cls}`, "aria-hidden": "true" });

  // Glints: a few soft, irregular points of light instead of a uniform dot grid.
  const glints = (n, seed, cls = "stars") =>
    h("div", { class: cls, "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => {
      const r = (k) => ((i + 1) * k * seed) % 100;
      return h("i", { style: { "--i": i, "--s": (1 + (r(13) % 3) * 0.6).toFixed(1) + "px", "--o": (0.35 + (r(7) % 6) / 10).toFixed(2),
        left: `${r(37)}%`, top: `${r(53) * 0.7}%` } });
    }));

  // Rose & jasmine petals only — no confetti.
  const PETALS = ["#fffaf0", "#f6e7da", "#efd3c6", "#e9d8a6"];

  // ------------------------------------------------------------ intro: carved doors
  function intro(d, open) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const door = (side) => h("div", { class: `door ${side}` },
      h("div", { class: "door-panel" },
        h("span", { class: "panel top" }), h("span", { class: "panel bottom" }),
        h("span", { class: "studs" }), h("span", { class: "handle" }, h("i"))
      )
    );
    const gate = h("button", { class: "gate", type: "button", "aria-label": L.tapDoors },
      h("div", { class: "gate-light" },
        h("p", { class: "gl-names" }, p1.name, h("i", null, "&"), p2.name)
      ),
      door("left"), door("right")
    );
    const scene = h("div", { class: "door-scene" },
      glints(22, 7),
      lantern("hang l1 lit"), lantern("hang l2 lit"),
      d.emblem === "bismillah" ? IC.emblem(d, "gate-emblem") : null,
      h("div", { class: "arch-wrap" }, gate),
      h("p", { class: "hint" }, L.tapDoors)
    );
    let done = false;
    gate.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => scene.classList.add("zoom"), 1100);
      setTimeout(() => {
        open();
        document.dispatchEvent(new Event("en:open"));
        IC.fx.rain({ count: 28, kinds: ["petal"], colors: PETALS });
      }, 1600);
      setTimeout(() => scene.classList.add("gone"), 2300);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const n1 = h("h1", { class: "name foil-text n1" }, p1.name || "");
    const n2 = h("h1", { class: "name foil-text n2" }, p2.name || "");
    const sec = h("section", { class: "hero" },
      glints(18, 11, "stars anim"),
      lantern("hang h1 lit anim"), lantern("hang h2 lit anim"),
      h("div", { class: "m-arch foil-frame" },
        d.cover ? h("div", { class: "m-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
        h("div", { class: "m-inner" },
          IC.emblem(d, "rv"),
          h("p", { class: "together rv d1" }, L.together),
          n1,
          p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
          h("div", { class: "crescent", svg: CRESCENT, "aria-hidden": "true" }),
          n2,
          p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
          h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
        ),
        florals("fl-hero")
      ),
      h("div", { class: "scroll-cue anim", "aria-hidden": "true" }, h("span"), h("span"))
    );
    // Names settle in (soft focus → sharp) once the doors open, instead of typing out.
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("en:open", reveal, { once: true });
    IC.onShow(sec, () => setTimeout(() => { if (!document.querySelector(".door-scene:not(.gone)")) reveal(); }, 80));
    return sec;
  }

  // ------------------------------------------------------------ lantern reveal
  function saveTheDate(d) {
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const lamp = h("button", { class: "lamp-btn", type: "button", "aria-label": L.lanternHint }, lantern("big"));
    const card = h("div", { class: "date-arch foil-frame", "aria-live": "polite" },
      h("p", { class: "da-label" }, L.saveDate),
      h("p", { class: "da-week" }, dp.weekday),
      h("p", { class: "da-day foil-text" }, dp.day),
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
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 36, kinds: ["petal"], colors: PETALS });
      }, 450);
    });
    return h("section", { class: "sec std dark" },
      h("h2", { class: "sec-title rv" }, L.saveDate),
      h("div", { class: "ornament rv", svg: KHATAM, "aria-hidden": "true" }),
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
      h("h2", { class: "sec-title rv" }, L.festivities),
      h("div", { class: "ornament rv", svg: KHATAM, "aria-hidden": "true" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: "events arched" }))
    );
  }

  function story(d) {
    if (!d.photos.length) return null;
    const L = labels(d);
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      h("div", { class: "ornament rv", svg: KHATAM, "aria-hidden": "true" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, "arched")), { variant: "photos", spread: 0.58, tilt: 32 }))
    );
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      lantern("rc-l l"), lantern("rc-l r"),
      glints(10, 13, "rc-stars"),
      r.note ? h("p", { class: "rc-note" }, r.note) : null,
      h("h2", { class: "rc-title foil-text" }, L.reception),
      h("div", { class: "rc-rule", "aria-hidden": "true" }),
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
      h("div", { class: "ornament rv", svg: KHATAM, "aria-hidden": "true" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: { bg: "#f4efe1", block: "#e4dcc4", park: "#c9dcc0", water: "#b7d3cf", route: "#0f4c3a", pin: "#0f4c3a" } }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    return h("section", { class: "sec closing dark" },
      florals("fl-closing rv"),
      h("div", { class: "crescent big rv", svg: CRESCENT, "aria-hidden": "true" }),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, h("span", { class: "foil-text" }, a), h("i", null, "&"), h("span", { class: "foil-text" }, b))
    );
  }

  function render(d, root) {
    root.append(...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean));
  }

  // Lanterns sway with scroll speed
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => { target = Math.max(-8, Math.min(8, v * 0.4)); if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    swing += (target - swing) * 0.1; target *= 0.9;
    document.documentElement.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "emerald-nikah", intro, render });
})();
