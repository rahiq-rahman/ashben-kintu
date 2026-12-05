// GET /i/:slug  -> the live invitation.
// Loads the invite from Blobs, takes the chosen template's HTML and injects the
// data plus social-preview (WhatsApp / Facebook) meta tags on the server, so
// link previews show the couple's names, date and photo.
import { invitesStore, currentUser, canAccess, escapeHtml, PRIVATE_FIELDS, SLUG_RE, isExpired, expiresAtOf, LINK_MONTHS, displayTitle, occasionOf } from "../lib/shared.mjs";

const templateCache = new Map();

async function loadTemplate(origin, id) {
  if (templateCache.has(id)) return templateCache.get(id);
  const res = await fetch(new URL(`/templates/${id}/index.html`, origin));
  if (!res.ok) return null;
  const html = await res.text();
  templateCache.set(id, html);
  return html;
}

function page(status, title, msg) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Georgia,serif;background:#fbf4ee;color:#6e1f2f;text-align:center;padding:24px}h1{font-weight:400;font-size:28px;margin:0 0 8px}p{font-family:system-ui,sans-serif;color:#7a6a60}</style>
</head><body><div><h1>${title}</h1><p>${msg}</p></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );
}

/** The invite without private business fields (notes, price, who made it). */
function guestView(invite) {
  const out = { ...invite };
  for (const k of PRIVATE_FIELDS) delete out[k];
  return out;
}

const safeJson = (obj) =>
  JSON.stringify(obj).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

function formatDate(iso, lang) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const locale = { en: "en-GB", bn: "bn-BD", hi: "hi-IN" }[lang] || "en-GB";
  try {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
  } catch {
    return iso;
  }
}

export default async (req) => {
  const url = new URL(req.url);
  const slug = url.pathname.split("/")[2] || "";
  if (!SLUG_RE.test(slug)) return page(404, "Invitation not found", "Please check the link and try again.");

  const invite = await invitesStore().get(`${slug}.json`, { type: "json" });
  // Drafts and expired links open only for the admins and the staff member who made them.
  const expired = invite ? isExpired(invite) : false;
  const viewer = invite && (!invite.published || expired) ? await currentUser(req) : null;
  const insider = Boolean(viewer && canAccess(viewer, invite));
  if (!invite || (!invite.published && !insider)) {
    return page(404, "Invitation not found", "This invitation link is not active.");
  }
  if (expired && !insider) {
    return page(410, "This invitation has ended", `Wedding invitation links stay open for ${LINK_MONTHS} months. If you need it again, please ask the family.`);
  }

  const html = await loadTemplate(url.origin, invite.template);
  if (!html) return page(500, "Something went wrong", "The design for this invitation is missing.");

  const g = invite.couple.groom.name, b = invite.couple.bride.name;
  const names = displayTitle(invite) || [g, b].filter(Boolean).join(" & ");
  const kind = { birthday: "Birthday Invitation", anniversary: "Anniversary Invitation" }[occasionOf(invite)] || "Wedding Invitation";
  const title = `${names} · ${kind}`;
  const desc = [formatDate(invite.wedding.date, invite.lang), invite.wedding.venue].filter(Boolean).join(" · ") || "You're invited!";
  const image = new URL(invite.ogImage || invite.photos[invite.coverIndex]?.src || invite.photos[0]?.src || "/assets/og-default.jpg", url.origin).toString();
  const canonical = `${url.origin}/i/${slug}`;

  const meta = [
    `<meta name="robots" content="noindex, nofollow">`,
    `<meta name="description" content="${escapeHtml(desc)}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(desc)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    invite.ogImage ? `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : "",
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join("\n");

  const out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace("<!--OG-->", meta)
    .replace("<!--INVITE_DATA-->", `<script>window.__INVITE__=${safeJson(guestView(invite))};</script>`)
    .replace(/<html lang="[a-z]+"/, `<html lang="${invite.lang}"`);

  const headers = { "content-type": "text/html; charset=utf-8" };
  if (invite.published && !expired) {
    // Browsers always revalidate; Netlify's CDN keeps it until the admin saves
    // again (the save purges this cache tag), so guests get it instantly.
    headers["cache-control"] = "public, max-age=0, must-revalidate";
    // Never let the CDN keep serving the page past the link's expiry.
    const untilExpiry = Math.floor((Date.parse(expiresAtOf(invite) || "") - Date.now()) / 1000);
    const maxAge = Number.isFinite(untilExpiry) ? Math.max(60, Math.min(31536000, untilExpiry)) : 31536000;
    headers["netlify-cdn-cache-control"] = `public, durable, s-maxage=${maxAge}`;
    headers["netlify-cache-tag"] = `invite-${slug}`;
  } else {
    headers["cache-control"] = "private, no-store";
  }
  return new Response(out, { status: 200, headers });
};

export const config = { path: "/i/:slug" };
