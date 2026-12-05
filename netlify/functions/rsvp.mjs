// Guest replies (RSVP).
// POST   /api/rsvp/:slug       -> a guest sends or changes their reply (public)
// GET    /api/rsvp/:slug       -> all replies for an invitation (signed in; staff: only their own invitations)
// DELETE /api/rsvp/:slug/:id   -> remove one reply, e.g. spam or a duplicate (signed in)
// GET    /api/rsvp/:slug  + header "x-replies-key"
//                              -> the customer's read-only view (the /replies page): the invitation's
//                                 title and the replies, without the ids guests use to edit their own reply
//
// Each reply is its own blob (rsvps/<slug>/<id>), so many guests answering at the
// same moment never overwrite each other. The reply id is random and long; the
// guest's browser keeps it, which lets that guest change their own reply later.
import { createHash, timingSafeEqual } from "node:crypto";
import {
  json, error, requireUser, canAccess, invitesStore, metaStore, rsvpStore, clientIp, randomId, isExpired, SLUG_RE, rsvpClosed,
  REPLIES_KEY_RE, displayTitle,
} from "../lib/shared.mjs";

const ID_RE = /^[a-f0-9]{20}$/;
const MAX_BODY = 6000;          // bytes
const MAX_REPLIES = 2000;       // per invitation
const RATE_MAX = 20;           // replies per IP per invitation...
const RATE_WINDOW = 60 * 60e3; // ...per hour

const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "");

/** Every reply for an invitation, newest first. */
async function loadReplies(slug) {
  const store = rsvpStore();
  const { blobs } = await store.list({ prefix: `${slug}/` });
  const all = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  return all.filter(Boolean).sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

/** Names guests can tick: the invitation's events plus the reception. */
const eventNames = (inv) => [...inv.events.map((e) => e.name), inv.reception?.enabled ? inv.reception.note || "Reception" : null].filter(Boolean);

/** The customer's replies page. Wrong key, unknown invitation or RSVP never set up: the same "not found". */
async function customerView(req, slug) {
  const key = req.headers.get("x-replies-key") || "";
  const inv = REPLIES_KEY_RE.test(key) ? await invitesStore().get(`${slug}.json`, { type: "json" }) : null;
  const a = Buffer.from(key), b = Buffer.from(inv?.repliesKey || "");
  if (!inv || a.length !== b.length || !timingSafeEqual(a, b)) return error("This replies link isn't valid. Ask us for a new one.", 404);
  const replies = (await loadReplies(slug)).map(({ id, ...r }) => r);
  return json({
    title: displayTitle(inv),
    rsvpOn: inv.rsvp?.enabled === true,
    deadline: inv.rsvp?.deadline || "",
    closed: rsvpClosed(inv),
    askEvents: inv.rsvp?.askEvents === true,
    events: eventNames(inv),
    replies,
  }, 200, { "cache-control": "no-store" });
}

async function rateLimited(slug, req, context) {
  const ip = createHash("sha256").update(String(clientIp(req, context))).digest("hex").slice(0, 24);
  const store = metaStore();
  const key = `rsvp-rate/${slug}/${ip}`;
  const rec = (await store.get(key, { type: "json" })) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > RATE_WINDOW) { rec.n = 0; rec.t = Date.now(); }
  if (rec.n >= RATE_MAX) return true;
  rec.n += 1;
  await store.setJSON(key, rec);
  return false;
}

async function guestReply(req, context, slug) {
  // JSON only: browsers can't send that cross-site without a CORS preflight, which we never allow.
  if (!(req.headers.get("content-type") || "").includes("application/json")) return error("Unsupported request", 415);
  const text = await req.text();
  if (text.length > MAX_BODY) return error("Your reply is too long.", 413);
  let body;
  try { body = JSON.parse(text); } catch { return error("Invalid request"); }
  if (!body || typeof body !== "object") return error("Invalid request");

  const inv = await invitesStore().get(`${slug}.json`, { type: "json" });
  if (!inv || !inv.published || isExpired(inv)) return error("This invitation isn't taking replies.", 404);
  if (!inv.rsvp?.enabled) return error("This invitation isn't taking replies.", 403);
  if (rsvpClosed(inv)) return error("Replies have closed.", 410);

  // Bots fill every field; people never see this one.
  if (str(body.website, 200)) return json({ ok: true, id: randomId(10) });

  const name = str(body.name, 80);
  if (!name) return error("Please add your name.");
  const attending = body.attending === "yes" ? "yes" : body.attending === "no" ? "no" : "";
  if (!attending) return error("Please choose whether you can come.");
  const max = inv.rsvp.maxGuests || 6;
  const guests = attending === "yes" ? Math.max(1, Math.min(max, Math.round(Number(body.guests)) || 1)) : 0;
  const allowed = new Set(eventNames(inv));
  const events = attending === "yes" && inv.rsvp.askEvents && Array.isArray(body.events)
    ? [...new Set(body.events.filter((e) => typeof e === "string" && allowed.has(e)))].slice(0, 13)
    : [];

  const store = rsvpStore();
  const now = new Date().toISOString();
  let id = typeof body.id === "string" && ID_RE.test(body.id) ? body.id : "";
  const previous = id ? await store.get(`${slug}/${id}`, { type: "json" }) : null;
  if (!previous) {
    id = randomId(10);
    const { blobs } = await store.list({ prefix: `${slug}/` });
    if (blobs.length >= MAX_REPLIES) return error("This invitation has reached its limit of replies.", 429);
  }
  if (await rateLimited(slug, req, context)) return error("Too many replies from this connection. Please try again later.", 429);

  const reply = {
    id, name, attending, guests, events,
    phone: str(body.phone, 30),
    message: str(body.message, 500),
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };
  await store.setJSON(`${slug}/${id}`, reply);
  return json({ ok: true, ...reply });
}

export default async (req, context) => {
  const parts = new URL(req.url).pathname.split("/"); // ["", "api", "rsvp", slug, id?]
  const slug = (parts[3] || "").replace(/\.html?$/, "");
  const id = parts[4] || "";
  if (!SLUG_RE.test(slug)) return error("Not found", 404);

  if (req.method === "POST" && !id) return guestReply(req, context, slug);
  if (req.method === "GET" && !id && req.headers.has("x-replies-key")) return customerView(req, slug);

  const { user, denied } = await requireUser(req);
  if (denied) return denied;
  const inv = await invitesStore().get(`${slug}.json`, { type: "json" });
  if (!inv || !canAccess(user, inv)) return error("Not found", 404);

  if (req.method === "GET" && !id) return json({ replies: await loadReplies(slug) });
  if (req.method === "DELETE" && ID_RE.test(id)) {
    await rsvpStore().delete(`${slug}/${id}`);
    return json({ ok: true });
  }
  return error("Method not allowed", 405);
};

export const config = { path: ["/api/rsvp/:slug", "/api/rsvp/:slug/:id"] };
