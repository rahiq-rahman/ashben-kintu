// Prices.
// GET /api/prices        -> { prices: { designId: number|null }, packages: [...], orders: { designId: count }, starts: { designId: number }, offers: [...] }
//                          (public: the website shows prices, offers running today, and order counts
//                          for "orders to date" / "Most popular": starts + orders. Only public, live offers are listed.)
// GET /api/prices?all=1  -> admins only; same, with every offer (private, switched off, ended or not started yet)
// PUT /api/prices        -> admins only; body { prices?: { designId: number|null }, packages?: { id: { price, advance } }, offers?: [...],
//                          starts?: { designId: number } }  (dummy starting numbers for "orders to date"; only the designs sent change)
//                          A null / empty price means "Message us" (design) or "Price on request" (package).
import {
  json, error, requireUser, loadPrices, loadPackages, loadOrderCounts, loadOrderStarts, loadOffers, savePricing,
  cleanPrice, cleanStart, cleanOffer, offerLive, TEMPLATE_RE, PACKAGE_IDS,
} from "../lib/shared.mjs";

// What the website needs to show an offer; never the private ones.
const publicOffer = ({ id, name, type, value, packages, designs, ends }) => ({ id, name, type, value, packages, designs, ends });

export default async (req) => {
  if (req.method === "GET") {
    const all = new URL(req.url).searchParams.get("all") === "1";
    if (all) {
      const { denied } = await requireUser(req, { admin: true });
      if (denied) return denied;
    }
    const [prices, packages, orders, starts, offers] = await Promise.all([loadPrices(), loadPackages(), loadOrderCounts().catch(() => ({})), loadOrderStarts(), loadOffers()]);
    return json(
      { prices, packages, orders, starts, offers: all ? offers : offers.filter((o) => o.public && offerLive(o)).map(publicOffer) },
      200,
      { "cache-control": all ? "no-store" : "public, max-age=0, must-revalidate" }
    );
  }
  if (req.method !== "PUT") return error("Method not allowed", 405);

  const { denied } = await requireUser(req, { admin: true });
  if (denied) return denied;

  let body;
  try { body = await req.json(); } catch { return error("Invalid JSON"); }

  let prices, packages, offers, starts;
  if (body?.prices && typeof body.prices === "object") {
    prices = {};
    for (const [id, v] of Object.entries(body.prices).slice(0, 100)) {
      if (TEMPLATE_RE.test(id)) prices[id] = cleanPrice(v);
    }
  }
  if (body?.packages && typeof body.packages === "object") {
    packages = {};
    for (const id of PACKAGE_IDS) {
      const p = body.packages[id];
      if (p && typeof p === "object") packages[id] = { price: cleanPrice(p.price), advance: cleanPrice(p.advance) };
    }
  }
  if (body?.starts && typeof body.starts === "object") {
    const known = await loadOrderStarts();
    starts = {};
    for (const [id, v] of Object.entries(body.starts).slice(0, 500)) {
      if (TEMPLATE_RE.test(id) && id in known) starts[id] = cleanStart(v);
    }
  }
  if (Array.isArray(body?.offers)) {
    const seen = new Set();
    offers = [];
    for (const raw of body.offers.slice(0, 50)) {
      const o = cleanOffer(raw);
      if (!o) return error(`Check the offer "${String(raw?.name || "").slice(0, 60) || "without a name"}": it needs a name and a discount (1–100% or an amount).`);
      if (o.starts && o.ends && o.ends < o.starts) return error(`"${o.name}" ends before it starts.`);
      if (seen.has(o.id)) continue;
      seen.add(o.id);
      offers.push(o);
    }
  }
  await savePricing({ prices, packages, offers, starts });
  const [p2, k2, o2, s2] = await Promise.all([loadPrices(), loadPackages(), loadOffers(), loadOrderStarts()]);
  return json({ prices: p2, packages: k2, offers: o2, starts: s2 });
};

export const config = { path: "/api/prices" };
