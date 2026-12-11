---
name: realistic-invite-polish
description: Make an HTML/CSS/JS invitation or event template look hand-crafted instead of AI-generated — realistic textures, gold leaf, ornaments, optional Canva photo slots. Use when a template "looks AI generated", "looks cheap/flat", or should look "more realistic/premium".
---

# Realistic invite polish

Turns a web invitation template (one theme = `index.html` + `app.js` + `style.css`, usually on top of a shared core such as `IC` / `core.js`) from "obviously AI-drawn" into something that reads as crafted, printed, photographed. Proven on the Emerald Nikah theme; works for any theme (Hindu, Christian, Bengali, Islamic, floral, modern).

Two layers, always both:
1. **Code-level realism** that works with zero image files (procedural textures, metal/foil shading, proper ornaments, calmer motion).
2. **Real-photo slots** — optional files in `assets/` that sit *above* the drawn fallback. A missing file shows the fallback, so nothing ever breaks.

## Workflow

1. **Read all theme files** the user gave. Note what core helpers the theme calls (`IC.h`, `IC.type`, `IC.fx.rain`, `IC.onShow`, `.rv` reveal classes…). Never change the core; only the theme files.
2. **Audit for AI tells** using the checklist below. List them for yourself; each one gets a fix.
3. **Set up a preview** (see "Preview harness") and screenshot the ORIGINAL first, so you have a before.
4. **Rewrite `style.css`** from a source file with `{{PLACEHOLDERS}}`, then run `scripts/textures.py` to inject procedural textures. Keep every class name and CSS variable the core or app.js relies on.
5. **Rewrite `app.js`** keeping the same public shape (`IC.boot({id, intro, render})`, same section functions, same data fields). Swap drawn elements for better ones from `references/snippets.md`, add photo slots.
6. **Screenshot the new version**, compare against the before, and fix anything that looks muddy, too busy or broken. Typical fixes: textures too strong (lower alpha), pattern overlays too busy (lower opacity), black boxes around photos (see blend rules).
7. **Test the photo slots** with throwaway placeholder images (black background + bright shape) to prove the switch-over and the black removal both work, then delete the placeholders.
8. **Deliver** the replacement `app.js` + `style.css` (index.html usually unchanged), a before/after image, and a short table of asset filenames with what to search for in Canva.

## AI-tell checklist → fix

| Tell | Fix |
|---|---|
| Flat single-gradient SVG objects (lanterns, diyas, bells, kalash) | Redraw with cylindrical metal shading (5–7 stop horizontal gradient), pierced holes, glass/flame layers, side panels darkened. Template: lantern in snippets. |
| Flat `#c9a34e` gold text and borders | Gold-leaf: multi-stop foil gradient (+ optional `gold-foil.jpg`) via `background-clip:text`, a 1.5px dark drop-shadow for emboss. Borders via masked foil pseudo-element, double line. |
| CSS-hack shapes (crescent via box-shadow, hearts via rotated squares) | Proper SVG paths filled with foil gradient. |
| Spinning / pulsing decorative icons | Static ornament with flanking rules (khatam, paisley, floral knot). Only one thing should move at a time. |
| Uniform twinkling dot "stars" that scale | Fewer glints, varied size and opacity, soft glow, opacity-only animation, slow. |
| Confetti bursts | Petals only (rose, jasmine, marigold for South Asian themes), lower counts. |
| Typewriter names | Soft-focus reveal: blur→sharp + letter-spacing settle, gated on the intro opening. |
| Flat gradient backgrounds | Layer stack: vignette → photo slot → grain → cloud/velvet noise → base gradient. |
| Generic "star stamp" pattern overlays | Real geometric lattice (girih/jali, rangoli grid, damask) at 8–15% opacity. |
| Plain rectangles as doors/cards/panels | Raised panels with bevel shadows, studs, handles, inner rule lines, wood grain. |
| Same-weight everything | Small caps labels at 10–11px with wide tracking, display serif for names, italic for supporting lines. |

Don't over-correct: after the change, the page should feel *calmer*, not busier.

## Photo slots

- In CSS put the photo layer ABOVE the fallback in the same `background` list: `background: url("assets/marble.jpg") center/cover, var(--grain-light) 0 0/180px, var(--emerald-bg);` A 404 layer is transparent.
- For `<img>`-style objects (lantern, florals) probe once in JS and add `has-<name>` to `<html>`; CSS then hides the SVG fallback. Code: "Photo-slot probe" in snippets.
- Cut-out objects: ask the user to place the element on a **pure black** page in Canva and download PNG (free plans can't export transparent). Remove the black with `mix-blend-mode: screen` — see the blend rules in snippets. This only works on DARK sections; on light sections use a white background + `mix-blend-mode: multiply`.
- Name files plainly: `lantern.png`, `florals.png`, `doors.jpg`, `glow.jpg`, `marble.jpg`, `paper.jpg`, `gold-foil.jpg`. Document them in a comment at the top of app.js.

## Using Canva

- If the Canva connector is available, `generate-image` can make assets, but expect limits: free accounts run out of AI credits quickly, `remove-background` needs a paid plan, and the workspace usually **cannot download** Canva files (only ~100px previews come back). So don't plan the build around downloading Canva images — build the code fallbacks first, and treat Canva output as files the user downloads and drops into `assets/`.
- Prefer pointing the user to **Canva Elements/Photos search terms** (real stock photography) over AI generation — the whole point is to stop looking AI-made.
- Prompts for cut-outs: "isolated on a pure solid black background, studio product photo, front view, centered".

## Preview harness

The real core is usually not available. `scripts/core_stub.js` + `scripts/core_stub.css` are a minimal stand-in for an `IC` core (h, labels, people, emblem, dateParts, countdown, carousel, eventCard, mapCard, onShow, fx, boot). Extend the stub when a theme calls a helper it lacks — it is preview-only and never delivered.

```
preview/
  orig.html, new.html           # theme index.html with paths pointed at templates/orig/ or templates/<theme>/
  templates/_core/core.js       # = scripts/core_stub.js
  templates/_core/core.css      # = scripts/core_stub.css
  templates/_core/sample.js     # empty file
  templates/orig/               # untouched originals
  templates/<theme>/            # new files (+ assets/ for slot tests)
```
Serve with `python3 -m http.server 8765` from `preview/`, then run `python3 scripts/shoot.py shots orig new`. If Playwright is missing, use `scripts/shoot_cdp.mjs` (Node + a headless Chrome on a debugging port; setup is in its header). It clicks the intro gate and reveal buttons, captures intro, opening, hero and each `#app > section`, and writes `shots/<name>-*.png`. Combine before/after with PIL for review and for the user.

The stub's boot dispatches `en:open` when `#nointro` is in the URL; the theme's intro should dispatch the same event when the doors/gate open (use it to gate name reveals).

## Textures

`python3 scripts/textures.py style.src.css style.css [--gold #c9a34e] [--tint .3,.62,.5]` replaces these placeholders with encoded SVG data URIs:
`{{GRAIN_DARK}}` paper grain · `{{GRAIN_LIGHT}}` velvet grain · `{{CLOUD}}` soft marble/velvet clouds (tint = RGB 0–1) · `{{WOOD}}` vertical wood grain · `{{GIRIH}}` faint 8-point lattice · `{{GIRIH_SOFT}}` medium · `{{GIRIH_BOLD}}` carved-panel strength · `{{DAMASK}}` faint floral diamond lattice (for non-Islamic themes). `{{VELVET}}` crushed velvet with sheen (600px) · `{{DAMASK_WALL}}` embossed ogee wallpaper (112px) · `{{DAMASK_OGEE}}` / `{{DAMASK_OGEE_BOLD}}` flat gold ogee damask for paper and endpapers.
Tile sizes that look right: grain 180px, girih 64px (46px on cards, 30px in carved panels), wood 220px, cloud `cover`.

## References

- `references/snippets.md` — copy-ready code: foil text + frames, brass lantern SVG, crescent, khatam ornament, glints, photo-slot probe, blend rules, name reveal, carved door CSS, dark-section background stack, reduced-motion block.
