/* Mehndi art: shared artwork and helpers for the "video-style" designs (Shaam-e-Mehndi, Gendaphool,
 * Jhoola, Qubool, Lifafa, Gulabi, Dholak, Mayoon, Dulha).
 * Everything here is original SVG/CSS: drape swags, gathered curtains, marigold fringes, fairy
 * lights, dhol drums, henna plates, chhatri umbrellas, mandalas, glitter rings, fireworks, bokeh,
 * lanterns, swings, a month calendar and faceless illustrated figures. Colours are plain hex so the
 * palette engine in core.js recolours them. Repeated flowers are SVG <symbol>s + <use>, so a scene
 * with hundreds of marigolds stays small.
 *
 * Scene choreography: a hero is a "stage" whose data-step changes as NA.pages moves on.
 * Pages carry ._step (a name the CSS reacts to) and ._dur (ms). See MA.page().
 */
(function () {
  "use strict";
  const { h } = IC;
  const MA = (window.MA = {});
  const uid = (p) => p + Math.random().toString(36).slice(2, 7);
  const rnd = (seed) => { let s = seed || 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
  MA.rnd = rnd;

  /** Inline SVG (so CSS can animate parts of it). */
  MA.svg = (svg, cls = "", extra = {}) => h("div", Object.assign({ class: `ma-svg ${cls}`, svg, "aria-hidden": "true" }, extra));
  /** A page for NA.pages with a stage step and a duration. */
  MA.page = (step, dur, ...kids) => { const el = h("div", { class: `pg pg-${step}` }, ...kids); el._step = step; el._dur = dur; return el; };

  // ------------------------------------------------------------ words
  MA.T = {
    en: { mehndi: "Mehndi", mayoon: "Mayoon", dholki: "Dholki", nikah: "Nikah", ki: "ki", invited: "You're invited", tapPlay: "Tap to begin", tapEnvelope: "Tap the seal to open", tapCurtain: "Tap to open the curtains", tapSwing: "Tap to begin", awaiting: "Awaiting to welcome you", thanks: "Thank You", presence: "Your presence would make our day more special", duas: "Please keep the couple in your duas", welcome: "Welcome to the", ceremony: "Ceremony", ladies: "Ladies only", host: "Hosted by" },
    bn: { mehndi: "মেহেদি", mayoon: "মাইয়ুন", dholki: "ঢোলকি", nikah: "নিকাহ", ki: "-এর", invited: "আপনি আমন্ত্রিত", tapPlay: "শুরু করতে ট্যাপ করুন", tapEnvelope: "খুলতে সিলে ট্যাপ করুন", tapCurtain: "পর্দা খুলতে ট্যাপ করুন", tapSwing: "শুরু করতে ট্যাপ করুন", awaiting: "আপনার অপেক্ষায়", thanks: "ধন্যবাদ", presence: "আপনার উপস্থিতি আমাদের দিনটিকে আরও বিশেষ করবে", duas: "নবদম্পতির জন্য দোয়া করবেন", welcome: "স্বাগতম", ceremony: "অনুষ্ঠান", ladies: "শুধু মহিলাদের জন্য", host: "আয়োজনে" },
    hi: { mehndi: "मेहंदी", mayoon: "मायूँ", dholki: "ढोलकी", nikah: "निकाह", ki: "की", invited: "आप आमंत्रित हैं", tapPlay: "शुरू करने के लिए टैप करें", tapEnvelope: "खोलने के लिए मुहर पर टैप करें", tapCurtain: "पर्दे खोलने के लिए टैप करें", tapSwing: "शुरू करने के लिए टैप करें", awaiting: "आपके स्वागत की प्रतीक्षा", thanks: "धन्यवाद", presence: "आपकी उपस्थिति हमारे दिन को और ख़ास बनाएगी", duas: "दूल्हा-दुल्हन को अपनी दुआओं में याद रखें", welcome: "स्वागत है", ceremony: "समारोह", ladies: "केवल महिलाओं के लिए", host: "आयोजक" },
  };
  MA.t = (d) => MA.T[d.lang] || MA.T.en;

  /** The person a single-honoree event is for ("bride" or "groom"), with name. */
  MA.honoree = (d, side = "bride") => (side === "groom" ? d.couple.groom : d.couple.bride);
  /** Event title (the form's "title", or a default like "Mehndi"). */
  MA.eventTitle = (d, fallback) => d.wedding.title || fallback;
  /** "Farah's Mehndi" / "ফারাহ-এর মেহেদি" / "फ़राह की मेहंदी" as [name, joiner, title]. */
  MA.possessive = (d, name, title) => {
    if (d.lang === "bn") return [name, "এর", title];
    if (d.lang === "hi") return [name, "की", title];
    return [`${name}'s`, "", title];
  };

  // ------------------------------------------------------------ symbol defs (flowers, leaves, bulbs)
  const GOLD = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e7b0"/><stop offset=".45" stop-color="#c9a34e"/><stop offset=".7" stop-color="#9a7428"/><stop offset="1" stop-color="#e8cf86"/></linearGradient>`;
  MA.GOLD = GOLD;
  /** Marigold, radius ~10 around 0,0. */
  const marigoldSym = (id, c1 = "#f59e0b", c2 = "#d9620b", c0 = "#fde68a") => {
    let s = `<radialGradient id="${id}g" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient><g id="${id}">`;
    for (let ring = 0; ring < 3; ring++) {
      const r = 7.4 - ring * 2.4, n = 12 - ring * 3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + ring * 17;
        s += `<ellipse cx="${r}" cy="0" rx="${3.6 - ring * 0.6}" ry="${2.6 - ring * 0.4}" transform="rotate(${a.toFixed(0)})" fill="url(#${id}g)" stroke="${c2}" stroke-opacity=".4" stroke-width=".4"/>`;
      }
    }
    return s + `<circle r="1.8" fill="${c2}"/></g>`;
  };
  /** Rose, radius ~10. */
  const roseSym = (id, light = "#f8c9d2", mid = "#e47f98", dark = "#a8355a") =>
    `<radialGradient id="${id}g" cx="45%" cy="38%" r="65%"><stop offset="0" stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
    <g id="${id}"><circle r="10" fill="url(#${id}g)"/>
    <path d="M-8 2 C -8 -7 6 -9 8 -1 M-5 5 C -6 -3 4 -5 5 1 C 5 5 -1 6 -2 2 C -2 -1 2 -1 2 1" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round" opacity=".75"/>
    <path d="M-9 4 C -6 9 6 10 9 4" fill="none" stroke="${light}" stroke-width=".9" opacity=".8"/></g>`;
  /** Five-petal blossom (jasmine, tuberose, small fillers), radius ~6. */
  const blossomSym = (id, c = "#fffaf0", center = "#f2c14e", edge = "#d9cdb4") =>
    `<g id="${id}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-3.6" rx="2.4" ry="3.6" transform="rotate(${a})" fill="${c}" stroke="${edge}" stroke-width=".35"/>`).join("")}<circle r="1.4" fill="${center}"/></g>`;
  const leafSym = (id, c = "#5f7d3e", c2 = "#41602a") => `<g id="${id}"><path d="M0 0 C 5 -4 12 -3 16 0 C 12 3 5 4 0 0Z" fill="${c}"/><path d="M1 0 H14" stroke="${c2}" stroke-width=".5"/></g>`;
  const sunflowerSym = (id) => `<g id="${id}">${Array.from({ length: 14 }, (_, i) => `<ellipse cx="0" cy="-7" rx="2" ry="5" transform="rotate(${i * (360 / 14)})" fill="#f7c42c" stroke="#d99a10" stroke-width=".3"/>`).join("")}<circle r="4.4" fill="#6b3f12"/><circle r="3" fill="#4a2a0c"/></g>`;
  MA.sym = { marigold: marigoldSym, rose: roseSym, blossom: blossomSym, leaf: leafSym, sunflower: sunflowerSym };
  const use = (id, x, y, s = 1, r = 0) => `<use href="#${id}" transform="translate(${x.toFixed ? x.toFixed(1) : x} ${y.toFixed ? y.toFixed(1) : y}) rotate(${r}) scale(${s})"/>`;
  MA.use = use;

  // ------------------------------------------------------------ drapes and curtains
  /**
   * Festoon swags across the top (layers of gathered fabric). o.layers: [{ color, color2, drop, n, y }]
   * o.chandelier: hang a crystal chandelier in the middle. viewBox 400 x 200, slice to width.
   */
  MA.swags = function (o = {}) {
    const layers = o.layers || [
      { color: "#ef6c2a", color2: "#b9401a", drop: 70, n: 3, y: 0 },
      { color: "#e2407a", color2: "#a51f55", drop: 56, n: 4, y: 26 },
    ];
    const w = 400;
    let defs = "", body = "";
    layers.forEach((L, li) => {
      const id = uid("sw");
      defs += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.color2}"/><stop offset=".45" stop-color="${L.color}"/><stop offset=".8" stop-color="${L.color}"/><stop offset="1" stop-color="${L.color2}"/></linearGradient>`;
      const span = w / L.n;
      for (let i = 0; i < L.n; i++) {
        const x0 = i * span - 6, x1 = (i + 1) * span + 6, mid = (x0 + x1) / 2, y = L.y;
        // the swag itself: a deep curve, thicker in the middle
        body += `<path d="M${x0} ${y} Q ${mid} ${y + L.drop * 1.7} ${x1} ${y} L ${x1} ${y + 10} Q ${mid} ${y + L.drop * 2.2} ${x0} ${y + 10}Z" fill="url(#${id})"/>`;
        // fold lines
        for (let k = 1; k <= 3; k++) body += `<path d="M${x0 + 6} ${y + 4 + k * 3} Q ${mid} ${y + L.drop * (1.5 + k * 0.1)} ${x1 - 6} ${y + 4 + k * 3}" fill="none" stroke="${L.color2}" stroke-width="1.2" opacity=".55"/>`;
      }
      // gathered tails at the joins
      for (let i = 0; i <= L.n; i++) {
        const x = i * span;
        const tl = L.drop * 0.95;
        body += `<path d="M${x - 6} ${L.y} C ${x - 10} ${L.y + tl * 0.5} ${x - 5} ${L.y + tl * 0.8} ${x - 2} ${L.y + tl} L ${x + 2} ${L.y + tl} C ${x + 5} ${L.y + tl * 0.8} ${x + 10} ${L.y + tl * 0.5} ${x + 6} ${L.y}Z" fill="url(#${id})" stroke="${L.color2}" stroke-width=".6"/>`;
        body += `<ellipse cx="${x}" cy="${L.y + 4}" rx="7" ry="4" fill="${L.color2}"/>`;
        if (li === layers.length - 1 && o.tassels !== false) body += `<path d="M${x} ${L.y + tl} v8" stroke="#d4a62a" stroke-width="1.2"/><path d="M${x - 2.5} ${L.y + tl + 8} h5 l1.5 10 h-8z" fill="#d4a62a"/>`;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMin slice"><defs>${defs}</defs>${body}</svg>`;
  };

  /** One gathered curtain panel (left side; mirror it with CSS for the right). Tie-back optional. */
  MA.curtain = function (o = {}) {
    const c = o.color || "#f2b51c", c2 = o.color2 || "#c97f06", c3 = o.color3 || "#ffe07a", tie = o.tie, id = uid("cu");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 600" preserveAspectRatio="none"><defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${Array.from({ length: 9 }, (_, i) => `<stop offset="${(i / 8).toFixed(3)}" stop-color="${i % 2 ? c2 : i % 4 === 0 ? c3 : c}"/>`).join("")}</linearGradient></defs>`;
    if (tie) {
      // drawn back to the side: narrow at the tie, flaring above and below
      s += `<path d="M0 0 H160 C 150 120 70 220 52 300 C 70 380 110 520 120 600 H0Z" fill="url(#${id})"/>`;
      s += `<path d="M160 0 C 150 120 70 220 52 300 C 70 380 110 520 120 600" fill="none" stroke="${c2}" stroke-width="2" opacity=".6"/>`;
      if (tie !== true) s += `<ellipse cx="34" cy="300" rx="32" ry="14" fill="${tie}"/><ellipse cx="34" cy="300" rx="22" ry="8" fill="${tie}" stroke="#fff" stroke-opacity=".35"/>
        ${[0, 1, 2, 3, 4].map((k) => `<path d="M${18 + k * 8} 310 v${26 + (k % 2) * 10}" stroke="${tie}" stroke-width="3" stroke-linecap="round"/>`).join("")}`;
    } else {
      s += `<rect width="160" height="600" fill="url(#${id})"/>`;
      s += `<path d="M0 588 Q 20 600 40 588 T 80 588 T 120 588 T 160 588 V600 H0Z" fill="${c2}" opacity=".6"/>`;
    }
    return s + `</svg>`;
  };

  /** Sheer drapery (white or blush voile), full width, gathered at the top. */
  MA.sheer = function (o = {}) {
    const c = o.color || "#ffffff", e = o.edge || "#e9dcd2", id = uid("sh");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 400" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="1">`;
    for (let i = 0; i <= 12; i++) s += `<stop offset="${(i / 12).toFixed(3)}" stop-color="${c}" stop-opacity="${i % 2 ? 0.55 : 0.92}"/>`;
    s += `</linearGradient></defs><rect width="200" height="400" fill="url(#${id})"/>`;
    for (let i = 1; i < 12; i++) s += `<path d="M${(i * 200) / 12} 0 C ${(i * 200) / 12 + 4} 140 ${(i * 200) / 12 - 4} 260 ${(i * 200) / 12 + 2} 400" fill="none" stroke="${e}" stroke-width=".7" opacity=".6"/>`;
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ lights
  /** Sagging strings of fairy lights (inline: bulbs twinkle with CSS). rows: list of [y, sag]. */
  MA.fairyLights = function (o = {}) {
    const rows = o.rows || [[8, 30], [30, 26]], n = o.n || 18, warm = o.color || "#ffe08a";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" class="ma-lights">`;
    rows.forEach(([y, sag], ri) => {
      const spans = o.spans || 3, w = 400 / spans;
      for (let k = 0; k < spans; k++) {
        const x0 = k * w, x1 = x0 + w;
        s += `<path d="M${x0} ${y} Q ${x0 + w / 2} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="#5a4a2a" stroke-width=".7" opacity=".7"/>`;
        for (let i = 1; i < n / spans; i++) {
          const t = i / (n / spans), bx = x0 + w * t, by = y + sag * 2 * 2 * t * (1 - t) + 3;
          s += `<circle class="bulb" style="animation-delay:${(((ri * 7 + k * 5 + i * 3) % 11) * 0.21).toFixed(2)}s" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.4" fill="${warm}"/>`;
        }
      }
    });
    return s + `</svg>`;
  };
  /** Vertical strands of tiny lights (for behind sheer curtains). */
  MA.lightStrands = function (o = {}) {
    const n = o.n || 14, warm = o.color || "#ffe6a8";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" preserveAspectRatio="none" class="ma-lights">`;
    for (let i = 0; i < n; i++) {
      const x = 6 + (i * 188) / (n - 1);
      for (let k = 0; k < 18; k++) s += `<circle class="bulb" style="animation-delay:${(((i * 3 + k * 7) % 13) * 0.17).toFixed(2)}s" cx="${x}" cy="${6 + k * 16 + (i % 2) * 8}" r="1.1" fill="${warm}"/>`;
    }
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ marigold work
  /** A fringe of hanging marigold strings with optional rose and bulb accents (viewBox 400 x H). */
  MA.marigoldFringe = function (o = {}) {
    const n = o.n || 22, H = o.height || 220, id1 = uid("mg"), id2 = uid("mg"), id3 = uid("mg"), idr = uid("ro"), idl = uid("lf");
    const R = rnd(o.seed || 7);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${H}" preserveAspectRatio="xMidYMin slice"><defs>${marigoldSym(id1)}${marigoldSym(id2, "#fbbf24", "#d97706")}${marigoldSym(id3, "#fb923c", "#c2410c")}${roseSym(idr, "#ffd0dc", "#e8577e", "#a3173f")}${leafSym(idl)}</defs>`;
    if (o.band !== false) s += `<rect x="0" y="0" width="400" height="16" fill="${o.bandColor || "#7a4a12"}"/>`;
    for (let i = 0; i < n; i++) {
      const x = 8 + (i * 384) / (n - 1), len = (o.min || 0.45) * H + R() * (H * (1 - (o.min || 0.45)) - 20) * (i % 2 ? 0.7 : 1);
      s += `<line x1="${x}" y1="10" x2="${x}" y2="${len}" stroke="#7c5a1e" stroke-width=".6"/>`;
      for (let y = 18; y < len; y += 13) {
        const pick = (Math.floor(y / 13) + i) % 3;
        s += use(pick === 0 ? id1 : pick === 1 ? id2 : id3, x, y, 0.72, (y * 7) % 360);
        if (o.roses && (Math.floor(y / 13) + i) % 5 === 0) s += use(idr, x, y, 0.62);
      }
      s += `<path d="M${x} ${len + 2} c 4 6 4 10 0 14 c -4 -4 -4 -8 0 -14z" fill="#d4a62a" stroke="#8a6a12" stroke-width=".5"/>`;
      if (o.bells) s += `<path d="M${x - 4} ${len + 16} q 4 -9 8 0z" fill="#c9a34e"/><circle cx="${x}" cy="${len + 17}" r="1.2" fill="#8a6a12"/>`;
    }
    // a thick garland rope along the top
    for (let x = 0; x <= 400; x += 7) s += use(x % 14 ? id2 : id1, x, 12 + Math.sin(x / 9) * 2, 0.9, x);
    if (o.leaves) for (let x = 0; x <= 400; x += 22) s += use(idl, x, 16, 0.9, 60 + (x % 40));
    if (o.bulbs) for (let x = 10; x <= 400; x += 26) s += `<circle class="bulb" cx="${x}" cy="${26 + (x % 3) * 6}" r="3.2" fill="#ffe9a8" style="animation-delay:${((x % 7) * 0.3).toFixed(1)}s"/>`;
    return s + `</svg>`;
  };

  /** A rope of marigolds following a path, for wrapping pillars or framing (vertical, viewBox 30 x H). */
  MA.garlandStrand = function (o = {}) {
    const H = o.height || 300, id1 = uid("mg"), id2 = uid("mg"), idp = uid("ro");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 ${H}"><defs>${marigoldSym(id1, "#fbbf24", "#d97706")}${marigoldSym(id2)}${roseSym(idp, "#ffd5e3", "#ec4f8c", "#a3124b")}</defs><line x1="15" y1="0" x2="15" y2="${H - 26}" stroke="#7c5a1e"/>`;
    for (let y = 8; y < H - 30; y += 11) s += use((y / 11) % 2 < 1 ? id1 : id2, 15, y, 1.15, y * 3);
    if (o.top !== false) s += use(idp, 15, 6, 1.5);
    s += use(idp, 15, H - 22, 1.3);
    return s + `<path d="M11 ${H - 12} h8 l-2 10 h-4z" fill="#d4a62a"/></svg>`;
  };

  // ------------------------------------------------------------ props
  /** A dhol drum lying on its side, with a marigold garland. */
  MA.dhol = function (o = {}) {
    const body = o.body || "#c27b2a", body2 = o.body2 || "#7a4512", id = uid("dh");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body2}"/><stop offset=".35" stop-color="${body}"/><stop offset=".7" stop-color="${body}"/><stop offset="1" stop-color="${body2}"/></linearGradient>${marigoldSym(id + "m")}</defs>
      <ellipse cx="80" cy="104" rx="70" ry="5" fill="#000" opacity=".18"/>
      <path d="M26 14 H134 C 144 30 144 80 134 96 H26 C 16 80 16 30 26 14Z" fill="url(#${id})"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<path d="M${30 + k * 12} 16 L ${36 + k * 12} 94" stroke="#f3e1b6" stroke-width="1.2" opacity=".8"/><path d="M${36 + k * 12} 16 L ${30 + k * 12} 94" stroke="#f3e1b6" stroke-width="1.2" opacity=".8"/>`).join("")}
      <ellipse cx="26" cy="55" rx="14" ry="42" fill="#f1dfc0" stroke="${body2}" stroke-width="3"/><ellipse cx="26" cy="55" rx="9" ry="30" fill="#e7d0a6"/>
      <ellipse cx="134" cy="55" rx="14" ry="42" fill="#e8d3ad" stroke="${body2}" stroke-width="3"/>
      <path d="M34 14 C 60 40 100 40 126 14" fill="none" stroke="#c0262d" stroke-width="3"/>
      ${Array.from({ length: 9 }, (_, i) => use(id + "m", 34 + i * 11.5, 18 + Math.sin((i / 8) * Math.PI) * 18, 0.85, i * 40)).join("")}</svg>`;
  };

  /** Henna/haldi plates: low bowls of yellow, green and pink with mehndi cones and a diya. */
  MA.hennaPlates = function (o = {}) {
    const id = uid("hp");
    const bowl = (x, y, w, rim, fill, mound) => `<ellipse cx="${x}" cy="${y + 10}" rx="${w}" ry="${w * 0.28}" fill="${rim}"/><path d="M${x - w} ${y} Q ${x} ${y + w * 0.9} ${x + w} ${y}Z" fill="${rim}"/>
      <ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.26}" fill="${fill}"/><path d="M${x - w * 0.8} ${y} Q ${x} ${y - mound} ${x + w * 0.8} ${y}Z" fill="${fill}"/>
      <path d="M${x - w} ${y + 4} Q ${x} ${y + w * 0.5} ${x + w} ${y + 4}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="2 3"/>`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 110"><defs>${marigoldSym(id)}${leafSym(id + "l", "#3f7d2a", "#2a5a1a")}</defs><ellipse cx="130" cy="100" rx="122" ry="8" fill="#000" opacity=".15"/>`;
    s += bowl(52, 62, 40, "#e2266b", "#f6c63b", 24);
    s += bowl(204, 62, 40, "#1aa3c8", "#4f9a35", 22);
    s += bowl(128, 78, 46, "#f0a21c", "#e5523a", 18);
    for (let i = 0; i < 6; i++) s += use(id + "l", 196 + i * 3, 46 - (i % 3) * 4, 0.9, -60 - i * 20);
    // mehndi cones
    s += `<path d="M118 50 l 10 -40 l 10 40z" fill="#3f7d2a"/><path d="M132 52 l 14 -34 l 6 38z" fill="#2f6b20"/>`;
    // diya
    s += `<path d="M88 86 q 12 14 26 0z" fill="#b5651d"/><g class="flame"><path d="M101 84 c 4 -6 4 -10 0 -16 c -4 6 -4 10 0 16z" fill="#ffc533"/></g>`;
    for (let i = 0; i < 7; i++) s += use(id, 20 + i * 36, 96 - (i % 2) * 4, 0.9, i * 50);
    return s + `</svg>`;
  };

  /** Clay matka pot with a marigold garland. */
  MA.matka = function () {
    const id = uid("mk");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 90"><defs><radialGradient id="${id}" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#d98a4a"/><stop offset="1" stop-color="#8a4316"/></radialGradient>${marigoldSym(id + "m")}</defs>
      <path d="M26 10 h28 l-3 10 c 22 6 26 30 18 46 c -8 16 -50 16 -58 0 c -8 -16 -4 -40 18 -46z" fill="url(#${id})"/><ellipse cx="40" cy="10" rx="16" ry="4" fill="#6f3410"/>
      <path d="M14 40 c 14 8 38 8 52 0" stroke="#f3d27a" stroke-width="2" fill="none"/>
      ${Array.from({ length: 7 }, (_, i) => use(id + "m", 14 + i * 8.6, 24 + Math.sin((i / 6) * Math.PI) * 8, 0.6)).join("")}</svg>`;
  };

  /** Chhatri: a festive umbrella with fringe (viewBox 100 x 70 + pole). */
  MA.umbrella = function (o = {}) {
    const c = o.color || "#f28a1b", c2 = o.color2 || "#d6261f", band = o.band || "#ffd34d";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${o.pole || 70}">`;
    s += `<path d="M6 34 Q 50 -14 94 34 Z" fill="${c}"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${6 + i * 14.6} 34 Q ${13 + i * 14.6} 40 ${20.6 + i * 14.6} 34" fill="${c2}"/>`;
    s += `<path d="M14 26 Q 50 -4 86 26" fill="none" stroke="${band}" stroke-width="3"/><path d="M50 6 V34" stroke="${c2}" stroke-width="1"/>`;
    for (let i = 0; i < 18; i++) s += `<path d="M${8 + i * 4.8} 35 v${6 + (i % 2) * 3}" stroke="${band}" stroke-width="1.3"/>`;
    s += `<path d="M50 34 V${(o.pole || 70) - 2}" stroke="#7a4a12" stroke-width="2.2"/><circle cx="50" cy="5" r="3" fill="${band}"/>`;
    return s + `</svg>`;
  };

  /** Hanging Moroccan lantern (inline: the glow flickers). */
  MA.lantern = function (o = {}) {
    const g = uid("ln"), c = o.color || "#c9a34e", glow = o.glow || "#ffd27a";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 110"><defs>${GOLD(g)}<radialGradient id="${g}r"><stop offset="0" stop-color="#fff6d0"/><stop offset=".5" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
      <line x1="20" y1="0" x2="20" y2="${o.chain || 28}" stroke="url(#${g})" stroke-width="1"/>
      <g transform="translate(0 ${o.chain || 28})"><circle class="glow" cx="20" cy="34" r="20" fill="url(#${g}r)" opacity=".75"/>
      <path d="M14 0 h12 l4 8 h-20z" fill="url(#${g})"/><path d="M10 8 h20 c 6 10 6 34 0 44 h-20 c -6 -10 -6 -34 0 -44z" fill="${glow}" opacity=".45" stroke="url(#${g})" stroke-width="1.6"/>
      <path d="M20 8 v44 M10 8 c 4 14 4 30 0 44 M30 8 c -4 14 -4 30 0 44 M7 30 h26" stroke="url(#${g})" stroke-width="1"/>
      <path d="M12 52 h16 l-4 8 h-8z" fill="url(#${g})"/><path d="M20 60 v10" stroke="${c}" stroke-width="2"/><circle cx="20" cy="72" r="2" fill="url(#${g})"/></g></svg>`;
  };

  /** Tall pillar candles in a cluster (inline: flames flicker). */
  MA.candles = function (o = {}) {
    const wax = o.wax || "#fbf3e8", wax2 = o.wax2 || "#e9d9c4", id = uid("cd");
    const list = o.list || [[20, 70, 9], [40, 50, 10], [62, 84, 9], [82, 40, 11], [104, 64, 9], [124, 30, 8], [140, 76, 8]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${wax2}"/><stop offset=".4" stop-color="${wax}"/><stop offset="1" stop-color="${wax2}"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>`;
    list.forEach(([x, hgt, w]) => {
      const top = 128 - hgt;
      s += `<circle cx="${x}" cy="${top - 6}" r="16" fill="url(#${id}g)" class="glow"/><rect x="${x - w}" y="${top}" width="${w * 2}" height="${hgt}" rx="2" fill="url(#${id})"/>
        <ellipse cx="${x}" cy="${top}" rx="${w}" ry="2" fill="${wax}"/><g class="flame"><path d="M${x} ${top - 14} c 3 5 4 8 4 10 a4 4 0 0 1 -8 0 c0-2 1-5 4-10z" fill="#ffcc4d"/><path d="M${x} ${top - 9} c 1.5 2 2 3.5 2 4.5 a2 2 0 0 1 -4 0 c0 -1 .5-2.5 2-4.5z" fill="#fff6da"/></g>`;
    });
    if (o.flowers !== false) {
      const r = uid("cr");
      s += `<defs>${roseSym(r, "#fff7f4", "#f3d3d0", "#d6a6a4")}${leafSym(r + "l", "#a8b48e", "#7e8c66")}</defs>`;
      for (let i = 0; i < 9; i++) s += use(r + "l", 6 + i * 17, 122, 1, -160 + i * 30) + use(r, 10 + i * 17, 124 - (i % 2) * 4, 0.7);
    }
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ floral structures
  /** A dense flower wall with hanging strands (Shaam-e-Mehndi stage), viewBox 400 x 260. */
  MA.flowerWall = function (o = {}) {
    const id = uid("fw"), R = rnd(o.seed || 3);
    const m1 = id + "a", m2 = id + "b", sf = id + "s", bl = id + "w", bp = id + "p", lf = id + "l";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax meet"><defs>${marigoldSym(m1, "#fcd34d", "#e8a10b", "#fff3b0")}${marigoldSym(m2)}${sunflowerSym(sf)}${blossomSym(bl)}${blossomSym(bp, "#ffc2d4", "#f59e0b", "#e98aa8")}${leafSym(lf, "#6c9a2e", "#4a7a1a")}</defs>`;
    // backdrop panel of strands (white tuberose and marigold, alternating)
    s += `<rect x="70" y="40" width="260" height="190" fill="${o.panel || "#fdf3e1"}" opacity=".18"/>`;
    for (let i = 0; i < 26; i++) {
      const x = 76 + i * 10, kind = i % 3;
      for (let y = 46; y < 222; y += 8) s += use(kind === 0 ? bl : kind === 1 ? m1 : bp, x + Math.sin(y / 11) * 0.8, y, kind === 1 ? 0.45 : 0.8);
    }
    // the canopy: a thick band of yellow flowers and leaves above
    for (let k = 0; k < 340; k++) {
      const x = 40 + R() * 320, y = 10 + R() * 40 + (Math.abs(x - 200) > 140 ? R() * 30 : 0);
      s += R() < 0.18 ? use(lf, x, y, 0.8, R() * 360) : use(R() < 0.5 ? m1 : m2, x, y, 0.7 + R() * 0.4, R() * 360);
    }
    // side towers of flowers and sunflowers
    for (const side of [0, 1]) {
      for (let k = 0; k < 120; k++) {
        const x = (side ? 340 : 20) + R() * 44, y = 40 + R() * 200;
        s += R() < 0.14 ? use(sf, x, y, 0.7 + R() * 0.5, R() * 30) : R() < 0.25 ? use(lf, x, y, 0.8, R() * 360) : use(R() < 0.5 ? m1 : m2, x, y, 0.75 + R() * 0.3, R() * 360);
      }
    }
    for (let k = 0; k < 10; k++) s += use(sf, 50 + R() * 300, 30 + R() * 22, 0.9 + R() * 0.4, R() * 40);
    return s + `</svg>`;
  };

  /** A round or arched floral arch (roses + leaves) with an optional drape inside. */
  MA.floralArch = function (o = {}) {
    const id = uid("fa"), R = rnd(o.seed || 11), w = 200, hgt = 300;
    const roses = (o.roses || [["#ffffff", "#f6e7e4", "#d9b8b5"], ["#ffe1ea", "#f5a9be", "#c9607e"], ["#fff7ef", "#f3dccb", "#caa58a"]]).map((c, i) => roseSym(`${id}r${i}`, ...c)).join("");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}"><defs>${roses}${leafSym(id + "l", o.leaf || "#7f9a6a", "#5d7a4c")}${blossomSym(id + "b", "#ffffff", "#f3d27a")}
      <linearGradient id="${id}d" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="#fbf1ea" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity=".9"/></linearGradient></defs>`;
    const round = o.shape === "round";
    const pt = (t) => {
      if (round) { const a = Math.PI * (1 - t * 1.0) ; return [100 + Math.cos(a) * 82, (o.ground || 290) - 130 - Math.sin(a) * 130 + (t < 0.02 || t > 0.98 ? 0 : 0)]; }
      if (t < 0.3) return [26, 296 - (t / 0.3) * 170];
      if (t > 0.7) return [174, 126 + ((t - 0.7) / 0.3) * 170];
      const u = (t - 0.3) / 0.4; return [100 - Math.cos(Math.PI * u) * 74, 126 - Math.sin(Math.PI * u) * 76];
    };
    if (o.drape !== false) {
      s += round ? `<path d="M24 296 V160 A 76 130 0 0 1 176 160 V296Z" fill="url(#${id}d)"/>` : `<path d="M30 296 V126 C 30 40 170 40 170 126 V296Z" fill="url(#${id}d)"/>`;
      if (o.strands) for (let i = 0; i < 12; i++) { const x = 36 + i * 11.5; for (let y = round ? 70 + Math.abs(x - 100) * 0.9 : 70 + Math.abs(x - 100) * 0.7; y < 290; y += 9) s += use(id + "b", x, y, 0.55); }
    }
    if (round) s += `<path d="M18 296 V160 A 82 136 0 0 1 182 160 V296" fill="none" stroke="#b8a37a" stroke-width="3"/>`;
    const N = o.density || 70;
    for (let k = 0; k <= N; k++) {
      const t = k / N, [x, y] = round ? (() => { if (t < 0.22) return [18, 296 - (t / 0.22) * 136]; if (t > 0.78) return [182, 160 + ((t - 0.78) / 0.22) * 136]; const u = (t - 0.22) / 0.56, a = Math.PI * (1 - u); return [100 + Math.cos(a) * 82, 160 - Math.sin(a) * 136]; })() : pt(t);
      for (let j = 0; j < 3; j++) {
        const jx = x + (R() - 0.5) * 16, jy = y + (R() - 0.5) * 16;
        s += R() < 0.35 ? use(id + "l", jx, jy, 1, R() * 360) : use(`${id}r${(R() * 3) | 0}`, jx, jy, 0.75 + R() * 0.6, R() * 360);
      }
    }
    if (o.base !== false) for (let k = 0; k < 40; k++) { const side = k % 2, x = (side ? 168 : 4) + R() * 30, y = 262 + R() * 34; s += R() < 0.4 ? use(id + "l", x, y, 1.1, R() * 360) : use(`${id}r${(R() * 3) | 0}`, x, y, 1 + R() * 0.5, R() * 360); }
    return s + `</svg>`;
  };

  /** A horizontal band of roses and leaves (ceilings, borders), viewBox 400 x 80. */
  MA.roseBand = function (o = {}) {
    const id = uid("rb"), R = rnd(o.seed || 5), H = o.height || 80;
    const set = o.roses || [["#ffffff", "#f6e6e6", "#d8b8b8"], ["#ffe3ec", "#f4a7bd", "#c45d7c"], ["#fff5e9", "#efd7c3", "#c49c80"]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${H}" preserveAspectRatio="xMidYMin slice"><defs>${set.map((c, i) => roseSym(`${id}r${i}`, ...c)).join("")}${leafSym(id + "l", o.leaf || "#7f9a6a", "#5d7a4c")}${blossomSym(id + "b", "#ffffff", "#f5c96a")}</defs>`;
    const N = o.density || 170;
    for (let k = 0; k < N; k++) {
      const x = R() * 410 - 5, y = R() * (H * (o.fill || 0.7)) * (o.flip ? -1 : 1) + (o.flip ? H : 0);
      const r = R();
      s += r < 0.32 ? use(id + "l", x, y, 1 + R() * 0.6, R() * 360) : r < 0.42 ? use(id + "b", x, y, 0.9) : use(`${id}r${(R() * set.length) | 0}`, x, y, 0.8 + R() * 0.9, R() * 360);
    }
    if (o.drips) for (let i = 0; i < o.drips; i++) { const x = 10 + i * (380 / (o.drips - 1)), len = 10 + R() * (H * 0.4); for (let y = H * 0.6; y < H * 0.6 + len; y += 8) s += use(id + "b", x + Math.sin(y) * 1.5, y, 0.7); }
    return s + `</svg>`;
  };

  /** A mound of rose bushes (bottom corners), viewBox 200 x 140. */
  MA.roseBush = function (o = {}) {
    const id = uid("bu"), R = rnd(o.seed || 9);
    const set = o.roses || [["#fff4de", "#f2d4a6", "#c08f58"], ["#ffeede", "#f4c7ab", "#c6856a"], ["#fffaf0", "#efe2c8", "#bda27a"]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" preserveAspectRatio="xMidYMax meet"><defs>${set.map((c, i) => roseSym(`${id}r${i}`, ...c)).join("")}${leafSym(id + "l", o.leaf || "#3f6b2a", "#2a4d1a")}</defs>`;
    s += `<path d="M0 140 C 10 60 60 20 100 24 C 140 20 190 60 200 140Z" fill="${o.dark || "#2f5a24"}"/>`;
    for (let k = 0; k < (o.density || 150); k++) {
      const a = Math.PI * R(), r = 60 + R() * 46, x = 100 + Math.cos(a) * r * 1.05, y = 140 - Math.sin(a) * r * 1.05 + 10;
      s += R() < 0.5 ? use(id + "l", x, y, 1.5, R() * 360) : use(`${id}r${(R() * set.length) | 0}`, x, y, 0.75 + R() * 0.45, R() * 360);
    }
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ patterns & ornaments
  /** Mandala (radial lotus pattern). Inline it for a slow spin. */
  MA.mandala = function (o = {}) {
    const c = o.color || "#e8b4b8", sw = o.width || 0.8, rings = o.rings || 6;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><g fill="none" stroke="${c}" stroke-width="${sw}">`;
    for (let r = 1; r <= rings; r++) {
      const R = r * (96 / rings), n = 8 + r * 4;
      s += `<circle r="${R.toFixed(1)}" opacity=".7"/>`;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360, pr = 96 / rings;
        s += r % 2
          ? `<path transform="rotate(${a.toFixed(1)})" d="M0 ${-R + pr} C ${pr * 0.5} ${-R + pr * 0.6} ${pr * 0.5} ${-R + pr * 0.2} 0 ${-R} C ${-pr * 0.5} ${-R + pr * 0.2} ${-pr * 0.5} ${-R + pr * 0.6} 0 ${-R + pr}Z"/>`
          : `<circle transform="rotate(${a.toFixed(1)})" cx="0" cy="${(-R + pr / 2).toFixed(1)}" r="${(pr / 4).toFixed(1)}"/>`;
      }
    }
    return s + `</g></svg>`;
  };

  /** A ring of glitter dots (inline: dots twinkle). */
  MA.glitterRing = function (o = {}) {
    const R = rnd(o.seed || 21), n = o.n || 220, c = o.color || "#f6d57a";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" class="ma-glitter">`;
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, r = 74 + (R() - 0.5) * 22 * (R() < 0.2 ? 2.2 : 1);
      s += `<circle class="gd" style="animation-delay:${(R() * 2.4).toFixed(2)}s" cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${(0.4 + R() * 1.3).toFixed(2)}" fill="${R() < 0.2 ? "#ffffff" : c}"/>`;
    }
    return s + `</svg>`;
  };

  /** A repeating damask tile (envelopes, card covers). */
  MA.damask = function (o = {}) {
    const c = o.color || "#000000", op = o.opacity || 0.12;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><g fill="${c}" opacity="${op}">
      <path d="M40 6 C 46 18 58 20 58 34 C 58 46 48 50 40 62 C 32 50 22 46 22 34 C 22 20 34 18 40 6Z"/>
      <path d="M40 62 C 44 70 54 72 56 82 C 50 80 44 84 40 94 C 36 84 30 80 24 82 C 26 72 36 70 40 62Z" opacity=".7"/>
      <path d="M0 50 C 6 44 14 46 16 54 C 12 52 8 56 0 60Z M80 50 C 74 44 66 46 64 54 C 68 52 72 56 80 60Z"/>
      <circle cx="40" cy="34" r="5" fill-opacity=".6"/><path d="M30 26 C 24 30 26 40 32 42 M50 26 C 56 30 54 40 48 42" fill="none" stroke="${c}" stroke-width="1.4"/>
      <path d="M0 0 C 4 6 10 6 12 0Z M80 0 C 76 6 70 6 68 0Z M0 100 C 4 94 10 94 12 100Z M80 100 C 76 94 70 94 68 100Z"/></g></svg>`;
  };

  /** Embossed swirls (white on white). */
  MA.emboss = function (o = {}) {
    const c = o.color || "#ffffff", sh = o.shadow || "#d9cfd2";
    const sw = (dx, dy) => `<path d="M${10 + dx} ${30 + dy} C ${10 + dx} ${10 + dy} ${40 + dx} ${6 + dy} ${44 + dx} ${24 + dy} C ${46 + dx} ${36 + dy} ${30 + dx} ${40 + dy} ${26 + dx} ${30 + dy} C ${24 + dx} ${24 + dy} ${32 + dx} ${20 + dy} ${34 + dx} ${26 + dy}" fill="none" stroke-linecap="round"/>`;
    const art = sw(0, 0) + sw(50, 50) + `<path d="M60 20 c 8 -6 16 -2 14 6 M8 80 c -4 -8 4 -14 10 -8 M86 60 c 6 4 4 12 -2 12" fill="none"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="${sh}" stroke-width="3" transform="translate(1 1.5)">${art}</g><g stroke="${c}" stroke-width="3">${art}</g></svg>`;
  };

  /** Gold flourish frame (corners + edge vines) for a card, viewBox 300 x 520, stretches. */
  MA.flourishFrame = function (o = {}) {
    const g = uid("ff"), c = o.color;
    const stroke = c || `url(#${g})`;
    const corner = `<path d="M14 120 C 10 70 20 30 60 18 C 90 10 110 20 120 14 M24 100 C 22 60 40 34 70 30 M14 120 c 10 -4 16 -14 10 -24 c -8 6 -10 14 -10 24z M120 14 c -4 10 -14 16 -24 10 c 6 -8 14 -10 24 -10z
      M40 60 c -10 -2 -16 6 -12 14 c 8 0 14 -6 12 -14z M60 40 c -2 -10 6 -16 14 -12 c 0 8 -6 14 -14 12z M34 34 a 6 6 0 1 0 .1 0"/>`;
    const leafs = (x, y1, y2) => { let p = `<path d="M${x} ${y1} C ${x - 6} ${(y1 + y2) / 2} ${x + 6} ${(y1 + y2) / 2} ${x} ${y2}"/>`; for (let y = y1 + 20; y < y2; y += 26) p += `<path d="M${x} ${y} c 8 -2 12 -10 8 -16 c -6 2 -10 8 -8 16z M${x} ${y + 12} c -8 -2 -12 -10 -8 -16 c 6 2 10 8 8 16z"/>`; return p; };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 520" preserveAspectRatio="none"><defs>${GOLD(g)}</defs><g fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round">
      <g>${corner}</g><g transform="translate(300 0) scale(-1 1)">${corner}</g><g transform="translate(0 520) scale(1 -1)">${corner}</g><g transform="translate(300 520) scale(-1 -1)">${corner}</g>
      ${leafs(16, 130, 390)}${leafs(284, 130, 390)}<path d="M130 16 C 140 22 160 22 170 16 M130 504 C 140 498 160 498 170 504"/></g>
      <g fill="${stroke}"><circle cx="150" cy="14" r="3"/><circle cx="150" cy="506" r="3"/></g></svg>`;
  };

  /** Carved Mughal arch frame with a cusped (multifoil) opening and a carved panel above (Qubool). */
  MA.carvedArch = function (o = {}) {
    const stone = o.stone || "#b59a7a", stone2 = o.stone2 || "#8d7356", light = o.light || "#d8c3a5", g = uid("ca"), p = uid("cp");
    const open = "M56 560 V250 C 56 226 66 214 76 206 C 72 186 84 170 100 168 C 102 146 120 134 136 138 C 140 116 160 108 170 108 C 180 108 200 116 204 138 C 220 134 238 146 240 168 C 256 170 268 186 264 206 C 274 214 284 226 284 250 V560Z";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 560" preserveAspectRatio="xMidYMin slice"><defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${stone}"/><stop offset="1" stop-color="${stone2}"/></linearGradient>
      <pattern id="${p}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 2 C 14 6 14 8 10 10 C 6 8 6 6 10 2Z M10 18 C 14 14 14 12 10 10 C 6 12 6 14 10 18Z M2 10 C 6 6 8 6 10 10 C 8 14 6 14 2 10Z M18 10 C 14 6 12 6 10 10 C 12 14 14 14 18 10Z" fill="none" stroke="${stone2}" stroke-width=".7" opacity=".7"/></pattern></defs>
      <path d="M0 0 H340 V560 H0Z ${open}" fill="url(#${g})" fill-rule="evenodd"/>
      <path d="M0 0 H340 V560 H0Z ${open}" fill="url(#${p})" fill-rule="evenodd" opacity=".55"/>
      <path d="${open}" fill="none" stroke="${stone2}" stroke-width="4"/>
      <path d="${open}" fill="none" stroke="${light}" stroke-width="1.5" transform="translate(170 330) scale(1.05 1.02) translate(-170 -330)"/>
      <rect x="30" y="40" width="280" height="50" rx="3" fill="${stone}" stroke="${stone2}" stroke-width="2"/>
      ${Array.from({ length: 7 }, (_, i) => `<path d="M${50 + i * 40} 52 v20 M${44 + i * 40} 62 l6 10 l6 -10" stroke="${stone2}" stroke-width="2" fill="none"/>`).join("")}
      <path d="M20 100 H320" stroke="${stone2}" stroke-width="3"/><path d="M20 30 H320" stroke="${stone2}" stroke-width="3"/>
      <rect x="20" y="250" width="30" height="310" fill="${stone}" stroke="${stone2}" stroke-width="2"/><rect x="290" y="250" width="30" height="310" fill="${stone}" stroke="${stone2}" stroke-width="2"/>
      ${[0, 1].map((k) => `<path d="M${k ? 296 : 26} 270 h18 M${k ? 296 : 26} 300 h18 M${k ? 296 : 26} 330 h18" stroke="${stone2}" stroke-width="1.4"/>`).join("")}
    </svg>`;
  };

  /** Stone balustrade (a rail with little columns), viewBox 400 x 70. */
  MA.balustrade = function (o = {}) {
    const c = o.color || "#f4ece0", c2 = o.color2 || "#cbbba3";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 70" preserveAspectRatio="xMidYMax slice"><rect x="0" y="8" width="400" height="9" fill="${c}" stroke="${c2}"/><rect x="0" y="58" width="400" height="12" fill="${c}" stroke="${c2}"/>`;
    for (let x = 8; x < 400; x += 14) s += `<path d="M${x} 17 h8 c -4 6 -4 10 0 14 c 4 4 4 12 0 16 c -2 4 -2 8 0 11 h-8 c 2 -3 2 -7 0 -11 c -4 -4 -4 -12 0 -16 c 4 -4 4 -8 0 -14z" fill="${c}" stroke="${c2}" stroke-width=".7"/>`;
    for (const x of [0, 132, 264, 392]) s += `<rect x="${x - 6}" y="0" width="20" height="70" fill="${c}" stroke="${c2}"/><rect x="${x - 9}" y="-2" width="26" height="8" fill="${c}" stroke="${c2}"/>`;
    return s + `</svg>`;
  };

  /** A stone urn of roses. */
  MA.urn = function (o = {}) {
    const id = uid("ur"), R = rnd(o.seed || 4);
    const set = o.roses || [["#ffe6ee", "#f3a6bf", "#c65d80"], ["#ffffff", "#f5e9e4", "#d7bdb3"]];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><defs>${set.map((c, i) => roseSym(`${id}r${i}`, ...c)).join("")}${leafSym(id + "l", "#6f8f5a", "#4f6d3e")}</defs>`;
    s += `<path d="M28 60 h44 c 0 20 -10 30 -16 34 v10 h10 v8 h-32 v-8 h10 v-10 c -6 -4 -16 -14 -16 -34z" fill="#f2ebe0" stroke="#c9b9a0"/>`;
    for (let k = 0; k < 46; k++) { const a = Math.PI * R(), r = 10 + R() * 30, x = 50 + Math.cos(a) * r * 1.3, y = 60 - Math.sin(a) * r; s += R() < 0.3 ? use(id + "l", x, y, 1, R() * 360) : use(`${id}r${(R() * set.length) | 0}`, x, y, 0.7 + R() * 0.4, R() * 360); }
    return s + `</svg>`;
  };

  /** A peacock standing (profile), tail trailing to the left. */
  MA.peacock = function () {
    const id = uid("pk");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 70"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#1f6f5a"/><stop offset="1" stop-color="#2b8f6e"/></linearGradient></defs>`;
    s += `<path d="M4 54 C 30 40 60 40 82 44 L 84 52 C 60 54 30 58 4 58Z" fill="url(#${id})"/>`;
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${10 + i * 10}" cy="${52 - (i % 2) * 2}" rx="3" ry="2.2" fill="#e5b93d"/><circle cx="${10 + i * 10}" cy="${52 - (i % 2) * 2}" r="1.1" fill="#1b3a8a"/>`;
    s += `<path d="M80 52 C 76 40 82 30 92 30 C 96 30 98 34 96 40 C 94 46 92 50 90 54Z" fill="#1e4fa8"/><path d="M92 30 C 92 18 96 12 102 14 C 106 16 104 22 100 24 C 98 26 96 28 96 32Z" fill="#1e4fa8"/>
      <path d="M102 15 l 8 2 l -7 2z" fill="#d9a441"/><path d="M98 12 l -2 -6 M100 12 l 1 -7 M102 13 l 4 -5" stroke="#1e4fa8" stroke-width=".9"/><circle cx="101" cy="17" r="1" fill="#fff"/>
      <path d="M86 54 v12 M92 54 v12" stroke="#7a5a2a" stroke-width="1.4"/>`;
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ figures (faceless)
  const hairBack = (cx, cy, c, braid) => `<path d="M${cx - 14} ${cy} C ${cx - 15} ${cy - 18} ${cx + 15} ${cy - 18} ${cx + 14} ${cy} C ${cx + 12} ${cy - 8} ${cx - 12} ${cy - 8} ${cx - 14} ${cy}Z" fill="${c}"/>` + (braid ? `<path d="M${cx + 8} ${cy + 4} C ${cx + 14} ${cy + 30} ${cx + 6} ${cy + 60} ${cx + 10} ${cy + braid}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 1.5"/>` : "");
  const goldTrim = (d, w = 2) => `<path d="${d}" fill="none" stroke="#d9b45a" stroke-width="${w}" stroke-dasharray="1.2 2.6" stroke-linecap="round"/>`;

  /** Bride seated on a low sofa, facing us, lehenga spread out. viewBox 200 x 200. */
  MA.brideFront = function (c = {}) {
    const sk = c.skin || "#e8b896", hair = c.hair || "#2e1d16", sk1 = c.skirt || "#a8d65a", sk2 = c.skirt2 || "#6f9e2a", top = c.top || "#8fc24a", dup = c.dupatta || "#c9e88a", bd = c.border || "#d9b45a", id = uid("bf");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="${id}" cx="50%" cy="10%" r="95%"><stop offset="0" stop-color="${sk1}"/><stop offset="1" stop-color="${sk2}"/></radialGradient></defs>
      <path d="M100 96 C 70 100 40 130 12 194 C 60 200 140 200 188 194 C 160 130 130 100 100 96Z" fill="url(#${id})"/>
      ${goldTrim("M14 188 C 60 196 140 196 186 188", 3.4)}${goldTrim("M24 172 C 66 180 134 180 176 172", 1.6)}
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="${30 + i * 10.5}" cy="${158 - Math.sin((i / 13) * Math.PI) * 14}" r="1.4" fill="${bd}"/>`).join("")}
      <path d="M84 56 h32 l4 44 h-40z" fill="${top}"/>${goldTrim("M84 60 L 116 60", 1.4)}
      <path d="M84 60 C 74 74 72 92 80 104 L 92 100 C 88 90 88 78 92 68Z" fill="${top}"/><path d="M116 60 C 126 74 128 92 120 104 L 108 100 C 112 90 112 78 108 68Z" fill="${top}"/>
      <ellipse cx="94" cy="104" rx="7" ry="5" fill="${sk}"/><ellipse cx="106" cy="104" rx="7" ry="5" fill="${sk}"/>
      <path d="M94 100 h12" stroke="#a4472a" stroke-width="1.2" stroke-dasharray="1 1.5"/>
      <path d="M108 22 C 124 30 128 60 136 100 C 142 130 148 160 152 190 C 130 186 118 150 114 110 C 112 80 112 50 108 22Z" fill="${dup}" opacity=".75"/>
      <rect x="95" y="44" width="10" height="12" fill="${sk}"/><ellipse cx="100" cy="34" rx="12" ry="14" fill="${sk}"/>${hairBack(100, 32, hair, 0)}
      <path d="M86 32 C 84 12 116 8 116 30 C 110 20 92 20 86 32Z" fill="${dup}" opacity=".85"/>
      ${goldTrim("M86 32 C 84 12 116 8 116 30 C 126 60 140 110 152 190", 1.6)}
      <circle cx="100" cy="21" r="2" fill="${bd}"/><path d="M100 21 v6" stroke="${bd}" stroke-width=".8"/></svg>`;
  };

  /** A friend kneeling in profile, applying mehndi (faces right; mirror with CSS). viewBox 120 x 160. */
  MA.kneeling = function (c = {}) {
    const sk = c.skin || "#d9a582", hair = c.hair || "#2b1b14", d1 = c.dress || "#7a1f2a", d2 = c.dress2 || "#511019", dup = c.dupatta || "#c43b56";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160">
      <path d="M24 150 C 22 120 30 96 44 86 L 74 86 C 86 100 92 124 96 150Z" fill="${d2}"/>
      <path d="M40 54 C 38 70 38 84 44 92 L 74 92 C 76 80 74 66 68 54Z" fill="${d1}"/>
      <path d="M64 62 C 76 70 88 74 100 72 L 102 78 C 88 82 74 80 60 72Z" fill="${d1}"/><ellipse cx="103" cy="75" rx="5" ry="4" fill="${sk}"/>
      <path d="M100 70 l 12 -10 l 3 3 l -11 10z" fill="#3f7d2a"/>
      <rect x="49" y="42" width="9" height="12" fill="${sk}"/><ellipse cx="55" cy="32" rx="11" ry="13" fill="${sk}"/>
      <path d="M44 32 C 42 14 68 12 68 28 C 62 24 54 24 50 34 C 50 44 46 52 40 56 C 42 46 44 40 44 32Z" fill="${hair}"/>
      <path d="M42 30 C 34 50 30 90 24 150 L 40 150 C 42 110 46 70 52 40Z" fill="${dup}" opacity=".75"/>
      ${goldTrim("M24 150 C 60 154 80 154 96 150", 2.4)}</svg>`;
  };

  /** A girl dancing in a lehenga, arms raised (inline: the skirt sways). viewBox 120 x 200. */
  MA.dancer = function (c = {}) {
    const sk = c.skin || "#e3b08c", hair = c.hair || "#2b1b14", s1 = c.skirt || "#f2a43a", s2 = c.skirt2 || "#d9661f", top = c.top || "#e8892a", dup = c.dupatta || "#ffd166", id = uid("dn");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${s2}"/><stop offset=".5" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
      <g class="skirt"><path d="M60 84 C 40 92 16 140 4 196 C 40 202 80 202 116 196 C 104 140 80 92 60 84Z" fill="url(#${id})"/>
      ${[20, 40, 60, 80, 100].map((x) => `<path d="M60 90 L ${x} 196" stroke="${s2}" stroke-width="1" opacity=".5"/>`).join("")}${goldTrim("M6 190 C 40 198 80 198 114 190", 3)}</g>
      <path d="M50 50 h20 l2 36 h-24z" fill="${top}"/>
      <g class="arms"><path d="M50 52 C 40 46 34 34 30 22" stroke="${top}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M70 52 C 80 56 88 50 94 40" stroke="${top}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="29" cy="19" r="4" fill="${sk}"/><circle cx="95" cy="38" r="4" fill="${sk}"/></g>
      <rect x="56" y="38" width="8" height="12" fill="${sk}"/><ellipse cx="60" cy="28" rx="10" ry="12" fill="${sk}"/>${hairBack(60, 27, hair, 64)}
      <path d="M70 26 C 80 30 84 44 78 60 C 84 74 96 84 106 92" fill="none" stroke="${dup}" stroke-width="7" stroke-linecap="round" opacity=".85"/>
      <circle cx="66" cy="20" r="3" fill="#ffd166"/><circle cx="70" cy="22" r="2" fill="#ff8fa3"/></svg>`;
  };

  /** Couple standing side by side facing us (bride left, groom right). viewBox 160 x 240. */
  MA.coupleFront = function (c = {}) {
    const sk = c.skin || "#e3b08c", sk2 = c.skin2 || "#cf9a74", hair = c.hair || "#2b1b14", b1 = c.lehenga || "#2f4a2a", b2 = c.lehenga2 || "#1c3019", top = c.top || b1, dup = c.dupatta || "#c2462e", coat = c.coat || "#2f4a2a", coat2 = c.coat2 || "#1d3220", trou = c.trousers || "#f3ead8", id = uid("cf");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 240"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${b2}"/><stop offset=".5" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient><linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="${coat2}"/><stop offset=".5" stop-color="${coat}"/><stop offset="1" stop-color="${coat2}"/></linearGradient></defs>
      <ellipse cx="80" cy="234" rx="72" ry="5" fill="#000" opacity=".16"/>
      <!-- groom -->
      <path d="M96 66 h34 c 4 34 6 70 4 100 h-42 c -2 -30 0 -66 4 -100z" fill="url(#${id}c)"/>${goldTrim("M113 68 V164", 1.2)}
      <path d="M98 166 l -2 62 h12 l4 -56 h4 l4 56 h12 l-2 -62z" fill="${trou}"/><path d="M94 226 h16 v6 h-18z M116 226 h16 v6 h-18z" fill="#3a2618"/>
      <path d="M96 70 C 88 96 88 124 92 140" stroke="${coat}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <rect x="108" y="44" width="10" height="14" fill="${sk2}"/><ellipse cx="113" cy="34" rx="12" ry="14" fill="${sk2}"/><path d="M101 32 C 99 16 127 16 125 32 C 120 26 106 26 101 32Z" fill="${hair}"/>
      <path d="M103 40 C 106 52 120 52 123 40 C 120 48 106 48 103 40Z" fill="${hair}" opacity=".8"/>
      <!-- bride -->
      <path d="M52 92 C 34 120 18 180 8 230 C 40 236 80 236 98 230 C 90 180 76 120 64 92Z" fill="url(#${id})"/>${goldTrim("M10 224 C 40 230 70 230 96 224", 3)}${goldTrim("M18 200 C 44 206 70 206 92 200", 1.2)}
      <path d="M46 56 h22 l2 40 h-26z" fill="${top}"/><path d="M68 62 C 80 76 86 92 90 104" stroke="${top}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="91" cy="106" r="4.5" fill="${sk}"/>
      <rect x="52" y="44" width="9" height="12" fill="${sk}"/><ellipse cx="57" cy="34" rx="11" ry="13" fill="${sk}"/>${hairBack(57, 33, hair, 0)}
      <path d="M44 28 C 50 10 72 12 70 34 C 72 70 84 150 96 230 L 14 232 C 30 170 40 90 44 28Z" fill="${dup}" opacity=".55"/>${goldTrim("M44 28 C 50 10 72 12 70 34 C 72 70 84 150 96 230", 1.6)}</svg>`;
  };

  /** Couple on a swing: bride seated sideways, groom standing behind with a hand on the rope. viewBox 200 x 260. */
  MA.coupleSwing = function (c = {}) {
    const sk = c.skin || "#e8b896", sk2 = c.skin2 || "#cf9a74", hair = c.hair || "#2b1b14", s1 = c.lehenga || "#a8b79a", s2 = c.lehenga2 || "#7f9070", dup = c.dupatta || "#e9eadf", trim = c.trim || "#d9467a", coat = c.coat || "#1f1f24", coat2 = c.coat2 || "#0f0f12", id = uid("cs");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${s2}"/><stop offset=".5" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
      <!-- groom standing -->
      <path d="M40 74 h30 c 4 40 6 70 2 98 h-36 c -4 -28 0 -58 4 -98z" fill="${coat}"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${44 + (i % 3) * 9}" cy="${84 + i * 8}" r="1.3" fill="#8a8a96"/>`).join("")}
      <path d="M42 172 l -2 74 h12 l4 -66 h4 l4 66 h12 l-2 -74z" fill="${coat2}"/><path d="M38 244 h16 v6 h-18z M58 244 h16 v6 h-18z" fill="#2a1a12"/>
      <path d="M68 80 C 84 76 96 62 104 46" stroke="${coat}" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="106" cy="44" r="5" fill="${sk2}"/>
      <rect x="50" y="52" width="10" height="14" fill="${sk2}"/><ellipse cx="55" cy="42" rx="12" ry="14" fill="${sk2}"/><path d="M43 40 C 41 24 69 22 67 40 C 62 34 48 34 43 40Z" fill="${hair}"/><path d="M45 48 C 48 60 62 60 65 48 C 62 56 48 56 45 48Z" fill="${hair}" opacity=".85"/>
      <!-- swing -->
      <path d="M100 0 V170 M176 0 V170" stroke="#8a6a3a" stroke-width="2.4"/>
      <!-- bride seated -->
      <path d="M118 116 C 108 140 96 190 84 246 C 120 254 170 254 194 244 C 186 200 172 150 156 116Z" fill="url(#${id})"/>${goldTrim("M86 240 C 120 248 170 248 192 238", 3)}<path d="M86 246 C 120 252 170 252 194 244" stroke="${trim}" stroke-width="4" fill="none"/><path d="M92 166 h92 v8 h-92z" fill="#8a5a2a"/><path d="M92 174 h92" stroke="#5e3a1a" stroke-width="1.5"/>
      <path d="M126 76 h24 l4 42 h-32z" fill="${s1}"/><path d="M128 80 C 118 96 116 112 124 124" stroke="${s1}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="126" cy="126" r="4.5" fill="${sk}"/>
      <path d="M150 80 C 162 70 170 58 176 50" stroke="${s1}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="176" cy="48" r="4" fill="${sk}"/>
      <rect x="133" y="62" width="9" height="13" fill="${sk}"/><ellipse cx="138" cy="52" rx="11" ry="13" fill="${sk}"/>${hairBack(138, 51, hair, 52)}
      <path d="M126 46 C 132 28 152 30 152 52 C 158 90 170 160 178 236" fill="none" stroke="${dup}" stroke-width="9" opacity=".75"/>${goldTrim("M126 46 C 132 28 152 30 152 52 C 158 90 170 160 178 236", 1.4)}
      <path d="M124 44 C 120 70 112 100 108 140" fill="none" stroke="${trim}" stroke-width="4" opacity=".8"/></svg>`;
  };

  /** Bride seated on a swing bench, side view, gazing up (Mayoon). viewBox 140 x 200. */
  MA.brideBench = function (c = {}) {
    const sk = c.skin || "#e9bc98", hair = c.hair || "#2b1b14", d1 = c.dress || "#e3b23c", d2 = c.dress2 || "#b9831a", dup = c.dupatta || "#f2cf6b", id = uid("bb");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 200"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${d2}"/><stop offset=".5" stop-color="${d1}"/><stop offset="1" stop-color="${d2}"/></linearGradient></defs>
      <path d="M36 112 C 26 140 18 170 14 196 L 96 196 C 92 170 86 140 76 112Z" fill="url(#${id})"/>
      ${Array.from({ length: 30 }, (_, i) => `<circle cx="${20 + (i * 37) % 74}" cy="${120 + (i * 53) % 72}" r=".9" fill="#fff3c4"/>`).join("")}
      <path d="M44 112 C 58 118 80 120 96 116 L 98 130 C 80 134 60 132 42 126Z" fill="${d1}"/><path d="M96 118 v70" stroke="${d2}" stroke-width="8" stroke-linecap="round"/><ellipse cx="98" cy="192" rx="8" ry="4" fill="${sk}"/>
      <path d="M44 64 h24 l6 50 h-34z" fill="${d1}"/><path d="M66 70 C 74 84 80 96 82 108" stroke="${d1}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="83" cy="110" r="4.5" fill="${sk}"/>
      <rect x="50" y="50" width="9" height="13" fill="${sk}"/><ellipse cx="56" cy="40" rx="11" ry="13" fill="${sk}" transform="rotate(-14 56 40)"/>
      <path d="M44 40 C 40 22 66 18 68 34 C 62 30 52 32 48 46 C 46 56 42 60 40 66 C 38 56 42 48 44 40Z" fill="${hair}"/><circle cx="44" cy="44" r="6" fill="${hair}"/>${Array.from({ length: 5 }, (_, i) => `<circle cx="${40 + i * 2}" cy="${40 + (i % 2) * 6}" r="1.6" fill="#fffaf0"/>`).join("")}
      <path d="M42 36 C 30 70 24 130 18 196 L 34 196 C 36 140 40 90 48 50Z" fill="${dup}" opacity=".6"/>${goldTrim("M14 194 L 96 194", 2.6)}</svg>`;
  };

  /** Groom dancing in kurta, arms out (inline: arms swing). viewBox 120 x 220. */
  MA.groomDance = function (c = {}) {
    const sk = c.skin || "#d9a582", hair = c.hair || "#2b1b14", k1 = c.kurta || "#3f6b2a", k2 = c.kurta2 || "#2b4f1c", sh = c.shalwar || "#fbf6ec";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 220">
      <path d="M48 148 C 40 170 34 196 30 214 h14 l14 -54 l14 54 h14 c -4 -18 -10 -44 -18 -66z" fill="${sh}"/><path d="M26 212 h20 v6 h-22z M74 212 h20 v6 h-22z" fill="#5a3a20"/>
      <path d="M44 64 h32 c 6 30 10 60 12 90 h-56 c 2 -30 6 -60 12 -90z" fill="${k1}"/><path d="M60 66 V110" stroke="${k2}" stroke-width="1.4"/>${[74, 84, 94].map((y) => `<circle cx="60" cy="${y}" r="1.3" fill="#e8d7a8"/>`).join("")}
      <g class="arms"><path d="M46 68 C 32 72 20 64 10 52" stroke="${k1}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M74 68 C 88 76 100 74 110 64" stroke="${k1}" stroke-width="9" stroke-linecap="round" fill="none"/>
      <circle cx="8" cy="50" r="4.5" fill="${sk}"/><circle cx="112" cy="62" r="4.5" fill="${sk}"/></g>
      <rect x="55" y="48" width="10" height="14" fill="${sk}"/><ellipse cx="60" cy="38" rx="12" ry="14" fill="${sk}"/><path d="M48 36 C 46 20 74 18 72 36 C 66 30 54 30 48 36Z" fill="${hair}"/><path d="M50 44 C 53 56 67 56 70 44 C 67 52 53 52 50 44Z" fill="${hair}" opacity=".85"/>
      <path d="M44 64 C 52 70 68 70 76 64 C 80 80 70 96 60 100 C 50 96 40 80 44 64Z" fill="#f2b51c" opacity=".9"/></svg>`;
  };

  /** Two hennaed hands clasping (Qubool), a mehndi pattern drawn on the bride's hand. viewBox 220 x 160. */
  MA.hands = function (c = {}) {
    const sk = c.skin || "#e7a77d", sk2 = c.skin2 || "#d2946a", henna = c.henna || "#9a3b1a", sleeve = c.sleeve || "#f3ead6", sleeve2 = c.sleeve2 || "#f0b9a8", gold = "#d9b45a";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 160">
      <path d="M0 70 C 30 66 54 72 70 84 L 60 120 C 40 112 20 112 0 116Z" fill="${sleeve2}" opacity=".85"/>${goldTrim("M58 86 L 52 122", 4)}
      <path d="M220 62 C 190 60 166 70 150 84 L 160 122 C 180 112 200 110 220 112Z" fill="${sleeve}"/>${goldTrim("M152 84 L 160 122", 4)}
      <path d="M64 86 C 90 80 116 82 136 94 C 148 102 150 116 138 120 C 120 126 90 124 66 118Z" fill="${sk}"/>
      <path d="M156 88 C 140 82 120 84 104 94 C 92 102 96 118 108 122 C 124 126 144 124 158 120Z" fill="${sk2}"/>
      <path d="M108 94 C 104 86 112 80 120 86 M118 92 C 116 84 124 80 130 86 M126 96 C 126 88 134 86 138 92" fill="none" stroke="${sk2}" stroke-width="5" stroke-linecap="round"/>
      <g fill="none" stroke="${henna}" stroke-width="1.2"><circle cx="100" cy="104" r="9"/><circle cx="100" cy="104" r="4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a} 100 104)" d="M100 93 c 2 -3 2 -5 0 -7 c -2 2 -2 4 0 7z"/>`).join("")}
      <path d="M78 98 c 6 -4 10 -4 14 0 M76 110 c 6 4 10 4 14 0 M112 108 c 6 -2 10 0 14 4"/></g>
      <circle cx="100" cy="104" r="3" fill="${henna}"/><ellipse cx="128" cy="116" rx="5" ry="3" fill="${gold}"/>
      <path d="M60 84 C 52 92 50 110 58 122" stroke="${gold}" stroke-width="5" stroke-dasharray="2 2"/></svg>`;
  };

  // ------------------------------------------------------------ structures
  /** Pink jharokha: three arched panels, the centre one a door with curtain (Gendaphool). viewBox 300 x 200. */
  MA.jharokhaTrio = function (o = {}) {
    const c = o.color || "#f08a8a", c2 = o.color2 || "#c85a64", panel = o.panel || "#f7c9b8", door = o.door || "#f5a623", id = uid("jt");
    const cusp = (x, y, w, hgt) => `M${x} ${y + hgt} V${y + w * 0.5} C ${x} ${y + w * 0.3} ${x + w * 0.2} ${y + w * 0.28} ${x + w * 0.24} ${y + w * 0.18} C ${x + w * 0.3} ${y} ${x + w * 0.7} ${y} ${x + w * 0.76} ${y + w * 0.18} C ${x + w * 0.8} ${y + w * 0.28} ${x + w} ${y + w * 0.3} ${x + w} ${y + w * 0.5} V${y + hgt}Z`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><linearGradient id="${id}" x1="0" x2="1">${Array.from({ length: 11 }, (_, i) => `<stop offset="${i / 10}" stop-color="${i % 2 ? "#e07b12" : door}"/>`).join("")}</linearGradient></defs>`;
    s += `<rect x="0" y="20" width="84" height="180" fill="${c}"/><rect x="216" y="20" width="84" height="180" fill="${c}"/><rect x="80" y="0" width="140" height="200" fill="${c}"/>`;
    s += `<path d="${cusp(10, 34, 64, 160)}" fill="${panel}" stroke="${c2}" stroke-width="2"/><path d="${cusp(226, 34, 64, 160)}" fill="${panel}" stroke="${c2}" stroke-width="2"/>`;
    s += `<path d="${cusp(96, 14, 108, 186)}" fill="url(#${id})" stroke="${c2}" stroke-width="3"/>`;
    for (const x of [42, 258]) s += `<path d="M${x} 80 c 14 10 14 30 0 44 c -14 -14 -14 -34 0 -44z" fill="#e07b12" opacity=".8"/><circle cx="${x}" cy="102" r="7" fill="#2f8f8a"/><path d="M${x - 16} 130 h32 M${x - 12} 140 h24" stroke="${c2}" stroke-width="2"/>`;
    s += `<path d="M0 20 H300" stroke="${c2}" stroke-width="3"/><path d="M80 4 H220" stroke="${c2}" stroke-width="2"/>`;
    return s + `</svg>`;
  };

  /** A wooden swing frame wrapped in yellow flowers with hanging strands (Mayoon), viewBox 220 x 220. */
  MA.flowerSwing = function (o = {}) {
    const id = uid("fs"), R = rnd(o.seed || 31);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><defs>${marigoldSym(id + "y", "#f7d046", "#d9a20f", "#fff4b8")}${roseSym(id + "r", "#fff6cf", "#f5d66a", "#c99a1c")}${leafSym(id + "l", "#5f8a3a", "#3f6a22")}${blossomSym(id + "b", "#fff7da", "#e9b52a", "#e3c98a")}</defs>`;
    s += `<rect x="24" y="30" width="10" height="186" fill="#6b4422"/><rect x="186" y="30" width="10" height="186" fill="#6b4422"/><rect x="18" y="26" width="184" height="10" fill="#7a4e28"/>`;
    for (let i = 0; i < 9; i++) { const x = 46 + i * 16; s += `<line x1="${x}" y1="36" x2="${x}" y2="${110 + (i % 3) * 14}" stroke="#d6a72a" stroke-width=".8"/>`; for (let y = 44; y < 110 + (i % 3) * 14; y += 9) s += use(id + "b", x, y, 0.6); s += `<path d="M${x - 3} ${114 + (i % 3) * 14} h6 l-1 10 h-4z" fill="#e0b52a"/>`; }
    const clump = (cx, cy, n, sp) => { let t = ""; for (let k = 0; k < n; k++) { const x = cx + (R() - 0.5) * sp, y = cy + (R() - 0.5) * sp * 0.8; t += R() < 0.35 ? use(id + "l", x, y, 1.2, R() * 360) : use(R() < 0.6 ? id + "r" : id + "y", x, y, 0.9 + R() * 0.6, R() * 360); } return t; };
    s += clump(34, 34, 40, 52) + clump(186, 34, 40, 52) + clump(110, 28, 26, 60) + clump(28, 200, 46, 60) + clump(192, 200, 46, 60) + clump(28, 120, 18, 30) + clump(192, 120, 18, 30);
    s += `<rect x="40" y="168" width="140" height="10" rx="2" fill="#efe6d2"/><rect x="40" y="176" width="140" height="6" fill="#c9b79a"/>`;
    return s + `</svg>`;
  };

  /** Hanging bead strands (gold), for top corners, viewBox 200 x 160. */
  MA.beadStrands = function (o = {}) {
    const n = o.n || 12, c = o.color || "#d4a62a";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" preserveAspectRatio="xMidYMin slice">`;
    for (let i = 0; i < n; i++) {
      const x = 8 + i * (184 / (n - 1)), len = 50 + ((i * 37) % 90);
      s += `<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="${c}" stroke-width=".6"/>`;
      for (let y = 6; y < len; y += 7) s += `<circle cx="${x}" cy="${y}" r="1.5" fill="${c}"/>`;
      s += `<path d="M${x - 3} ${len} h6 l-1 9 h-4z" fill="${c}"/>`;
    }
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ HTML pieces
  /** A signpost of painted boards on a pole (text stays real text). lines: [{ text, color }] */
  MA.signpost = function (lines, o = {}) {
    return h("div", { class: `ma-signpost ${o.cls || ""}`, "aria-hidden": "true" },
      o.umbrella ? MA.svg(MA.umbrella(o.umbrella), "ma-sp-umb") : null,
      h("div", { class: "ma-sp-pole" }),
      ...lines.map((l, i) => h("span", { class: `ma-sp-board ${i % 2 ? "r" : "l"}`, style: { background: l.color || "#f28a1b", color: l.ink || "#fff" } }, l.text)));
  };
  /** A wooden hanging sign on two ropes (Gendaphool). */
  MA.hangingSign = (text, o = {}) => h("div", { class: `ma-hsign ${o.cls || ""}` }, h("i", { class: "rope l" }), h("i", { class: "rope r" }), h("span", { class: "board" }, text));
  /** An easel welcome board. */
  MA.easel = (lines, o = {}) => h("div", { class: `ma-easel ${o.cls || ""}`, "aria-hidden": "true" }, h("div", { class: "ma-easel-board" }, ...lines.map((t) => h("span", null, t))), h("i", { class: "leg l" }), h("i", { class: "leg r" }), h("i", { class: "leg b" }));
  /** Floating bokeh lights. */
  MA.bokeh = function (o = {}) {
    const R = rnd(o.seed || 17), n = o.n || 22, c = o.color || "255,214,120";
    return h("div", { class: `ma-bokeh ${o.cls || ""}`, "aria-hidden": "true" }, ...Array.from({ length: n }, () => {
      const sz = 20 + R() * 90;
      return h("i", { style: `left:${(R() * 100).toFixed(1)}%;top:${(R() * 100).toFixed(1)}%;width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px;background:radial-gradient(circle, rgba(${c},${(0.25 + R() * 0.45).toFixed(2)}) 0%, rgba(${c},0) 70%);animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(7 + R() * 8).toFixed(1)}s` });
    }));
  };
  /** Twinkling sparkles scattered over an area. */
  MA.sparkles = function (o = {}) {
    const R = rnd(o.seed || 41), n = o.n || 30;
    return h("div", { class: `ma-sparkles ${o.cls || ""}`, "aria-hidden": "true" }, ...Array.from({ length: n }, () =>
      h("i", { style: `left:${(R() * 100).toFixed(1)}%;top:${(R() * 100).toFixed(1)}%;animation-delay:-${(R() * 3).toFixed(1)}s;transform:scale(${(0.4 + R() * 0.9).toFixed(2)})` })));
  };
  /** Soft glowing light blob behind text (Shaam-e-Mehndi). */
  MA.glow = (cls = "") => h("div", { class: `ma-glow ${cls}`, "aria-hidden": "true" });
  /** Small info row with an icon: kind = calendar | clock | pin. */
  MA.info = (kind, ...kids) => h("p", { class: `ma-info ma-info-${kind}` }, h("span", { class: "ico", svg: IC.icons[kind] || IC.icons.calendar, "aria-hidden": "true" }), h("span", null, ...kids));

  /**
   * A month calendar with the day marked (circle draws itself, or a heart beats).
   * Returns null when there is no date.
   */
  MA.monthGrid = function (d, o = {}) {
    const iso = d.wedding.date;
    if (!iso) return null;
    const [y, m, day] = iso.split("-").map(Number);
    const loc = { en: "en-GB", bn: "bn-BD", hi: "hi-IN" }[d.lang] || "en-GB";
    const fmt = (opts, dt) => new Intl.DateTimeFormat(loc, Object.assign({ timeZone: "UTC" }, opts)).format(dt);
    const first = new Date(Date.UTC(y, m - 1, 1)), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const start = (first.getUTCDay() + 6) % 7; // Monday first
    const wk = Array.from({ length: 7 }, (_, i) => fmt({ weekday: "narrow" }, Date.UTC(2024, 0, 1 + i))); // 2024-01-01 was a Monday
    const nf = new Intl.NumberFormat(loc);
    const cells = [];
    for (let i = 0; i < start; i++) cells.push(h("i"));
    for (let n = 1; n <= days; n++) {
      const mark = n === day;
      cells.push(h("span", { class: mark ? "on" : "" }, nf.format(n), mark ? (o.mark === "heart"
        ? h("b", { class: "mk-heart", svg: `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>` })
        : h("b", { class: "mk-circle", svg: `<svg viewBox="0 0 40 40"><path pathLength="1" d="M20 4 C 31 4 37 11 36 21 C 35 31 27 37 18 36 C 9 35 3 28 4 19 C 5 11 12 5 22 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>` })) : null));
    }
    const el = h("div", { class: `ma-month ${o.cls || ""}` },
      o.banner ? h("div", { class: "ma-month-banner" }, o.banner) : null,
      h("p", { class: "ma-month-name" }, `${fmt({ month: "long" }, first)} ${o.year === false ? "" : fmt({ year: "numeric" }, first)}`.trim()),
      h("div", { class: "ma-month-grid" }, ...wk.map((w) => h("em", null, w)), ...cells));
    IC.onShow(el, () => setTimeout(() => el.classList.add("marked"), 500));
    return el;
  };

  /** The usual Save-the-Date lines (label, weekday, big day, month year, time, venue). */
  MA.dateBlock = function (d) {
    const L = IC.L(d), dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return [];
    return [
      h("p", { class: "date-label" }, L.saveDate),
      h("p", { class: "date-week" }, dp.weekday),
      h("p", { class: "date-day" }, dp.day),
      h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
      d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
      d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null,
    ];
  };
  /** Save-the-Date section: the design's card, a countdown and "add to calendar". */
  MA.stdSection = (d, card, hint) => (IC.dateParts(d.wedding.date, d) ? h("section", { class: "sec std" },
    h("div", { class: "rv" }, card), hint || null,
    h("div", { class: "rv" }, IC.countdown(d)), h("div", { class: "rv" }, IC.calendar(d))) : null);
  /** Pages for the event details: date, time and venue with icons. */
  MA.detailsPage = function (d, step = "info", dur = 6000, extra = []) {
    const dp = IC.dateParts(d.wedding.date, d);
    return MA.page(step, dur,
      d.inviteLine ? h("p", { class: "pg-invite" }, d.inviteLine) : null,
      dp ? MA.info("calendar", `${dp.weekday}, ${dp.day} ${dp.month} ${dp.year}`) : null,
      d.wedding.time ? MA.info("clock", IC.fmtTime(d.wedding.time, d)) : null,
      d.wedding.venue ? MA.info("pin", d.wedding.venue) : null,
      d.wedding.address ? h("p", { class: "pg-rel" }, d.wedding.address) : null,
      ...extra);
  };
  /** "Farah's / Mehndi" as a big two-line title. */
  MA.honorTitle = function (d, side, fallback, o = {}) {
    const p = MA.honoree(d, side);
    const [a, j, b] = o.ki && d.lang === "en" ? [p.name, MA.t(d).ki, MA.eventTitle(d, fallback)] : MA.possessive(d, p.name, MA.eventTitle(d, fallback));
    return h("p", { class: "pg-hon" }, a, j ? h("i", null, j) : null, h("span", { class: "hon-t" }, b));
  };

  /**
   * Intro: two curtains cover the screen; a tap draws them apart and opens the invitation.
   * o = { curtain: {...MA.curtain opts}, back, top, center, hint, cls, rain: {...IC.fx.rain opts}, delay }
   */
  MA.curtainIntro = function (d, open, o = {}) {
    const art = MA.curtain(o.curtain || {});
    const scene = h("button", { class: `ma-cintro ${o.cls || ""}`, type: "button", "aria-label": o.hint || MA.t(d).tapCurtain },
      o.back || null,
      IC.img(art, { class: "ma-cur l" }), IC.img(art, { class: "ma-cur r" }),
      o.top || null, o.center || null,
      h("p", { class: "na-hint" }, o.hint || MA.t(d).tapCurtain));
    let done = false;
    scene.addEventListener("click", () => {
      if (done) return;
      done = true;
      scene.classList.add("opening");
      setTimeout(() => { open(); if (o.rain) IC.fx.rain(o.rain); }, o.delay || 1600);
      setTimeout(() => scene.classList.add("gone"), (o.delay || 1600) + 1200);
    });
    return scene;
  };

  // ------------------------------------------------------------ fireworks (canvas inside a container)
  MA.fireworks = function (box, o = {}) {
    if (new URLSearchParams(location.search).has("nofx")) return () => {};
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cv = box.querySelector(":scope > .ma-fw");
    if (cv && cv._cancel) cv._cancel();
    if (!cv) { cv = h("canvas", { class: "ma-fw", "aria-hidden": "true" }); box.append(cv); }
    const g = cv.getContext("2d");
    const colors = (o.colors || ["#ffd76a", "#fff3c4", "#ff9f43", "#ff6b9a", "#9be36b"]).map(IC.recolor);
    let W, H, parts = [], raf = 0, stopAt = performance.now() + (o.duration || 6000), last = 0;
    const size = () => { const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const burst = () => {
      const x = W * (0.15 + Math.random() * 0.7), y = H * (0.08 + Math.random() * (o.height || 0.35)), c = colors[(Math.random() * colors.length) | 0], n = reduce ? 30 : 70;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, sp = 1.2 + Math.random() * 2.6; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c, s: 1 + Math.random() * 1.4 }); }
    };
    const loop = (t) => {
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
      if (t < stopAt && t - last > (o.every || 520)) { burst(); last = t; }
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) { p.vy += 0.03; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= 0.012; g.globalAlpha = Math.max(0, p.life); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.3); g.fill(); }
      g.globalAlpha = 1;
      if (t < stopAt || parts.length) raf = requestAnimationFrame(loop); else { g.clearRect(0, 0, W, H); raf = 0; }
    };
    raf = requestAnimationFrame(loop);
    cv._cancel = () => { cancelAnimationFrame(raf); g.clearRect(0, 0, W, H); };
    return () => { stopAt = 0; };
  };

  /** Restart fireworks whenever a stage enters a step (e.g. "fw"). */
  MA.onStep = function (stage, map) {
    return (i, step) => { stage.dataset.step = step; stage.dataset.i = i; if (map && map[step]) map[step](stage); };
  };
})();
