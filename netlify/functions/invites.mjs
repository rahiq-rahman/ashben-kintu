// Builder API for invites.
// GET    /api/invites            -> list (admins: all; staff: only their own)
// GET    /api/invites/:slug      -> full invite JSON (staff: only their own)
// PUT    /api/invites/:slug      -> create/update (?create=1 refuses to overwrite)
// DELETE /api/invites/:slug      -> delete invite and its media (admins only)
//
// Pricing: a new invitation takes its design's default price, less the best public
// offer running that day. Only admins can change a price, give a discount or mark it
// paid, so staff can't alter revenue in any way.
import { purgeCache } from "@netlify/cache";
import {
  json, error, requireUser, isAdminUser, canAccess, invitesStore, mediaStore, sanitizeInvite, referencedMedia,
  updateIndex, loadIndex, loadPrices, cleanPrice, summary, SLUG_RE, randomId,
  loadOffers, autoDiscount, discountAmount, cleanInviteDiscount,
  publishedAtOf, expiresAtOf, cleanExpiry, addMonths, LINK_MONTHS, occasionOf, deleteReplies,
} from "../lib/shared.mjs";

async function purge(slug) {
  try {
    await purgeCache({ tags: [`invite-${slug}`] });
  } catch (e) {
    // Purging only works on Netlify (not in local dev). Never block a save on it.
    console.warn("purgeCache skipped:", e?.message);
  }
}

async function deleteMedia(slug, keep = new Set()) {
  const media = mediaStore();
  const { blobs } = await media.list({ prefix: `${slug}/` });
  await Promise.all(
    blobs.filter((b) => !keep.has(`/media/${b.key}`)).map((b) => media.delete(b.key))
  );
}

export default async (req) => {
  const { user, denied } = await requireUser(req);
  if (denied) return denied;
  const admin = isAdminUser(user);

  const url = new URL(req.url);
  // `netlify dev` retries 403/404 answers as "<path>.html" and ".htm"; drop that suffix so the real answer comes back.
  const slug = (url.pathname.split("/")[3] || "").replace(/\.html?$/, "");
  const store = invitesStore();

  // ----- list -----
  if (!slug) {
    if (req.method !== "GET") return error("Method not allowed", 405);
    const all = await loadIndex();
    const list = Object.values(all)
      .map((s) => ({ ...s, createdBy: s.createdBy || "admin", createdByName: s.createdByName || "Owner", publishedAt: publishedAtOf(s), expiresAt: expiresAtOf(s) }))
      .filter((s) => canAccess(user, s))
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    return json({ invites: list });
  }

  if (!SLUG_RE.test(slug)) return error("Link name must be 3–60 characters: lowercase letters, numbers and dashes.");
  const key = `${slug}.json`;

  if (req.method === "GET") {
    const inv = await store.get(key, { type: "json" });
    // Staff get the same "not found" for someone else's invite as for a missing one.
    return inv && canAccess(user, inv) ? json(inv) : error("Not found", 404);
  }

  if (req.method === "PUT") {
    let body;
    try { body = await req.json(); } catch { return error("Invalid JSON"); }

    const creating = url.searchParams.get("create") === "1";
    const existing = await store.get(key, { type: "json" });
    if (creating && existing) return error("That link name is already used. Pick another one.", 409);
    if (existing && !canAccess(user, existing)) return error("That link name is already used. Pick another one.", 409);

    const sanitized = sanitizeInvite(body, slug);
    if (occasionOf(sanitized) === "birthday") {
      if (!sanitized.celebrant.name) return error("Add the birthday person's name.");
    } else if (!sanitized.couple.groom.name && !sanitized.couple.bride.name) return error("Add at least one name.");

    // ----- business fields (never taken from staff input) -----
    // listPrice = before discount; price = what the customer pays (and what counts as revenue).
    let listPrice, discount;
    if (admin && body.listPrice !== undefined) {
      listPrice = cleanPrice(body.listPrice);
      discount = cleanInviteDiscount(body.discount);
    } else if (admin && body.price !== undefined && cleanPrice(body.price) !== null) {
      listPrice = cleanPrice(body.price); // an older builder page that only knows "price"
      discount = null;
    } else if (existing) {
      listPrice = cleanPrice(existing.listPrice ?? existing.price);
      discount = cleanInviteDiscount(existing.discount);
    } else {
      // New invitation: the design's price, less the best public offer running today.
      listPrice = cleanPrice((await loadPrices())[sanitized.template]);
      discount = autoDiscount(await loadOffers(), sanitized.template, listPrice);
    }
    listPrice = listPrice ?? 0;
    if (!discountAmount(listPrice, discount)) discount = null;
    const price = listPrice - discountAmount(listPrice, discount);
    const paid = admin ? body.paid === true : existing?.paid === true;

    const now = new Date().toISOString();

    // ----- link lifetime: starts at the first publish; only admins can change it -----
    const publishedAt = (existing && publishedAtOf(existing)) || (sanitized.published ? now : null);
    let expiresAt = existing ? expiresAtOf(existing) : null;
    if (!expiresAt && publishedAt) expiresAt = addMonths(publishedAt, LINK_MONTHS);
    if (admin && body.expiresAt !== undefined && cleanExpiry(body.expiresAt)) expiresAt = cleanExpiry(body.expiresAt);

    // ----- replies link key: made once RSVP is on; "resetRepliesKey" makes a new one (the old link stops working) -----
    let repliesKey = existing?.repliesKey || null;
    if (body.resetRepliesKey === true && existing?.repliesKey) repliesKey = null;
    if (!repliesKey && sanitized.rsvp?.enabled) repliesKey = randomId(16);

    const invite = {
      ...sanitized,
      repliesKey,
      price,
      listPrice,
      discount,
      paid,
      createdBy: existing ? existing.createdBy || "admin" : user.username,
      createdByName: existing ? existing.createdByName || "Owner" : user.name,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      publishedAt,
      expiresAt,
    };

    if (existing) await store.setJSON(key, invite);
    else {
      // onlyIfNew: two people can't both claim the same link name at once.
      const res = await store.setJSON(key, invite, { onlyIfNew: true });
      if (res?.modified === false) return error("That link name is already used. Pick another one.", 409);
    }
    await updateIndex((all) => { all[slug] = summary(invite); });
    // Remove uploads that are no longer used by this invite.
    await deleteMedia(slug, referencedMedia(invite));
    await purge(slug);
    return json(invite);
  }

  if (req.method === "DELETE") {
    if (!admin) return error("Only admins can delete invitations.", 403);
    await store.delete(key);
    await deleteMedia(slug);
    await deleteReplies(slug);
    await updateIndex((all) => { delete all[slug]; });
    await purge(slug);
    return json({ ok: true });
  }

  return error("Method not allowed", 405);
};

export const config = { path: ["/api/invites", "/api/invites/:slug"] };
