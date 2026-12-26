// Shared helpers for all Netlify Functions.
// Storage: Netlify Blobs (no external database needed).
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, createHash, randomBytes, scryptSync } from "node:crypto";
import templatesFile from "../../public/templates/templates.json" with { type: "json" };
import packagesFile from "../../public/templates/packages.json" with { type: "json" };

export const invitesStore = () => getStore({ name: "invites", consistency: "strong" });
export const mediaStore = () => getStore({ name: "media", consistency: "strong" });
export const metaStore = () => getStore({ name: "meta", consistency: "strong" });
export const rsvpStore = () => getStore({ name: "rsvps", consistency: "strong" });

/** Removes every guest reply of an invitation (when the invitation is deleted). */
export async function deleteReplies(slug) {
  const store = rsvpStore();
  const { blobs } = await store.list({ prefix: `${slug}/` });
  await Promise.all(blobs.map((b) => store.delete(b.key)));
}

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/;
export const TEMPLATE_RE = /^[a-z0-9-]{2,40}$/;
export const FILE_RE = /^[a-z0-9][a-z0-9._-]{2,80}$/;

const SESSION_COOKIE = "wis_session";
const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days

// ---------- Responses ----------
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}
export const error = (message, status = 400) => json({ error: message }, status);

// ---------- Safe read-modify-write for small JSON records ----------
/**
 * Atomically updates a JSON blob: reads it with its etag, applies `fn`, and
 * writes only if nobody else changed it meanwhile (retries otherwise). Without
 * this, two people saving at the same moment could drop each other's changes.
 * `fn` may return a value; it is passed back as `result`.
 */
export async function mutateJSON(store, key, init, fn) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const entry = await store.getWithMetadata(key, { type: "json" });
    const data = entry?.data ?? init();
    const result = await fn(data);
    const res = entry?.etag
      ? await store.setJSON(key, data, { onlyIfMatch: entry.etag })
      : await store.setJSON(key, data, { onlyIfNew: true });
    if (res?.modified !== false) return { data, result };
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  throw new Error("Busy, please try again.");
}

// ---------- Accounts ----------
// The owner signs in with ADMIN_PASSWORD (username "admin" unless ADMIN_USERNAME is set).
// Admins create further accounts in the builder: role "admin" (full access) or
// "staff" (create and edit only their own invitations, never delete).
export const OWNER = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{1,30}[a-z0-9]$/;
export const ROLES = ["admin", "staff"];
const USERS_KEY = "users.json";

export const loadUsers = async () => ((await metaStore().get(USERS_KEY, { type: "json" })) || { users: {} }).users;
export const mutateUsers = (fn) => mutateJSON(metaStore(), USERS_KEY, () => ({ users: {} }), (d) => fn(d.users));

export function hashPassword(pw) {
  const salt = randomBytes(16).toString("base64url");
  return { salt, hash: scryptSync(String(pw), salt, 32).toString("base64url") };
}
function checkPassword(pw, rec) {
  if (!rec?.salt || !rec?.hash) return false;
  const a = scryptSync(String(pw), rec.salt, 32);
  const b = Buffer.from(rec.hash, "base64url");
  return a.length === b.length && timingSafeEqual(a, b);
}

export const publicUser = (u) => ({ username: u.username, name: u.name, role: u.role, createdAt: u.createdAt, createdBy: u.createdBy });

/** Checks a username + password. Returns the user ({username, name, role, owner}) or null. */
export async function authenticate(username, password) {
  const name = String(username || "").trim().toLowerCase() || OWNER;
  if (name === OWNER) return passwordMatches(password) ? { username: OWNER, name: "Owner", role: "admin", owner: true } : null;
  const u = (await loadUsers())[name];
  if (!u) {
    scryptSync("x", "timing-equaliser", 32); // same work whether or not the user exists
    return null;
  }
  if (!checkPassword(password, u)) return null;
  return { username: u.username, name: u.name, role: u.role };
}

// ---------- Sessions ----------
function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  const pw = process.env.ADMIN_PASSWORD || "";
  // Fallback: derive from the admin password so sessions still work if
  // SESSION_SECRET was not set. Changing the password logs everyone out.
  return createHash("sha256").update("wis::" + pw).digest("hex");
}

const b64url = (buf) => Buffer.from(buf).toString("base64url");
const nowSec = () => Math.floor(Date.now() / 1000);

export function signSession(user) {
  const payload = b64url(JSON.stringify({ u: user.username, iat: nowSec(), exp: nowSec() + SESSION_TTL, n: b64url(randomBytes(8)) }));
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function parseSession(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = createHmac("sha256", secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof p.exp === "number" && p.exp > nowSec() && typeof p.u === "string" ? p : null;
  } catch {
    return null;
  }
}

export function readCookie(req, name) {
  const header = req.headers.get("cookie") || "";
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return null;
}

/**
 * The signed-in user, re-checked against the account list on every request, so
 * deleting an account or resetting its password signs that person out at once.
 */
export async function currentUser(req) {
  if (!process.env.ADMIN_PASSWORD) return null;
  const p = parseSession(readCookie(req, SESSION_COOKIE));
  if (!p) return null;
  if (p.u === OWNER) return { username: OWNER, name: "Owner", role: "admin", owner: true };
  const u = (await loadUsers())[p.u];
  if (!u || (p.iat || 0) < (u.since || 0)) return null;
  return { username: u.username, name: u.name, role: u.role };
}

export const isAdminUser = (user) => user?.role === "admin";

export function sessionCookie(token, maxAge = SESSION_TTL) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export function passwordMatches(input) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = createHash("sha256").update(String(input)).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

/**
 * Guard for signed-in API routes. Requires a valid session and, for
 * state-changing requests, the custom `x-wis` header (blocks CSRF: other
 * sites cannot send custom headers without a CORS preflight we never allow).
 * Returns { user } or { denied: Response }.
 */
export async function requireUser(req, { admin = false } = {}) {
  if (!process.env.ADMIN_PASSWORD) return { denied: error("ADMIN_PASSWORD is not configured on Netlify.", 500) };
  if (req.method !== "GET" && req.method !== "HEAD" && req.headers.get("x-wis") !== "1") {
    return { denied: error("Missing request header", 403) };
  }
  const user = await currentUser(req);
  if (!user) return { denied: error("Not signed in", 401) };
  if (admin && !isAdminUser(user)) return { denied: error("Only admins can do this.", 403) };
  return { user };
}

export const clientIp = (req, context) =>
  context?.ip || req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for") || "unknown";

export const randomId = (bytes = 5) => randomBytes(bytes).toString("hex");

// ---------- Invite validation ----------
const LANGS = ["en", "bn", "hi"];
const EMBLEMS = ["ganesh", "bismillah", "monogram", "none", "custom"];
const ICONS = ["haldi", "mehendi", "sangeet", "pheras", "nikah", "puja", "reception", "rings"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const TZ_RE = /^[+-]\d{2}:\d{2}$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const PALETTE_RE = /^[a-z0-9-]{1,30}$/;

const str = (v, max = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "");
const pick = (v, list, def) => (list.includes(v) ? v : def);
const match = (v, re) => (typeof v === "string" && re.test(v) ? v : "");
const bool = (v, def = false) => (typeof v === "boolean" ? v : def);

function webUrl(v) {
  const s = str(v, 1000);
  if (!s) return "";
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function mediaSrc(v, slug) {
  const s = str(v, 300);
  if (s.startsWith(`/media/${slug}/`) && FILE_RE.test(s.slice(`/media/${slug}/`.length))) return s;
  if (/^\/templates\/_demo\/[a-z0-9._-]+$/.test(s)) return s;
  return "";
}

/** One of our own songs (templates.json "songs"); anything else is dropped. */
const LIBRARY_SONGS = new Set((templatesFile.songs || []).map((x) => x.src));
function librarySong(v) {
  const s = str(v, 120);
  return LIBRARY_SONGS.has(s) ? s : "";
}

function person(p = {}) {
  return { name: str(p.name, 80), parents: str(p.parents, 160) };
}

function event(e = {}) {
  return {
    name: str(e.name, 60),
    date: match(e.date, DATE_RE),
    time: match(e.time, TIME_RE),
    place: str(e.place, 200),
    dress: str(e.dress, 80),
    color: match(e.color, COLOR_RE) || "#c9a34e",
    color2: match(e.color2, COLOR_RE),
    icon: pick(e.icon, ICONS, "rings"),
  };
}

// ---------- Occasions ----------
// Each design belongs to a package (wedding, birthday, anniversary…); that decides which
// fields the invitation uses: a couple for weddings and anniversaries, one person for birthdays.
const OCCASION_BY_TEMPLATE = Object.fromEntries(templatesFile.templates.map((t) => [t.id, t.package || "wedding"]));
export const occasionOf = (inv) => OCCASION_BY_TEMPLATE[inv?.template] || "wedding";

/** The name line for lists, titles and link previews. */
export function displayTitle(inv) {
  if (occasionOf(inv) === "birthday") {
    const c = inv.celebrant || {};
    return [c.name, c.age ? `turns ${c.age}` : ""].filter(Boolean).join(" ");
  }
  const g = inv.couple?.groom?.name, b = inv.couple?.bride?.name;
  return (inv.couple?.brideFirst ? [b, g] : [g, b]).filter(Boolean).join(" & ");
}

/** "Wishes from family": one per line, "Name: message" (the studio collects and adds them). */
function wishes(v) {
  const lines = Array.isArray(v) ? v : typeof v === "string" ? v.split(/\r?\n/) : [];
  return lines.slice(0, 24).map((w) => {
    if (w && typeof w === "object") return { from: str(w.from, 60), text: str(w.text, 280) };
    const m = String(w).match(/^\s*([^:]{1,60}):\s*(.+)$/);
    return m ? { from: str(m[1], 60), text: str(m[2], 280) } : { from: "", text: str(w, 280) };
  }).filter((w) => w.text);
}

export function sanitizeInvite(input, slug) {
  const d = input && typeof input === "object" ? input : {};
  const couple = d.couple || {};
  const wedding = d.wedding || {};
  const reception = d.reception || {};
  const music = d.music || {};
  const photos = Array.isArray(d.photos) ? d.photos : [];
  const events = Array.isArray(d.events) ? d.events : [];

  return {
    slug,
    template: match(d.template, TEMPLATE_RE) || "royal-velvet",
    published: bool(d.published, true),
    lang: pick(d.lang, LANGS, "en"),
    emblem: pick(d.emblem, EMBLEMS, "none"),
    palette: match(d.palette, PALETTE_RE),
    // Optional per invitation: off unless the builder turns it on.
    rsvp: {
      enabled: bool(d.rsvp?.enabled, false),
      deadline: match(d.rsvp?.deadline, DATE_RE),
      maxGuests: Math.max(1, Math.min(20, Math.round(Number(d.rsvp?.maxGuests)) || 6)),
      askEvents: bool(d.rsvp?.askEvents, false),
    },
    emblemSrc: mediaSrc(d.emblemSrc, slug),
    celebrant: {
      name: str(d.celebrant?.name, 80),
      age: Number.isInteger(Number(d.celebrant?.age)) && Number(d.celebrant.age) > 0 && Number(d.celebrant.age) < 130 ? Number(d.celebrant.age) : null,
      line: str(d.celebrant?.line, 160),
    },
    letter: str(d.letter, 3000),
    wishes: wishes(d.wishes),
    couple: {
      groom: person(couple.groom),
      bride: person(couple.bride),
      brideFirst: bool(couple.brideFirst, false),
    },
    inviteLine: str(d.inviteLine, 240),
    closingLine: str(d.closingLine, 160),
    wedding: {
      title: str(wedding.title, 60),
      date: match(wedding.date, DATE_RE),
      time: match(wedding.time, TIME_RE),
      tz: match(wedding.tz, TZ_RE) || "+06:00",
      venue: str(wedding.venue, 120),
      address: str(wedding.address, 300),
      mapsUrl: webUrl(wedding.mapsUrl),
    },
    events: events.slice(0, 12).map(event).filter((e) => e.name),
    reception: {
      enabled: bool(reception.enabled, false),
      date: match(reception.date, DATE_RE),
      time: match(reception.time, TIME_RE),
      place: str(reception.place, 200),
      dress: str(reception.dress, 80),
      note: str(reception.note, 200),
    },
    photos: photos
      .slice(0, 12)
      .map((p) => ({ src: mediaSrc(p?.src, slug), caption: str(p?.caption, 100) }))
      .filter((p) => p.src),
    coverIndex: Math.max(0, Math.min(11, Number.isInteger(d.coverIndex) ? d.coverIndex : 0)),
    music: {
      type: pick(music.type, ["none", "mp3", "library", "youtube"], "none"),
      src: music.type === "library" ? librarySong(music.src) : mediaSrc(music.src, slug),
      youtube: webUrl(music.youtube),
    },
    ogImage: mediaSrc(d.ogImage, slug),
    notes: str(d.notes, 1000), // private admin notes (never rendered in the invite)
  };
}

/** Every /media/... path referenced by an invite (for cleanup). */
export function referencedMedia(invite) {
  const set = new Set();
  for (const p of invite.photos) set.add(p.src);
  [invite.music.src, invite.ogImage, invite.emblemSrc].forEach((s) => s && set.add(s));
  return set;
}

// ---------- Prices and packages ----------
// Built-in defaults come from public/templates/templates.json (price per design)
// and public/templates/packages.json (the packages on the website). Admins can
// override them in the builder; overrides live in Blobs. A stored null means
// "no price / price on request" and wins over the default.
const PRICES_KEY = "prices.json";
const storedPricing = async () => (await metaStore().get(PRICES_KEY, { type: "json" })) || {};

export async function loadPrices() {
  const stored = (await storedPricing()).prices || {};
  const out = {};
  for (const t of templatesFile.templates) out[t.id] = cleanPrice(t.price);
  for (const [id, v] of Object.entries(stored)) out[id] = cleanPrice(v);
  return out;
}

export async function loadPackages() {
  const stored = (await storedPricing()).packages || {};
  return packagesFile.packages.map((p) => {
    const o = stored[p.id] || {};
    return { ...p, price: "price" in o ? cleanPrice(o.price) : cleanPrice(p.price), advance: "advance" in o ? cleanPrice(o.advance) : cleanPrice(p.advance) };
  });
}

// "Orders to date" on the website = a starting number per design + real orders.
// The starting numbers are dummy figures: templates.json "ordersStart" is the default,
// and admins change them on the dashboard (stored next to the prices).
export const cleanStart = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(1000000, n)) : 0; };
export async function loadOrderStarts() {
  const stored = (await storedPricing()).starts || {};
  const out = {};
  for (const t of templatesFile.templates) out[t.id] = cleanStart(t.ordersStart);
  for (const [id, v] of Object.entries(stored)) if (id in out) out[id] = cleanStart(v);
  return out;
}

export const PACKAGE_IDS = packagesFile.packages.map((p) => p.id);
export const savePricing = ({ prices, packages, offers, starts }) =>
  mutateJSON(metaStore(), PRICES_KEY, () => ({}), (d) => {
    if (prices) d.prices = prices;
    if (starts) d.starts = { ...(d.starts || {}), ...starts };
    if (packages) d.packages = packages;
    if (offers) d.offers = offers;
  });

// ---------- Offers and discounts ----------
// An offer is a discount admins set up once (e.g. "Eid offer, 20% off wedding designs").
//  - public offers show on the website and apply automatically to new invitations
//  - private offers are only picked by an admin on a single invitation (e.g. "Friends & family")
// On an invitation, `listPrice` is the price before any discount and `discount` is a snapshot
// { offerId, name, type, value } so later changes to an offer never change old invitations.
// `price` stays the final amount the customer pays, and is what counts as revenue.
const OFFER_ID_RE = /^[a-z0-9-]{1,40}$/;
const PACKAGE_BY_TEMPLATE = Object.fromEntries(templatesFile.templates.map((t) => [t.id, t.package || "wedding"]));
const cleanText = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const cleanDay = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/** { type: "percent", value: 1–100 } or { type: "amount", value: 1–10,000,000 }; anything else is null. */
function cleanDiscountValue(type, value) {
  if (type === "percent") {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n >= 1 && n <= 100 ? { type, value: n } : null;
  }
  if (type === "amount") {
    const n = cleanPrice(value);
    return n ? { type, value: n } : null;
  }
  return null;
}

export function cleanOffer(o) {
  if (!o || typeof o !== "object" || !OFFER_ID_RE.test(o.id || "")) return null;
  const d = cleanDiscountValue(o.type, o.value);
  const name = cleanText(o.name, 60);
  if (!d || !name) return null;
  return {
    id: o.id, name, ...d,
    packages: Array.isArray(o.packages) ? [...new Set(o.packages.filter((p) => PACKAGE_IDS.includes(p)))] : [],
    designs: Array.isArray(o.designs) ? [...new Set(o.designs.filter((t) => t in PACKAGE_BY_TEMPLATE))] : [],
    starts: cleanDay(o.starts),
    ends: cleanDay(o.ends),
    active: o.active !== false,
    public: o.public === true,
  };
}

export async function loadOffers() {
  const stored = (await storedPricing()).offers;
  return Array.isArray(stored) ? stored.map(cleanOffer).filter(Boolean) : [];
}

/** Switched on and inside its dates (whole days, Bangladesh time). */
export function offerLive(o, now = Date.now()) {
  if (!o.active) return false;
  if (o.starts && now < Date.parse(`${o.starts}T00:00:00+06:00`)) return false;
  if (o.ends && now > Date.parse(`${o.ends}T23:59:59+06:00`)) return false;
  return true;
}

/** No packages and no designs ticked means the offer covers everything. */
export const offerCovers = (o, templateId) =>
  (!o.packages.length && !o.designs.length) || o.designs.includes(templateId) || o.packages.includes(PACKAGE_BY_TEMPLATE[templateId]);

/** How much a discount takes off a price (never more than the price). */
export function discountAmount(listPrice, d) {
  if (!d || !(listPrice > 0)) return 0;
  const off = d.type === "percent" ? Math.round((listPrice * d.value) / 100) : d.value;
  return Math.min(listPrice, Math.max(0, off || 0));
}

/** The public live offer that saves the most on this design, as an invitation discount. */
export function autoDiscount(offers, templateId, listPrice, now = Date.now()) {
  let best = null, bestOff = 0;
  for (const o of offers) {
    if (!o.public || !offerLive(o, now) || !offerCovers(o, templateId)) continue;
    const off = discountAmount(listPrice, o);
    if (off > bestOff) { best = o; bestOff = off; }
  }
  return best ? { offerId: best.id, name: best.name, type: best.type, value: best.value } : null;
}

/** A discount on one invitation, as sent by an admin. */
export function cleanInviteDiscount(d) {
  if (!d || typeof d !== "object") return null;
  const v = cleanDiscountValue(d.type, d.value);
  if (!v) return null;
  return { offerId: OFFER_ID_RE.test(d.offerId || "") ? d.offerId : null, name: cleanText(d.name, 60) || "Discount", ...v };
}

/** A price is a whole amount, 0 to 10,000,000. Anything else is null. */
export function cleanPrice(v) {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1e7 ? Math.round(n) : null;
}

/** Fields that belong to the business, never to the guest page. */
export const PRIVATE_FIELDS = ["notes", "price", "listPrice", "discount", "paid", "createdBy", "createdByName", "publishedAt", "expiresAt", "repliesKey"];

// Replies link: /replies/#<slug>.<repliesKey> lets the customer read (never change) their guest replies.
// The key is long and random, lives only on the invitation, and is never shown on the invitation page.
export const REPLIES_KEY_RE = /^[a-f0-9]{32}$/;

// ---------- Link lifetime ----------
// A guest link stays open for LINK_MONTHS from the first time it is published
// (drafts don't use up time). Admins can extend it. After that, guests see an
// "invitation has ended" page; the invitation itself and its revenue are kept.
export const LINK_MONTHS = 24;

/** Same day-of-month N months later, clamped (31 Aug + 6 months = 28/29 Feb). */
export function addMonths(iso, n) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString();
}

/** When an invite was first published (older invites: when they were made, if live). */
export const publishedAtOf = (inv) => inv.publishedAt || (inv.published ? inv.createdAt : null) || null;
/** When the guest link stops working, or null while it has never been published. */
export const expiresAtOf = (inv) => inv.expiresAt || (publishedAtOf(inv) ? addMonths(publishedAtOf(inv), LINK_MONTHS) : null);
export const isExpired = (inv, now = Date.now()) => {
  const e = expiresAtOf(inv);
  return Boolean(e) && Date.parse(e) <= now;
};

/** An admin-chosen expiry: "YYYY-MM-DD" means the end of that day in Bangladesh time. */
export function cleanExpiry(v) {
  if (typeof v !== "string") return null;
  const iso = DATE_RE.test(v) ? `${v}T23:59:59+06:00` : v;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const year = new Date(t).getUTCFullYear();
  return year >= 2020 && year <= 2100 ? new Date(t).toISOString() : null;
}

// ---------- Small index of invites so the admin list and dashboard are one read ----------
export const loadIndex = async () => ((await metaStore().get("index.json", { type: "json" })) || { invites: {} }).invites;
export const updateIndex = (mutator) => mutateJSON(metaStore(), "index.json", () => ({ invites: {} }), (d) => mutator(d.invites));

/** Orders to date per design ({ designId: count }), from the invitation index. Counts only, no customer data. */
export async function loadOrderCounts() {
  const counts = {};
  for (const s of Object.values(await loadIndex())) {
    if (s && typeof s.template === "string" && TEMPLATE_RE.test(s.template)) counts[s.template] = (counts[s.template] || 0) + 1;
  }
  return counts;
}

export function summary(inv) {
  const g = inv.couple.groom.name, b = inv.couple.bride.name;
  return {
    slug: inv.slug,
    template: inv.template,
    title: displayTitle(inv),
    occasion: occasionOf(inv),
    date: inv.wedding.date,
    published: inv.published,
    price: cleanPrice(inv.price),
    listPrice: cleanPrice(inv.listPrice ?? inv.price),
    discountName: inv.discount?.name || "",
    paid: inv.paid === true,
    createdBy: inv.createdBy || OWNER,
    createdByName: inv.createdByName || "Owner",
    publishedAt: publishedAtOf(inv),
    expiresAt: expiresAtOf(inv),
    updatedAt: inv.updatedAt,
    createdAt: inv.createdAt,
  };
}

/** True once the reply-by date has passed (end of that day in the event's time zone). */
export function rsvpClosed(inv, now = Date.now()) {
  const day = inv.rsvp?.deadline;
  if (!day) return false;
  const end = Date.parse(`${day}T23:59:59${inv.wedding?.tz || "+06:00"}`);
  return Number.isFinite(end) && now > end;
}

/** Staff only ever see and touch invitations they created. */
export const canAccess = (user, inv) => isAdminUser(user) || (inv?.createdBy || OWNER) === user.username;

export const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
