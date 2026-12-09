# Copy-ready snippets

All taken from the finished Emerald Nikah theme. Rename classes/colours to suit the theme you are working on.

## 1. Theme variables: textures, foil, dark background stack

Placeholders `{{...}}` are filled by `scripts/textures.py`. The last line sets the light (paper) page background. Photo slots sit above their fallbacks.

```css
.t-THEME {
  /* procedural textures */
  --grain-dark: url("{{GRAIN_DARK}}");
  --grain-light: url("{{GRAIN_LIGHT}}");
  --cloud: url("{{CLOUD}}");
  --wood: url("{{WOOD}}");
  --girih: url("{{GIRIH}}");
  --girih-bold: url("{{GIRIH_BOLD}}");
  --girih-soft: url("{{GIRIH_SOFT}}");
  /* kept for anything in core that still references it */
  --jali: var(--girih);

  --foil-grad: linear-gradient(115deg, #7d5a1c 0%, #d9bb72 14%, #f6e6b2 24%, #b8903f 38%, #e8cf8c 52%, #9c7429 66%, #f1dda0 80%, #8a6420 100%);
  --foil: url("assets/gold-foil.jpg") center / 320px auto, var(--foil-grad);
  --emerald-bg: radial-gradient(120% 75% at 50% 0%, #17654d 0%, #0e4134 46%, #082e25 78%, #061f19 100%);
  --vignette: radial-gradient(130% 90% at 50% 40%, rgba(3, 18, 14, 0) 45%, rgba(3, 18, 14, .55) 100%);
  --dark-bg: var(--vignette), url("assets/marble.jpg") center / cover, var(--grain-light) 0 0 / 180px, var(--cloud) center / cover, var(--emerald-bg);

  background: var(--grain-dark) 0 0 / 180px, var(--girih) 0 0 / 64px, url("assets/paper.jpg") center / 900px, var(--paper);
}
```

## 2. Gold leaf: text and double-line frames

Add `foil-text` to any heading, or `foil-frame` to a box that has a border-radius. Tune `--ff-w` (line width), `--ff-gap` (gap to the inner line) and `--ff-in` (inset).

```css
/* ------------------------------------------------ gold leaf */
.foil-text {
  background: var(--foil);
  -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 1.5px 0 rgba(20, 12, 0, .35));
}
.foil-frame { position: relative; }
.foil-frame::before, .foil-frame::after {
  content: ""; position: absolute; border-radius: inherit; pointer-events: none; z-index: 3;
  background: var(--foil);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
.foil-frame::before { inset: var(--ff-in, 0px); padding: var(--ff-w, 2px); }
.foil-frame::after { inset: calc(var(--ff-in, 0px) + var(--ff-gap, 7px)); padding: 1px; opacity: .6; }
```

## 3. Brass lantern SVG and lit states

The same structure works for diyas, bells and candle holders: a horizontal metal gradient, a glow gradient for the glass, a `shade` layer for the unlit state, `holes` and `flame` groups, plus a CSS halo.

```js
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
```

```css
/* ------------------------------------------------ lanterns */
.lantern { position: relative; width: 60px; }
.lantern svg, .lantern-photo { width: 100%; height: auto; display: block; overflow: visible; position: relative; }
.lantern .shade { opacity: .88; transition: opacity 1s ease; }
.lantern .holes { opacity: .1; transition: opacity 1s ease; }
.lantern .flame { opacity: 0; transition: opacity .7s ease; transform-origin: 60px 132px; }
.lantern::after { /* warm halo */
  content: ""; position: absolute; left: 50%; top: 58%; width: 300%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; z-index: -1;
  background: radial-gradient(circle, rgba(255, 200, 110, .34) 0%, rgba(255, 170, 60, .12) 32%, rgba(255, 170, 60, 0) 62%);
  opacity: 0; transition: opacity 1.2s ease; pointer-events: none;
}
.lantern.lit .shade, .lamp-wrap.lit .lantern .shade, .reception-card.bloomed .rc-l .shade { opacity: 0; }
.lantern.lit .holes, .lamp-wrap.lit .lantern .holes, .reception-card.bloomed .rc-l .holes { opacity: 1; }
.lantern.lit .flame, .lamp-wrap.lit .lantern .flame, .reception-card.bloomed .rc-l .flame { opacity: 1; animation: flicker 2.6s ease-in-out infinite; }
.lantern.lit::after, .lamp-wrap.lit .lantern::after, .reception-card.bloomed .rc-l::after { opacity: 1; }
@keyframes flicker { 0%, 100% { opacity: 1; transform: scale(1, 1); } 30% { opacity: .9; transform: scale(.97, 1.04); } 55% { opacity: .96; transform: scale(1.02, .98); } 80% { opacity: .88; transform: scale(.99, 1.02); } }

/* real lantern photo (black background is screened away) */
.lantern-photo { filter: brightness(.4) saturate(.55); transition: filter 1.2s ease; }
.has-lantern .lantern svg { display: none; }
.has-lantern .lantern, .has-lantern .lamp-btn, .has-lantern .lantern-photo { mix-blend-mode: screen; }
.lantern.lit .lantern-photo, .lamp-wrap.lit .lantern-photo, .reception-card.bloomed .rc-l .lantern-photo { filter: none; }

.lantern.hang { position: absolute; top: -40px; transform-origin: top center; animation: lsway 7s ease-in-out infinite; rotate: var(--swing, 0deg); }
@keyframes lsway { 0%, 100% { transform: rotate(-1.6deg); } 50% { transform: rotate(1.6deg); } }

/* ------------------------------------------------ glints (replace the uniform star dots) */
.stars i, .rc-stars i {
  position: absolute; width: var(--s, 2px); height: var(--s, 2px); border-radius: 50%; background: #fff4d6;
  box-shadow: 0 0 6px 1px rgba(255, 232, 180, .45); opacity: var(--o, .6);
  animation: glint 6s ease-in-out infinite; animation-delay: calc(var(--i) * -.83s);
}
@keyframes glint { 0%, 100% { opacity: var(--o, .6); } 50% { opacity: calc(var(--o, .6) * .3); } }
```

## 4. Crescent and star, khatam ornament, foil gradient

```js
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
```

## 5. Photo-slot probe, lantern factory, glints

```js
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
```

## 6. Blend rules for black-background photos (important)

- `mix-blend-mode: screen` makes pure black vanish, but only against what is painted *below in the same stacking context*.
- Any parent with a `transform`, `animation`, `filter` or `z-index` isolates the blend. So also put `screen` on that animated wrapper (for example `.lamp-btn`).
- If the element also has a glow (`::after`) behind the photo, put `screen` on the `<img>` itself too. Otherwise the opaque black covers the glow and shows as a dark box.
- On light sections use a white background and `multiply` instead.

```css
/* ------------------------------------------------ florals (optional photo) */
.florals { display: none; pointer-events: none; background: url("assets/florals.png") center / contain no-repeat; mix-blend-mode: screen; }
.has-florals .florals { display: block; }
.fl-hero { position: absolute; left: -6%; right: -6%; bottom: -1%; height: 21%; z-index: 2; }
.has-florals .m-inner { padding-bottom: 26%; }
.fl-closing { width: min(320px, 86vw); height: 120px; margin: -30px auto 6px; }
```

## 7. Name reveal (replaces the typewriter)

```js
    // in the intro, when the gate opens:
    document.dispatchEvent(new Event("en:open"));

    // in hero():
    // Names settle in (soft focus → sharp) once the doors open, instead of typing out.
    const reveal = () => sec.classList.add("names-in");
    document.addEventListener("en:open", reveal, { once: true });
    IC.onShow(sec, () => setTimeout(() => { if (!document.querySelector(".door-scene:not(.gone)")) reveal(); }, 80));
```

```css
.hero .name { opacity: 0; letter-spacing: .14em; filter: blur(9px) drop-shadow(0 1.5px 0 rgba(20, 12, 0, 0));
  transition: opacity 1.6s ease .3s, filter 1.6s ease .3s, letter-spacing 2.4s cubic-bezier(.2, .7, .2, 1) .3s; }
.hero .name.n2 { transition-delay: .9s; }
.hero.names-in .name { opacity: 1; letter-spacing: .01em; filter: blur(0) drop-shadow(0 1.5px 0 rgba(20, 12, 0, .35)); }
```

## 8. Carved doors (two halves; a photo slot splits doors.jpg across them)

Markup per half: `.door.left > .door-panel > span.panel.top + span.panel.bottom + span.studs + span.handle > i`

```css
.door-panel { position: absolute; inset: 0;
  background:
    url("assets/doors.jpg") left center / 200% 100% no-repeat,
    linear-gradient(90deg, rgba(0, 0, 0, .28), rgba(0, 0, 0, 0) 18%, rgba(255, 255, 255, .05) 50%, rgba(0, 0, 0, 0) 82%, rgba(0, 0, 0, .3)),
    var(--wood) 0 0 / 220px 220px,
    linear-gradient(180deg, #0e4a3a, #0b3d30 60%, #08301f);
  box-shadow: inset 0 0 0 5px #092a22, inset 0 0 0 6.5px #a88440, inset 0 0 0 8px #092a22, inset 0 0 36px rgba(0, 0, 0, .55); }
.door.right .door-panel { background-position: right center, 0 0, 0 0, 0 0; }
.door.left .door-panel { border-right: 1px solid #051c16; }
.door.right .door-panel { border-left: 1px solid rgba(255, 220, 150, .12); }
/* raised, carved panels */
.door .panel { position: absolute; left: 15%; right: 15%;
  background: var(--girih-bold) center / 30px 30px, linear-gradient(160deg, #0f5040, #0a3a2e);
  box-shadow: inset 1.5px 1.5px 0 rgba(255, 255, 255, .07), inset -2px -2px 0 rgba(0, 0, 0, .45), inset 0 0 18px rgba(0, 0, 0, .5),
    0 0 0 1.5px #b08a42, 0 0 0 4px #0a3128, 0 0 0 5px rgba(176, 138, 66, .55), 0 6px 10px -4px rgba(0, 0, 0, .6); }
.door .panel.top { top: 18%; height: 34%; border-radius: 50% 50% 3px 3px / 24% 24% 3px 3px; }
.door .panel.bottom { top: 60%; bottom: 9%; border-radius: 3px; }
/* brass studs around the frame */
.door .studs { position: absolute; inset: 9px; padding: 6px;
  background: radial-gradient(circle at 40% 38%, #fbe9b0 0 .8px, #b38b3e 1.6px, #5c4314 2.3px, transparent 2.8px) 0 0 / 16px 16px;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; opacity: .9; }
.door.left .studs { border-radius: 100% 0 0 0 / 30% 0 0 0; }
.door.right .studs { border-radius: 0 100% 0 0 / 0 30% 0 0; }
/* ring pull handles */
.door .handle { position: absolute; top: 53%; width: 10px; height: 10px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff1c2, #c9a34e 55%, #5e4313); box-shadow: 0 1px 2px rgba(0, 0, 0, .6); }
.door .handle i { position: absolute; left: 50%; top: 5px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%;
  border: 2.2px solid #c09a48; box-shadow: inset 0 1px 0 rgba(255, 240, 200, .6), 0 2px 3px rgba(0, 0, 0, .55); }
.door.left .handle { right: 9px; } .door.right .handle { left: 9px; }
.has-doors .door-panel > span { display: none; }
.has-doors .door-panel { box-shadow: inset 0 0 24px rgba(0, 0, 0, .45); }
```

## 9. Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  .lantern.hang, .lamp-btn, .stars i, .rc-stars i, .m-photo img, .lantern .flame { animation: none !important; }
  .hero .name { opacity: 1; filter: none; letter-spacing: .01em; transition: none; }
}
```

## Palette swaps for other themes

| Theme | Base | Cloud tint (`--tint`) | Metal | Pattern | Petals |
|---|---|---|---|---|---|
| Emerald Nikah | #0d3b30 emerald | .3,.62,.5 | gold leaf | GIRIH | ivory, blush |
| Maroon / Hindu | #5a0f1c maroon | .7,.25,.25 | antique gold | DAMASK or rangoli | marigold, rose |
| Navy / Christian | #13233f navy | .3,.4,.7 | champagne gold | DAMASK | white rose |
| Blush / floral | #f6ece6 paper (light) | n/a (light grain only) | rose gold #b76e79 | DAMASK at .10 | blush, white |
| Bengali red-white | #fffaf2 paper + #b3121b accents | .75,.2,.2 | gold | alpana motif | red rose, jasmine |
