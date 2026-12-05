// The customer's replies page: read-only, opened from /replies/#<slug>.<key>.
// The key stays after "#", so the browser never sends it in a URL; it goes to the API in a header.
(() => {
  const $ = (s) => document.querySelector(s);
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  };
  const S = window.SITE || {};
  if (S.brand) document.querySelectorAll('[data-site="brand"]').forEach((el) => (el.textContent = S.brand));

  const [slug, key] = decodeURIComponent(location.hash.slice(1)).split(".");
  let REPLIES = [], DATA = null, filter = "all";

  const fmtDay = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const fmtWhen = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  function fail(msg) {
    $("#rp-title").textContent = "This link isn't working";
    $("#rp-status").textContent = msg;
    $("#rp-body").hidden = true;
  }

  async function load() {
    if (!/^[a-z0-9-]{3,60}$/.test(slug || "") || !/^[a-f0-9]{32}$/.test(key || "")) return fail("Please open the full link exactly as we sent it, or ask us for a new one.");
    try {
      const res = await fetch(`/api/rsvp/${slug}`, { headers: { "x-replies-key": key }, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return fail(data.error || "Something went wrong. Please try again in a moment.");
      DATA = data; REPLIES = data.replies || [];
      render();
    } catch {
      if (!DATA) fail("We couldn't reach the server. Check your internet and refresh the page.");
    }
  }

  function render() {
    document.title = `Guest replies · ${DATA.title}`;
    $("#rp-title").textContent = DATA.title;
    $("#rp-status").textContent = !DATA.rsvpOn ? "The reply form is switched off on the invitation, so no new replies are coming in."
      : DATA.closed ? `Replies closed on ${fmtDay(DATA.deadline)}.`
      : DATA.deadline ? `Guests can reply until ${fmtDay(DATA.deadline)}. This page updates by itself.`
      : "Guests can reply any time. This page updates by itself.";
    $("#rp-body").hidden = false;

    const yes = REPLIES.filter((r) => r.attending === "yes"), no = REPLIES.filter((r) => r.attending === "no");
    const people = yes.reduce((n, r) => n + (r.guests || 0), 0);
    const perEvent = new Map((DATA.askEvents ? DATA.events : []).map((e) => [e, 0]));
    if (DATA.askEvents) yes.forEach((r) => (r.events || []).forEach((e) => perEvent.set(e, (perEvent.get(e) || 0) + (r.guests || 0))));
    $("#rp-tiles").replaceChildren(
      h("div", { class: "rp-tile big" }, h("b", null, String(people)), h("span", null, people === 1 ? "person coming" : "people coming")),
      h("div", { class: "rp-tile" }, h("b", null, String(yes.length)), h("span", null, yes.length === 1 ? "family said yes" : "families said yes")),
      h("div", { class: "rp-tile no" }, h("b", null, String(no.length)), h("span", null, "can't come")),
      ...[...perEvent].map(([e, n]) => h("div", { class: "rp-tile ev" }, h("b", null, String(n)), h("span", null, e))));
    renderList();
    $("#rp-updated").textContent = `Last checked ${new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" })}.`;
  }

  function renderList() {
    const q = $("#rp-q").value.trim().toLowerCase();
    const rows = REPLIES.filter((r) => (filter === "all" || r.attending === filter) && (!q || r.name.toLowerCase().includes(q)));
    if (!REPLIES.length) return $("#rp-list").replaceChildren(h("p", { class: "rp-empty" }, "No replies yet. They'll appear here as your guests answer."));
    if (!rows.length) return $("#rp-list").replaceChildren(h("p", { class: "rp-empty" }, "Nobody matches that."));
    $("#rp-list").replaceChildren(...rows.map((r) =>
      h("article", { class: `rp-row ${r.attending}` },
        h("div", { class: "rp-row-head" },
          h("h2", null, r.name),
          h("span", { class: `rp-badge ${r.attending}` }, r.attending === "yes" ? `Coming · ${r.guests} ${r.guests === 1 ? "person" : "people"}` : "Can't come")),
        r.events && r.events.length ? h("p", { class: "rp-events" }, r.events.join(" · ")) : null,
        r.message ? h("p", { class: "rp-msg" }, r.message) : null,
        h("p", { class: "rp-meta" },
          r.phone ? h("a", { href: `tel:${r.phone.replace(/[^\d+]/g, "")}` }, r.phone) : null,
          h("span", null, `Replied ${fmtWhen(r.updatedAt || r.createdAt)}`)))));
  }

  document.querySelectorAll(".rp-filter button").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.f;
    document.querySelectorAll(".rp-filter button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    renderList();
  }));
  $("#rp-q").addEventListener("input", renderList);

  $("#rp-csv").addEventListener("click", () => {
    // Cells starting with = + - @ are prefixed so spreadsheet apps don't run them as formulas.
    const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const rows = [["Name", "Coming", "People", "Events", "Phone", "Message", "Replied"],
      ...REPLIES.map((r) => [r.name, r.attending === "yes" ? "Yes" : "No", r.guests || 0, (r.events || []).join("; "), r.phone, r.message, (r.updatedAt || "").slice(0, 16).replace("T", " ")])];
    const blob = new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = h("a", { href: URL.createObjectURL(blob), download: `guest-replies-${slug}.csv` });
    document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  // Keep it fresh: every minute while the page is in view, and right away when it comes back into view.
  setInterval(() => { if (DATA && document.visibilityState === "visible") load(); }, 60e3);
  document.addEventListener("visibilitychange", () => { if (DATA && document.visibilityState === "visible") load(); });
  window.addEventListener("hashchange", () => location.reload());
  load();
})();
