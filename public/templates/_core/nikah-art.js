/* Nikah art — shared artwork and helpers for Gulnar, Mehrab, Banafsha and Darwaza.
 * Original SVG illustrations: chandelier, candelabra, couples, rose clusters, vines,
 * wisteria, wax seal, carved arches, a line-art palace, plus a "pages" helper that shows
 * text one page at a time like an invitation video. Colours are plain hex, so the
 * palette engine in core.js recolours them like any other artwork.
 */
(function () {
  "use strict";
  const { h } = IC;
  const NA = (window.NA = {});
  const uid = (p) => p + Math.random().toString(36).slice(2, 7);

  // ------------------------------------------------------------ verses (Qur'an), with translations
  NA.VERSES = {
    pairs: { ar: "وَخَلَقْنَاكُمْ أَزْوَاجًا", ref: "78:8",
      en: "And We created you in pairs", bn: "আর আমি তোমাদের সৃষ্টি করেছি জোড়ায় জোড়ায়", hi: "और हमने तुम्हें जोड़ों में पैदा किया" },
    mercy: { ar: "وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً", ref: "30:21",
      en: "And He placed between you affection and mercy", bn: "এবং তিনি তোমাদের মাঝে সৃষ্টি করেছেন ভালোবাসা ও দয়া", hi: "और उसने तुम्हारे बीच प्रेम और दया रख दी" },
  };
  NA.T = {
    en: { qabool: "Qubool Hai", joining: "are joining in the sacred bond of Nikah, saying", tapOpen: "Tap to open", tapCandles: "Tap the chandelier", tapCandle: "Tap a candle to light it", tapHandles: "Tap the doors", awaits: "We eagerly await your presence", next: "Next" },
    bn: { qabool: "কবুল", joining: "পবিত্র বিবাহবন্ধনে আবদ্ধ হচ্ছেন, বলছেন", tapOpen: "খুলতে ট্যাপ করুন", tapCandles: "ঝাড়বাতিতে ট্যাপ করুন", tapCandle: "মোমবাতি জ্বালাতে ট্যাপ করুন", tapHandles: "দরজায় ট্যাপ করুন", awaits: "আপনার উপস্থিতির অপেক্ষায়", next: "পরের পাতা" },
    hi: { qabool: "क़बूल है", joining: "निकाह के पवित्र बंधन में बंध रहे हैं, कहते हुए", tapOpen: "खोलने के लिए टैप करें", tapCandles: "झूमर पर टैप करें", tapCandle: "दीया जलाने के लिए टैप करें", tapHandles: "दरवाज़ों पर टैप करें", awaits: "आपकी प्रतीक्षा रहेगी", next: "अगला" },
  };
  NA.t = (d) => NA.T[d.lang] || NA.T.en;
  /** Verses only for Muslim emblems (and "none"/custom); never on a Ganesh card. */
  NA.showVerse = (d) => d.emblem !== "ganesh";

  NA.verse = function (d, key, cls = "") {
    const v = NA.VERSES[key];
    if (!v || !NA.showVerse(d)) return null;
    return h("div", { class: `na-verse ${cls}` },
      h("p", { class: "na-ar", lang: "ar", dir: "rtl" }, v.ar),
      h("p", { class: "na-tr" }, `“${v[d.lang] || v.en}”`));
  };

  // ------------------------------------------------------------ gold gradient defs
  const goldDefs = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e7b0"/><stop offset=".45" stop-color="#c9a34e"/><stop offset=".7" stop-color="#9a7428"/><stop offset="1" stop-color="#e8cf86"/></linearGradient>`;

  // ------------------------------------------------------------ chandelier
  NA.chandelier = function () {
    const g = uid("cg"), c = uid("cc");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><defs>${goldDefs(g)}
      <radialGradient id="${c}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9f1f7"/><stop offset="1" stop-color="#b8c7d4"/></radialGradient></defs>`;
    s += `<line x1="100" y1="0" x2="100" y2="40" stroke="url(#${g})" stroke-width="2.4"/>`;
    s += `<path d="M86 40 h28 l-4 10 h-20z" fill="url(#${g})"/><circle cx="100" cy="58" r="7" fill="url(#${g})"/>`;
    s += `<path d="M96 64 h8 l3 52 h-14z" fill="url(#${g})"/><ellipse cx="100" cy="92" rx="9" ry="5" fill="url(#${g})"/>`;
    // two tiers of arms
    const arm = (x, y, w, up) => `<path d="M100 ${y} C ${100 + w * 0.3} ${y + 26} ${100 + w * 0.8} ${y + 26} ${100 + w} ${y + (up ? 4 : 10)}" fill="none" stroke="url(#${g})" stroke-width="3" stroke-linecap="round"/>`;
    const candle = (x, y) => `<path d="M${x - 7} ${y} h14 l-2 6 h-10z" fill="url(#${g})"/><rect x="${x - 3}" y="${y - 16}" width="6" height="16" rx="1.5" fill="#fffaf0"/>
      <g class="flame"><path d="M${x} ${y - 30} c 4 6 5 9 5 11 a5 5 0 0 1 -10 0 c0 -2 1 -5 5 -11z" fill="#ffd97a"/><path d="M${x} ${y - 25} c 2 3 2.5 5 2.5 6 a2.5 2.5 0 0 1 -5 0 c0-1 .5-3 2.5-6z" fill="#fff6d6"/></g>`;
    for (const sx of [-1, 1]) {
      s += arm(0, 104, sx * 78, false) + arm(0, 96, sx * 48, true);
    }
    for (const [x, y] of [[22, 116], [52, 102], [148, 102], [178, 116]]) s += candle(x, y);
    s += candle(100, 66 - 8 + 0);
    // crystal drops
    const drop = (x, y, l) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + l}" stroke="#d9e3ea" stroke-width=".8"/><path d="M${x} ${y + l} c 3 4 3.5 6 3.5 8 a3.5 3.5 0 0 1 -7 0 c0 -2 .5 -4 3.5 -8z" fill="url(#${c})" stroke="#9fb1c0" stroke-width=".4"/>`;
    [[30, 122, 18], [46, 118, 30], [62, 116, 40], [78, 116, 52], [100, 118, 66], [122, 116, 52], [138, 116, 40], [154, 118, 30], [170, 122, 18]].forEach(([x, y, l]) => (s += drop(x, y, l)));
    s += `<path d="M28 122 Q 100 160 172 122" fill="none" stroke="#e6edf2" stroke-width="1.2" stroke-dasharray="1.5 3"/>`;
    s += `<path d="M44 128 Q 100 172 156 128" fill="none" stroke="#e6edf2" stroke-width="1.2" stroke-dasharray="1.5 3"/>`;
    s += `<ellipse cx="100" cy="118" rx="22" ry="6" fill="url(#${g})"/><circle cx="100" cy="190" r="5" fill="url(#${c})"/></svg>`;
    return s;
  };

  // ------------------------------------------------------------ candelabra
  NA.candelabra = function () {
    const g = uid("kg");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 220"><defs>${goldDefs(g)}</defs>`;
    s += `<path d="M30 218 h40 l-6 -10 h-28z" fill="url(#${g})"/><rect x="47" y="90" width="6" height="120" rx="3" fill="url(#${g})"/>`;
    [140, 112].forEach((y) => (s += `<ellipse cx="50" cy="${y}" rx="8" ry="4" fill="url(#${g})"/>`));
    s += `<path d="M50 96 C 30 96 16 84 14 64 M50 96 C 70 96 84 84 86 64" fill="none" stroke="url(#${g})" stroke-width="3.5" stroke-linecap="round"/>`;
    const candle = (x, y, hgt) => `<path d="M${x - 8} ${y} h16 l-3 6 h-10z" fill="url(#${g})"/><rect x="${x - 4}" y="${y - hgt}" width="8" height="${hgt}" rx="2" fill="#fffaf0"/>
      <g class="flame"><path d="M${x} ${y - hgt - 16} c 5 7 6 10 6 13 a6 6 0 0 1 -12 0 c0 -3 1 -6 6 -13z" fill="#ffd36b"/><path d="M${x} ${y - hgt - 10} c 2 3 3 5 3 6.5 a3 3 0 0 1 -6 0 c0-1.5 1-3.5 3-6.5z" fill="#fff8e0"/></g>`;
    s += candle(14, 64, 26) + candle(86, 64, 26) + candle(50, 70, 34);
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ couples (faceless, illustrated)
  /** Bride seated, facing right. c = { dress, dress2, veil, skin } */
  NA.brideSeated = function (c = {}) {
    const dress = c.dress || "#9fae8c", dress2 = c.dress2 || "#7d8f6c", veil = c.veil || "#c8d1b4", skin = c.skin || "#e6b99c", gid = uid("bs"), gg = uid("bg");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 210"><defs>${goldDefs(gg)}
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dress}"/><stop offset="1" stop-color="${dress2}"/></linearGradient></defs>
      <path d="M14 70 C 14 56 40 56 40 70 V150 H14Z" fill="#f6ecd8" stroke="url(#${gg})" stroke-width="2.5"/><path d="M16 150 v52 M38 150 v52" stroke="url(#${gg})" stroke-width="2.5"/>
      <path d="M42 120 C 30 150 16 180 8 206 L 124 206 C 116 178 100 148 88 120Z" fill="url(#${gid})"/>
      <path d="M10 200 C 50 192 90 192 122 200" fill="none" stroke="url(#${gg})" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round"/>
      <path d="M14 188 C 52 180 88 180 118 188" fill="none" stroke="url(#${gg})" stroke-width="1.2" opacity=".8"/>
      ${[30, 52, 74, 96].map((x, i) => `<circle cx="${x}" cy="${168 - (i % 2) * 6}" r="2.2" fill="url(#${gg})"/>`).join("")}
      <path d="M52 80 C 50 96 48 108 46 122 L 86 122 C 84 108 82 96 78 80Z" fill="${dress2}"/>
      <path d="M58 104 C 66 116 80 118 92 114 L 92 120 C 80 126 64 122 56 110Z" fill="${skin}"/>
      <circle cx="66" cy="62" r="12" fill="${skin}"/><path d="M54 60 C 54 46 78 46 78 58 C 72 54 62 54 54 60Z" fill="#3a2a22"/>
      <path d="M50 54 C 60 40 82 44 84 60 C 88 86 98 130 112 206 L 20 206 C 32 150 42 98 50 64Z" fill="${veil}" opacity=".62"/>
      <path d="M50 54 C 60 40 82 44 84 60 C 88 86 98 130 112 206" fill="none" stroke="url(#${gg})" stroke-width="1.8" stroke-dasharray="2 3"/>
      <circle cx="78" cy="66" r="1.6" fill="url(#${gg})"/></svg>`;
  };
  /** Groom seated, facing left. c = { coat, coat2, trousers, skin } */
  NA.groomSeated = function (c = {}) {
    const coat = c.coat || "#f3ead8", coat2 = c.coat2 || "#d9ccb2", trousers = c.trousers || "#efe6d4", skin = c.skin || "#d9a582", gid = uid("gs"), gg = uid("gg");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 210"><defs>${goldDefs(gg)}
      <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${coat}"/><stop offset="1" stop-color="${coat2}"/></linearGradient></defs>
      <path d="M90 70 C 90 56 118 56 118 70 V150 H90Z" fill="#f6ecd8" stroke="url(#${gg})" stroke-width="2.5"/><path d="M92 150 v52 M116 150 v52" stroke="url(#${gg})" stroke-width="2.5"/>
      <path d="M86 126 L 40 126 C 34 126 32 132 34 138 L 36 196 L 48 196 L 48 140 L 86 140Z" fill="${trousers}"/>
      <path d="M30 196 h22 v8 h-26 c-2 0 -2 -6 4 -8z" fill="#5a3b28"/>
      <path d="M50 58 L 84 58 C 92 82 92 106 90 128 L 34 132 C 30 124 36 114 44 110 C 46 92 46 74 50 58Z" fill="url(#${gid})"/>
      <path d="M67 60 V122" stroke="url(#${gg})" stroke-width="1"/>${[68, 80, 92, 104, 116].map((y) => `<circle cx="67" cy="${y}" r="1.8" fill="url(#${gg})"/>`).join("")}
      <path d="M58 58 L 67 66 L 76 58" fill="none" stroke="url(#${gg})" stroke-width="1.6"/>
      <path d="M52 66 C 42 84 40 100 44 118 L 52 118 C 50 100 54 86 58 74Z" fill="${coat2}"/><circle cx="48" cy="120" r="5" fill="${skin}"/>
      <circle cx="67" cy="42" r="12" fill="${skin}"/><path d="M55 40 C 54 26 80 24 80 40 C 74 34 62 34 55 40Z" fill="#2b1d16"/>
      <path d="M56 46 C 58 56 76 56 78 46 C 76 52 58 52 56 46Z" fill="#2b1d16" opacity=".7"/></svg>`;
  };
  /** The couple walking away, seen from behind (bride left in lehenga and dupatta, groom right in sherwani). */
  NA.coupleBack = function (c = {}) {
    const lehenga = c.lehenga || "#8e1d2c", lehenga2 = c.lehenga2 || "#5e0f1a", coat = c.coat || "#efe6d2", coat2 = c.coat2 || "#cdbf9f", gid = uid("cb"), gg = uid("cbg"), sg = uid("cs");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 240"><defs>${goldDefs(gg)}
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lehenga}"/><stop offset="1" stop-color="${lehenga2}"/></linearGradient>
      <linearGradient id="${sg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${coat2}"/><stop offset=".5" stop-color="${coat}"/><stop offset="1" stop-color="${coat2}"/></linearGradient></defs>
      <ellipse cx="80" cy="234" rx="70" ry="5" fill="#000" opacity=".18"/>
      <path d="M96 70 L 128 70 C 132 100 134 140 130 160 L 94 160 C 92 140 92 100 96 70Z" fill="url(#${sg})"/>
      <path d="M100 160 L 98 228 L 110 228 L 112 166 L 116 166 L 118 228 L 130 228 L 126 160Z" fill="${coat}"/>
      <path d="M96 226 h16 v6 h-18z M116 226 h16 v6 h-18z" fill="#4a3426"/>
      <path d="M96 74 C 88 96 88 120 92 140 L 98 140 C 96 120 98 98 102 82Z" fill="${coat2}"/>
      <circle cx="112" cy="54" r="13" fill="#d9a582"/><path d="M99 54 C 98 38 126 36 126 54 C 124 60 102 60 99 54Z" fill="#2b1d16"/>
      <path d="M60 86 C 52 120 40 170 22 232 L 104 232 C 94 176 86 126 82 86Z" fill="url(#${gid})"/>
      ${[40, 52, 64, 76, 88].map((x, i) => `<circle cx="${x}" cy="${214 - (i % 2) * 8}" r="2" fill="url(#${gg})"/>`).join("")}
      <path d="M26 222 C 50 214 80 214 100 222" fill="none" stroke="url(#${gg})" stroke-width="2.4" stroke-dasharray="1 4" stroke-linecap="round"/>
      <circle cx="70" cy="62" r="12" fill="#d9a582"/>
      <path d="M56 58 C 58 40 84 40 86 58 C 90 90 92 150 100 232 L 4 236 C 24 200 44 140 52 96 C 54 80 54 68 56 58Z" fill="${lehenga}" opacity=".78"/>
      <path d="M56 58 C 58 40 84 40 86 58 C 90 90 92 150 100 232" fill="none" stroke="url(#${gg})" stroke-width="2" stroke-dasharray="2 3"/>
      <path d="M4 236 C 24 200 44 140 52 96" fill="none" stroke="url(#${gg})" stroke-width="2" stroke-dasharray="2 3"/>
      <path d="M86 96 C 92 100 96 102 98 100" stroke="#d9a582" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`;
  };

  // ------------------------------------------------------------ flowers
  const leaf = (x, y, r, s, c1, c2) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C 14 -10 34 -8 46 0 C 34 8 14 10 0 0Z" fill="${c1}"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M2 0 H40" stroke="${c2}" stroke-width="1" fill="none"/>`;
  /** A corner bunch of roses and leaves. kinds: list of rose colour sets; leaf colours optional. */
  NA.roseCluster = function (kinds, o = {}) {
    const lc = o.leaf || "#7d8f6c", lc2 = o.leaf2 || "#5f7052";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200">`;
    [[30, 120, -30, 1.4], [120, 160, 20, 1.3], [150, 60, -70, 1.1], [40, 40, -120, 1], [180, 130, 40, 1]].forEach(([x, y, r, sc]) => (s += leaf(x, y, r, sc, lc, lc2)));
    const spots = [[20, 50, 120], [90, 70, 105], [40, 120, 80], [130, 20, 78], [150, 110, 64], [100, 140, 48]];
    spots.forEach(([x, y, size], i) => {
      const k = kinds[i % kinds.length];
      s += `<image href="${IC.svgUrl(IC.art.rose(k))}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
    });
    for (let i = 0; i < 7; i++) s += `<circle cx="${30 + ((i * 47) % 170)}" cy="${30 + ((i * 71) % 150)}" r="${2.5 + (i % 3)}" fill="${o.bud || "#f6efe2"}" stroke="${lc2}" stroke-width=".6"/>`;
    return s + `</svg>`;
  };
  NA.ROSES = {
    red: { light: "#f3b3b3", mid: "#c43b3b", dark: "#7c1420", leaf: "#7d8f6c" },
    ivory: { light: "#fffdf8", mid: "#f3e9da", dark: "#c9b49a", leaf: "#7d8f6c" },
    burgundy: { light: "#e9a3ad", mid: "#9e2a3c", dark: "#4d0a17", leaf: "#6f7d5e" },
    blush: { light: "#fff1f1", mid: "#f2c4c8", dark: "#c9858e", leaf: "#7d8f6c" },
    lilac: { light: "#f4eefb", mid: "#c8b3e3", dark: "#8a6bb5", leaf: "#7d8f6c" },
  };

  /** Repeating hand-painted vine tile (for card covers). */
  NA.vineTile = function (o = {}) {
    const stem = o.stem || "#b08a3c", lf = o.leaf || "#7d8f6c", lf2 = o.leaf2 || "#5f7052", rose = o.rose || "#b8323a", rose2 = o.rose2 || "#7c1420", bloom = o.bloom || "#f3e6c4";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">`;
    s += `<path d="M10 140 C 30 110 4 90 26 66 C 44 46 24 26 40 0" fill="none" stroke="${stem}" stroke-width="1.3"/>`;
    s += `<path d="M70 140 C 92 112 66 92 88 68 C 106 48 86 28 102 0" fill="none" stroke="${stem}" stroke-width="1.3"/>`;
    s += `<path d="M26 66 C 40 70 50 62 56 54 M88 68 C 76 74 66 70 60 82" fill="none" stroke="${stem}" stroke-width="1"/>`;
    [[18, 118, -50], [30, 96, 20], [14, 78, -40], [36, 40, 30], [28, 18, -60], [80, 120, -50], [92, 98, 20], [76, 80, -40], [98, 42, 30], [90, 20, -60], [52, 58, -10], [64, 86, 160]]
      .forEach(([x, y, r]) => (s += leaf(x, y, r, 0.36, lf, lf2)));
    const rosebud = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rose}"/><path d="M${x - r * 0.5} ${y} a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.6} ${r * 0.4}" fill="none" stroke="${rose2}" stroke-width="1"/>`;
    const flower = (x, y) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 3}" rx="2" ry="3.4" transform="rotate(${a} ${x} ${y})" fill="${bloom}" stroke="${stem}" stroke-width=".4"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.4" fill="${stem}"/>`;
    s += rosebud(56, 54, 5) + rosebud(26, 66, 4) + rosebud(102, 4, 4) + rosebud(60, 82, 4.5);
    s += flower(40, 2) + flower(12, 130) + flower(88, 68) + flower(74, 132) + flower(44, 110);
    return s + `</svg>`;
  };

  /** Hanging wisteria spray (for top corners). */
  NA.wisteria = function (o = {}) {
    const c1 = o.c1 || "#c9b2e6", c2 = o.c2 || "#8f6bbd", lf = o.leaf || "#8fa27d", gid = uid("wi");
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>`;
    s += `<path d="M0 10 C 60 0 120 20 200 6" fill="none" stroke="#9c8a6a" stroke-width="2"/>`;
    [[20, 14, 0.5], [70, 12, 0.45], [130, 14, 0.5], [176, 10, 0.4]].forEach(([x, y, sc]) => (s += leaf(x, y, 40, sc, lf, "#6c7f5c") + leaf(x, y, 140, sc, lf, "#6c7f5c")));
    [[30, 16, 130], [62, 12, 170], [98, 16, 110], [138, 15, 150], [170, 10, 96]].forEach(([x, y, len]) => {
      s += `<path d="M${x} ${y} C ${x + 4} ${y + len * 0.4} ${x - 4} ${y + len * 0.7} ${x} ${y + len}" fill="none" stroke="#9c8a6a" stroke-width=".8"/>`;
      for (let k = 0; k < len / 7; k++) {
        const t = k / (len / 7), w = 10 * (1 - t) + 3, yy = y + 6 + k * 7;
        s += `<ellipse cx="${x - w / 2}" cy="${yy}" rx="${w / 2.4}" ry="3.2" fill="url(#${gid})" opacity="${0.95 - t * 0.3}"/><ellipse cx="${x + w / 2}" cy="${yy + 3}" rx="${w / 2.4}" ry="3.2" fill="url(#${gid})" opacity="${0.9 - t * 0.3}"/>`;
      }
    });
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ wax seal (artwork + initials as text)
  NA.seal = function (d, o = {}) {
    const c = o.color || "#c9a34e", c2 = o.color2 || "#8f6b22", gid = uid("ws");
    let blob = "";
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, r = 46 + (i % 3 === 0 ? 4 : i % 2 ? -1 : 2);
      blob += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1);
    }
    const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="${gid}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
      <path d="${blob}Z" fill="url(#${gid})"/><circle cx="50" cy="50" r="33" fill="none" stroke="${c2}" stroke-width="2.4" opacity=".7"/><circle cx="50" cy="50" r="30" fill="none" stroke="#ffffff" stroke-width="1" opacity=".35"/></svg>`;
    const [a, b] = IC.initials(d);
    return h("span", { class: `na-seal ${o.cls || ""}` }, IC.img(art), h("span", { class: "na-seal-mono" }, a, h("i", null, "&"), b));
  };

  // ------------------------------------------------------------ arches & architecture
  /** Carved ivory Moorish (horseshoe) arch frame with an open centre. */
  NA.moorishFrame = function () {
    const g = uid("mf"), p = uid("mp");
    const open = "M54 560 V236 C 30 200 34 128 82 92 C 118 64 182 64 218 92 C 266 128 270 200 246 236 V560 Z";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 560" preserveAspectRatio="xMidYMin slice"><defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f1e3"/><stop offset=".5" stop-color="#e9dfc8"/><stop offset="1" stop-color="#d6c8a8"/></linearGradient>
      <pattern id="${p}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 1 L15 8 L8 15 L1 8Z M8 5 L11 8 L8 11 L5 8Z" fill="none" stroke="#bfae8a" stroke-width=".8"/></pattern></defs>
      <path d="M0 0 H300 V560 H0Z ${open}" fill="url(#${g})" fill-rule="evenodd"/>
      <clipPath id="${p}c"><rect width="300" height="236"/></clipPath>
      <path d="M0 0 H300 V560 H0Z ${open}" fill="url(#${p})" fill-rule="evenodd" opacity=".9" clip-path="url(#${p}c)"/>
      <path d="M40 560 V230 C 14 190 20 116 74 78 C 114 48 186 48 226 78 C 280 116 286 190 260 230 V560" fill="none" stroke="#c7b48c" stroke-width="3"/>
      <path d="${open}" fill="none" stroke="#b39d72" stroke-width="2.5"/>
      <path d="M62 560 V238 C 40 204 44 134 88 100 C 122 74 178 74 212 100 C 256 134 260 204 238 238 V560" fill="none" stroke="#fffaf0" stroke-width="1.5" opacity=".8"/>
      <rect x="28" y="236" width="44" height="18" rx="3" fill="#efe6d2" stroke="#b39d72"/><rect x="228" y="236" width="44" height="18" rx="3" fill="#efe6d2" stroke="#b39d72"/>
      <rect x="34" y="254" width="32" height="10" fill="#e3d8be"/><rect x="234" y="254" width="32" height="10" fill="#e3d8be"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const a = Math.PI * (0.94 + i * 0.112); return `<circle cx="${(150 + Math.cos(a) * 112).toFixed(1)}" cy="${(170 + Math.sin(a) * 104).toFixed(1)}" r="3" fill="#cdbb93"/>`; }).join("")}
    </svg>`;
  };

  /** A paper page with a scalloped Mughal (multifoil) arch window. */
  NA.mughalFrame = function (o = {}) {
    const paper = o.paper || "#fbf7ef", line = o.line || "#c8b48a";
    const arch = "M40 540 V200 C 40 176 52 168 60 160 C 56 138 70 124 86 124 C 88 100 108 90 124 96 C 130 76 170 76 176 96 C 192 90 212 100 214 124 C 230 124 244 138 240 160 C 248 168 260 176 260 200 V540 Z";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 560" preserveAspectRatio="xMidYMin slice">
      <path d="M0 0 H300 V560 H0Z ${arch}" fill="${paper}" fill-rule="evenodd"/>
      <path d="${arch}" fill="none" stroke="${line}" stroke-width="2"/>
      <path d="${arch}" fill="none" stroke="${line}" stroke-width="1" transform="translate(150 300) scale(1.06 1.03) translate(-150 -300)" opacity=".6"/>
      <circle cx="150" cy="70" r="4" fill="${line}"/></svg>`;
  };

  /** Line-art palace gateway that draws itself (paths carry pathLength=1 for the stroke animation). */
  NA.palace = function (o = {}) {
    const line = o.line || "#6e5a86", fill = o.fill || "#efe8f6", door = o.door || "#b9a3d8";
    const P = (d, w = 1.4) => `<path class="draw" pathLength="1" d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 210">`;
    s += `<g class="wash" opacity="0"><path d="M96 200 V96 H204 V200Z" fill="${fill}"/><path d="M128 200 V140 C 128 118 172 118 172 140 V200Z" fill="${door}"/>
      <path d="M118 96 C 118 66 182 66 182 96Z" fill="${fill}"/></g>`;
    s += P("M20 204 H280", 1.8) + P("M60 204 V194 H240 V204") + P("M80 194 V186 H220 V194");
    s += P("M96 186 V96 H204 V186") + P("M104 186 V104 H196 V186", 0.9);
    s += P("M128 186 V140 C 128 116 150 108 150 100 C 150 108 172 116 172 140 V186");
    s += P("M136 186 V144 C 136 126 150 120 150 116 C 150 120 164 126 164 144 V186", 0.8);
    s += P("M116 96 C 112 70 138 58 150 44 C 162 58 188 70 184 96") + P("M150 44 V30 M146 34 H154") + P("M150 24 a3 3 0 1 0 0.1 0");
    s += P("M112 96 H188", 1) + P("M110 100 H190", 0.8);
    for (const x of [40, 260]) {
      s += P(`M${x - 22} 186 V128 H${x + 22} V186`) + P(`M${x - 14} 186 V150 C ${x - 14} 138 ${x + 14} 138 ${x + 14} 150 V186`, 0.9);
      s += P(`M${x - 26} 128 H${x + 26}`) + P(`M${x - 18} 128 C ${x - 18} 108 ${x} 100 ${x} 94 C ${x} 100 ${x + 18} 108 ${x + 18} 128`) + P(`M${x} 94 V84`);
    }
    for (const x of [86, 214]) s += P(`M${x - 5} 186 V70 H${x + 5} V186`) + P(`M${x - 8} 70 C ${x - 8} 58 ${x} 54 ${x} 50 C ${x} 54 ${x + 8} 58 ${x + 8} 70Z`) + P(`M${x - 7} 120 H${x + 7} M${x - 7} 150 H${x + 7}`, 0.8);
    for (const x of [62, 238]) s += P(`M${x - 10} 128 V112 H${x + 10} V128`, 0.9) + P(`M${x - 12} 112 C ${x - 10} 100 ${x + 10} 100 ${x + 12} 112`, 0.9);
    return s + `</svg>`;
  };

  // ------------------------------------------------------------ pages: text one page at a time, like an invitation video
  /**
   * NA.pages(slides, { interval }) -> element. Pages cross-fade with a soft blur; dots show
   * progress; a tap moves on. Starts when first visible and pauses while off screen.
   */
  NA.pages = function (slides, o = {}) {
    const list = slides.filter(Boolean);
    const box = h("div", { class: `na-pages ${o.cls || ""}`, role: "group", "aria-roledescription": "slides" });
    const dots = h("div", { class: "na-dots", "aria-hidden": "true" });
    list.forEach((s, i) => {
      box.append(h("div", { class: `na-page${i ? "" : " on"}`, "aria-hidden": i ? "true" : "false" }, s));
      dots.append(h("i", { class: i ? "" : "on" }));
    });
    const wrap = h("div", { class: "na-pages-wrap" }, box, list.length > 1 ? dots : null);
    if (list.length < 2) return wrap;
    let i = 0, timer = 0, visible = false;
    const pages = () => Array.from(box.children);
    const go = (n) => {
      i = (n + list.length) % list.length;
      pages().forEach((p, k) => { p.classList.toggle("on", k === i); p.setAttribute("aria-hidden", k === i ? "false" : "true"); });
      Array.from(dots.children).forEach((d, k) => d.classList.toggle("on", k === i));
      if (o.onChange) o.onChange(i, list[i]._step || "");
    };
    if (o.onChange) o.onChange(0, list[0]._step || "");
    const tick = () => { clearTimeout(timer); if (visible) timer = setTimeout(() => { go(i + 1); tick(); }, list[i]._dur || o.interval || 4200); };
    box.addEventListener("click", () => { go(i + 1); tick(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting && document.body.classList.contains("opened"); tick(); }), { threshold: 0.3 }).observe(box);
      // Start once the invitation is opened even if it was already on screen.
      const mo = new MutationObserver(() => { if (document.body.classList.contains("opened")) { visible = true; tick(); mo.disconnect(); } });
      mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    } else { visible = true; tick(); }
    return wrap;
  };

  /** Standard pages for a couple: verse / emblem, names, parents, invite line, date & venue. */
  NA.couplePages = function (d, o = {}) {
    const L = IC.L(d), T = NA.t(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const first = o.verse && NA.showVerse(d) ? NA.verse(d, o.verse) : IC.emblem(d, "na-emblem");
    return [
      first ? h("div", { class: "pg pg-open" }, d.emblem !== "none" && o.verse ? IC.emblem(d, "na-emblem small") : null, first) : null,
      h("div", { class: "pg pg-names" },
        h("p", { class: "pg-kicker" }, L.together),
        h("p", { class: "pg-name" }, p1.name), h("p", { class: "pg-amp" }, "&"), h("p", { class: "pg-name" }, p2.name),
        o.qabool ? h("p", { class: "pg-sub" }, T.joining) : null,
        o.qabool ? h("p", { class: "pg-qabool" }, `“${T.qabool}”`) : null),
      p1.parents || p2.parents ? h("div", { class: "pg pg-parents" },
        p1.parents ? h("p", { class: "pg-pname" }, p1.name) : null, p1.parents ? h("p", { class: "pg-rel" }, IC.fill(p1.rel, p1.parents)) : null,
        p1.parents && p2.parents ? h("p", { class: "pg-amp small" }, "&") : null,
        p2.parents ? h("p", { class: "pg-pname" }, p2.name) : null, p2.parents ? h("p", { class: "pg-rel" }, IC.fill(p2.rel, p2.parents)) : null) : null,
      dp ? h("div", { class: "pg pg-date" },
        h("p", { class: "pg-invite" }, d.inviteLine || L.invite),
        d.wedding.title ? h("p", { class: "pg-title" }, d.wedding.title) : null,
        h("p", { class: "pg-when" }, `${dp.weekday}, ${dp.day} ${dp.month} ${dp.year}`),
        d.wedding.time ? h("p", { class: "pg-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "pg-venue" }, d.wedding.venue) : null) : null,
      h("div", { class: "pg pg-await" }, h("p", { class: "pg-await-t" }, T.awaits), d.closingLine ? h("p", { class: "pg-rel" }, d.closingLine) : null),
    ];
  };

  /** Shared sections (styled by each design through CSS variables). */
  NA.sections = function (d, o = {}) {
    const L = IC.L(d);
    const festivities = d.events.length ? h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.festivities), h("div", { class: "na-divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.events.map((e) => IC.eventCard(e, d)), { variant: `events ${o.cardVariant || "arched"}` }))) : null;
    const story = d.photos.length ? h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story), h("div", { class: "na-divider rv" }),
      h("div", { class: "rv" }, IC.carousel(d.photos.map((p) => IC.photo(p, o.photoClass || "arched")), { variant: "photos", spread: 0.55, tilt: 32 }))) : null;
    const r = d.reception;
    let reception = null;
    if (r.enabled) {
      const card = h("div", { class: "na-reception anim" },
        o.receptionArt ? o.receptionArt() : null,
        r.note ? h("p", { class: "rc-note" }, r.note) : null,
        h("h2", { class: "rc-title" }, L.reception),
        r.date ? h("p", { class: "rc-date" }, IC.fmtDate(r.date, d)) : null,
        r.time ? h("p", { class: "rc-time" }, IC.fmtTime(r.time, d)) : null,
        r.place ? h("p", { class: "rc-place" }, r.place) : null,
        r.dress ? h("p", { class: "rc-dress" }, `${L.dress}: ${r.dress}`) : null);
      IC.onShow(card, () => card.classList.add("bloomed"));
      reception = h("section", { class: "sec" }, h("div", { class: "rv" }, card));
    }
    const location = d.wedding.venue || d.wedding.address || d.wedding.mapsUrl ? h("section", { class: "sec" },
      h("h2", { class: "sec-title rv" }, L.location), h("div", { class: "na-divider rv" }),
      h("div", { class: "rv" }, IC.mapCard(d, { palette: o.map }))) : null;
    const [a, b] = IC.initials(d);
    const closing = h("section", { class: "sec closing" },
      o.closingArt ? o.closingArt() : null,
      IC.emblem(d, "rv"),
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      h("p", { class: "initials rv d3" }, a, h("i", null, "&"), b));
    return { festivities, story, reception, location, closing };
  };
})();
