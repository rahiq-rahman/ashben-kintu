/* Showcase site behaviour: template list, live hero phone, Messenger links. */
(function () {
  "use strict";
  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style") el.setAttribute("style", v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && c !== false && el.append(c instanceof Node ? c : document.createTextNode(c)));
    return el;
  }

  const configured = S.facebookPage && S.facebookPage !== "YOUR_PAGE_USERNAME";
  const messenger = (text) =>
    configured ? `https://m.me/${encodeURIComponent(S.facebookPage)}${text ? "?text=" + encodeURIComponent(text) : ""}` : "#";
  const whatsapp = (text) => (S.whatsapp ? `https://wa.me/${S.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}` : "");

  function toast(msg) {
    const t = $(".toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function wireLink(a, text) {
    a.href = messenger(text);
    if (configured) { a.target = "_blank"; a.rel = "noopener"; }
    else a.addEventListener("click", (e) => { e.preventDefault(); toast("Set your Facebook Page in site.config.js"); });
  }

  // Site-wide text from config
  $$("[data-site]").forEach((el) => { const v = S[el.dataset.site]; if (v) el.textContent = v; });
  if (S.brand) document.title = `${S.brand} · ${document.title}`;
  $$("[data-messenger]").forEach((a) => wireLink(a, "Assalamu alaikum! We'd like to ask about an invitation."));
  $$("[data-order]").forEach((a) => wireLink(a, "Assalamu alaikum! We'd like to order an invitation."));
  $$("[data-whatsapp]").forEach((a) => {
    const url = whatsapp("Assalamu alaikum! We'd like to ask about an invitation.");
    if (url) { a.href = url; a.hidden = false; a.target = "_blank"; a.rel = "noopener"; }
  });

  const money = (n) => `${S.currency || ""}${n.toLocaleString("en-IN")}`;
  const price = (t) => {
    if (typeof t.price !== "number") return "Message us for price";
    const pack = t.pack ? `, ${t.pack.tag} package` : "";
    const adv = t.pack && typeof t.pack.advance === "number" && t.pack.advance > 0 ? `, ${money(t.pack.advance)} advance` : "";
    return `${money(t.price)}${t.offer ? ` (${offerLine(t.offer)})` : ""}${pack}${adv}`;
  };

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = h("textarea"); ta.value = text; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
  }

  // ================================================================ design gallery
  // Built for a large catalogue: everything is filtered in memory, but only
  // PAGE cards are in the DOM at a time ("Show more" adds the next batch),
  // thumbnails load lazily, and the live demo loads only when a design is opened.
  const PAGE = 24;
  let ALL = [], VIEW = [], shown = 0;
  const F = { occasion: "", q: "", ceremony: "", style: "", sort: "featured" };

  const thumb = (t, mode) => h("picture", null,
    h("source", { srcset: `/assets/thumbs/${t.id}-${mode}.webp`, type: "image/webp" }),
    h("img", { src: `/assets/thumbs/${t.id}-${mode}.jpg`, alt: "", loading: "lazy", decoding: "async", width: "540", height: "1169" }));

  const isNew = (t) => t.added && Date.now() - Date.parse(t.added) < 45 * 86400000;
  // Orders to date = the design's dummy starting number (set by admins on the dashboard;
  // templates.json "ordersStart" is the fallback) + real orders, both from /api/prices. The most-ordered design and package are "Most popular".
  const POPULAR = { design: "", pack: "" };
  const ordersLine = (n) => (n > 0 ? `${n.toLocaleString("en-IN")} order${n === 1 ? "" : "s"} to date` : "");
  const topOf = (pairs) => { let best = "", max = 0; pairs.forEach(([id, n]) => { if (n > max) { max = n; best = id; } }); return best; };
  // Offers (admins set them up; only public ones running today reach the website).
  // t.price / p.price is the price after the offer, t.listPrice / p.listPrice the one before.
  const offerOff = (list, o) => Math.min(list, Math.max(0, o.type === "percent" ? Math.round((list * o.value) / 100) : o.value));
  function bestOffer(offers, covers, list) {
    let best = null, bestOff = 0;
    if (typeof list === "number" && list > 0) offers.filter(covers).forEach((o) => { const off = offerOff(list, o); if (off > bestOff) { best = o; bestOff = off; } });
    return best;
  }
  function withOffer(x, offers, covers) {
    x.listPrice = x.price;
    x.offer = bestOffer(offers, covers, x.price);
    if (x.offer) x.price = x.listPrice - offerOff(x.listPrice, x.offer);
  }
  const offerShort = (o) => (o.type === "percent" ? `${o.value}% off` : `${money(o.value)} off`);
  const untilText = (o) => (o.ends ? ` until ${new Date(`${o.ends}T12:00:00+06:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "");
  const offerLine = (o) => `${o.name}: ${offerShort(o)}${untilText(o)}`;
  /** Price with the old one struck through while an offer runs. */
  const priceNodes = (x, ask) => typeof x.price !== "number" ? ask
    : x.offer ? [h("s", { class: "was" }, h("span", { class: "sr-only" }, "Was "), money(x.listPrice)), " ", h("span", { class: "sr-only" }, "now "), money(x.price)]
    : money(x.price);
  const shortPrice = (t) => priceNodes(t, "Ask for price");
  const ceremoniesOf = (t) => t.ceremonies || [];
  const andList = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const metaLine = (t) => { const c = ceremoniesOf(t); return t.category ? `${t.category}${c.length ? `, for ${andList(c)}` : ""}` : andList(c); };
  const haystack = (t) => [t.name, t.code, t.category, t.style, t.tagline, t.description, ...(t.features || []), ...ceremoniesOf(t), t.pack ? t.pack.tag : ""].join(" ").toLowerCase();

  // ---------------------------------------------------------------- colourways
  // Each design comes in a few palettes (templates.json -> "palettes"). The first is the
  // design's own colours (id ""); the others are passed to the demo as ?palette=<id>.
  const palettesOf = (t) => (t.palettes && t.palettes.length ? t.palettes : [{ id: "", name: "", colors: t.colors }]);
  const palId = (p) => (p.shift ? p.id : "");
  const findPal = (t, id) => palettesOf(t).find((p) => palId(p) === (id || "")) || palettesOf(t)[0];
  const demoUrl = (t, id) => `/templates/${t.id}/${id ? `?palette=${encodeURIComponent(id)}` : ""}`;
  const dot = (p) => h("i", { class: "pdot", style: `--a:${p.colors[0]};--b:${p.colors[1]}` });

  function chooseLink(el, t, id) {
    const p = findPal(t, id);
    const colour = palettesOf(t).length > 1 && p.name ? ` in ${p.name}` : "";
    wireLink(el, `Assalamu alaikum! We'd like the ${t.name} design (${t.code})${colour}.`);
    return el;
  }

  function card(t) {
    const open = () => openDesign(t.id);
    const thumbBtn = h("button", { class: "dthumb", type: "button", "aria-label": `Preview ${t.name}`, onclick: open },
      thumb(t, "intro"),
      h("span", { class: "dthumb-hover", "aria-hidden": "true" }, "Try it"),
      t.offer ? h("span", { class: "dbadge offer" }, offerShort(t.offer))
        : t.id === POPULAR.design ? h("span", { class: "dbadge popular" }, "Most popular") : isNew(t) ? h("span", { class: "dbadge" }, "New") : null);
    // The second screenshot is fetched only when someone shows interest in the card.
    const swapIn = () => {
      if (thumbBtn.dataset.hero) return;
      thumbBtn.dataset.hero = "1";
      const alt = thumb(t, "hero"); alt.className = "alt";
      thumbBtn.insertBefore(alt, thumbBtn.children[1]);
    };
    thumbBtn.addEventListener("pointerenter", swapIn);
    thumbBtn.addEventListener("focus", swapIn);

    return h("article", { class: "dcard", style: `--c1:${t.colors[0]};--c2:${t.colors[1]};--c3:${t.colors[2]}` },
      thumbBtn,
      h("div", { class: "dbody" },
        h("div", { class: "dhead" },
          h("h3", null, h("button", { type: "button", class: "dname", onclick: open }, t.name)),
          h("button", { class: "code", type: "button", "aria-label": `Copy design code ${t.code}`, onclick: async () => { await copy(t.code); toast(`Copied ${t.code}`); } }, t.code)),
        h("p", { class: "dmeta" }, metaLine(t)),
        t.orders > 0 ? h("p", { class: "dstat" }, ordersLine(t.orders)) : null,
        h("div", { class: "dfoot" },
          h("b", { class: "dprice" }, shortPrice(t)),
          palettesOf(t).length > 1
            ? h("span", { class: "palettes", role: "group", "aria-label": `${t.name} colours` }, palettesOf(t).map((p) =>
                h("button", { type: "button", class: "pbtn", title: p.name, "aria-label": `See ${t.name} in ${p.name}`, onclick: () => openDesign(t.id, palId(p)) }, dot(p))))
            : h("span", { class: "swatches", "aria-hidden": "true" }, t.colors.slice(0, 4).map((c) => h("i", { style: `background:${c}` }))),
          chooseLink(h("a", { class: "btn btn-small dchoose" }, "Choose"), t))
      ));
  }

  // ---------------------------------------------------------------- filters
  function option(sel, values, allLabel) {
    const keep = sel.value;
    sel.replaceChildren(h("option", { value: "" }, allLabel), ...values.map(([v, n]) => h("option", { value: v }, `${v} (${n})`)));
    sel.value = values.some(([v]) => v === keep) ? keep : "";
    sel.hidden = values.length < 2; // a filter with one choice is noise
  }
  const counts = (list, fn) => {
    const m = new Map();
    list.forEach((t) => [].concat(fn(t)).filter(Boolean).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };

  function buildFilters(packages) {
    const occ = packages.map((p) => [p.id, p.tag, ALL.filter((t) => t.package === p.id).length]).filter((x) => x[2] > 0);
    const box = $("#f-occasion");
    box.hidden = occ.length < 2;
    const pill = (id, label, n) => h("button", { type: "button", class: "occ", "data-id": id, "aria-pressed": String(F.occasion === id), onclick: () => { F.occasion = id; apply(true); } },
      label, h("span", { class: "occ-n" }, String(n)));
    box.replaceChildren(pill("", "All designs", ALL.length), ...occ.map(([id, label, n]) => pill(id, label, n)));
    option($("#f-ceremony"), counts(ALL, ceremoniesOf), "All ceremonies");
    option($("#f-style"), counts(ALL, (t) => t.category), "All styles");
  }

  const SORTS = {
    featured: (a, b) => (b.featured === true) - (a.featured === true) || (b.added || "").localeCompare(a.added || ""),
    new: (a, b) => (b.added || "").localeCompare(a.added || ""),
    "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
    name: (a, b) => a.name.localeCompare(b.name),
  };

  function apply(resetPage) {
    const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
    VIEW = ALL.filter((t) =>
      (!F.occasion || t.package === F.occasion) &&
      (!F.ceremony || ceremoniesOf(t).includes(F.ceremony)) &&
      (!F.style || t.category === F.style) &&
      words.every((w) => t._hay.includes(w)))
      .sort(SORTS[F.sort] || SORTS.featured);
    $$("#f-occasion .occ").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === F.occasion)));
    if (resetPage) shown = 0;
    render();
    syncUrl();
  }

  function render() {
    const list = $("#template-list");
    const filtered = F.occasion || F.q || F.ceremony || F.style;
    if (!VIEW.length) {
      list.replaceChildren(h("div", { class: "no-results" },
        h("p", null, "No designs match these filters."),
        h("button", { type: "button", class: "btn btn-line btn-small", onclick: clearFilters }, "Clear filters")));
      $("#result-line").textContent = "";
      $("#show-more").hidden = true;
      return;
    }
    const next = Math.min(VIEW.length, Math.max(shown, PAGE));
    if (shown === 0) list.replaceChildren(...VIEW.slice(0, next).map(card));
    else if (next > list.children.length) list.append(...VIEW.slice(list.children.length, next).map(card));
    shown = next;
    const line = $("#result-line");
    line.replaceChildren(
      `Showing ${shown} of ${VIEW.length} design${VIEW.length === 1 ? "" : "s"}${filtered ? ` (filtered from ${ALL.length})` : ""}`,
      filtered ? h("button", { type: "button", class: "link-btn", onclick: clearFilters }, "Clear filters") : "");
    const more = $("#show-more");
    more.hidden = shown >= VIEW.length;
    more.textContent = `Show ${Math.min(PAGE, VIEW.length - shown)} more`;
  }
  $("#show-more").addEventListener("click", () => {
    const first = $("#template-list").children.length;
    shown = Math.min(VIEW.length, shown + PAGE);
    render();
    const el = $("#template-list").children[first];
    if (el) el.querySelector("button").focus({ preventScroll: true });
  });

  function clearFilters() {
    Object.assign(F, { occasion: "", q: "", ceremony: "", style: "" });
    $("#f-q").value = ""; $("#f-ceremony").value = ""; $("#f-style").value = "";
    apply(true);
  }

  let qTimer = 0;
  $("#f-q").addEventListener("input", (e) => { clearTimeout(qTimer); qTimer = setTimeout(() => { F.q = e.target.value.trim(); apply(true); }, 120); });
  $("#f-ceremony").addEventListener("change", (e) => { F.ceremony = e.target.value; apply(true); });
  $("#f-style").addEventListener("change", (e) => { F.style = e.target.value; apply(true); });
  $("#f-sort").addEventListener("change", (e) => { F.sort = e.target.value; apply(true); });

  // Filters live in the address bar, so a filtered view (or one open design) can be shared.
  function syncUrl() {
    const u = new URL(location.href);
    [["occasion", F.occasion], ["q", F.q], ["ceremony", F.ceremony], ["style", F.style], ["sort", F.sort === "featured" ? "" : F.sort]]
      .forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
    if (u.href !== location.href) history.replaceState(null, "", u);
  }
  function readUrl() {
    const p = new URLSearchParams(location.search);
    F.occasion = p.get("occasion") || ""; F.q = p.get("q") || ""; F.ceremony = p.get("ceremony") || ""; F.style = p.get("style") || "";
    F.sort = SORTS[p.get("sort")] ? p.get("sort") : "featured";
    $("#f-q").value = F.q; $("#f-ceremony").value = F.ceremony; $("#f-style").value = F.style; $("#f-sort").value = F.sort;
    return p.get("design");
  }

  // ---------------------------------------------------------------- preview dialog
  const dlg = $("#design-dialog"), info = $("#dlg-info");
  let current = -1;
  function openDesign(id, palette) {
    let i = VIEW.findIndex((t) => t.id === id);
    if (i < 0) { VIEW = ALL.slice(); i = VIEW.findIndex((t) => t.id === id); }
    if (i < 0) return;
    showAt(i, palette);
    if (!dlg.open) { dlg.showModal(); fitPhone(); }
  }
  function showAt(i, palette) {
    current = (i + VIEW.length) % VIEW.length;
    const t = VIEW[current];
    const pal = palId(findPal(t, palette));
    const frame = $("#dlg-frame"), url = demoUrl(t, pal);
    if (!frame.src.endsWith(url)) frame.src = url;
    const pals = palettesOf(t);
    $("#dlg-pos").textContent = VIEW.length > 1 ? `${current + 1} of ${VIEW.length}` : "";
    $("#dlg-prev").hidden = $("#dlg-next").hidden = VIEW.length < 2;
    const p = t.pack;
    $("#dlg-content").replaceChildren(
      h("div", { class: "dhead" }, h("h2", { id: "dlg-title" }, t.name),
        h("button", { class: "code", type: "button", "aria-label": `Copy design code ${t.code}`, onclick: async () => { await copy(t.code); toast(`Copied ${t.code}`); } }, t.code)),
      h("button", { type: "button", class: "dlg-more", "aria-expanded": String(info.classList.contains("more")), "aria-controls": "dlg-content",
        onclick: (e) => { const on = info.classList.toggle("more"); e.currentTarget.setAttribute("aria-expanded", String(on)); e.currentTarget.textContent = on ? "Fewer details" : "More about this design"; } },
        info.classList.contains("more") ? "Fewer details" : "More about this design"),
      h("p", { class: "dlg-style" }, `${t.style}. The demo is in ${t.demoLang}.`),
      h("p", null, t.description),
      pals.length > 1 ? h("div", { class: "dlg-colours" },
        h("p", { class: "dlg-colours-label" }, "Colours: ", h("b", null, findPal(t, pal).name)),
        h("div", { class: "dlg-colour-row", role: "group", "aria-label": "Choose a colour" }, pals.map((p) =>
          h("button", { type: "button", class: "colour-opt", "aria-pressed": String(palId(p) === pal), onclick: () => showAt(current, palId(p)) },
            h("span", { class: "colour-sw", "aria-hidden": "true" }, p.colors.slice(0, 3).map((c) => h("i", { style: `background:${c}` }))),
            p.name)))) : null,
      h("ul", { class: "tpl-features" }, (t.features || []).map((f) => h("li", null, f))),
      h("div", { class: "dlg-price" },
        h("b", null, shortPrice(t)),
        t.offer ? h("span", { class: "offer-line" }, offerLine(t.offer)) : null,
        p ? h("span", { class: "muted" }, `${p.tag} package${typeof p.advance === "number" && p.advance ? `, booked with a ${money(p.advance)} bKash advance` : ""}`) : null),
      h("div", { class: "dlg-actions" },
        chooseLink(h("a", { class: "btn" }, pals.length > 1 ? "Choose this design and colour" : "Choose this design"), t, pal),
        h("a", { class: "btn btn-line", href: demoUrl(t, pal), target: "_blank", rel: "noopener" }, "Open full screen")),
      h("p", { class: "dlg-tip muted" }, "It feels best in your hand: open this page on your phone to try it there.")
    );
    $("#dlg-content").scrollTop = 0;
    const u = new URL(location.href); u.searchParams.set("design", t.id);
    pal ? u.searchParams.set("palette", pal) : u.searchParams.delete("palette");
    history.replaceState(null, "", u);
  }
  // Size the preview phone to the room the dialog has, so the dialog itself never scrolls.
  // The demo is 390×844; .phone adds a 10px frame on each side.
  const stage = $(".dlg-stage"), dlgPhone = $(".dlg-phone"), replay = $("#dlg-replay");
  // On phones (CSS: max-width 600px) the demo fills the screen at its real size, so there is nothing to fit.
  const fullBleed = matchMedia("(max-width: 600px)");
  function fitPhone() {
    if (!dlg.open || fullBleed.matches) return;
    const cs = getComputedStyle(stage);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const availH = stage.clientHeight - padY - replay.offsetHeight - parseFloat(cs.rowGap || cs.gap || 0) - 20;
    const narrow = matchMedia("(max-width: 820px)").matches;
    const availW = (narrow ? stage.clientWidth - padX : 360) - 20;
    const pw = Math.max(90, Math.floor(Math.min(320, availW, (availH * 390) / 844)));
    dlgPhone.style.setProperty("--pw", `${pw}px`);
    dlgPhone.style.setProperty("--s", String(pw / 390));
  }
  new ResizeObserver(fitPhone).observe(stage);
  dlg.addEventListener("toggle", fitPhone);

  $("#dlg-prev").addEventListener("click", () => showAt(current - 1));
  $("#dlg-next").addEventListener("click", () => showAt(current + 1));
  $("#dlg-close").addEventListener("click", () => dlg.close());
  const replayDemo = () => { const f = $("#dlg-frame"); f.src = f.src; };
  $("#dlg-replay").addEventListener("click", replayDemo);
  $("#dlg-replay-mini").addEventListener("click", replayDemo);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click on the backdrop
  dlg.addEventListener("keydown", (e) => {
    if (e.target.closest("input, select, textarea")) return;
    if (e.key === "ArrowRight") showAt(current + 1);
    if (e.key === "ArrowLeft") showAt(current - 1);
  });
  dlg.addEventListener("close", () => {
    $("#dlg-frame").src = "about:blank"; // stop the demo's music and animations
    const u = new URL(location.href); u.searchParams.delete("design"); u.searchParams.delete("palette"); history.replaceState(null, "", u);
  });

  // ---------------------------------------------------------------- hero: a few featured designs only
  function heroSwitch(all) {
    const frame = $("#hero-frame");
    const wrap = $("#hero-switch");
    const picks = all.filter((t) => t.featured).sort(SORTS.featured).slice(0, 3);
    let list = picks.length ? picks : all.slice(0, 3);
    // site.config.js "heroDesign" opens first in the hero phone (and gets the first button).
    const first = all.find((t) => t.id === S.heroDesign);
    if (first) list = [first, ...list.filter((t) => t !== first)].slice(0, 3);
    if (list[0] && !frame.src.endsWith(`/templates/${list[0].id}/`)) frame.src = `/templates/${list[0].id}/`;
    list.forEach((t, i) => {
      const b = h("button", { class: "chip", type: "button", role: "tab", "aria-selected": i === 0 ? "true" : "false", style: `--c1:${t.colors[0]};--c2:${t.colors[1]}` },
        h("span", { class: "chip-dot", "aria-hidden": "true" }), t.name);
      b.addEventListener("click", () => {
        $$(".chip", wrap).forEach((c) => c.setAttribute("aria-selected", "false"));
        b.setAttribute("aria-selected", "true");
        frame.src = `/templates/${t.id}/`;
      });
      wrap.append(b);
    });
    if (all.length > list.length) wrap.append(h("a", { class: "chip chip-all", href: "#templates" }, `See all ${all.length} designs`));
  }

  // ---------------------------------------------------------------- the collection reel
  // A full-width row of tall cards, alternately raised and lowered, drifting slowly in a loop.
  // The list is repeated until one half is wider than any screen, then doubled so the
  // CSS animation (translateX -50%) wraps seamlessly. Only the first copy is focusable.
  function collection(all, packages) {
    const list = all.slice().sort(SORTS.featured);
    const n = list.length;
    $("#col-n").textContent = String(n);
    $("#cat-n").textContent = String(n);
    const parts = packages.map((p) => [p.tag, all.filter((t) => t.package === p.id).length]).filter((x) => x[1] > 0);
    $("#col-count").textContent = parts.map(([tag, c]) => `${c} ${tag}`).join(" · ");
    if (!n) return;

    let half = list.slice();
    if (n % 2) half = half.concat(list); // keep the up/down rhythm unbroken across the seam
    while (half.length * 216 < 2600) half = half.concat(half);

    const reelCard = (t, i, copy) => {
      const hidden = copy || i >= n;
      return h("button", { type: "button", class: `reel-card${i % 2 ? " low" : ""}`, onclick: () => openDesign(t.id),
          "aria-label": hidden ? null : `Preview ${t.name}`, "aria-hidden": hidden ? "true" : null, tabindex: hidden ? "-1" : null },
        h("span", { class: "reel-img" }, thumb(t, "intro")),
        h("span", { class: "reel-name" }, t.name));
    };
    const track = $("#reel-track");
    track.replaceChildren(...half.map((t, i) => reelCard(t, i, false)), ...half.map((t, i) => reelCard(t, i, true)));
    track.style.setProperty("--reel-time", `${Math.round(half.length * 4.5)}s`);
  }

  // ---------------------------------------------------------------- packages
  function packageCard(p) {
    const book = h("a", { class: "btn pk-btn" }, "Book this pack");
    wireLink(book, `Assalamu alaikum! We'd like to book the ${p.name} package.`);
    const popular = p.id === POPULAR.pack;
    return h("article", { class: `pk${popular ? " pk-popular" : ""}`, style: `--pk:${p.accent};--pk-soft:${p.soft}` },
      popular ? h("span", { class: "pk-ribbon" }, "Most popular") : null,
      // Five groups, always in this order: the CSS lines each one up across all the cards
      // (same row heights), whatever wraps or is missing in a single card.
      h("div", { class: "pk-head" },
        h("span", { class: "pk-tag" }, p.tag),
        h("h3", null, p.name),
        h("p", { class: "pk-tagline" }, p.tagline)),
      h("div", { class: "pk-pricing" },
        h("p", { class: `pk-price${typeof p.price === "number" ? "" : " ask"}` }, priceNodes(p, "Price on request")),
        p.offer ? h("p", { class: "pk-offer" }, offerLine(p.offer)) : null,
        p.orders > 0 ? h("p", { class: "pk-stat" }, ordersLine(p.orders)) : null),
      h("div", { class: "pk-lang" }, h("p", { class: "lang-badge" }, h("span", { lang: "bn" }, "বাংলা"), h("i", { "aria-hidden": "true" }, "·"), "English")),
      h("ul", { class: "pk-features" }, p.features.map((f) => h("li", null, f))),
      h("div", { class: "pk-foot" },
        h("p", { class: "pk-advance" }, typeof p.advance === "number" && p.advance > 0 ? `Book with a ${money(p.advance)} advance by bKash.` : "No advance needed to book."),
        book)
    );
  }

  // ---------------------------------------------------------------- compare plans
  // Rows: packages.json "compareRows"; cells: each package's "compare" object.
  // true -> tick, false -> dash, text -> shown as written. Price and advance are live.
  function compareTable(packages, rows) {
    const list = packages.filter((p) => p.compare);
    if (!list.length || !rows || !rows.length) return;
    const cell = (v) => {
      if (v === true) return h("td", { class: "cmp-yes" }, h("span", { class: "tick", "aria-hidden": "true" }), h("span", { class: "sr" }, "Included"));
      if (v === false || v == null || v === "") return h("td", { class: "cmp-no" }, h("span", { "aria-hidden": "true" }, "—"), h("span", { class: "sr" }, "Not included"));
      return h("td", null, String(v));
    };
    const priceCell = (p) => h("td", { class: "cmp-price" }, priceNodes(p, "On request"));
    const advCell = (p) => h("td", null, typeof p.advance === "number" && p.advance > 0 ? money(p.advance) : "None");
    const bookCell = (p) => { const a = h("a", { class: "btn btn-small btn-line" }, "Book"); wireLink(a, `Assalamu alaikum! We'd like to book the ${p.name} package.`); return h("td", null, a); };
    const row = (label, cells, cls) => h("tr", { class: cls || null }, h("th", { scope: "row" }, label), ...cells);
    $("#compare-table").replaceChildren(
      h("thead", null, h("tr", null, h("th", { scope: "col" }, h("span", { class: "sr" }, "Feature")),
        ...list.map((p) => h("th", { scope: "col", class: p.id === POPULAR.pack ? "cmp-popular" : null },
          p.id === POPULAR.pack ? h("span", { class: "cmp-flag" }, "Most popular") : h("span", { class: "cmp-tag" }, p.tag),
          h("span", { class: "cmp-name" }, p.name))))),
      h("tbody", null,
        row("Price", list.map(priceCell), "cmp-price-row"),
        row("Advance to book (bKash)", list.map(advCell)),
        ...rows.map((r) => row(r.label, list.map((p) => cell(p.compare[r.key])), r.highlight ? "cmp-highlight" : null)),
        list.some((p) => p.orders > 0) ? row("Orders to date", list.map((p) => h("td", null, p.orders > 0 ? p.orders.toLocaleString("en-IN") : "—"))) : null,
        row(h("span", { class: "sr" }, "Book"), list.map(bookCell), "cmp-book-row")));
    $("#compare").hidden = false;
  }

  // Prices and packages come from the server (admins edit them in the builder);
  // the JSON files are the fallback if the server can't be reached.
  const pricing = fetch("/api/prices").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const fileJson = (url) => fetch(url).then((r) => r.json());

  Promise.all([fileJson("/templates/templates.json"), pricing, fileJson("/templates/packages.json").catch(() => ({ packages: [] }))])
    .then(([{ templates }, live, file]) => {
      const prices = (live && live.prices) || {};
      const orders = (live && live.orders) || {};
      const starts = (live && live.starts) || {};
      const packages = (live && live.packages) || file.packages || [];
      const offers = (live && Array.isArray(live.offers)) ? live.offers : [];
      const byId = Object.fromEntries(packages.map((p) => [p.id, p]));
      const everything = (o) => !o.packages.length && !o.designs.length;
      // A package card shows offers on the whole package; design-only offers show on those designs.
      packages.forEach((p) => withOffer(p, offers, (o) => everything(o) || o.packages.includes(p.id)));
      templates.forEach((t) => {
        if (t.id in prices) t.price = prices[t.id];
        withOffer(t, offers, (o) => everything(o) || o.designs.includes(t.id) || o.packages.includes(t.package));
        t.pack = byId[t.package];
        t.orders = (Number(t.id in starts ? starts[t.id] : t.ordersStart) || 0) + (Number(orders[t.id]) || 0);
        t.colors = t.colors && t.colors.length ? t.colors : ["#0d3b30", "#c9a34e", "#f4e2a8", "#fbf7ec"];
      });
      ALL = templates;
      packages.forEach((p) => { p.orders = templates.filter((t) => t.package === p.id).reduce((n, t) => n + t.orders, 0); });
      POPULAR.design = topOf(templates.map((t) => [t.id, t.orders]));
      POPULAR.pack = topOf(packages.map((p) => [p.id, p.orders]));
      ALL.forEach((t) => (t._hay = haystack(t)));
      buildFilters(packages);
      const openId = readUrl();
      apply(false);
      heroSwitch(templates);
      collection(templates, packages);
      if (openId) openDesign(openId, new URLSearchParams(location.search).get("palette"));
      $("#package-list").replaceChildren(...packages.map(packageCard));
      const fileCompare = Object.fromEntries((file.packages || []).map((p) => [p.id, p.compare]));
      compareTable(packages.map((p) => ({ ...p, compare: p.compare || fileCompare[p.id] })), file.compareRows);
      $$("[data-advance]").forEach((el) => { const p = byId[el.dataset.advance]; if (p && typeof p.advance === "number") el.textContent = money(p.advance); });
    })
    .catch(() => {
      $("#template-list").textContent = "Designs couldn't load. Refresh the page to try again.";
    });
})();

// Header: wine over the hero, ivory once the page scrolls.
(() => {
  const top = document.querySelector(".top");
  if (!top) return;
  const update = () => top.classList.toggle("scrolled", window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });
})();

// In-page links glide to their section with a slow ease-in-out, landing just below the sticky header.
// The glide runs even when the device asks for reduced motion (the owner's choice); any wheel,
// touch or key press stops it at once.
// Also: a floating "Order now" + "Back to top" pair that appears once you're past the hero.
(() => {
  const header = document.querySelector(".top");
  // easeInOutCubic: gentle start, gentle landing.
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let frame = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  // A wheel, touch or key press from the reader always wins over the animation.
  ["wheel", "touchstart", "keydown"].forEach((ev) => window.addEventListener(ev, () => frame && stop(), { passive: true }));

  function glideTo(targetY, done) {
    stop();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const to = Math.max(0, Math.min(max, Math.round(targetY)));
    const from = window.scrollY, dist = to - from;
    if (Math.abs(dist) < 2) { window.scrollTo(0, to); done && done(); return; }
    // Longer trips take a little longer, but never drag: 0.75s to 1.6s.
    const duration = Math.min(1600, Math.max(750, 450 + Math.abs(dist) * 0.32));
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      window.scrollTo(0, from + dist * ease(t));
      if (t < 1) frame = requestAnimationFrame(step);
      else { frame = 0; done && done(); }
    };
    frame = requestAnimationFrame(step);
  }

  const offset = () => (header ? header.getBoundingClientRect().height : 0) + 8;
  const yOf = (el) => el.getBoundingClientRect().top + window.scrollY - offset();

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.classList.contains("skip")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    // The brand link ("/") on the home page glides back to the top instead of reloading.
    if (!url.hash) {
      if (a.classList.contains("brand") && !url.search) { e.preventDefault(); glideTo(0); history.pushState(null, "", url.pathname); }
      return;
    }
    if (url.hash === "#") return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    glideTo(yOf(target), () => {
      // Move keyboard focus to the section without jumping, so Tab continues from there.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
    if (location.hash !== url.hash) history.pushState(null, "", url.hash);
  });

  // ----- floating actions -----
  const box = document.getElementById("float-actions");
  if (!box) return;
  box.querySelector(".float-top").addEventListener("click", () => {
    glideTo(0, () => { const brand = document.querySelector(".top .brand"); brand && brand.focus({ preventScroll: true }); });
  });
  const hero = document.querySelector(".hero");
  const update = () => {
    const past = window.scrollY > (hero ? hero.offsetHeight * 0.8 : 600);
    box.classList.toggle("show", past);
    box.toggleAttribute("inert", !past);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
})();

// Keep our floating buttons above anything a host injects later (e.g. Netlify's toolbar):
// fixed elements on the same top layer stack in page order, so ours must stay last in <body>.
(function () {
  const ours = () => document.querySelectorAll("#float-actions, .toast");
  const raise = () => ours().forEach((el) => { if (el.parentNode === document.body && document.body.lastElementChild !== el) document.body.appendChild(el); });
  new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.matches("#float-actions, .toast")))) raise();
  }).observe(document.body, { childList: true });
})();
