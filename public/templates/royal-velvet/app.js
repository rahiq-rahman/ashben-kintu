/* Royal Velvet — a crushed wine-velvet book with brass filigree corners and gilt page edges,
 * garden roses, engraved brass crescents, a filigree arch and a two-rod Save-the-Date scroll.
 *
 * Real-photo slots (optional). Drop these into  templates/royal-velvet/assets/
 * and the theme picks them up; any file that is missing falls back to the
 * built-in drawn/procedural version, so nothing breaks.
 *   velvet.jpg     crushed wine velvet, close up (book cover, reception card)
 *   paper.jpg      ivory cotton or handmade paper (page background, the scroll)
 *   gold-foil.jpg  gold leaf foil texture (gold lettering and frames)
 * Colour palettes (Plum, Navy) recolour the drawn version only, so pick photos
 * that suit every colourway you sell, or leave velvet.jpg out.
 *
 * Motion is layered and slow: light drifts, dust floats, brass pendants turn on their
 * chains, light runs along the gold frames, fairy lights twinkle, petals fall now and then.
 * Everything stops for prefers-reduced-motion, and ?nofx turns off the petals.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;
  const Q = new URLSearchParams(location.search);
  const REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const QUIET = REDUCE || Q.has("nofx");

  // Rose petals only, no confetti.
  const PETALS = ["#f2b8c0", "#e9a0ab", "#f7d9d4", "#c0485a", "#8e1f33", "#fbe9e4"];

  let uid = 0;
  // Small deterministic random, so layouts look scattered but never jump between renders.
  const seeded = (seed) => { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const f1 = (n) => n.toFixed(1);

  // ------------------------------------------------------------ metals
  // Gold leaf, used by every stamped ornament.
  const foilDef = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a6420"/><stop offset=".28" stop-color="#e9d08c"/><stop offset=".45" stop-color="#b38a3a"/>
      <stop offset=".62" stop-color="#f7e8b6"/><stop offset=".8" stop-color="#a47c2e"/><stop offset="1" stop-color="#6e4e16"/></linearGradient>`;
  // Polished brass across a fixed area (user space), so light falls across a whole frame, not per stroke.
  const brassDef = (id, x2, y2, x1 = 0, y1 = 0) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" spreadMethod="reflect">
      <stop offset="0" stop-color="#fff3c8"/><stop offset=".12" stop-color="#d9b866"/><stop offset=".3" stop-color="#8a6420"/>
      <stop offset=".46" stop-color="#f3dc9a"/><stop offset=".62" stop-color="#a47c2e"/><stop offset=".8" stop-color="#e9cf8a"/><stop offset="1" stop-color="#7a5618"/></linearGradient>`;
  // Turned metal (a cylinder lit from the left): pendants, rods.
  const turnedDef = (id) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#4a340d"/><stop offset=".2" stop-color="#9c7629"/>
      <stop offset=".36" stop-color="#f6e6b0"/><stop offset=".5" stop-color="#c9a34e"/><stop offset=".76" stop-color="#6f5020"/><stop offset="1" stop-color="#3a2a0a"/></linearGradient>`;

  // ------------------------------------------------------------ brass filigree corner
  // One casting: two scroll arms grow from a rosette along both edges, an acanthus leaf points inward.
  // Drawn for the top-left corner and mirrored across the diagonal; `plate` adds a book-corner protector.
  const FILI_HALF = `
    <path d="M8 14C20 6 40 4 58 8C72 11 82 18 82 27C82 35 74 39 68 35C63 32 64 25 70 25" fill="none" stroke-width="2.6"/>
    <path d="M30 7C34 14 32 22 26 26C21 29 16 26 18 21C19 18 23 18 24 21" fill="none" stroke-width="1.6"/>
    <path d="M58 8C72 4 90 2 104 5C110 6 113 9 110 12C108 13 106 12 106 10" fill="none" stroke-width="1.2"/>
    <path d="M18 16C26 13 33 15 37 21" fill="none" stroke-width="1.1"/>
    <path d="M42 6C46-1 56-2 62 1C56 4 48 6 42 6Z" stroke="none"/><path d="M82 22C88 26 88 34 84 38C81 33 80 27 82 22Z" stroke="none"/>
    <path d="M88 4.5C92 8 97 9 100 8C97 5 92 4 88 4.5Z" stroke="none"/><path d="M34 14C40 16 44 22 44 28C39 25 35 20 34 14Z" stroke="none"/>
    <circle cx="67.5" cy="30" r="1.7" stroke="none"/><circle cx="76" cy="6.2" r="1.1" stroke="none"/><circle cx="21" cy="22" r="1.1" stroke="none"/>`;
  const FILI_MID = `
    <path d="M14 14C28 16 38 26 40 40C26 38 16 28 14 14Z" stroke="none"/>
    <path d="M17 17L37 37" fill="none" stroke="#5a3a0c" stroke-opacity=".55" stroke-width=".8"/>
    <path d="M46 46C51 47 53 49 54 54C49 53 47 51 46 46Z" stroke="none"/><circle cx="43.5" cy="43.5" r="2.2" stroke="none"/>
    <circle cx="8" cy="8" r="4.6" stroke="none"/><circle cx="8" cy="8" r="1.8" fill="#5a3a0c" fill-opacity=".5" stroke="none"/>`;
  const FLIP = { tl: "", tr: "matrix(-1 0 0 1 120 0)", bl: "matrix(1 0 0 -1 0 120)", br: "matrix(-1 0 0 -1 120 120)" };
  function filigreeSVG(pos = "tl", plate = false) {
    const id = "fg" + ++uid;
    const body = `<use href="#${id}h"/><use href="#${id}h" transform="matrix(0 1 1 0 0 0)"/>${FILI_MID}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 124 124"><defs>${brassDef(id, 120, 120)}
      <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9b0"/><stop offset=".35" stop-color="#c9a34e"/><stop offset=".7" stop-color="#7d5a1c"/><stop offset="1" stop-color="#4a3209"/></linearGradient>
      <g id="${id}h">${FILI_HALF}</g></defs><g transform="${FLIP[pos]}">
      ${plate ? `<path d="M0 0H46C45 9 39 13 31 14C29 22 22 29 14 31C13 39 9 45 0 46Z" fill="url(#${id}p)" stroke="#4a3209" stroke-width=".8"/>
        <path d="M3 3H41C39 9 34 11 28 12C26 19 19 26 12 28C11 34 9 39 3 41Z" fill="none" stroke="#fff3c8" stroke-opacity=".55" stroke-width=".8"/>
        <circle cx="7" cy="7" r="1.6" fill="#4a3209"/><circle cx="7" cy="7" r=".8" fill="#fff3c8" fill-opacity=".7"/>` : ""}
      <g fill="#2a1a04" fill-opacity=".45" stroke="#2a1a04" stroke-opacity=".45" transform="translate(.9 1.2)">${body}</g>
      <g fill="url(#${id})" stroke="url(#${id})" stroke-linecap="round">${body}</g></g></svg>`;
  }
  const fili = (pos, cls = "", plate = false) => IC.img(filigreeSVG(pos, plate), { class: `fili ${pos} ${cls}` });
  const filiSet = (cls = "", plate = false) => ["tl", "tr", "bl", "br"].map((p) => fili(p, cls, plate));

  // A four-point glint, the kind light makes on polished metal. Pops now and then; never a grid.
  const spark = (x, y, size = 14, delay = 0, cls = "") =>
    h("i", { class: `spark anim ${cls}`, "aria-hidden": "true", style: { left: x, top: y, "--sz": size + "px", animationDelay: delay + "s" } });

  // Floating dust in the light: soft dots of different sizes and speeds.
  function motes(n, seed, cls) {
    const r = seeded(seed);
    return h("div", { class: `motes ${cls} anim`, "aria-hidden": "true" }, Array.from({ length: n }, () => {
      const s = 1.5 + r() * 4.5;
      return h("i", { style: { left: f1(r() * 100) + "%", top: f1(10 + r() * 85) + "%", "--s": f1(s) + "px", "--b": f1(s > 4 ? 1.6 : 0.4) + "px",
        "--o": (0.25 + r() * 0.55).toFixed(2), "--dx": f1((r() - 0.5) * 60) + "px", "--dy": f1(-40 - r() * 120) + "px",
        animationDuration: f1(9 + r() * 10) + "s", animationDelay: f1(-r() * 18) + "s" } });
    }));
  }

  // ------------------------------------------------------------ garden roses
  // Built from petals shaded base-to-rim, a cupped middle and a spiral heart; each ring casts a soft shadow.
  const petalD = (r, w) => `M0 0C${f1(-w * .9)} ${f1(-r * .15)} ${f1(-w * 1.08)} ${f1(-r * .74)} ${f1(-w * .52)} ${f1(-r * .97)}C${f1(-w * .26)} ${f1(-r * 1.07)} ${f1(-w * .06)} ${f1(-r * .97)} 0 ${f1(-r * .92)}C${f1(w * .06)} ${f1(-r * .97)} ${f1(w * .26)} ${f1(-r * 1.07)} ${f1(w * .52)} ${f1(-r * .97)}C${f1(w * 1.08)} ${f1(-r * .74)} ${f1(w * .9)} ${f1(-r * .15)} 0 0Z`;
  const rimD = (r, w) => `M${f1(-w * .86)} ${f1(-r * .62)}C${f1(-w * .9)} ${f1(-r * .86)} ${f1(-w * .5)} ${f1(-r * 1.04)} ${f1(-w * .2)} ${f1(-r * .99)}M${f1(w * .2)} ${f1(-r * .99)}C${f1(w * .5)} ${f1(-r * 1.04)} ${f1(w * .9)} ${f1(-r * .86)} ${f1(w * .86)} ${f1(-r * .62)}`;
  const ROSE = {
    wine: { rim: "#c9586a", mid: "#7d1429", core: "#2a030b", shade: "#1e0006" },
    blush: { rim: "#fff3f0", mid: "#f0b0b3", core: "#a8455a", shade: "#5e1424" },
    peach: { rim: "#fff4ea", mid: "#f5c7aa", core: "#c0684f", shade: "#7a3a2a" },
  };
  function roseG(c, seed) {
    const id = "rz" + ++uid, r = seeded(seed * 7 + 3);
    let defs = `<linearGradient id="${id}p1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".38" stop-color="${c.mid}"/><stop offset=".86" stop-color="${c.rim}"/></linearGradient>
      <linearGradient id="${id}p2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.rim}"/></linearGradient>
      <linearGradient id="${id}p3" x1="0" y1="1" x2="0" y2="0"><stop offset=".1" stop-color="${c.core}"/><stop offset=".7" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.rim}"/></linearGradient>
      <filter id="${id}s1" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.5" stdDeviation="3" flood-color="${c.shade}" flood-opacity=".5"/></filter>
      <filter id="${id}s2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.8" flood-color="${c.shade}" flood-opacity=".6"/></filter>`;
    const ring = (count, rad, w, rot0, fill, sh) => {
      let g = `<g filter="url(#${id}s${sh})">`;
      for (let i = 0; i < count; i++) {
        const rot = rot0 + (360 / count) * i + (r() - 0.5) * 16, rr = rad * (0.9 + r() * 0.18), ww = w * (0.88 + r() * 0.24);
        g += `<g transform="rotate(${f1(rot)})"><path d="${petalD(rr, ww)}" fill="url(#${fill})"/><path d="${rimD(rr, ww)}" fill="none" stroke="${c.rim}" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/></g>`;
      }
      return g + "</g>";
    };
    // The heart: crescent-shaped petal edges spiralling inward.
    let heart = `<g filter="url(#${id}s2)">`;
    for (let k = 0; k < 5; k++) {
      const R = 40 * Math.pow(0.78, k), a = ((k * 128 + seed * 40) * Math.PI) / 180, span = ((205 - k * 12) * Math.PI) / 180;
      const ox = Math.cos(a + 2) * k, oy = Math.sin(a + 2) * k;
      const p1 = `${f1(ox + Math.cos(a) * R)} ${f1(oy + Math.sin(a) * R)}`, p2 = `${f1(ox + Math.cos(a + span) * R)} ${f1(oy + Math.sin(a + span) * R)}`;
      const m = a + span / 2, gx = Math.cos(m), gy = Math.sin(m);
      defs += `<linearGradient id="${id}h${k}" x1="${(0.5 + gx * 0.5).toFixed(2)}" y1="${(0.5 + gy * 0.5).toFixed(2)}" x2="${(0.5 - gx * 0.3).toFixed(2)}" y2="${(0.5 - gy * 0.3).toFixed(2)}"><stop offset="0" stop-color="${c.rim}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.core}"/></linearGradient>`;
      heart += `<path d="M${p1}A${f1(R)} ${f1(R)} 0 1 1 ${p2}A${f1(R * 1.5)} ${f1(R * 1.5)} 0 0 0 ${p1}Z" fill="url(#${id}h${k})"/>`;
      heart += `<path d="M${p1}A${f1(R)} ${f1(R)} 0 1 1 ${p2}" fill="none" stroke="${c.rim}" stroke-opacity=".7" stroke-width="1.1"/>`;
    }
    heart += `<path d="M-5 2C-6-4 2-7 5-2C7 2 2 6-2 4" fill="none" stroke="${c.core}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    return `<defs>${defs}</defs><g transform="scale(1 .93)">${ring(5, 94, 58, 18, id + "p1", 1)}${ring(5, 78, 48, 54, id + "p2", 1)}${ring(4, 60, 42, 10, id + "p3", 2)}
      <circle r="38" fill="${c.core}" opacity=".5"/>${heart}</g>`;
  }
  function leafG(len, w) {
    const id = "lf" + ++uid;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f3a24"/><stop offset=".5" stop-color="#456f3c"/><stop offset=".52" stop-color="#1f3a24"/><stop offset="1" stop-color="#3a6234"/></linearGradient></defs>
      <path d="M0 0C${f1(w * .62)} ${f1(-len * .18)} ${f1(w * .66)} ${f1(-len * .66)} 0 ${-len}C${f1(-w * .66)} ${f1(-len * .66)} ${f1(-w * .62)} ${f1(-len * .18)} 0 0Z" fill="url(#${id})"/>
      <path d="M0 -2L0 ${f1(-len * .94)}" stroke="#8fb27a" stroke-opacity=".55" stroke-width="1.1"/>
      <path d="M0 ${f1(-len * .3)}L${f1(w * .36)} ${f1(-len * .44)}M0 ${f1(-len * .5)}L${f1(w * .3)} ${f1(-len * .64)}M0 ${f1(-len * .3)}L${f1(-w * .36)} ${f1(-len * .44)}M0 ${f1(-len * .5)}L${f1(-w * .3)} ${f1(-len * .64)}" stroke="#8fb27a" stroke-opacity=".3" stroke-width=".7" fill="none"/>`;
  }
  function budG(c) {
    const id = "bd" + ++uid;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.core}"/></linearGradient></defs>
      <path d="M0 0C-14-8-14-30 0-44C14-30 14-8 0 0Z" fill="url(#${id})"/><path d="M-2-40C4-34 6-20 2-8" stroke="${c.rim}" stroke-opacity=".5" fill="none" stroke-width="1.2"/>
      <path d="M0 2C-10-2-16-12-15-22C-10-14-4-10 0-8C4-10 10-14 15-22C16-12 10-2 0 2Z" fill="#355c31"/><path d="M0 2V18" stroke="#355c31" stroke-width="2.4"/>`;
  }
  // Baby's breath: tiny white flowers that make a bouquet look hand-arranged.
  const gyps = (x, y, n, seed) => {
    const r = seeded(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const px = x + (r() - 0.5) * 34, py = y + (r() - 0.5) * 26;
      s += `<path d="M${f1(x)} ${f1(y)}L${f1(px)} ${f1(py)}" stroke="#6d8a5a" stroke-width=".8"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(2 + r() * 1.6)}" fill="#fffaf2" stroke="#e6d8c8" stroke-width=".6"/>`;
    }
    return s;
  };
  const at = (x, y, rot, s, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
  const BOUQUETS = {
    // Corner spray: a deep wine rose with blush and peach, two buds, leaves and baby's breath.
    corner: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
      ${at(95, 172, -125, 1, leafG(78, 36))}${at(122, 196, -165, 1, leafG(62, 30))}${at(204, 190, 150, 1, leafG(70, 34))}${at(250, 176, 112, 1, leafG(74, 34))}
      ${at(62, 118, -96, 1, leafG(60, 28))}${at(262, 108, 72, 1, leafG(62, 30))}${at(128, 70, -22, 1, leafG(58, 28))}${at(178, 68, 28, 1, leafG(54, 26))}
      ${gyps(52, 92, 6, 3)}${gyps(268, 146, 6, 5)}${gyps(150, 222, 5, 7)}
      ${at(248, 60, 32, 1, budG(ROSE.wine))}${at(58, 70, -38, 1, budG(ROSE.blush))}
      ${at(228, 148, 0, 0.56, roseG(ROSE.blush, 2))}${at(84, 150, 0, 0.5, roseG(ROSE.peach, 3))}${at(152, 128, 0, 0.78, roseG(ROSE.wine, 1))}</svg>`,
    // Low spray for scroll and arch corners.
    spray: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150">
      ${at(78, 96, -112, 1, leafG(62, 30))}${at(96, 116, -150, 1, leafG(48, 24))}${at(176, 112, 140, 1, leafG(52, 26))}${at(214, 84, 82, 1, leafG(58, 28))}${at(140, 42, 8, 1, leafG(46, 22))}
      ${gyps(206, 54, 5, 11)}${gyps(58, 70, 4, 13)}
      ${at(66, 70, -62, 0.85, budG(ROSE.wine))}
      ${at(186, 90, 0, 0.42, roseG(ROSE.blush, 4))}${at(128, 80, 0, 0.56, roseG(ROSE.wine, 5))}</svg>`,
    wine: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.wine, 6)}</svg>`,
    blush: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.blush, 7)}</svg>`,
    peach: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.peach, 8)}</svg>`,
  };
  // Draw each bouquet once per palette and reuse the image.
  const artCache = new Map();
  const bouquet = (kind, cls) => {
    const key = kind + IC.recolor("#6e1f2f");
    if (!artCache.has(key)) artCache.set(key, IC.svgUrl(BOUQUETS[kind]()));
    return h("img", { class: `bq ${kind} ${cls}`, src: artCache.get(key), alt: "", "aria-hidden": "true", decoding: "async", draggable: "false" });
  };

  // ------------------------------------------------------------ dividers
  // Floral knot between tapering rules: rosette, S-scrolls, leaves.
  const KNOT = () => {
    const f = "kn" + ++uid;
    const half = `<path d="M131 18C139 10 151 10 155 16C158 21 153 25 149 22" fill="none" stroke-width="1.2"/>
      <path d="M131 18C139 26 151 26 157 22" fill="none" stroke-width="1"/>
      <path d="M150 14C156 8 164 8 168 11C162 14 156 15 150 14Z"/><path d="M158 23C163 27 169 27 172 25C168 22 163 22 158 23Z"/>
      <path d="M168 18L228 17.4V18.6Z"/><circle cx="232" cy="18" r="1.6"/><circle cx="175" cy="18" r="1.2"/>`;
    return `<svg viewBox="0 0 240 36" aria-hidden="true"><defs>${foilDef(f)}</defs><g fill="url(#${f})" stroke="url(#${f})" stroke-linecap="round">
      ${half}<g transform="matrix(-1 0 0 1 240 0)">${half}</g>
      <path d="M120 9L127 18L120 27L113 18Z" fill="none" stroke-width="1.1"/><circle cx="120" cy="18" r="2.2"/>
      <path d="M120 2C123 5 123 8 120 10C117 8 117 5 120 2ZM120 34C123 31 123 28 120 26C117 28 117 31 120 34Z" stroke="none"/></g></svg>`;
  };
  const knot = (cls = "") => h("div", { class: `knot ${cls}`, svg: KNOT(), "aria-hidden": "true" });

  // ------------------------------------------------------------ brass crescent pendant
  // Chain (links alternate face-on and edge-on), a bail, an engraved crescent and a faceted star.
  // One repeat of the chain (a face-on and an edge-on link); CSS tiles it to any length.
  const CHAIN_TILE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 15.2"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#6e4e16"/><stop offset=".45" stop-color="#f6e6b0"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs>
      <ellipse cx="6" cy="3.8" rx="2.4" ry="4" fill="none" stroke="url(#g)" stroke-width="1.6"/><ellipse cx="6" cy="11.4" rx="1" ry="4" fill="none" stroke="url(#g)" stroke-width="2.2"/></svg>`;
  function CRESCENT() {
    const m = "cm" + ++uid, s = "cs" + uid, e = "ce" + uid, c = "cc" + uid;
    const body = "M40 14A26.5 26.5 0 1 0 40 66A32 32 0 0 1 40 14Z";
    // faceted five-point star: a lit and a shaded facet per point
    const cx = 47, cy = 39, R = 8.6, r = 3.6;
    const P = (k, rad) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]; };
    let star = "";
    for (let k = 0; k < 10; k += 2) {
      const o = P(k, R), l = P(k - 1, r), rr = P(k + 1, r);
      star += `<path d="M${cx} ${cy}L${f1(l[0])} ${f1(l[1])}L${f1(o[0])} ${f1(o[1])}Z" fill="#fbe9b0"/><path d="M${cx} ${cy}L${f1(o[0])} ${f1(o[1])}L${f1(rr[0])} ${f1(rr[1])}Z" fill="#a47c2e"/>`;
    }
    return `<svg viewBox="0 0 64 80" aria-hidden="true"><defs>${turnedDef(m)}
      <linearGradient id="${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#d9b866"/><stop offset="1" stop-color="#7a5618"/></linearGradient>
      <pattern id="${e}" width="4.4" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="2.2" cy="2.2" r=".75" fill="#4a3209" fill-opacity=".5"/></pattern>
      <clipPath id="${c}"><path d="${body}"/></clipPath></defs>
      <circle cx="40" cy="9.4" r="3.3" fill="none" stroke="url(#${s})" stroke-width="1.6"/>
      <path d="${body}" fill="url(#${m})"/>
      <g clip-path="url(#${c})">
        <rect x="0" y="0" width="64" height="80" fill="url(#${e})"/>
        <path d="M37 19C22 22 14 33 15 43C16 54 26 61 37 62" fill="none" stroke="#4a3209" stroke-opacity=".55" stroke-width=".9"/>
        <path d="M22 27c4-1 6 2 4 4M16 40c4 1 5 4 2 6M21 54c4-2 7 0 5 3M30 22c2 3 1 5-2 5M29 60c1-3 4-4 5-1" fill="none" stroke="#4a3209" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"/>
        <path d="${body}" fill="none" stroke="#fff3c8" stroke-opacity=".7" stroke-width="2.4"/>
      </g>
      <path d="${body}" fill="none" stroke="#3a2a0a" stroke-width=".7"/>
      <path d="M40.5 15.5L45.6 29.6" stroke="url(#${s})" stroke-width="1.1"/><circle cx="45.8" cy="30" r="1.2" fill="url(#${s})"/>
      ${star}<path d="M${P(0, R).map(f1).join(" ")}${Array.from({ length: 9 }, (_, i) => "L" + P(i + 1, i % 2 ? R : r).map(f1).join(" ")).join("")}Z" fill="none" stroke="#5a3e0e" stroke-width=".5"/>
      <circle cx="16" cy="72" r="1.8" fill="url(#${s})"/></svg>`;
  }
  function pendant(cls) {
    return h("div", { class: `pendant ${cls} anim`, "aria-hidden": "true" },
      h("div", { class: "chain" }),
      h("i", { class: "halo" }),
      h("div", { class: "cres" }, h("div", { class: "cres-body", svg: CRESCENT() }), spark("62%", "30%", 16, 1.2), spark("28%", "84%", 11, 4.1))
    );
  }

  // ------------------------------------------------------------ the arch frame (sized to the arch)
  const CREST_HALF = `<path d="M5-6C14-19 32-21 40-11C45-4 40 3 33 1C28-1 30-8 35-6" fill="none" stroke-width="2"/>
    <path d="M8-13C12-24 23-30 31-28C25-22 16-17 8-13Z" stroke="none"/>
    <path d="M41-7C52-5 62 1 70 8" fill="none" stroke-width="1.2"/><circle cx="71.5" cy="9.5" r="1.5" stroke="none"/>
    <path d="M58-1C61-6 66-7 69-5C66-2 62-1 58-1Z" stroke="none"/>
    <path d="M14 3C24 8 36 9 46 6C50 5 52 8 49 10" fill="none" stroke-width="1"/>`;
  const CREST_MID = `<path d="M0-40C5-33 9-29 9-22C9-15 4-11 0-10C-4-11-9-15-9-22C-9-29-5-33 0-40Z" stroke="none"/>
    <path d="M-3-30C-1-27-1-24-3-21M3-30C1-27 1-24 3-21" stroke="#5a3a0c" stroke-opacity=".5" stroke-width=".7" fill="none"/>
    <path d="M0-47V-40" fill="none" stroke-width="1.2"/><circle cy="-49" r="1.8" stroke="none"/>
    <path d="M0-10L6-4L0 3L-6-4Z" stroke="none"/><circle cy="8" r="2" stroke="none"/>`;
  const SHOULDER = `<path d="M0-16C-9-14-13-6-10 0C-8 4-3 3-4-1" fill="none" stroke-width="1.6"/><path d="M0 16C-9 14-13 6-10 0" fill="none" stroke-width="1.6"/>
    <path d="M-2 0C-8-4-15-3-19 0C-15 3-8 4-2 0Z" stroke="none"/><circle cx="-22" r="1.6" stroke="none"/>`;
  const PENDANT_HALF = `<path d="M3 1C12 1 20 6 20 12C20 17 14 18 13 14" fill="none" stroke-width="1.4"/><path d="M8-1C18-3 28-2 36-6" fill="none" stroke-width="1"/>
    <path d="M24-3C28-8 33-9 36-7C33-4 28-3 24-3Z" stroke="none"/>`;
  const PENDANT_MID = `<path d="M0 2C6 8 6 15 0 22C-6 15-6 8 0 2Z" stroke="none"/><circle cy="27" r="2" stroke="none"/>`;

  function archFrame(arch) {
    const holder = h("div", { class: "arch-frame anim", "aria-hidden": "true" });
    let last = "";
    const draw = () => {
      const w = Math.round(arch.clientWidth), H = Math.round(arch.clientHeight);
      if (!w || !H || last === w + "x" + H) return;
      last = w + "x" + H;
      const R = w / 2, rb = 16, id = "af" + ++uid;
      arch.style.borderRadius = `${R}px ${R}px 20px 20px`;
      const loop = (i) => `M${i} ${H - i - rb}V${R}A${R - i} ${R - i} 0 0 1 ${w - i} ${R}V${H - i - rb}Q${w - i} ${H - i} ${w - i - rb} ${H - i}H${i + rb}Q${i} ${H - i} ${i} ${H - i - rb}Z`;
      const side = (i, s) => s < 0
        ? `M${R} ${i}A${R - i} ${R - i} 0 0 0 ${i} ${R}V${H - i - rb}Q${i} ${H - i} ${i + rb} ${H - i}H${R}`
        : `M${R} ${i}A${R - i} ${R - i} 0 0 1 ${w - i} ${R}V${H - i - rb}Q${w - i} ${H - i} ${w - i - rb} ${H - i}H${R}`;
      const sym = (inner, x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})">${inner}</g><g transform="translate(${x} ${y}) scale(${-sc} ${sc})">${inner}</g>`;
      const cs = Math.min(1, w / 330);
      const corner = (pos, x, y) => `<image href="${IC.svgUrl(filigreeSVG(pos))}" x="${x}" y="${y}" width="44" height="44"/>`;
      holder.innerHTML = IC.recolor(`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" overflow="visible">
        <defs>${brassDef(id, w, H)}${brassDef(id + "o", 26, 22, -26, -30)}<filter id="${id}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
        <g class="frame-lines" fill="none" stroke="url(#${id})">
          <path d="${loop(1.2)}" stroke-width="1.6"/>
          <path d="${loop(6.2)}" stroke-width="2.3" stroke-dasharray="0 5.6" stroke-linecap="round"/>
          <path d="${loop(10.6)}" stroke-width=".8" opacity=".8"/>
        </g>
        <g class="frame-orn" fill="url(#${id}o)" stroke="url(#${id}o)" stroke-linecap="round">
          ${sym(CREST_HALF, R, 1.2, cs)}<g transform="translate(${R} 1.2) scale(${cs})">${CREST_MID}</g>
          <g transform="translate(1.2 ${R})">${SHOULDER}</g><g transform="translate(${w - 1.2} ${R}) scale(-1 1)">${SHOULDER}</g>
          ${sym(PENDANT_HALF, R, H - 1.2)}<g transform="translate(${R} ${H - 1.2})">${PENDANT_MID}</g>
          ${corner("bl", 4, H - 48)}${corner("br", w - 48, H - 48)}
        </g>
        <g class="trace" fill="none" stroke-linecap="round">
          <path class="tr glow" d="${side(1.2, -1)}" pathLength="100" filter="url(#${id}g)"/><path class="tr glow" d="${side(1.2, 1)}" pathLength="100" filter="url(#${id}g)"/>
          <path class="tr core" d="${side(1.2, -1)}" pathLength="100"/><path class="tr core" d="${side(1.2, 1)}" pathLength="100"/>
        </g></svg>`);
    };
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(arch);
    requestAnimationFrame(draw);
    return holder;
  }

  // ------------------------------------------------------------ monogram crest (closing)
  // An open laurel wreath that draws itself in gold, a crest above, a ribbon knot below.
  function crestSVG() {
    const id = "cr" + ++uid;
    const B = [[118, 178], [58, 172], [30, 112], [54, 60]];
    const bez = (t) => {
      const u = 1 - t;
      return [0, 1].map((k) => u * u * u * B[0][k] + 3 * u * u * t * B[1][k] + 3 * u * t * t * B[2][k] + t * t * t * B[3][k]);
    };
    let leaves = "", n = 0;
    for (let i = 1; i <= 9; i++) {
      const t = i / 10.5, p = bez(t), q = bez(t + 0.01);
      const ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
      const len = 15 - i * 0.7;
      for (const s of [-1, 1]) {
        leaves += `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(ang + s * 48 + 90)})" fill="url(#${id}l)"><path class="lf" style="--i:${n++}" d="M0 0C${f1(len * .32)} ${f1(-len * .3)} ${f1(len * .3)} ${f1(-len * .78)} 0 ${f1(-len)}C${f1(-len * .3)} ${f1(-len * .78)} ${f1(-len * .32)} ${f1(-len * .3)} 0 0Z"/></g>`;
      }
      if (i % 3 === 2) leaves += `<g transform="translate(${f1(p[0] + 6)} ${f1(p[1] - 2)})" fill="url(#${id}o)"><circle class="lf" style="--i:${n++}" r="2"/></g>`;
    }
    const half = `<path class="dr" pathLength="1" d="M${B[0]}C${B[1]} ${B[2]} ${B[3]}C62 42 86 38 90 54C92 64 80 68 76 60" fill="none" stroke-width="2.2"/>${leaves}`;
    return `<svg viewBox="0 0 240 210" aria-hidden="true"><defs>${brassDef(id, 240, 210)}${brassDef(id + "o", 26, 22, -26, -30)}${brassDef(id + "l", 5, -15, -5, 0)}</defs>
      <g fill="url(#${id})" stroke="url(#${id})" stroke-linecap="round">
        ${half}<g transform="matrix(-1 0 0 1 240 0)">${half}</g>
        <ellipse class="dr" pathLength="1" cx="120" cy="108" rx="50" ry="54" fill="none" stroke-width=".9"/>
        <ellipse cx="120" cy="108" rx="44" ry="48" fill="none" stroke-width="1.6" stroke-dasharray="0 5" class="beads"/>
        <g transform="translate(120 52) scale(.72)" fill="url(#${id}o)" stroke="url(#${id}o)"><g class="lf" style="--i:2">${CREST_MID}</g></g>
        <path class="dr" pathLength="1" d="M120 182C108 172 95 174 98 183C101 191 113 187 120 182C127 187 139 191 142 183C145 174 132 172 120 182Z" fill="none" stroke-width="1.6"/>
        <path class="dr" pathLength="1" d="M120 183C114 192 108 198 99 202M120 183C126 192 132 198 141 202" fill="none" stroke-width="1.5"/>
        <g transform="translate(120 183)" fill="url(#${id}o)"><circle class="lf" style="--i:20" r="3.4"/></g>
      </g></svg>`;
  }

  // ------------------------------------------------------------ intro: the velvet book
  function intro(d, open) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const cover = h("div", { class: "book-cover" },
      h("div", { class: "cover-front" },
        h("span", { class: "sheen", "aria-hidden": "true" }),
        h("div", { class: "cover-frame foil-frame" },
          IC.emblem(d, "cover"),
          h("p", { class: "cover-names" }, h("span", { class: "foil-text shine" }, p1.name), h("i", { class: "foil-text" }, "&"), h("span", { class: "foil-text shine" }, p2.name)),
          knot("cover-knot"),
          d.wedding.date ? h("p", { class: "cover-date" }, IC.fmtDate(d.wedding.date, d, { weekday: undefined, month: "short" })) : null
        ),
        filiSet("brass", true),
        spark("7%", "6%", 18, 0.6), spark("93%", "94%", 15, 3.4), spark("92%", "7%", 12, 5.2)
      ),
      h("div", { class: "cover-back" }, h("div", { class: "endpaper" }))
    );
    const book = h("button", { class: "book-wrap", type: "button", "aria-label": L.tapBook },
      h("span", { class: "book-shadow", "aria-hidden": "true" }),
      h("div", { class: "book" },
        h("div", { class: "book-back" }),
        h("div", { class: "pb pb-right" }), h("div", { class: "pb pb-bottom" }),
        h("div", { class: "book-page" },
          h("div", { class: "page-inner" },
            IC.emblem(d, "small"),
            h("p", { class: "page-names" }, p1.name, h("span", null, "&"), p2.name),
            knot("page-knot")
          ),
          h("span", { class: "page-light", "aria-hidden": "true" })
        ),
        cover,
        h("span", { class: "ribbon r1", "aria-hidden": "true" }), h("span", { class: "ribbon r2", "aria-hidden": "true" })
      )
    );

    const scene = h("div", { class: "rv-scene" },
      h("div", { class: "wall", "aria-hidden": "true" }),
      h("div", { class: "rays anim", "aria-hidden": "true" }, h("i"), h("i"), h("i")),
      motes(16, 7, "float"),
      h("div", { class: "layer back", "aria-hidden": "true" }, bouquet("corner", "b1"), bouquet("blush", "b2"), bouquet("spray", "b3")),
      h("div", { class: "book-stage" },
        h("span", { class: "book-halo", "aria-hidden": "true" }),
        book
      ),
      h("p", { class: "hint" }, h("span", null, L.tapBook)),
      h("div", { class: "layer front", "aria-hidden": "true" }, bouquet("corner", "f1"), bouquet("wine", "f2"))
    );

    // Gentle parallax with the pointer (and the light follows a little).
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
      // Light spills out of the pages, then a handful of petals lift out of the book.
      setTimeout(() => {
        const r = book.getBoundingClientRect();
        IC.fx.burst(r.left + r.width * 0.55, r.top + r.height * 0.45, { count: 26, kinds: ["petal"], colors: PETALS });
      }, 650);
      setTimeout(() => scene.classList.add("zoom"), 1000);
      setTimeout(() => {
        open();
        document.dispatchEvent(new Event("rv:open"));
        IC.fx.rain({ count: 30, duration: 3200, kinds: ["petal"], colors: PETALS });
      }, 1400);
      setTimeout(() => scene.classList.add("gone"), 2200);
      setTimeout(() => scene.classList.add("off"), 3300); // nothing keeps animating under the invitation
    });
    return scene;
  }

  // ------------------------------------------------------------ sections
  function hero(d) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const arch = h("div", { class: "arch" },
      d.cover ? h("div", { class: "arch-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null,
      h("div", { class: "arch-paper", "aria-hidden": "true" }),
      h("div", { class: "arch-inner" },
        IC.emblem(d, "rv hero-emblem"),
        h("p", { class: "together rv d1" }, L.together),
        h("h1", { class: "name n1" }, p1.name || ""),
        p1.parents ? h("p", { class: "rel rv d2" }, IC.fill(p1.rel, p1.parents)) : null,
        h("p", { class: "amp foil-text shine" }, "&"),
        h("h1", { class: "name n2" }, p2.name || ""),
        p2.parents ? h("p", { class: "rel rv d2" }, IC.fill(p2.rel, p2.parents)) : null,
        knot("hero-knot rv d3"),
        h("p", { class: "invite-line rv d3" }, d.inviteLine || L.invite)
      )
    );
    arch.append(archFrame(arch), bouquet("spray", "arch-roses"), spark("50%", "-40px", 20, 2.2, "crest-spark"));
    const sec = h("section", { class: "hero" },
      h("div", { class: "hero-light", "aria-hidden": "true" }),
      motes(14, 31, "rise"),
      pendant("hc1"), pendant("hc2"),
      arch,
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
        filiSet("paper-fili"),
        bouquet("spray", "corner tr"), bouquet("spray", "corner bl"),
        IC.emblem(d, "small"),
        h("p", { class: "std-weekday" }, dp.weekday),
        h("p", { class: "std-day foil-text shine" }, dp.day),
        h("p", { class: "std-month" }, `${dp.month} ${dp.year}`),
        knot("std-knot"),
        d.wedding.time ? h("p", { class: "std-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "std-venue" }, d.wedding.venue) : null
      )
    );
    const roll = h("div", { class: "scroll-roll" }, h("i", { class: "finial l" }), h("i", { class: "finial r" }));
    const tassel = h("button", { class: "tassel", type: "button", "aria-label": L.pullHint },
      h("span", { class: "cord" }), h("span", { class: "knot-bead" }), h("span", { class: "cap" }), h("span", { class: "fringe" })
    );
    // A drawn "pull down" cue instead of an emoji finger.
    const cue = h("div", { class: "pull-cue anim", "aria-hidden": "true" }, h("span"), h("span"));
    const hint = h("p", { class: "pull-hint" }, L.pullHint);
    const trail = h("div", { class: "trail", "aria-hidden": "true" });
    const track = h("div", { class: "roll-track" }, h("i", { class: "roll-glow" }), roll, tassel, cue);
    const scroller = h("div", { class: "scroll-wrap" },
      h("div", { class: "rod" }, h("i", { class: "finial l" }), h("i", { class: "finial r" }), h("b", { class: "top-roll" })),
      paper, track, trail
    );

    // Gold dust shaken loose from the roll as it travels.
    let sparks = 0;
    const dust = (y) => {
      if (REDUCE || sparks > 70) return;
      for (let i = 0; i < 2; i++) {
        sparks++;
        const s = h("i", { style: { left: f1(6 + Math.random() * 88) + "%", top: f1(y + 8 + Math.random() * 18) + "px", "--dx": f1((Math.random() - 0.5) * 30) + "px",
          "--dy": f1(18 + Math.random() * 40) + "px", "--s": f1(2 + Math.random() * 3.5) + "px", animationDuration: f1(0.9 + Math.random() * 0.9) + "s" } });
        trail.append(s);
        setTimeout(() => s.remove(), 2000);
      }
    };
    const rollY = () => {
      const m = getComputedStyle(track).transform;
      return m && m !== "none" ? new DOMMatrix(m).m42 : 0;
    };

    // pull mechanics
    let p = 0, startY = 0, dragging = false, revealed = false, lastDust = 0;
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
      scroller.classList.add("open", "moving");
      hint.classList.add("gone");
      // follow the roll down with a trail of gold dust
      const t0 = performance.now();
      const follow = (now) => {
        if (now - lastDust > 45) { lastDust = now; dust(rollY()); }
        if (now - t0 < 1150) requestAnimationFrame(follow);
        else scroller.classList.remove("moving");
      };
      requestAnimationFrame(follow);
      setTimeout(() => {
        const r = paper.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 34, kinds: ["petal"], colors: PETALS });
      }, 800);
    };
    tassel.addEventListener("pointerdown", (e) => {
      if (revealed) return;
      dragging = true; startY = e.clientY;
      scroller.classList.add("moving");
      tassel.setPointerCapture(e.pointerId);
    });
    tassel.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      set((e.clientY - startY) / H(), false);
      const now = performance.now();
      if (now - lastDust > 60 && p > 0.03) { lastDust = now; dust(p * H()); }
      if (p > 0.02) e.preventDefault();
    });
    const release = (e) => {
      if (!dragging) return;
      dragging = false;
      scroller.classList.remove("moving");
      const moved = Math.abs(e.clientY - startY);
      if (p > 0.3 || moved < 6) reveal(); // tap also reveals
      else set(0, true);
    };
    tassel.addEventListener("pointerup", release);
    tassel.addEventListener("pointercancel", release);
    tassel.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), reveal()));
    requestAnimationFrame(() => set(0));

    const countdown = IC.countdown(d);
    tickFx(countdown);
    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      scroller,
      hint,
      h("div", { class: "rv" }, countdown),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  // Countdown digits settle in when they change, like a turned card.
  function tickFx(cd) {
    if (REDUCE || !("MutationObserver" in window)) return;
    new MutationObserver((list) => {
      for (const m of list) {
        const b = m.target.parentElement;
        if (!b || b.tagName !== "B") continue;
        b.classList.remove("tick");
        void b.offsetWidth;
        b.classList.add("tick");
      }
    }).observe(cd, { characterData: true, subtree: true });
  }

  function festivities(d) {
    if (!d.events.length) return null;
    const L = labels(d);
    return h("section", { class: "sec fest" },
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

  // Fairy lights strung along the inside of the gold frame (percent positions, so any card size works).
  function fairyLights() {
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([10 + i * (80 / 7), 0]);
    for (let i = 0; i < 8; i++) pts.push([10 + i * (80 / 7), 100]);
    for (let i = 1; i < 6; i++) pts.push([0, i * (100 / 6)]);
    for (let i = 1; i < 6; i++) pts.push([100, i * (100 / 6)]);
    const r = seeded(19);
    return h("div", { class: "fairy anim", "aria-hidden": "true" }, pts.map(([x, y], i) =>
      h("i", { style: { left: x + "%", top: y + "%", "--o": (0.55 + r() * 0.45).toFixed(2), animationDelay: f1(-r() * 4) + "s", animationDuration: f1(2.6 + r() * 2.4) + "s", "--i": i } })));
  }

  function reception(d) {
    const r = d.reception;
    if (!r.enabled) return null;
    const L = labels(d);
    const card = h("div", { class: "reception-card anim" },
      h("div", { class: "rc-velvet", "aria-hidden": "true" }, h("span", { class: "sheen" })),
      h("div", { class: "rc-frame foil-frame", "aria-hidden": "true" }, fairyLights()),
      filiSet("rc-fili"),
      bouquet("corner", "bloom b-tr"), bouquet("corner", "bloom b-bl"),
      spark("12%", "10%", 16, 0.8), spark("86%", "88%", 14, 3.9),
      h("div", { class: "rc-body" },
        h("p", { class: "sec-kicker" }, r.note || ""),
        h("h2", { class: "rc-title foil-text shine" }, L.reception),
        knot("rc-knot"),
        r.date ? h("p", { class: "rc-date" }, IC.fmtDate(r.date, d)) : null,
        r.time ? h("p", { class: "rc-time" }, IC.fmtTime(r.time, d)) : null,
        r.place ? h("p", { class: "rc-place" }, r.place) : null,
        r.dress ? h("p", { class: "rc-dress" }, `${L.dress}: ${r.dress}`) : null
      )
    );
    IC.onShow(card, () => card.classList.add("bloomed"));
    return h("section", { class: "sec rc-sec" }, h("div", { class: "rv" }, card));
  }

  function locationSec(d) {
    if (!d.wedding.venue && !d.wedding.address && !d.wedding.mapsUrl) return null;
    const L = labels(d);
    // A wine-and-gold map, like a printed venue card.
    const palette = { bg: "#4d1220", block: "#62202f", park: "#5c2a2c", water: "#3a0c18", road: "#7c3442", route: "#f0d896", pin: "#e9cf8a" };
    return h("section", { class: "sec loc" },
      h("h2", { class: "sec-title rv" }, L.location),
      knot("rv"),
      h("div", { class: "rv" }, IC.mapCard(d, { palette }))
    );
  }

  function closing(d) {
    const L = labels(d);
    const [a, b] = IC.initials(d);
    const crest = h("div", { class: "crest anim", "aria-hidden": "true" },
      h("div", { class: "crest-art", svg: crestSVG() }),
      h("p", { class: "crest-ini" }, h("span", { class: "foil-text shine" }, a), h("i", { class: "foil-text" }, "&"), h("span", { class: "foil-text shine" }, b)),
      spark("50%", "17%", 18, 1.6), spark("22%", "62%", 12, 3.2), spark("79%", "40%", 14, 5)
    );
    IC.onShow(crest, () => crest.classList.add("drawn"));
    return h("section", { class: "sec closing" },
      IC.emblem(d, "rv"),
      crest,
      h("p", { class: "closing-msg rv d1" }, L.closing),
      d.closingLine ? h("p", { class: "families rv d2" }, d.closingLine) : null,
      knot("rv d2"),
      h("div", { class: "closing-roses rv d3" }, bouquet("spray", "cl"))
    );
  }

  // ------------------------------------------------------------ ambient motion
  // A few petals drift down now and then while the invitation is open and on screen.
  let petalsOn = false;
  function ambientPetals() {
    if (QUIET || petalsOn) return;
    petalsOn = true;
    const drop = () => { if (!document.hidden) IC.fx.rain({ count: 4, duration: 9000, kinds: ["petal"], colors: PETALS }); };
    setTimeout(() => { drop(); setInterval(drop, 9000); }, 7000);
  }

  function render(d, root) {
    // Filigree corners for core parts (event cards, photos, map, RSVP) as CSS images.
    const st = document.documentElement.style;
    ["tl", "tr", "bl", "br"].forEach((p) => st.setProperty(`--fili-${p}`, `url("${IC.svgUrl(filigreeSVG(p))}")`));
    st.setProperty("--chain", `url("${IC.svgUrl(CHAIN_TILE)}")`);
    root.append(
      ...[hero(d), saveTheDate(d), festivities(d), story(d), reception(d), locationSec(d), closing(d)].filter(Boolean)
    );
  }

  // Scroll-linked motion: the brass pendants swing a little with scroll speed.
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => {
    target = Math.max(-9, Math.min(9, v * 0.4));
    if (!raf) raf = requestAnimationFrame(step);
  });
  function step() {
    swing += (target - swing) * 0.1;
    target *= 0.9;
    document.documentElement.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  IC.boot({ id: "royal-velvet", intro, render, onOpen: ambientPetals });
})();
