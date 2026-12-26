/* Invitation builder (admin). Plain JS, no build step. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/;

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "value") el.value = v;
      else if (k === "checked") el.checked = !!v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && c !== false && el.append(c instanceof Node ? c : document.createTextNode(c)));
    return el;
  }

  function toast(msg) {
    const t = $(".toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------------------------------------------------------------- API
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      credentials: "same-origin",
      ...opts,
      headers: { "x-wis": "1", ...(opts.body && !(opts.body instanceof Blob) ? { "content-type": "application/json" } : {}), ...(opts.headers || {}) },
    });
    let data = null;
    try { data = await res.json(); } catch {}
    if (res.status === 401) { showLogin(); throw new Error("Please sign in again."); }
    if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
    return data;
  }

  // ---------------------------------------------------------------- views
  const views = ["login", "app"];
  function show(view) { views.forEach((v) => ($(`#view-${v}`).hidden = v !== view)); }
  function showLogin() { show("login"); setTimeout(() => ($("#user").value ? $("#pw") : $("#user")).focus(), 50); }

  // ---------------------------------------------------------------- who is signed in
  let ME = null;
  const isAdmin = () => ME && ME.role === "admin";
  function setMe(user) {
    ME = user;
    document.body.classList.toggle("role-staff", !isAdmin());
    document.body.classList.toggle("role-admin", isAdmin());
    $("#who").textContent = user ? `${user.name}${isAdmin() ? "" : " · staff"}` : "";
    $$(".admin-opt").forEach((o) => { o.hidden = !isAdmin(); o.disabled = !isAdmin(); });
    if (!isAdmin()) { $("#f-status").value = ""; $("#f-sort").value = "updated"; }
  }

  // ---------------------------------------------------------------- money
  const CUR = (window.SITE && window.SITE.currency) || "";
  const money = (n) => `${CUR}${Math.round(n || 0).toLocaleString("en-IN")}`;
  $$(".cur").forEach((el) => (el.textContent = CUR || "amount"));
  let PRICES = {}, PACKAGES = [], OFFERS = [], STARTS = {};
  const defaultPrice = (tpl) => (typeof PRICES[tpl] === "number" ? PRICES[tpl] : null);
  // Admins get every offer (private, switched off, ended); staff only the public ones running today.
  async function loadPrices() {
    try {
      const d = await (await fetch(isAdmin() ? "/api/prices?all=1" : "/api/prices", { credentials: "same-origin", headers: { "x-wis": "1" } })).json();
      PRICES = d.prices || {}; PACKAGES = d.packages || []; OFFERS = d.offers || []; STARTS = d.starts || {};
    } catch { PRICES = {}; PACKAGES = []; OFFERS = []; STARTS = {}; }
  }

  // ---------------------------------------------------------------- discounts (same rules as netlify/lib/shared.mjs)
  const dayStart = (d) => Date.parse(`${d}T00:00:00+06:00`), dayEnd = (d) => Date.parse(`${d}T23:59:59+06:00`);
  const offerState = (o, now = Date.now()) =>
    !o.active ? "off" : o.starts && now < dayStart(o.starts) ? "soon" : o.ends && now > dayEnd(o.ends) ? "ended" : "live";
  const offerCovers = (o, tplId) => {
    const t = TEMPLATES.find((x) => x.id === tplId);
    return (!o.packages.length && !o.designs.length) || o.designs.includes(tplId) || (t && o.packages.includes(t.package || "wedding"));
  };
  const discountOff = (list, d) => {
    if (!d || !(list > 0)) return 0;
    const off = d.type === "percent" ? Math.round((list * d.value) / 100) : d.value;
    return Math.min(list, Math.max(0, off || 0));
  };
  const discountLabel = (d) => (d.type === "percent" ? `${d.value}% off` : `${money(d.value)} off`);
  const asDiscount = (o) => ({ offerId: o.id, name: o.name, type: o.type, value: o.value });
  function autoDiscount(tplId, list) {
    let best = null, bestOff = 0;
    for (const o of OFFERS) {
      if (!o.public || offerState(o) !== "live" || !offerCovers(o, tplId)) continue;
      const off = discountOff(list, o);
      if (off > bestOff) { best = o; bestOff = off; }
    }
    return best ? asDiscount(best) : null;
  }

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#login-error");
    err.textContent = "";
    const btn = e.submitter || $("#login-form .btn");
    btn.disabled = true;
    try {
      const res = await api("/api/login", { method: "POST", body: JSON.stringify({ username: $("#user").value, password: $("#pw").value }) });
      $("#pw").value = "";
      setMe(res.user);
      await loadPrices();
      show("app");
      route();
    } catch (ex) {
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
    }
  });
  $("#logout").addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST", headers: { "x-wis": "1" } });
    setMe(null);
    showLogin();
  });

  // ---------------------------------------------------------------- templates
  let TEMPLATES = [];
  let SHOWN = [];          // designs still on sale (templates.json without "hidden"); lookups use TEMPLATES so old invitations keep working
  let SONGS = [];         // our song library (templates.json "songs")
  const tplName = (id) => (TEMPLATES.find((t) => t.id === id) || {}).name || id;

  // ---------------------------------------------------------------- router
  window.addEventListener("hashchange", () => {
    if (dirty && !confirm("You have unsaved changes. Leave without saving?")) {
      history.replaceState(null, "", lastHash);
      return;
    }
    dirty = false;
    route();
  });
  let lastHash = location.hash;
  const PAGES = ["dash", "list", "team", "prices", "reviews", "edit"];
  function showPage(name, tab) {
    PAGES.forEach((p) => ($(`#view-${p}`).hidden = p !== name));
    $$(".tabs a").forEach((a) => a.setAttribute("aria-current", a.dataset.tab === tab ? "page" : "false"));
  }
  function route() {
    lastHash = location.hash || "#/";
    let [, page, slug] = (location.hash || "#/").split("/");
    // Staff have no dashboard, team or prices: send them to their own list.
    if (!isAdmin() && (page === "" || page === undefined || page === "team" || page === "prices" || page === "reviews")) page = "cards";
    if (page === "new") { showPage("edit", "cards"); openEditor(null); }
    else if (page === "edit" && slug) { showPage("edit", "cards"); openEditor(decodeURIComponent(slug)); }
    else if (page === "cards") { showPage("list", "cards"); loadList(); }
    else if (page === "team") { showPage("team", "team"); loadTeam(); }
    else if (page === "prices") { showPage("prices", "prices"); loadPriceForm(); }
    else if (page === "reviews") { showPage("reviews", "reviews"); loadReviewForm(); }
    else { showPage("dash", "dash"); loadDash(); }
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- list
  // ---------------------------------------------------------------- link lifetime (24 months from first publish)
  const LINK_MONTHS = 24, SOON_DAYS = 30, DAY = 86400000;
  function addMonths(iso, n) {
    const d = new Date(iso), day = d.getUTCDate();
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
    d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
    return d.toISOString();
  }
  const longDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
  /** { state: "draft" | "active" | "soon" | "expired", days, text, short } for any invite or summary. */
  function expiry(inv) {
    if (!inv.expiresAt) return { state: "draft", days: Infinity, text: "The 24 months start when it's first published", short: "Not started" };
    const ms = Date.parse(inv.expiresAt) - Date.now();
    const days = Math.ceil(ms / DAY);
    const date = longDate(inv.expiresAt);
    if (ms <= 0) {
      const ago = Math.max(0, Math.floor(-ms / DAY));
      return { state: "expired", days, text: `Link ended on ${date}${ago ? ` (${ago} day${ago === 1 ? "" : "s"} ago)` : ""}`, short: "Link ended" };
    }
    const left = `${days} day${days === 1 ? "" : "s"} left`;
    return days <= SOON_DAYS
      ? { state: "soon", days, text: `Link ends on ${date}, ${left}`, short: left }
      : { state: "active", days, text: `Link open until ${date} (${left})`, short: `Until ${date}` };
  }
  /** The next expiry when extending: 24 months on from today or from the current end, whichever is later. */
  const extendedExpiry = (inv) => addMonths(new Date(Math.max(Date.now(), Date.parse(inv.expiresAt || "") || 0)).toISOString(), LINK_MONTHS);

  async function quickExtend(inv, btn) {
    btn.disabled = true;
    try {
      const full = await api(`/api/invites/${inv.slug}`);
      full.expiresAt = extendedExpiry(full);
      const saved = await api(`/api/invites/${inv.slug}`, { method: "PUT", body: JSON.stringify(full) });
      inv.expiresAt = saved.expiresAt;
      toast(`${inv.title}: link open until ${longDate(saved.expiresAt)}`);
    } catch (ex) { toast(ex.message); btn.disabled = false; }
  }

  const fmtDate = (iso) => {
    if (!iso) return "No date";
    const [y, m, d] = iso.split("-").map(Number);
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
  };
  const linkFor = (slug) => `${location.origin}/i/${slug}`;
  // The customer's read-only replies page. The key sits after "#", so it never reaches a server log.
  const repliesLinkFor = (slug, key) => `${location.origin}/replies/#${slug}.${key}`;

  let INVITES = [];
  async function fetchInvites() { INVITES = (await api("/api/invites")).invites; return INVITES; }

  async function loadList() {
    const box = $("#invite-list");
    $("#list-title").textContent = isAdmin() ? "All invitations" : "My invitations";
    box.replaceChildren(h("p", { class: "muted" }, "Loading…"));
    try {
      await fetchInvites();
      const by = $("#f-by"), keep = by.value;
      const people = new Map(INVITES.map((i) => [i.createdBy, i.createdByName]));
      by.replaceChildren(h("option", { value: "" }, "Everyone"), ...[...people].map(([u, n]) => h("option", { value: u }, n)));
      by.value = people.has(keep) ? keep : "";
      renderList();
    } catch (ex) {
      box.replaceChildren(h("p", { class: "form-error" }, ex.message));
    }
  }
  ["#q", "#f-by", "#f-status", "#f-sort"].forEach((id) => $(id).addEventListener("input", renderList));

  function renderList() {
    const box = $("#invite-list");
    if (!INVITES.length) {
      box.replaceChildren(h("div", { class: "empty" },
        h("h2", null, "No invitations yet"),
        h("p", null, "When a customer chooses a design, create their invitation here. It goes live the moment you save."),
        h("a", { class: "btn", href: "#/new" }, "Create the first invitation")));
      $("#list-sum").textContent = "";
      return;
    }
    const q = $("#q").value.trim().toLowerCase(), by = $("#f-by").value, st = $("#f-status").value, sort = $("#f-sort").value;
    let list = INVITES.filter((i) =>
      (!q || (i.title || "").toLowerCase().includes(q) || i.slug.includes(q)) &&
      (!by || i.createdBy === by) &&
      (!st || (st === "live" && i.published) || (st === "draft" && !i.published) || (st === "paid" && i.paid) || (st === "unpaid" && !i.paid && i.price > 0) ||
       (st === "soon" && expiry(i).state === "soon") || (st === "expired" && expiry(i).state === "expired")));
    const cmp = {
      updated: (a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""),
      created: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
      date: (a, b) => (a.date || "9999").localeCompare(b.date || "9999"),
      price: (a, b) => (b.price || 0) - (a.price || 0),
      expires: (a, b) => (Date.parse(a.expiresAt || "") || Infinity) - (Date.parse(b.expiresAt || "") || Infinity),
    }[sort];
    list = list.slice().sort(cmp);
    const total = list.reduce((n, i) => n + (i.price || 0), 0);
    $("#list-sum").textContent = `${list.length} of ${INVITES.length} invitation${INVITES.length === 1 ? "" : "s"}` + (isAdmin() ? ` · ${money(total)} total` : "");
    if (!list.length) { box.replaceChildren(h("p", { class: "muted" }, "Nothing matches these filters.")); return; }
    box.replaceChildren(...list.map(row));
  }

  function row(inv) {
    const meta = [fmtDate(inv.date), tplName(inv.template)];
    if (isAdmin()) meta.push(`by ${inv.createdByName}`);
    return h("article", { class: "inv-row" },
      h("div", { class: "inv-main" },
        h("a", { class: "inv-title", href: `#/edit/${inv.slug}` }, inv.title || inv.slug),
        h("p", { class: "inv-meta" }, meta.join(" · ")),
        h("p", { class: "inv-link" }, `/i/${inv.slug}`),
        h("p", { class: `inv-exp exp-${expiry(inv).state}` }, expiry(inv).text,
          isAdmin() && ["soon", "expired"].includes(expiry(inv).state)
            ? h("button", { type: "button", class: "btn-text small", onclick: async (e) => { await quickExtend(inv, e.currentTarget); renderList(); } }, "Extend 24 months")
            : null)
      ),
      h("div", { class: "inv-money" },
        h("b", null, money(inv.price)),
        inv.listPrice > inv.price
          ? h("small", { class: "disc-note", title: inv.discountName || "Discount" }, h("s", null, money(inv.listPrice)), ` ${inv.discountName || "Discount"}`)
          : null,
        isAdmin() && inv.price > 0
          ? h("button", { type: "button", class: `pill ${inv.paid ? "paid" : "due"}`, title: inv.paid ? "Mark as not paid" : "Mark as paid", onclick: (e) => togglePaid(inv, e.currentTarget) }, inv.paid ? "Paid" : "Due")
          : null
      ),
      h("span", { class: `pill ${inv.published ? "live" : "draft"}` }, inv.published ? "Live" : "Draft"),
      h("div", { class: "inv-actions" },
        h("button", { class: "btn-text", type: "button", onclick: () => copyText(linkFor(inv.slug), "Link copied") }, "Copy link"),
        h("a", { class: "btn-text", href: `/i/${inv.slug}`, target: "_blank", rel: "noopener" }, "Open"),
        h("a", { class: "btn btn-small btn-line", href: `#/edit/${inv.slug}` }, "Edit")
      )
    );
  }

  async function togglePaid(inv, btn) {
    btn.disabled = true;
    try {
      const full = await api(`/api/invites/${inv.slug}`);
      full.paid = !full.paid;
      const saved = await api(`/api/invites/${inv.slug}`, { method: "PUT", body: JSON.stringify(full) });
      inv.paid = saved.paid;
      toast(saved.paid ? `${inv.title}: marked paid` : `${inv.title}: marked due`);
      renderList();
    } catch (ex) { toast(ex.message); btn.disabled = false; }
  }

  async function copyText(text, msg) {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = h("textarea"); ta.value = text; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    toast(msg);
  }

  // ---------------------------------------------------------------- editor state
  let state = null;       // invite being edited
  let isNew = true;
  let dirty = false;
  let loadedCover = "";   // cover src at load time (to know when to rebuild the link-preview image)
  const pending = new Map(); // blob: URL -> File (not yet uploaded)
  let pendingSong = null, pendingEmblem = null;
  let songTouched = false; // a new invitation follows its design's song until someone picks one

  // ---------------------------------------------------------------- song library
  const isLibrarySong = (src) => SONGS.some((x) => x.src === src);
  const designSong = (id) => {
    const t = TEMPLATES.find((x) => x.id === id) || {};
    return SONGS.find((x) => x.id === t.song) || SONGS[0] || null;
  };
  function renderSongs() {
    const sel = $("#f-libsong");
    const rec = designSong(state.template);
    const opt = (x, label) => h("option", { value: x.src }, label || `${x.title} (${x.by})`);
    const moods = [...new Set(SONGS.map((x) => x.mood))];
    sel.replaceChildren(
      ...(rec ? [h("optgroup", { label: "Suggested for this design" }, opt(rec, `★ ${rec.title} (${rec.by})`))] : []),
      ...moods.map((m) => h("optgroup", { label: m }, ...SONGS.filter((x) => x.mood === m && x !== rec).map((x) => opt(x)))));
    if (isLibrarySong(state.music.src)) sel.value = state.music.src;
    const listen = $("#lib-listen");
    if (listen.getAttribute("src") !== sel.value) { listen.pause(); listen.setAttribute("src", sel.value); }
  }

  const blank = () => ({
    template: (TEMPLATES[0] && TEMPLATES[0].id) || "royal-velvet",
    published: true, lang: "en", emblem: "bismillah", emblemSrc: "", palette: "",
    couple: { groom: { name: "", parents: "" }, bride: { name: "", parents: "" }, brideFirst: false },
    inviteLine: "", closingLine: "", notes: "",
    wedding: { title: "", date: "", time: "", tz: "+06:00", venue: "", address: "", mapsUrl: "" },
    events: [], reception: { enabled: false, date: "", time: "", place: "", dress: "", note: "" },
    photos: [], coverIndex: 0, music: { type: "none", src: "", youtube: "" }, ogImage: "", slug: "",
    price: null, listPrice: null, discount: null, paid: false, expiresAt: null,
    celebrant: { name: "", age: null, line: "" }, letter: "", wishes: "",
    rsvp: { enabled: false, deadline: "", maxGuests: 6, askEvents: false },
  });

  const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  const setPath = (obj, path, val) => {
    const keys = path.split(".");
    const last = keys.pop();
    const target = keys.reduce((o, k) => (o[k] = o[k] || {}), obj);
    target[last] = val;
  };

  async function openEditor(slug) {
    isNew = !slug;
    pending.clear(); pendingSong = null; pendingEmblem = null;
    $("#share").hidden = true;
    $("#save-status").textContent = "";
    priceTouched = false;
    $("#f-price").value = "";
    songTouched = !isNew;
    if (isNew) {
      state = blank(); followDesignPrice();
      const song = designSong(state.template);
      if (song) state.music = { type: "library", src: song.src, youtube: "" };
    }
    else {
      $("#edit-title").textContent = "Loading…";
      try {
        state = Object.assign(blank(), await api(`/api/invites/${encodeURIComponent(slug)}`)); state.wishes = wishesToText(state.wishes);
        if (typeof state.listPrice !== "number") state.listPrice = state.price; // made before discounts existed
      }
      catch (ex) { toast(ex.message); location.hash = "#/cards"; return; }
      showShare();
    }
    loadedCover = coverSrc();
    $("#edit-title").textContent = isNew ? "New invitation" : titleOf();
    $("#danger").hidden = isNew || !isAdmin();
    syncPrice();
    renderExpiry();
    $("#made-by").textContent = !isNew && state.createdByName ? `Made by ${state.createdByName}${state.createdAt ? ` on ${fmtDate(state.createdAt.slice(0, 10))}` : ""}.` : "";
    const slugInput = $("#f-slug");
    slugInput.readOnly = !isNew;
    $("#slug-hint").textContent = isNew ? "Lowercase letters, numbers and dashes. This can't be changed after the first save." : "The link name is fixed. Create a new invitation to use a different one.";
    fillForm();
    renderTemplates(); renderEvents(); renderPhotos(); syncConditional(); applyOccasion();
    $("#song-name").textContent = state.music.type === "mp3" && state.music.src ? "A song is uploaded. Choose a new file to replace it." : "";
    renderSongs();
    setFrame(true);
    loadReplies();
    dirty = false;
  }

  // ---------------------------------------------------------------- RSVP replies
  let REPLIES = [];
  // The link the customer keeps to see their replies. The server makes the key on the first save with RSVP on.
  function renderRepliesLink() {
    const box = $("#replies-link");
    const on = !isNew && state.rsvp.enabled;
    box.hidden = !on && !(state.repliesKey && !isNew);
    if (box.hidden) return;
    if (state.resetRepliesKey) {
      box.replaceChildren(h("p", { class: "hint" }, "A new replies link will be made when you save. The old one stops working then."),
        h("button", { type: "button", class: "btn-text small", onclick: () => { delete state.resetRepliesKey; renderRepliesLink(); } }, "Keep the current link"));
      return;
    }
    if (!state.repliesKey) {
      box.replaceChildren(h("p", { class: "hint" }, "Save to make a private link where the customer can see their guests' replies."));
      return;
    }
    const url = repliesLinkFor(state.slug, state.repliesKey);
    box.replaceChildren(
      h("h3", null, "Replies link for the customer"),
      h("p", { class: "hint" }, "Send this to the family, not to guests. Anyone with it can read the replies, but nobody can change them."),
      h("p", { class: "share-link" }, h("a", { href: url, target: "_blank", rel: "noopener" }, url.replace(/^https?:\/\//, ""))),
      h("div", { class: "rl-tools" },
        h("button", { type: "button", class: "btn btn-small", onclick: () => copyText(url, "Replies link copied") }, "Copy link"),
        h("a", { class: "btn btn-small btn-line", target: "_blank", rel: "noopener",
          href: `https://wa.me/?text=${encodeURIComponent(`See who's coming to ${titleOf()}. Replies update as guests answer:
${url}`)}` }, "Send on WhatsApp"),
        h("button", { type: "button", class: "btn-text small", onclick: () => {
          if (!confirm("Make a new replies link? The old link stops working once you save.")) return;
          state.resetRepliesKey = true; markDirty(); renderRepliesLink();
        } }, "Make a new link")));
  }

  async function loadReplies() {
    renderRepliesLink();
    const box = $("#rsvp-replies");
    box.hidden = isNew;
    if (isNew) return;
    const slug = state.slug;
    box.replaceChildren(h("p", { class: "muted small" }, "Loading replies…"));
    try {
      REPLIES = (await api(`/api/rsvp/${encodeURIComponent(slug)}`)).replies || [];
      if (state.slug === slug) renderReplies();
    } catch (ex) { box.replaceChildren(h("p", { class: "muted small" }, `Couldn't load replies: ${ex.message}`)); }
  }

  function renderReplies() {
    const box = $("#rsvp-replies");
    const yes = REPLIES.filter((r) => r.attending === "yes"), no = REPLIES.filter((r) => r.attending === "no");
    const people = yes.reduce((n, r) => n + (r.guests || 0), 0);
    const head = h("div", { class: "rr-head" },
      h("h3", null, "Guest replies"),
      h("button", { type: "button", class: "btn-text small", onclick: loadReplies }, "Refresh"),
      REPLIES.length ? h("button", { type: "button", class: "btn btn-small btn-line", onclick: downloadCsv }, "Download CSV") : null);
    if (!REPLIES.length) {
      box.replaceChildren(head, h("p", { class: "muted small" }, state.rsvp.enabled ? "No replies yet. They appear here as guests answer." : "No replies. Turn on RSVP and save to add the reply form."));
      return;
    }
    // Head count per event (only from guests who ticked events).
    const perEvent = new Map();
    yes.forEach((r) => (r.events || []).forEach((e) => perEvent.set(e, (perEvent.get(e) || 0) + (r.guests || 0))));
    box.replaceChildren(head,
      h("div", { class: "rr-tiles" },
        h("div", { class: "rr-tile yes" }, h("b", null, String(people)), h("span", null, `people coming (${yes.length} ${yes.length === 1 ? "reply" : "replies"})`)),
        h("div", { class: "rr-tile no" }, h("b", null, String(no.length)), h("span", null, no.length === 1 ? "can't come" : "can't come")),
        ...[...perEvent].map(([e, n]) => h("div", { class: "rr-tile" }, h("b", null, String(n)), h("span", null, e)))),
      h("div", { class: "rr-list" }, REPLIES.map((r) =>
        h("div", { class: `rr-row ${r.attending}` },
          h("div", { class: "rr-main" },
            h("b", null, r.name),
            h("span", { class: `rr-badge ${r.attending}` }, r.attending === "yes" ? `Coming · ${r.guests}` : "Can't come"),
            r.phone ? h("a", { class: "small", href: `tel:${r.phone.replace(/[^\d+]/g, "")}` }, r.phone) : null,
            h("span", { class: "muted small" }, fmtDate((r.updatedAt || "").slice(0, 10)))),
          r.events && r.events.length ? h("p", { class: "small muted rr-events" }, r.events.join(" · ")) : null,
          r.message ? h("p", { class: "rr-msg" }, r.message) : null,
          h("button", { type: "button", class: "btn-text small danger-btn", "aria-label": `Remove the reply from ${r.name}`, onclick: () => removeReply(r) }, "Remove")))));
  }

  async function removeReply(r) {
    if (!confirm(`Remove the reply from ${r.name}? This can't be undone.`)) return;
    try {
      await api(`/api/rsvp/${encodeURIComponent(state.slug)}/${r.id}`, { method: "DELETE" });
      REPLIES = REPLIES.filter((x) => x.id !== r.id);
      renderReplies();
      toast("Reply removed");
    } catch (ex) { toast(ex.message); }
  }

  function downloadCsv() {
    // Cells starting with = + - @ are prefixed so spreadsheet apps don't run them as formulas.
    const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const rows = [["Name", "Coming", "People", "Events", "Phone", "Message", "Replied"],
      ...REPLIES.map((r) => [r.name, r.attending === "yes" ? "Yes" : "No", r.guests || 0, (r.events || []).join("; "), r.phone, r.message, (r.updatedAt || "").slice(0, 16).replace("T", " ")])];
    const blob = new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = h("a", { href: URL.createObjectURL(blob), download: `rsvp-${state.slug}.csv` });
    document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------------------------------------------------------------- occasions
  // A design's package decides the form: a couple (wedding, anniversary) or one person (birthday).
  const occasion = () => ((TEMPLATES.find((t) => t.id === state.template) || {}).package) || "wedding";
  const FORM = {
    wedding: { couple: "Couple", g: "Groom's name", b: "Bride's name", main: "Main ceremony", wtitle: "Name of the ceremony", wph: "Nikah, Biye, Wedding…", closing: "Family sign-off", closingPh: "With duas, the Rahman & Karim families" },
    anniversary: { couple: "Husband and wife", g: "Husband's name", b: "Wife's name", main: "Main celebration", wtitle: "Name of the celebration", wph: "Silver anniversary, 10 years together…", closing: "Sign-off", closingPh: "With love, Tania, Rafi and the whole family" },
    birthday: { main: "The party", wtitle: "Name of the party", wph: "Ayra's 5th birthday party", closing: "Sign-off (also signs the letter)", closingPh: "Love, Ammu and Abbu" },
  };
  function applyOccasion() {
    const occ = occasion(), f = FORM[occ] || FORM.wedding;
    $("#fs-couple").hidden = occ === "birthday";
    $("#fs-celebrant").hidden = $("#fs-letter").hidden = occ !== "birthday";
    $("#fs-reception").hidden = occ === "birthday";
    $$(".wedding-only").forEach((el) => (el.hidden = occ !== "wedding"));
    $("#lbl-bridefirst").hidden = occ !== "wedding";
    if (f.couple) { $("#lg-couple").textContent = f.couple; $("#lbl-gname").textContent = f.g; $("#lbl-bname").textContent = f.b; }
    $("#lg-main").textContent = f.main;
    $("#lbl-wtitle").textContent = f.wtitle;
    $("#f-wtitle").placeholder = f.wph;
    $("#lbl-closing").textContent = f.closing;
    $("#f-closing").placeholder = f.closingPh;
    renderPresets();
  }
  /** Wishes travel as a list; the form edits them as "Name: message" lines. */
  const wishesToText = (w) => (Array.isArray(w) ? w.map((x) => (x.from ? `${x.from}: ${x.text}` : x.text)).join("\n") : w || "");

  const titleOf = () => {
    if (occasion() === "birthday") {
      const c = state.celebrant || {};
      return [c.name, c.age ? `turns ${c.age}` : ""].filter(Boolean).join(" ") || "Untitled";
    }
    const g = state.couple.groom.name, b = state.couple.bride.name;
    return (state.couple.brideFirst ? [b, g] : [g, b]).filter(Boolean).join(" & ") || "Untitled";
  };
  const coverSrc = () => (state.photos[state.coverIndex] || state.photos[0] || {}).src || "";

  function fillForm() {
    $$("#edit-form [name]").forEach((el) => {
      const v = getPath(state, el.name);
      if (el.type === "checkbox") el.checked = !!v;
      else if (el.type === "radio") el.checked = el.value === v;
      else el.value = v ?? "";
    });
    const prev = $("#emblem-prev");
    prev.hidden = !state.emblemSrc;
    if (state.emblemSrc) prev.src = state.emblemSrc;
  }

  // Price: new invitations take the design's price, less the best public offer running today.
  // Only admins can change the price or the discount; the server enforces this too.
  let priceTouched = false;
  function followDesignPrice() {
    state.listPrice = defaultPrice(state.template);
    state.discount = autoDiscount(state.template, state.listPrice);
    $("#f-price").value = state.listPrice ?? "";
  }
  function syncPrice() {
    const input = $("#f-price");
    input.readOnly = !isAdmin();
    if (input.value === "" && typeof state.listPrice === "number") input.value = state.listPrice;
    const def = defaultPrice(state.template);
    $("#price-hint").textContent = isAdmin()
      ? (def === null ? "No default price set for this design (see Prices)." : `Default for ${tplName(state.template)}: ${money(def)}${packOf(state.template) ? ` (${packOf(state.template).tag} package${packOf(state.template).advance ? `, ${money(packOf(state.template).advance)} advance` : ""})` : ""}. Change it for extras.`)
      : (isNew ? "Set automatically from the design. Only an admin can change it." : "Only an admin can change the price.");
    renderDiscount();
  }

  // The discount picker: none, one of the admin's offers, or a custom one for this invitation only.
  function renderDiscount() {
    const sel = $("#f-discount"), d = state.discount;
    const opts = [h("option", { value: "" }, "No discount")];
    const listed = OFFERS.filter((o) => isAdmin() || o.id === d?.offerId);
    for (const o of listed) {
      const st = offerState(o);
      const notes = [o.public ? null : "private", st === "live" ? null : { off: "switched off", soon: "not started", ended: "ended" }[st], offerCovers(o, state.template) ? null : "not for this design"].filter(Boolean);
      opts.push(h("option", { value: `o:${o.id}` }, `${o.name} · ${discountLabel(o)}${notes.length ? ` (${notes.join(", ")})` : ""}`));
    }
    // A saved discount whose offer was deleted or edited since: keep showing it as it was given.
    const savedOffer = d && d.offerId && OFFERS.find((o) => o.id === d.offerId);
    const sameAsOffer = savedOffer && savedOffer.type === d.type && savedOffer.value === d.value;
    if (d && d.offerId && !sameAsOffer) opts.push(h("option", { value: "saved" }, `${d.name} · ${discountLabel(d)} (as given)`));
    opts.push(h("option", { value: "custom" }, "Custom discount…"));
    sel.replaceChildren(...opts);
    sel.value = !d ? "" : !d.offerId ? "custom" : sameAsOffer ? `o:${d.offerId}` : "saved";
    sel.disabled = !isAdmin();

    const custom = sel.value === "custom";
    $("#disc-custom").hidden = !custom;
    if (custom) {
      $("#f-disc-type").value = d?.type || "percent";
      if (document.activeElement !== $("#f-disc-value")) $("#f-disc-value").value = d?.value ?? "";
      if (document.activeElement !== $("#f-disc-name")) $("#f-disc-name").value = d?.name && d.name !== "Discount" ? d.name : "";
    }
    $$("#disc-custom input, #disc-custom select").forEach((el) => (el.disabled = !isAdmin()));
    $("#discount-hint").textContent = isAdmin()
      ? (OFFERS.length ? "Pick an offer, or Custom for a one-off discount." : "Set up offers under Prices, or use Custom for a one-off discount.")
      : (d ? "Applied automatically from a running offer." : "Only an admin can give a discount.");
    renderPayTotal();
  }
  function renderPayTotal() {
    const list = state.listPrice || 0, off = discountOff(list, state.discount);
    state.price = list - off;
    $("#pay-total").replaceChildren(
      h("span", { class: "muted" }, "Customer pays "),
      h("b", null, money(state.price)),
      off ? h("span", { class: "muted" }, " ", h("s", null, money(list)), ` · ${money(off)} off${state.discount.name ? ` (${state.discount.name})` : ""}`) : null);
  }
  $("#f-discount").addEventListener("change", (e) => {
    const v = e.target.value;
    if (v === "") state.discount = null;
    else if (v.startsWith("o:")) { const o = OFFERS.find((x) => x.id === v.slice(2)); state.discount = o ? asDiscount(o) : null; }
    else if (v === "custom") state.discount = { offerId: null, name: "", type: state.discount?.type || "percent", value: null };
    priceTouched = true;
    renderDiscount(); markDirty();
    if (v === "custom") $("#f-disc-value").focus();
  });
  ["#f-disc-type", "#f-disc-value", "#f-disc-name"].forEach((sel) => $(sel).addEventListener("input", () => {
    const type = $("#f-disc-type").value, raw = $("#f-disc-value").value;
    let value = raw === "" ? null : Math.round(Number(raw));
    if (type === "percent" && value != null) value = Math.min(100, Math.max(1, value));
    state.discount = { offerId: null, name: $("#f-disc-name").value.trim(), type, value };
    priceTouched = true;
    renderPayTotal(); markDirty();
  }));

  function syncConditional() {
    $("#emblem-upload").hidden = state.emblem !== "custom";
    $("#music-mp3").hidden = state.music.type !== "mp3";
    $("#music-lib").hidden = state.music.type !== "library";
    $("#music-yt").hidden = state.music.type !== "youtube";
    $("#reception-fields").classList.toggle("off", !state.reception.enabled);
    $("#rsvp-fields").classList.toggle("off", !state.rsvp.enabled);
    renderRepliesLink();
  }

  // generic inputs
  $("#edit-form").addEventListener("input", onField);
  $("#edit-form").addEventListener("change", onField);
  let slugTouched = false;
  function onField(e) {
    const el = e.target;
    if (!el.name || el.closest(".events, .photos")) return;
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (el.type === "radio" && !el.checked) return;
    if (el.name === "slug") { v = slugify(v, true); if (e.type === "change") el.value = v; slugTouched = true; }
    if (el.name === "listPrice") { priceTouched = true; v = el.value === "" ? null : Number(el.value); }
    if (el.name === "celebrant.age") v = el.value === "" ? null : Number(el.value);
    if (el.name === "rsvp.maxGuests") v = Math.max(1, Math.min(20, Math.round(Number(el.value)) || 1));
    setPath(state, el.name, v);
    if (el.name === "music.type") {
      // Library songs and uploads share music.src; don't carry one over into the other.
      if (v === "library" && !isLibrarySong(state.music.src)) state.music.src = (designSong(state.template) || {}).src || "";
      if (v === "mp3" && isLibrarySong(state.music.src)) state.music.src = "";
      songTouched = true;
      renderSongs();
    }
    if (el.name === "music.src") { songTouched = true; renderSongs(); }
    if (el.name === "listPrice") renderPayTotal();
    if (isNew && !slugTouched && (el.name.startsWith("couple.") || el.name.startsWith("celebrant."))) autoSlug();
    syncConditional();
    if (el.name === "published") renderExpiry();
    markDirty();
  }

  function slugify(s, keepTrailing) {
    let out = String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, "-and-")
      .replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-/, "");
    if (!keepTrailing) out = out.replace(/-$/, "");
    return out.slice(0, 60);
  }
  function autoSlug() {
    let s;
    if (occasion() === "birthday") {
      const n = slugify(state.celebrant.name || "");
      s = n ? (state.celebrant.age ? `${n}-turns-${state.celebrant.age}` : `${n}-birthday`) : "";
    } else {
      const g = slugify(state.couple.groom.name), b = slugify(state.couple.bride.name);
      const [a, c] = state.couple.brideFirst ? [b, g] : [g, b];
      s = occasion() === "anniversary"
        ? (a && c ? `${a}-and-${c}-anniversary` : a || c || "")
        : (a && c ? `${a}-weds-${c}` : a || c || "");
    }
    state.slug = s;
    $("#f-slug").value = s;
  }

  function markDirty() {
    dirty = true;
    $("#save-status").textContent = "Unsaved changes";
    schedulePreview();
  }
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  // ---------------------------------------------------------------- templates picker
  // With a big catalogue only the best matches are shown; the selected design always stays visible.
  const PICK_LIMIT = 24;
  const tplText = (t) => [t.name, t.code, t.category, ...(t.ceremonies || []), t.package].join(" ").toLowerCase();
  $("#tpl-search").addEventListener("input", () => renderTemplates());
  function renderTemplates() {
    const words = $("#tpl-search").value.toLowerCase().split(/\s+/).filter(Boolean);
    const match = SHOWN.filter((t) => words.every((w) => tplText(t).includes(w)));
    let list = match.slice(0, PICK_LIMIT);
    const sel = TEMPLATES.find((t) => t.id === state.template);
    if (sel && !list.includes(sel)) list = [sel, ...list.slice(0, PICK_LIMIT - 1)];
    $("#tpl-count").textContent = SHOWN.length > PICK_LIMIT || words.length
      ? (match.length > PICK_LIMIT ? `Showing ${PICK_LIMIT} of ${match.length}. Search to narrow down.` : `${match.length} of ${SHOWN.length} designs`)
      : "";
    $(".pick-tools").hidden = SHOWN.length <= 6;
    $("#template-pick").replaceChildren(...list.map((t) =>
      h("label", { class: "tp" },
        h("input", { type: "radio", name: "template", value: t.id, checked: state.template === t.id, onchange: () => {
          state.template = t.id;
          state.palette = ""; // palettes belong to a design
          // A new invitation follows its design's price until an admin types one.
          if (isNew && !priceTouched) followDesignPrice();
          // ...and its design's song, until someone picks music themselves.
          if (!songTouched && state.music.type === "library") state.music.src = (designSong(t.id) || {}).src || state.music.src;
          renderSongs();
          renderPalettes(); syncPrice(); applyOccasion(); if (isNew && !slugTouched) autoSlug(); markDirty(); setFrame(true);
        } }),
        h("img", { src: `/assets/thumbs/${t.id}-intro.webp`, alt: "", loading: "lazy", decoding: "async" }),
        h("span", null, t.name, h("small", null, t.code))
      )));
    renderPalettes();
  }

  // ---------------------------------------------------------------- colours (palettes of the chosen design)
  function renderPalettes() {
    const t = TEMPLATES.find((x) => x.id === state.template);
    const pals = (t && t.palettes) || [];
    $("#palette-field").hidden = pals.length < 2;
    if (!pals.some((p) => p.shift && p.id === state.palette)) state.palette = "";
    $("#palette-pick").replaceChildren(...pals.map((p) => {
      const id = p.shift ? p.id : "";
      return h("label", { class: "pp" },
        h("input", { type: "radio", name: "palette", value: id, checked: state.palette === id }),
        h("span", { class: "pp-sw", "aria-hidden": "true" }, p.colors.slice(0, 3).map((c) => h("i", { style: `background:${c}` }))),
        p.name);
    }));
  }

  // ---------------------------------------------------------------- events
  const ICONS = [["nikah", "Nikah / Aqd"], ["rings", "Rings / Biye"], ["haldi", "Gaye Holud"], ["mehendi", "Mehendi"], ["reception", "Walima / reception"]];
  const PRESETS_BY = {
    birthday: [
      { label: "Party", name: "Birthday party", icon: "reception", color: "#ff7a59", color2: "#ffc94d", dress: "Something colourful" },
      { label: "Cake cutting", name: "Cake cutting", icon: "rings", color: "#3d1f4a", color2: "#f49ac1", dress: "" },
      { label: "Dinner", name: "Family dinner", icon: "reception", color: "#22304a", color2: "", dress: "" },
      { label: "Milad", name: "Milad", icon: "nikah", color: "#0f4c3a", color2: "", dress: "" },
      { label: "Other event", name: "", icon: "rings", color: "#0f4c3a", color2: "", dress: "" },
    ],
    anniversary: [
      { label: "Dinner", name: "Anniversary dinner", icon: "reception", color: "#22304a", color2: "#e59a9a", dress: "Formal" },
      { label: "Milad", name: "Milad & lunch", icon: "nikah", color: "#7c9478", color2: "", dress: "" },
      { label: "Family lunch", name: "Family lunch", icon: "reception", color: "#8a2a3d", color2: "", dress: "" },
      { label: "Other event", name: "", icon: "rings", color: "#0f4c3a", color2: "", dress: "" },
    ],
  };
  const PRESETS = [
    { label: "Mehendi", name: "Mehendi Night", icon: "mehendi", color: "#4f7a3a", color2: "", dress: "Green" },
    { label: "Gaye Holud", name: "Gaye Holud", icon: "haldi", color: "#e0a100", color2: "", dress: "Yellow" },
    { label: "Aqd / Nikah", name: "Nikah", icon: "nikah", color: "#0f4c3a", color2: "#d8c58a", dress: "White & gold" },
    { label: "Biye", name: "Biye", icon: "rings", color: "#9e1b2c", color2: "#d4a62a", dress: "Festive" },
    { label: "Walima", name: "Walima", icon: "reception", color: "#0d3b30", color2: "#c9a34e", dress: "Formal" },
    { label: "Bou Bhat", name: "Bou Bhat", icon: "reception", color: "#8a2a3d", color2: "#d4a62a", dress: "Festive" },
    { label: "Other event", name: "", icon: "rings", color: "#0f4c3a", color2: "", dress: "" },
  ];
  function renderPresets() {
  $("#event-presets").replaceChildren(...(PRESETS_BY[occasion()] || PRESETS).map((p) =>
    h("button", { type: "button", class: "preset", onclick: () => {
      if (state.events.length >= 12) return toast("You can add up to 12 events.");
      state.events.push({ name: p.name, icon: p.icon, color: p.color, color2: p.color2, dress: p.dress, date: state.wedding.date || "", time: "", place: "" });
      renderEvents(); markDirty();
      const rows = $$(".ev"); rows[rows.length - 1].querySelector("input").focus();
    } }, `+ ${p.label}`)));
  }

  function renderEvents() {
    const box = $("#events");
    box.replaceChildren(...state.events.map((ev, i) => {
      const upd = (key) => (e) => { ev[key] = e.target.value; markDirty(); };
      const id = (k) => `ev-${i}-${k}`;
      return h("div", { class: "ev" },
        h("div", { class: "ev-head" },
          h("span", { class: "ev-swatch", style: `background:${ev.color2 ? `linear-gradient(135deg,${ev.color} 50%,${ev.color2} 50%)` : ev.color}` }),
          h("b", null, ev.name || `Event ${i + 1}`),
          h("div", { class: "ev-tools" },
            h("button", { type: "button", class: "icon-btn", "aria-label": "Move up", disabled: i === 0, onclick: () => move(state.events, i, -1, renderEvents) }, "↑"),
            h("button", { type: "button", class: "icon-btn", "aria-label": "Move down", disabled: i === state.events.length - 1, onclick: () => move(state.events, i, 1, renderEvents) }, "↓"),
            h("button", { type: "button", class: "icon-btn del", "aria-label": `Remove ${ev.name || "event"}`, onclick: () => { state.events.splice(i, 1); renderEvents(); markDirty(); } }, "✕")
          )
        ),
        h("div", { class: "grid3" },
          h("div", { class: "field" }, h("label", { for: id("n") }, "Name"), h("input", { id: id("n"), value: ev.name, maxlength: "60", oninput: (e) => { ev.name = e.target.value; markDirty(); e.target.closest(".ev").querySelector("b").textContent = ev.name || `Event ${i + 1}`; } })),
          h("div", { class: "field" }, h("label", { for: id("d") }, "Date"), h("input", { id: id("d"), type: "date", value: ev.date, onchange: upd("date") })),
          h("div", { class: "field" }, h("label", { for: id("t") }, "Time"), h("input", { id: id("t"), type: "time", value: ev.time, onchange: upd("time") }))
        ),
        h("div", { class: "field" }, h("label", { for: id("p") }, "Place"), h("input", { id: id("p"), value: ev.place, maxlength: "200", oninput: upd("place") })),
        h("div", { class: "grid3" },
          h("div", { class: "field" }, h("label", { for: id("dr") }, "Dress code"), h("input", { id: id("dr"), value: ev.dress, maxlength: "80", oninput: upd("dress") })),
          h("div", { class: "field" }, h("label", { for: id("i") }, "Picture"), h("select", { id: id("i"), onchange: upd("icon") }, ICONS.map(([v, l]) => h("option", { value: v, selected: ev.icon === v }, l)))),
          h("div", { class: "field" }, h("span", { class: "label" }, "Colours"),
            h("div", { class: "colors" },
              h("input", { type: "color", value: ev.color, "aria-label": "Main colour", oninput: (e) => { ev.color = e.target.value; markDirty(); }, onchange: renderEvents }),
              h("input", { type: "color", value: ev.color2 || ev.color, "aria-label": "Second colour", oninput: (e) => { ev.color2 = e.target.value; markDirty(); }, onchange: renderEvents }),
              ev.color2 ? h("button", { type: "button", class: "btn-text small", onclick: () => { ev.color2 = ""; renderEvents(); markDirty(); } }, "One colour") : null
            ))
        )
      );
    }));
  }
  function move(arr, i, d, rerender) {
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    if (arr === state.photos) {
      if (state.coverIndex === i) state.coverIndex = j;
      else if (state.coverIndex === j) state.coverIndex = i;
    }
    rerender(); markDirty();
  }

  // ---------------------------------------------------------------- photos
  const photoInput = $("#f-photos");
  photoInput.addEventListener("change", () => { addPhotos(photoInput.files); photoInput.value = ""; });
  const drop = $("#photo-drop");
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => { e.preventDefault(); addPhotos(e.dataTransfer.files); });

  function addPhotos(files) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const room = 12 - state.photos.length;
    if (list.length > room) toast(`Only ${room} more photo${room === 1 ? "" : "s"} can be added (12 maximum).`);
    list.slice(0, room).forEach((f) => {
      const url = URL.createObjectURL(f);
      pending.set(url, f);
      state.photos.push({ src: url, caption: "" });
    });
    renderPhotos(); markDirty();
  }

  function renderPhotos() {
    $("#photos").replaceChildren(...state.photos.map((p, i) =>
      h("div", { class: `ph ${state.coverIndex === i ? "cover" : ""}` },
        h("img", { src: p.src, alt: "" }),
        h("label", { class: "ph-cover" }, h("input", { type: "radio", name: "cover-pick", checked: state.coverIndex === i, onchange: () => { state.coverIndex = i; renderPhotos(); markDirty(); } }), state.coverIndex === i ? "Cover photo" : "Make cover"),
        h("input", { class: "ph-cap", value: p.caption, maxlength: "100", placeholder: "Caption (optional)", "aria-label": `Caption for photo ${i + 1}`, oninput: (e) => { p.caption = e.target.value; markDirty(); } }),
        h("div", { class: "ph-tools" },
          h("button", { type: "button", class: "icon-btn", "aria-label": "Move left", disabled: i === 0, onclick: () => move(state.photos, i, -1, renderPhotos) }, "←"),
          h("button", { type: "button", class: "icon-btn", "aria-label": "Move right", disabled: i === state.photos.length - 1, onclick: () => move(state.photos, i, 1, renderPhotos) }, "→"),
          h("button", { type: "button", class: "icon-btn del", "aria-label": `Remove photo ${i + 1}`, onclick: () => {
            state.photos.splice(i, 1);
            if (state.coverIndex >= state.photos.length) state.coverIndex = 0;
            else if (state.coverIndex > i) state.coverIndex--;
            renderPhotos(); markDirty();
          } }, "✕")
        )
      )));
  }

  // ---------------------------------------------------------------- song & emblem files
  $("#f-song").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) { toast("That song is over 15 MB. Please use a smaller MP3."); e.target.value = ""; return; }
    pendingSong = f;
    state.music.src = URL.createObjectURL(f);
    $("#song-name").textContent = `${f.name} (${(f.size / 1048576).toFixed(1)} MB) will upload when you save.`;
    markDirty();
  });
  $("#f-emblem-file").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    pendingEmblem = f;
    state.emblemSrc = URL.createObjectURL(f);
    const prev = $("#emblem-prev"); prev.src = state.emblemSrc; prev.hidden = false;
    markDirty();
  });

  // ---------------------------------------------------------------- live preview
  const frame = $("#pv-frame");
  let previewReady = false, pvTimer = 0, skipIntro = true;
  function setFrame(skip) {
    skipIntro = skip;
    previewReady = false;
    frame.src = `/templates/${state.template}/?preview=1${skip ? "&open&nofx" : ""}`;
  }
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== "preview-ready") return;
    previewReady = true;
    sendPreview();
  });
  function sendPreview() {
    if (!previewReady || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: "invite-data", data: JSON.parse(JSON.stringify(state)) }, location.origin);
  }
  function schedulePreview() { clearTimeout(pvTimer); pvTimer = setTimeout(sendPreview, 250); }
  $("#replay").addEventListener("click", () => setFrame(false));
  $("#preview-toggle").addEventListener("click", () => { $("#preview").classList.add("open"); document.body.classList.add("no-scroll"); });
  $("#preview-close").addEventListener("click", () => { $("#preview").classList.remove("open"); document.body.classList.remove("no-scroll"); });

  // ---------------------------------------------------------------- image processing
  async function loadBitmap(file) {
    try { return await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch {
      return await new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => rej(new Error("This photo format isn't supported. Please use JPG or PNG."));
        img.src = URL.createObjectURL(file);
      });
    }
  }
  const toBlob = (canvas, type, q) => new Promise((res) => canvas.toBlob(res, type, q));

  async function compressPhoto(file, max = 1600) {
    const bmp = await loadBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(bmp, 0, 0, c.width, c.height);
    let q = 0.84, blob = await toBlob(c, "image/jpeg", q);
    while (blob.size > 900 * 1024 && q > 0.5) { q -= 0.08; blob = await toBlob(c, "image/jpeg", q); }
    return blob;
  }

  /** 1200×630 image used when the link is shared on WhatsApp / Facebook. */
  async function buildOgImage(src) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const W = 1200, H = 630;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, hh = img.naturalHeight * s;
    g.drawImage(img, (W - w) / 2, (H - hh) / 2.6, w, hh);
    const grad = g.createLinearGradient(0, H * 0.35, 0, H);
    grad.addColorStop(0, "rgba(20,8,14,0)"); grad.addColorStop(1, "rgba(20,8,14,.82)");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    try { await Promise.all([document.fonts.load('500 64px "Playfair Display"'), document.fonts.load('400 64px "Mayukh"', "\u09AC")]); } catch {}
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.font = '500 66px "Mayukh", "Playfair Display", Georgia, serif';
    g.fillText(titleOf(), W / 2, H - 120, W - 120);
    if (state.wedding.date) {
      const [y, m, d] = state.wedding.date.split("-").map(Number);
      const loc = { en: "en-GB", bn: "bn-BD", hi: "hi-IN" }[state.lang] || "en-GB";
      g.font = '400 30px "Mayukh", system-ui, sans-serif';
      g.fillStyle = "#f4e2a8";
      g.fillText(new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d)), W / 2, H - 66);
    }
    return toBlob(c, "image/jpeg", 0.82);
  }

  // ---------------------------------------------------------------- upload
  async function upload(slug, kind, ext, blob) {
    const CHUNK = 3.5 * 1024 * 1024;
    const total = Math.max(1, Math.ceil(blob.size / CHUNK));
    const id = Math.random().toString(36).slice(2, 12);
    let out;
    for (let i = 0; i < total; i++) {
      const part = blob.slice(i * CHUNK, (i + 1) * CHUNK);
      const q = new URLSearchParams({ slug, kind, ext, part: String(i), total: String(total), id });
      out = await api(`/api/upload?${q}`, { method: "POST", body: part, headers: { "content-type": "application/octet-stream" } });
    }
    return out.src;
  }

  // ---------------------------------------------------------------- save
  $("#edit-form").addEventListener("submit", save);
  async function save(e) {
    e.preventDefault();
    const status = $("#save-status");
    const btn = $("#save-btn");
    const slug = state.slug;
    if (occasion() === "birthday") {
      if (!(state.celebrant.name || "").trim()) { status.textContent = "Add the birthday person's name first."; $("#f-cname").focus(); return; }
    } else if (!state.couple.groom.name && !state.couple.bride.name) { status.textContent = "Add the names first."; $("#f-gname").focus(); return; }
    if (!SLUG_RE.test(slug || "")) { status.textContent = "Add a link name: 3–60 lowercase letters, numbers or dashes."; $("#f-slug").focus(); return; }
    if (state.music.type === "mp3" && !state.music.src) { status.textContent = "Choose a song file, or switch music off."; return; }
    if (isAdmin() && state.discount && !(state.discount.value > 0)) { status.textContent = "Enter how much the discount is, or choose No discount."; $("#f-disc-value").focus(); return; }

    btn.disabled = true;
    try {
      if (isNew) {
        // Reserve the link name before uploading anything.
        const taken = await fetch(`/api/invites/${slug}`, { credentials: "same-origin" });
        if (taken.ok) throw new Error("That link name is already used. Pick another one.");
      }
      const body = JSON.parse(JSON.stringify(state));

      // Photos
      const todo = state.photos.filter((p) => pending.has(p.src));
      let n = 0;
      for (const p of state.photos) {
        if (!pending.has(p.src)) continue;
        status.textContent = `Uploading photo ${++n} of ${todo.length}…`;
        const blob = await compressPhoto(pending.get(p.src));
        const src = await upload(slug, "photo", "jpg", blob);
        const idx = state.photos.indexOf(p);
        body.photos[idx].src = src;
      }

      // Song
      if (state.music.type === "mp3" && pendingSong) {
        status.textContent = "Uploading song…";
        const ext = /\.m4a$/i.test(pendingSong.name) || pendingSong.type === "audio/mp4" ? "m4a" : "mp3";
        body.music.src = await upload(slug, "song", ext, pendingSong);
      }
      if (state.music.type !== "mp3" && state.music.type !== "library") body.music.src = "";

      // Custom emblem
      if (state.emblem === "custom" && pendingEmblem) {
        status.textContent = "Uploading emblem…";
        const ext = pendingEmblem.type === "image/png" ? "png" : pendingEmblem.type === "image/webp" ? "webp" : "jpg";
        body.emblemSrc = await upload(slug, "emblem", ext, pendingEmblem);
      }
      if (state.emblem !== "custom") body.emblemSrc = "";

      // Link-preview image: rebuild when the cover photo or names/date changed.
      const cover = coverSrc();
      if (cover && (cover !== loadedCover || !state.ogImage || dirty)) {
        status.textContent = "Making the link preview…";
        try {
          const og = await buildOgImage(cover);
          if (og) body.ogImage = await upload(slug, "og", "jpg", og);
        } catch { /* keep going without a preview image */ }
      }
      if (!cover) body.ogImage = "";

      status.textContent = "Saving…";
      const saved = await api(`/api/invites/${slug}${isNew ? "?create=1" : ""}`, { method: "PUT", body: JSON.stringify(body) });

      // Clean up local file URLs and adopt saved data.
      pending.forEach((_, url) => URL.revokeObjectURL(url));
      pending.clear(); pendingSong = null; pendingEmblem = null;
      state = Object.assign(blank(), saved);
      state.wishes = wishesToText(saved.wishes);
      renderDiscount();
      renderRepliesLink();
      loadedCover = coverSrc();
      dirty = false;
      status.textContent = saved.published ? "Saved. The invitation is live." : "Saved as a draft. Only you can open it.";
      toast(saved.published ? "Saved and live" : "Saved as draft");
      if (isNew) {
        isNew = false;
        history.replaceState(null, "", `#/edit/${slug}`);
        lastHash = location.hash;
        $("#f-slug").readOnly = true;
        $("#danger").hidden = !isAdmin();
        loadReplies();
      } else if (!REPLIES.length) renderReplies();
      $("#edit-title").textContent = titleOf();
      renderExpiry();
      renderPhotos();
      showShare();
      sendPreview();
    } catch (ex) {
      status.textContent = ex.message;
    } finally {
      btn.disabled = false;
    }
  }

  function renderExpiry() {
    const box = $("#expiry-box");
    const live = state.published || state.expiresAt;
    const x = expiry(state);
    const pending = !state.expiresAt && state.published ? `Saving starts the ${LINK_MONTHS} months: open until about ${longDate(addMonths(new Date().toISOString(), LINK_MONTHS))}.` : null;
    const parts = [h("p", { class: `exp-line exp-${x.state}` }, pending || x.text)];
    if (isAdmin() && live) {
      const date = h("input", { type: "date", "aria-label": "Link end date", value: state.expiresAt ? new Date(state.expiresAt).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) : "",
        onchange: (e) => { if (e.target.value) { state.expiresAt = `${e.target.value}T23:59:59+06:00`; markDirty(); renderExpiry(); } } });
      parts.push(h("div", { class: "exp-tools" },
        h("button", { type: "button", class: "btn btn-small btn-line", onclick: () => { state.expiresAt = extendedExpiry(state); markDirty(); renderExpiry(); } }, `Extend ${LINK_MONTHS} months`),
        h("label", { class: "exp-date" }, h("span", { class: "muted small" }, "or end on"), date)));
    } else if (!isAdmin() && x.state !== "draft") {
      parts.push(h("p", { class: "hint" }, "Only an admin can extend a link."));
    }
    box.replaceChildren(...parts);
  }

  function showShare() {
    const url = linkFor(state.slug);
    $("#share").hidden = false;
    const a = $("#share-url"); a.href = url; a.textContent = url.replace(/^https?:\/\//, "");
    $("#wa-link").href = `https://wa.me/?text=${encodeURIComponent(`You're invited! 💌 ${titleOf()}\n${url}`)}`;
  }
  $("#copy-link").addEventListener("click", () => copyText(linkFor(state.slug), "Link copied"));

  $("#delete-btn").addEventListener("click", async () => {
    if (!confirm(`Delete the invitation for ${titleOf()}? The link will stop working and the photos will be removed. This can't be undone.`)) return;
    try {
      await api(`/api/invites/${state.slug}`, { method: "DELETE" });
      dirty = false;
      toast("Invitation deleted");
      location.hash = "#/cards";
    } catch (ex) { toast(ex.message); }
  });

  // ---------------------------------------------------------------- dashboard (admins)
  let PERIOD = "all";
  const PERIOD_LABEL = { month: "this month", "3m": "in the last 3 months", year: "this year", all: "all time" };
  $("#dash-period").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-p]");
    if (!b) return;
    PERIOD = b.dataset.p;
    $$("#dash-period button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    renderDash();
  });

  async function loadDash() {
    const box = $("#dash");
    if (!INVITES.length) box.replaceChildren(h("p", { class: "muted" }, "Loading…"));
    try { await fetchInvites(); renderDash(); }
    catch (ex) { box.replaceChildren(h("p", { class: "form-error" }, ex.message)); }
  }

  const madeOn = (i) => new Date(i.createdAt || i.updatedAt || 0);
  function periodStart() {
    const n = new Date();
    if (PERIOD === "month") return new Date(n.getFullYear(), n.getMonth(), 1);
    if (PERIOD === "3m") return new Date(n.getFullYear(), n.getMonth() - 2, 1);
    if (PERIOD === "year") return new Date(n.getFullYear(), 0, 1);
    return null;
  }

  function tile(label, value, sub, cls = "") {
    return h("div", { class: `tile ${cls}` }, h("span", { class: "tile-label" }, label), h("b", { class: "tile-value" }, value), sub ? h("span", { class: "tile-sub" }, sub) : null);
  }

  function renderDash() {
    const box = $("#dash");
    const start = periodStart();
    const list = INVITES.filter((i) => !start || madeOn(i) >= start);
    const sum = (arr) => arr.reduce((n, i) => n + (i.price || 0), 0);
    const revenue = sum(list), collected = sum(list.filter((i) => i.paid)), dueList = list.filter((i) => !i.paid && i.price > 0);
    const priced = list.filter((i) => i.price > 0);
    const discounted = list.filter((i) => i.listPrice > i.price);
    const given = discounted.reduce((n, i) => n + (i.listPrice - i.price), 0);

    const tiles = h("div", { class: "tiles" },
      tile("Revenue", money(revenue), `${list.length} invitation${list.length === 1 ? "" : "s"} ${PERIOD_LABEL[PERIOD]}`, "hero"),
      tile("Collected", money(collected), revenue ? `${Math.round((collected / revenue) * 100)}% of revenue` : "—"),
      tile("Payment due", money(revenue - collected), dueList.length ? `${dueList.length} invitation${dueList.length === 1 ? "" : "s"} unpaid` : "Nothing outstanding", dueList.length ? "warn" : ""),
      tile("Average price", priced.length ? money(revenue / priced.length) : "—",
        `${list.filter((i) => !i.price).length} without a price` + (given ? ` · ${money(given)} in discounts on ${discounted.length}` : ""))
    );

    const group = (keyFn, nameFn) => {
      const m = new Map();
      for (const i of list) {
        const k = keyFn(i);
        const g = m.get(k) || { name: nameFn(i), revenue: 0, count: 0, due: 0 };
        g.revenue += i.price || 0; g.count += 1; if (!i.paid) g.due += i.price || 0;
        m.set(k, g);
      }
      return [...m.values()].sort((a, b) => b.revenue - a.revenue || b.count - a.count);
    };
    const packName = (i) => { const t = TEMPLATES.find((x) => x.id === i.template); const p = t && PACKAGES.find((x) => x.id === t.package); return p ? p.name : "Other"; };
    const packKey = (i) => { const t = TEMPLATES.find((x) => x.id === i.template); return (t && t.package) || "other"; };
    const byDesign = group((i) => i.template, (i) => tplName(i.template));
    const byPack = group(packKey, packName);
    const top = (groups) => groups.reduce((best, g) => (g.count > (best ? best.count : 0) ? g : best), null);
    const topDesign = top(byDesign);
    const mostOrderedNote = (g) => (g ? h("span", { class: "muted small" }, `Most ordered ${PERIOD_LABEL[PERIOD]}: ${g.name}, ${g.count} order${g.count === 1 ? "" : "s"}`) : null);

    box.replaceChildren(
      tiles,
      h("section", { class: "panel wide" },
        h("div", { class: "panel-head" }, h("h2", null, "Revenue by month"), h("span", { class: "muted small" }, "Last 12 months, by the date each invitation was made")),
        monthChart()
      ),
      h("div", { class: "panels" },
        h("section", { class: "panel" }, h("div", { class: "panel-head" }, h("h2", null, "By design"), mostOrderedNote(topDesign)), rankBars(byDesign, false)),
        h("section", { class: "panel" }, h("div", { class: "panel-head" }, h("h2", null, "By package"), mostOrderedNote(top(byPack))), rankBars(byPack, false)),
        websiteStats()
      ),
      h("div", { class: "panels" },
        h("section", { class: "panel" }, h("div", { class: "panel-head" }, h("h2", null, "By team member")), rankBars(group((i) => i.createdBy, (i) => i.createdByName), true)),
        h("section", { class: "panel" },
          h("div", { class: "panel-head" }, h("h2", null, "Waiting for payment"), dueList.length > 6 ? h("a", { class: "btn-text small", href: "#/cards", onclick: () => setTimeout(() => { $("#f-status").value = "unpaid"; renderList(); }) }, "See all") : null),
          miniList(dueList.sort((a, b) => madeOn(a) - madeOn(b)).slice(0, 6), "Everything is paid.", true))
      ),
      h("div", { class: "panels" },
        h("section", { class: "panel wide" },
          h("div", { class: "panel-head" }, h("h2", null, "Recently made"), h("a", { class: "btn-text small", href: "#/cards" }, "All invitations")),
          miniList(list.slice().sort((a, b) => madeOn(b) - madeOn(a)).slice(0, 6), "No invitations in this period."))
      ),
      expiryPanel()
    );
    // On narrow screens the chart scrolls sideways: start at the latest month.
    $$(".chart-wrap", box).forEach((w) => (w.scrollLeft = w.scrollWidth));
  }

  /** Links ending in the next 30 days, plus recently ended ones, across all invitations (not the period filter). */
  function expiryPanel() {
    const soon = INVITES.filter((i) => expiry(i).state === "soon").sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
    const ended = INVITES.filter((i) => expiry(i).state === "expired").sort((a, b) => Date.parse(b.expiresAt) - Date.parse(a.expiresAt));
    const item = (i) => h("li", null,
      h("div", null, h("a", { href: `#/edit/${i.slug}` }, i.title || i.slug), h("span", { class: "muted small" }, ` ${i.createdByName}`)),
      h("span", { class: `exp-pill exp-${expiry(i).state}` }, expiry(i).short),
      h("button", { type: "button", class: "btn-text small", onclick: async (e) => { await quickExtend(i, e.currentTarget); renderDash(); } }, "Extend 24 months"));
    const seeAll = (status, label) => h("a", { class: "btn-text small", href: "#/cards", onclick: () => setTimeout(() => { $("#f-status").value = status; $("#f-sort").value = "expires"; renderList(); }) }, label);
    return h("div", { class: "panels" },
      h("section", { class: "panel" },
        h("div", { class: "panel-head" }, h("h2", null, "Links ending soon"), h("span", { class: "muted small" }, `Next ${SOON_DAYS} days`), soon.length > 6 ? seeAll("soon", "See all") : null),
        soon.length ? h("ul", { class: "mini" }, soon.slice(0, 6).map(item)) : h("p", { class: "muted" }, `No links end in the next ${SOON_DAYS} days.`)),
      h("section", { class: "panel" },
        h("div", { class: "panel-head" }, h("h2", null, "Links that have ended"), ended.length ? seeAll("expired", `See all ${ended.length}`) : null),
        ended.length ? h("ul", { class: "mini" }, ended.slice(0, 6).map(item)) : h("p", { class: "muted" }, "No links have ended yet. Guests can open every published invitation.")));
  }

  function miniList(items, emptyText, payButton) {
    if (!items.length) return h("p", { class: "muted" }, emptyText);
    return h("ul", { class: "mini" }, items.map((i) =>
      h("li", null,
        h("div", null, h("a", { href: `#/edit/${i.slug}` }, i.title || i.slug), h("span", { class: "muted small" }, ` ${fmtDate((i.createdAt || "").slice(0, 10))} · ${i.createdByName}`)),
        h("b", null, money(i.price)),
        payButton ? h("button", { type: "button", class: "btn-text small", onclick: async (e) => { await togglePaid(i, e.currentTarget); renderDash(); } }, "Mark paid") : null
      )));
  }

  /**
   * "Orders to date" exactly as the website shows them: each design's dummy starting number plus
   * every real order ever made, whatever period is picked above. Admins edit the starting numbers
   * here (saved on the server; templates.json "ordersStart" is the default). "Real" is never edited.
   * The top design and package carry the same "Most popular" tag as on the website.
   */
  const startOf = (t) => (t.id in STARTS ? Number(STARTS[t.id]) : Number(t.ordersStart)) || 0;
  function websiteStats() {
    const real = {};
    INVITES.forEach((i) => (real[i.template] = (real[i.template] || 0) + 1));
    const designs = SHOWN.map((t) => {
      const start = startOf(t), made = real[t.id] || 0;
      return { id: t.id, name: t.name, pack: t.package, start, made, total: start + made, def: Number(t.ordersStart) || 0 };
    }).sort((a, b) => b.total - a.total);
    const packs = PACKAGES.map((p) => {
      const ds = designs.filter((d) => d.pack === p.id);
      const sumOf = (k) => ds.reduce((n, d) => n + d[k], 0);
      return { id: p.id, name: p.name, start: sumOf("start"), made: sumOf("made"), total: sumOf("total") };
    }).sort((a, b) => b.total - a.total);
    const topId = (rows) => (rows[0] && rows[0].total > 0 ? rows[0].id : "");
    const fmt = (n) => (n ? n.toLocaleString("en-IN") : "—");
    const status = h("p", { class: "save-status", role: "status" });
    const head = (title, startLabel) => h("thead", null, h("tr", null, h("th", { scope: "col" }, title), h("th", { scope: "col", class: "num" }, startLabel),
      h("th", { scope: "col", class: "num" }, "Real"), h("th", { scope: "col", class: "num" }, "Shown")));
    const nameCell = (r, best) => h("th", { scope: "row" }, r.name, r.id === best ? h("span", { class: "pop-tag" }, "Most popular") : null);

    // Designs: the starting number is an input; "Shown" follows it as you type.
    const bestD = topId(designs);
    const designTable = h("table", { class: "rank site-stats" }, head("Design", "Starting (dummy)"),
      h("tbody", null, designs.map((r) => {
        const shown = h("b", null, fmt(r.total));
        const input = h("input", { type: "number", class: "start-in", name: r.id, min: "0", max: "1000000", step: "1", inputmode: "numeric", value: String(r.start),
          "aria-label": `Starting orders for ${r.name}`, title: `Default: ${r.def}` });
        input.addEventListener("input", () => { shown.textContent = fmt((Math.max(0, Math.round(Number(input.value))) || 0) + r.made); status.textContent = ""; });
        return h("tr", { class: r.id === bestD ? "is-top" : null }, nameCell(r, bestD),
          h("td", { class: "num" }, input), h("td", { class: "num" }, String(r.made)), h("td", { class: "num" }, shown));
      })));
    // Packages: sums of their designs (change a design to change its package).
    const bestP = topId(packs);
    const packTable = h("table", { class: "rank site-stats" }, head("Package", "Starting"),
      h("tbody", null, packs.map((r) => h("tr", { class: r.id === bestP ? "is-top" : null }, nameCell(r, bestP),
        h("td", { class: "num muted" }, String(r.start)), h("td", { class: "num" }, String(r.made)), h("td", { class: "num" }, h("b", null, fmt(r.total)))))));

    const save = async (starts, btn) => {
      btn.disabled = true; status.textContent = "Saving…";
      try {
        const d = await api("/api/prices", { method: "PUT", body: JSON.stringify({ starts }) });
        STARTS = d.starts || STARTS;
        renderDash();
      } catch (ex) { status.textContent = ex.message; btn.disabled = false; }
    };
    const saveBtn = h("button", { type: "button", class: "btn btn-small" }, "Save starting numbers");
    saveBtn.addEventListener("click", () => {
      const starts = {};
      designTable.querySelectorAll(".start-in").forEach((i) => (starts[i.name] = Math.max(0, Math.round(Number(i.value))) || 0));
      save(starts, saveBtn);
    });
    const resetBtn = h("button", { type: "button", class: "btn-text small" }, "Reset to defaults");
    resetBtn.addEventListener("click", () => save(Object.fromEntries(TEMPLATES.map((t) => [t.id, Number(t.ordersStart) || 0])), resetBtn));

    const top = designs[0];
    const totalReal = designs.reduce((n, d) => n + d.made, 0);
    return h("section", { class: "panel wide" },
      h("div", { class: "panel-head" }, h("h2", null, "Orders to date on the website"),
        top && top.total ? h("span", { class: "muted small" }, `Most ordered: ${top.name}, ${top.total.toLocaleString("en-IN")} shown (${top.made} real)`) : null),
      h("p", { class: "hint" }, `Customers see Shown = Starting + Real under each design and package. Starting is a dummy number you can change here; Real is the actual orders made (${totalReal.toLocaleString("en-IN")} in all) and can't be edited. Only admins see this table.`),
      h("div", { class: "site-stats-grid" }, designTable, packTable),
      h("div", { class: "row-end" }, status, resetBtn, saveBtn));
  }

  /** Ranked horizontal bars: one hue, length = revenue. */
  /** popular: the group with the most orders gets a "Most popular" tag (the website uses the same rule, all time). */
  function rankBars(groups, showDue, popular) {
    if (!groups.length) return h("p", { class: "muted" }, "No invitations in this period.");
    const max = Math.max(1, ...groups.map((g) => g.revenue));
    return h("table", { class: "rank" },
      h("thead", null, h("tr", null, h("th", { scope: "col" }, "Name"), h("th", { scope: "col", class: "num" }, "Cards"), h("th", { scope: "col", class: "num" }, "Revenue"))),
      h("tbody", null, groups.map((g) =>
        h("tr", null,
          h("th", { scope: "row" }, g.name,
            popular && g === popular ? h("span", { class: "pop-tag" }, "Most popular") : null,
            h("span", { class: "rank-bar", "aria-hidden": "true" }, h("i", { style: `width:${g.revenue ? Math.max(1.5, (g.revenue / max) * 100) : 0}%` }))),
          h("td", { class: "num" }, String(g.count)),
          h("td", { class: "num" }, money(g.revenue), showDue && g.due ? h("span", { class: "due-note" }, `${money(g.due)} due`) : null)
        ))));
  }

  /** Revenue per month for the last 12 months: SVG columns with a hover tooltip and a table view. */
  function monthChart() {
    const now = new Date();
    const months = Array.from({ length: 12 }, (_, k) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + k, 1);
      return { y: d.getFullYear(), m: d.getMonth(), revenue: 0, collected: 0, count: 0 };
    });
    for (const i of INVITES) {
      const d = madeOn(i);
      const b = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth());
      if (b) { b.revenue += i.price || 0; b.count += 1; if (i.paid) b.collected += i.price || 0; }
    }
    const label = (b, long) => new Date(b.y, b.m, 1).toLocaleDateString("en-GB", long ? { month: "long", year: "numeric" } : { month: "short" });
    const W = 720, H = 240, L = 64, R = 8, T = 12, B = 28;
    const max = Math.max(...months.map((b) => b.revenue));
    const step = niceStep(max / 4), top = Math.max(step * 4, step * Math.ceil(max / step) || 1);
    const y = (v) => T + (H - T - B) * (1 - v / top);
    const colW = (W - L - R) / 12, barW = Math.min(36, colW - 10);
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "mchart", role: "img", "aria-label": `Revenue by month. Highest: ${money(max)}.` });
    for (let v = 0; v <= top + 1e-9; v += step) {
      svg.append(el("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v === 0 ? "base" : "grid" }));
      svg.append(el("text", { x: L - 8, y: y(v) + 4, class: "ytick" }, compact(v)));
    }
    const tip = h("div", { class: "tip", hidden: true });
    const wrap = h("div", { class: "chart-wrap" }, svg, tip);
    months.forEach((b, k) => {
      const cx = L + colW * k + colW / 2;
      const g = el("g", { class: "col", tabindex: "0" });
      g.append(el("rect", { x: L + colW * k, y: T, width: colW, height: H - T - B, class: "hit" }));
      if (b.revenue > 0) {
        const x0 = cx - barW / 2, y0 = y(b.revenue), y1 = y(0), r = Math.min(4, (y1 - y0) / 2);
        g.append(el("path", { class: "bar", d: `M${x0},${y1} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + barW - r} Q${x0 + barW},${y0} ${x0 + barW},${y0 + r} V${y1} Z` }));
      }
      g.append(el("text", { x: cx, y: H - 8, class: "xtick" }, label(b)));
      const showTip = () => {
        g.classList.add("on");
        tip.hidden = false;
        tip.replaceChildren(h("b", null, label(b, true)), h("span", null, `Revenue ${money(b.revenue)}`), h("span", null, `Collected ${money(b.collected)}`), h("span", null, `${b.count} invitation${b.count === 1 ? "" : "s"}`));
        const pct = cx / W;
        tip.style.left = `${pct * 100}%`;
        tip.style.transform = `translateX(${pct > 0.75 ? "-100%" : pct < 0.2 ? "0" : "-50%"})`;
      };
      const hideTip = () => { g.classList.remove("on"); tip.hidden = true; };
      g.addEventListener("pointerenter", showTip); g.addEventListener("focus", showTip);
      g.addEventListener("pointerleave", hideTip); g.addEventListener("blur", hideTip);
      svg.append(g);
    });

    const table = h("details", { class: "as-table" }, h("summary", null, "Show as table"),
      h("table", { class: "rank" },
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "Month"), h("th", { scope: "col", class: "num" }, "Cards"), h("th", { scope: "col", class: "num" }, "Revenue"), h("th", { scope: "col", class: "num" }, "Collected"))),
        h("tbody", null, months.slice().reverse().map((b) => h("tr", null, h("th", { scope: "row" }, label(b, true)), h("td", { class: "num" }, String(b.count)), h("td", { class: "num" }, money(b.revenue)), h("td", { class: "num" }, money(b.collected)))))));
    return h("div", null, wrap, table);
  }
  function niceStep(raw) {
    if (!(raw > 0)) return 1000;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw);
  }
  const compact = (v) => (v >= 1e6 ? `${CUR}${+(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${CUR}${+(v / 1e3).toFixed(1)}k` : `${CUR}${v}`);

  // ---------------------------------------------------------------- team (admins)
  async function loadTeam() {
    const box = $("#team-list");
    box.replaceChildren(h("p", { class: "muted" }, "Loading…"));
    try {
      const [{ users }] = await Promise.all([api("/api/users"), fetchInvites()]);
      box.replaceChildren(...users.map(memberRow));
    } catch (ex) { box.replaceChildren(h("p", { class: "form-error" }, ex.message)); }
  }

  function memberRow(u) {
    const mine = INVITES.filter((i) => i.createdBy === u.username);
    const revenue = mine.reduce((n, i) => n + (i.price || 0), 0);
    const self = ME && u.username === ME.username;
    const pwBox = h("form", { class: "pw-reset", hidden: true },
      h("input", { type: "text", minlength: "8", maxlength: "200", placeholder: "New password (8+ characters)", "aria-label": `New password for ${u.name}`, autocomplete: "new-password" }),
      h("button", { type: "submit", class: "btn btn-small" }, "Set password"));
    pwBox.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api(`/api/users/${u.username}`, { method: "PATCH", body: JSON.stringify({ password: pwBox.querySelector("input").value }) });
        toast(`Password changed. ${u.name} needs to sign in again.`);
        pwBox.hidden = true; pwBox.reset();
      } catch (ex) { toast(ex.message); }
    });

    const role = u.owner
      ? h("span", { class: "pill live" }, "Owner")
      : h("select", { "aria-label": `Role for ${u.name}`, disabled: self, onchange: async (e) => {
          try { await api(`/api/users/${u.username}`, { method: "PATCH", body: JSON.stringify({ role: e.target.value }) }); toast(`${u.name} is now ${e.target.value === "admin" ? "an admin" : "staff"}.`); }
          catch (ex) { toast(ex.message); e.target.value = u.role; }
        } }, h("option", { value: "staff", selected: u.role === "staff" }, "Staff"), h("option", { value: "admin", selected: u.role === "admin" }, "Admin"));

    return h("article", { class: "member" },
      h("div", { class: "member-main" },
        h("b", null, u.name, self ? h("span", { class: "muted small" }, " (you)") : null),
        h("span", { class: "muted small" }, `@${u.username}`)),
      h("div", { class: "member-stats" }, h("b", null, String(mine.length)), h("span", { class: "muted small" }, mine.length === 1 ? "card" : "cards")),
      h("div", { class: "member-stats" }, h("b", null, money(revenue)), h("span", { class: "muted small" }, "revenue")),
      role,
      u.owner ? h("span", { class: "muted small member-note" }, "Password set on Netlify") : h("div", { class: "member-actions" },
        h("button", { type: "button", class: "btn-text small", onclick: () => { pwBox.hidden = !pwBox.hidden; if (!pwBox.hidden) pwBox.querySelector("input").focus(); } }, "Reset password"),
        self ? null : h("button", { type: "button", class: "btn-text small danger-btn", onclick: async () => {
          if (!confirm(`Delete ${u.name}'s account? They'll be signed out at once. The ${mine.length} invitation${mine.length === 1 ? "" : "s"} they made stay, along with the revenue.`)) return;
          try { await api(`/api/users/${u.username}`, { method: "DELETE" }); toast(`${u.name}'s account deleted`); loadTeam(); }
          catch (ex) { toast(ex.message); }
        } }, "Delete")),
      pwBox
    );
  }

  const genPassword = () => {
    const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const r = crypto.getRandomValues(new Uint32Array(12));
    return Array.from(r, (n) => abc[n % abc.length]).join("");
  };
  $("#t-gen").addEventListener("click", () => { $("#t-pw").value = genPassword(); $("#t-pw").type = "text"; });
  $("#t-name").addEventListener("input", (e) => {
    const u = $("#t-user");
    if (!u.dataset.touched) u.value = e.target.value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 32);
  });
  $("#t-user").addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("#team-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#team-error");
    err.textContent = "";
    const pw = $("#t-pw").value;
    try {
      const { user } = await api("/api/users", { method: "POST", body: JSON.stringify({ name: $("#t-name").value, username: $("#t-user").value, password: pw, role: $("#t-role").value }) });
      e.target.reset(); delete $("#t-user").dataset.touched;
      copyText(`Sign in at ${location.origin}/admin/\nUsername: ${user.username}\nPassword: ${pw}`, `${user.name} added. Sign-in details copied to send them.`);
      loadTeam();
    } catch (ex) { err.textContent = ex.message; }
  });

  // ---------------------------------------------------------------- reviews (admins)
  let REVIEWS = [];
  const STARS = ["", "1", "2", "3", "4", "5"];

  // One editable row per review; the values are read back from the page when saving.
  function reviewRow(r) {
    return h("div", { class: "review-edit" },
      h("div", { class: "review-edit-top" },
        h("input", { type: "text", name: "name", maxlength: "80", placeholder: "Customer name", "aria-label": "Customer name", value: r.name || "" }),
        h("input", { type: "text", name: "design", maxlength: "60", placeholder: "Design used (optional)", "aria-label": "Design used", value: r.design || "" }),
        h("select", { name: "rating", "aria-label": "Stars" },
          STARS.map((s) => h("option", { value: s, selected: String(r.rating || "") === s }, s ? s + (s === "1" ? " star" : " stars") : "No stars"))),
        h("button", { type: "button", class: "btn-text small review-remove" }, "Remove")),
      h("textarea", { name: "text", rows: "3", maxlength: "600", placeholder: "The review, exactly as the customer wrote it", "aria-label": "Review text" }, r.text || ""));
  }

  // Read the rows currently on the page, so edits survive adding or removing a row.
  function readReviews() {
    return $$(".review-edit").map((row) => {
      const v = (n) => row.querySelector('[name="' + n + '"]').value.trim();
      const out = { name: v("name"), text: v("text") };
      if (v("design")) out.design = v("design");
      if (v("rating")) out.rating = Number(v("rating"));
      return out;
    });
  }

  function drawReviews(list) {
    const box = $("#review-list");
    box.replaceChildren(...(list.length ? list.map(reviewRow) : [h("p", { class: "muted" }, "No reviews yet. Add one below.")]));
  }

  async function loadReviewForm() {
    $("#reviews-status").textContent = "";
    try { REVIEWS = (await api("/api/reviews")) || []; } catch (ex) { $("#reviews-status").textContent = ex.message; REVIEWS = []; }
    drawReviews(REVIEWS);
  }

  $("#add-review").addEventListener("click", () => {
    const current = readReviews();
    current.push({ name: "", text: "" });
    drawReviews(current);
    const rows = $$(".review-edit");
    if (rows.length) rows[rows.length - 1].querySelector('[name="name"]').focus();
  });

  $("#review-list").addEventListener("click", (e) => {
    const btn = e.target.closest(".review-remove");
    if (!btn) return;
    const index = $$(".review-edit").indexOf(btn.closest(".review-edit"));
    const current = readReviews();
    current.splice(index, 1);
    drawReviews(current);
  });

  $("#reviews-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const list = readReviews();
    if (list.some((r) => !r.name || !r.text)) { $("#reviews-status").textContent = "Each review needs a name and the review text."; return; }
    const btn = e.submitter || $("#reviews-form .btn");
    btn.disabled = true;
    try {
      REVIEWS = (await api("/api/reviews", { method: "PUT", body: JSON.stringify({ reviews: list }) })) || [];
      drawReviews(REVIEWS);
      $("#reviews-status").textContent = "Saved. The website's Reviews section now shows these.";
    } catch (ex) { $("#reviews-status").textContent = ex.message; }
    finally { btn.disabled = false; }
  });

  // ---------------------------------------------------------------- prices (admins)
  const packOf = (tplId) => { const t = TEMPLATES.find((x) => x.id === tplId); return t && PACKAGES.find((p) => p.id === t.package); };
  const moneyInput = (name, value, placeholder, label) =>
    h("span", { class: "price-input" }, h("span", { class: "muted" }, CUR),
      h("input", { type: "number", min: "0", max: "10000000", step: "1", inputmode: "numeric", name, value: value ?? "", placeholder, "aria-label": label }));

  async function loadPriceForm() {
    await loadPrices();
    $("#prices-status").textContent = "";
    $("#package-prices").replaceChildren(...PACKAGES.map((p) =>
      h("div", { class: "price-row pack-row", style: `--pk:${p.accent}` },
        h("span", { class: "pack-swatch", "aria-hidden": "true" }),
        h("span", { class: "price-name" }, h("b", null, p.name), h("small", { class: "muted" }, p.tagline)),
        h("label", { class: "pack-field" }, h("small", { class: "muted" }, "Price"), moneyInput(`pk-price-${p.id}`, p.price, "On request", `${p.name} price`)),
        h("label", { class: "pack-field" }, h("small", { class: "muted" }, "Advance (bKash)"), moneyInput(`pk-adv-${p.id}`, p.advance, "None", `${p.name} advance`))
      )));
    $("#price-list").replaceChildren(...SHOWN.map((t) => {
      const pk = packOf(t.id);
      return h("label", { class: "price-row", "data-text": tplText(t) },
        h("img", { src: `/assets/thumbs/${t.id}-intro.webp`, alt: "", loading: "lazy", decoding: "async" }),
        h("span", { class: "price-name" }, h("b", null, t.name), h("small", { class: "muted" }, `${t.code} · ${pk ? `${pk.tag} package` : t.style || ""}`)),
        moneyInput(t.id, PRICES[t.id], "No price", `Price for ${t.name}`));
    }));
    offerDraft = OFFERS.map((o) => ({ ...o, packages: [...o.packages], designs: [...o.designs] }));
    renderOffers();
  }

  // ----- offers: edited here, saved with "Save prices" -----
  let offerDraft = [];
  const OFFER_STATE_TEXT = { live: "Running now", soon: "Starts later", ended: "Ended", off: "Switched off" };
  function newOfferId(name) {
    const base = (name || "offer").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "offer";
    return `${base}-${Math.random().toString(36).slice(2, 8)}`;
  }
  $("#add-offer").addEventListener("click", () => {
    offerDraft.push({ id: "", name: "", type: "percent", value: 10, packages: [], designs: [], starts: null, ends: null, active: true, public: true });
    renderOffers();
    const names = $$("#offer-list .offer-name");
    names[names.length - 1]?.focus();
  });
  function renderOffers() {
    const box = $("#offer-list");
    if (!offerDraft.length) {
      box.replaceChildren(h("p", { class: "muted offer-empty" }, "No offers yet. Add one for Eid, wedding season or friends & family."));
      return;
    }
    box.replaceChildren(...offerDraft.map((o, i) => {
      const set = (k, v, redraw) => { o[k] = v; if (redraw) renderOffers(); else updateHead(); };
      const status = h("span", { class: "pill" });
      const summaryEl = h("small", { class: "muted" });
      const updateHead = () => {
        const st = o.value > 0 ? offerState(o) : "off";
        status.className = `pill offer-st st-${st}`;
        status.textContent = OFFER_STATE_TEXT[st];
        const scope = !o.packages.length && !o.designs.length ? "every design"
          : [...o.packages.map((p) => `${(PACKAGES.find((x) => x.id === p) || {}).tag || p} designs`), ...o.designs.map(tplName)].join(", ");
        summaryEl.textContent = `${o.value > 0 ? discountLabel(o) : "Set an amount"} on ${scope} · ${o.public ? "on the website" : "private"}`;
      };
      updateHead();
      const tick = (list, id, label) => h("label", { class: "chip-check" },
        h("input", { type: "checkbox", checked: o[list].includes(id), onchange: (e) => { o[list] = e.target.checked ? [...o[list], id] : o[list].filter((x) => x !== id); updateHead(); } }), label);
      const fid = `of-${i}`;
      return h("article", { class: "offer" },
        h("div", { class: "offer-head" },
          h("div", { class: "offer-title" }, status, summaryEl),
          h("button", { type: "button", class: "btn-text small danger-btn", onclick: () => { offerDraft.splice(i, 1); renderOffers(); } }, "Remove")),
        h("div", { class: "grid3" },
          h("div", { class: "field" }, h("label", { for: `${fid}-name` }, "Name"),
            h("input", { id: `${fid}-name`, class: "offer-name", type: "text", maxlength: "60", value: o.name, placeholder: "e.g. Eid offer", oninput: (e) => set("name", e.target.value) })),
          h("div", { class: "field" }, h("label", { for: `${fid}-type` }, "Kind"),
            h("select", { id: `${fid}-type`, onchange: (e) => set("type", e.target.value) },
              h("option", { value: "percent", selected: o.type === "percent" }, "% off"),
              h("option", { value: "amount", selected: o.type === "amount" }, `Amount off (${CUR || "amount"})`))),
          h("div", { class: "field" }, h("label", { for: `${fid}-value` }, "How much"),
            h("input", { id: `${fid}-value`, type: "number", min: "1", max: "10000000", step: "1", inputmode: "numeric", value: o.value ?? "", oninput: (e) => set("value", e.target.value === "" ? null : Number(e.target.value)) }))),
        h("div", { class: "grid3" },
          h("div", { class: "field" }, h("label", { for: `${fid}-starts` }, "Starts (optional)"),
            h("input", { id: `${fid}-starts`, type: "date", value: o.starts || "", onchange: (e) => set("starts", e.target.value || null) })),
          h("div", { class: "field" }, h("label", { for: `${fid}-ends` }, "Ends (optional)"),
            h("input", { id: `${fid}-ends`, type: "date", value: o.ends || "", onchange: (e) => set("ends", e.target.value || null) })),
          h("div", { class: "field" }, h("span", { class: "label" }, "Where"),
            h("label", { class: "check" }, h("input", { type: "checkbox", checked: o.public, onchange: (e) => set("public", e.target.checked) }), "Show on the website"),
            h("label", { class: "check" }, h("input", { type: "checkbox", checked: o.active, onchange: (e) => set("active", e.target.checked) }), "Switched on"))),
        h("div", { class: "field" }, h("span", { class: "label" }, "Applies to"),
          h("p", { class: "hint" }, "Tick nothing to cover every design."),
          h("div", { class: "chips" }, PACKAGES.filter((p) => SHOWN.some((t) => t.package === p.id)).map((p) => tick("packages", p.id, `All ${p.tag} designs`))),
          h("details", { class: "offer-designs", open: o.designs.length ? true : null },
            h("summary", null, "Specific designs"),
            h("div", { class: "chips" }, SHOWN.map((t) => tick("designs", t.id, `${t.name} (${t.code})`)))))
      );
    }));
  }
  $("#price-search").addEventListener("input", (e) => {
    const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    $$("#price-list .price-row").forEach((row) => { row.hidden = !words.every((w) => row.dataset.text.includes(w)); });
  });
  $("#prices-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const num = (el) => (el && el.value !== "" ? Number(el.value) : null);
    const prices = {};
    $$("#price-list input").forEach((i) => { prices[i.name] = num(i); });
    const packages = {};
    PACKAGES.forEach((p) => { packages[p.id] = { price: num($(`[name="pk-price-${p.id}"]`)), advance: num($(`[name="pk-adv-${p.id}"]`)) }; });
    const bad = offerDraft.find((o) => !o.name.trim() || !(o.value > 0) || (o.type === "percent" && o.value > 100));
    if (bad) { $("#prices-status").textContent = "Each offer needs a name and an amount (1–100%)."; return; }
    const offers = offerDraft.map((o) => ({ ...o, name: o.name.trim(), id: o.id || newOfferId(o.name) }));
    try {
      const d = await api("/api/prices", { method: "PUT", body: JSON.stringify({ prices, packages, offers }) });
      PRICES = d.prices; PACKAGES = d.packages; OFFERS = d.offers || [];
      offerDraft = OFFERS.map((o) => ({ ...o, packages: [...o.packages], designs: [...o.designs] }));
      renderOffers();
      $("#prices-status").textContent = "Saved. The website and new invitations use these prices and offers.";
      toast("Prices saved");
    } catch (ex) { $("#prices-status").textContent = ex.message; }
  });

  // ---------------------------------------------------------------- start
  (async function init() {
    try { const j = await (await fetch("/templates/templates.json")).json(); TEMPLATES = j.templates; SONGS = j.songs || []; } catch { TEMPLATES = []; SONGS = []; }
    SHOWN = TEMPLATES.filter((t) => !t.hidden);
    let me = { admin: false, configured: true };
    try { me = await (await fetch("/api/me", { credentials: "same-origin" })).json(); } catch {}
    if (!me.configured) {
      showLogin();
      $("#login-error").textContent = "Set the ADMIN_PASSWORD environment variable on Netlify, then redeploy.";
      return;
    }
    if (me.user) setMe(me.user);
    await loadPrices(); // after setMe: admins also get private and ended offers
    if (me.user) { show("app"); route(); } else showLogin();
  })();
})();
