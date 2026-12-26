// Customer reviews shown on the homepage.
// GET /api/reviews  -> [{ name, text, design?, rating? }]   (public)
// PUT /api/reviews  -> admins only; body { reviews: [...] } replaces the whole list.
import { json, error, requireUser, metaStore } from "../lib/shared.mjs";

const KEY = "reviews";
const MAX_REVIEWS = 100;
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function cleanReview(raw) {
  const name = clean(raw?.name, 80);
  const text = clean(raw?.text, 600);
  if (!name || !text) return null;
  const out = { name, text };
  const design = clean(raw?.design, 60);
  if (design) out.design = design;
  const rating = Math.round(Number(raw?.rating));
  if (rating >= 1 && rating <= 5) out.rating = rating;
  return out;
}

export default async (req) => {
  if (req.method === "GET") {
    const list = (await metaStore().get(KEY, { type: "json" })) || [];
    return json(list, 200, { "cache-control": "public, max-age=0, must-revalidate" });
  }
  if (req.method !== "PUT") return error("Method not allowed", 405);

  const { denied } = await requireUser(req, { admin: true });
  if (denied) return denied;

  let body;
  try { body = await req.json(); } catch { return error("Invalid JSON"); }
  if (!Array.isArray(body?.reviews)) return error("Send a list of reviews.");
  if (body.reviews.length > MAX_REVIEWS) return error(`Keep it to ${MAX_REVIEWS} reviews or fewer.`);

  const reviews = [];
  for (const raw of body.reviews) {
    const r = cleanReview(raw);
    if (!r) return error(`Every review needs a name and the review text. Check "${clean(raw?.name, 40) || "a review without a name"}".`);
    reviews.push(r);
  }
  await metaStore().setJSON(KEY, reviews);
  return json(reviews);
};

export const config = { path: "/api/reviews" };
