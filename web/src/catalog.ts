import { money } from "./config";

// Data model for the showcase. Logic mirrors the old public/assets/site.js, so the prices,
// offers, popularity and filters come out the same.

export interface Palette {
  id: string;
  name: string;
  colors: string[];
  shift?: boolean;
}

export interface Offer {
  name: string;
  type: "percent" | "amount";
  value: number;
  ends?: string;
  packages: string[];
  designs: string[];
}

export interface Priced {
  price?: number | null;
  listPrice?: number | null;
  offer?: Offer | null;
}

export interface Pack extends Priced {
  id: string;
  tag: string;
  name: string;
  tagline: string;
  advance?: number;
  accent: string;
  soft: string;
  features: string[];
  compare?: Record<string, unknown>;
  orders: number;
}

export interface Template extends Priced {
  id: string;
  name: string;
  code: string;
  category?: string;
  style?: string;
  tagline?: string;
  description?: string;
  features?: string[];
  ceremonies?: string[];
  package: string;
  colors: string[];
  palettes?: Palette[];
  featured?: boolean;
  added?: string;
  ordersStart?: number;
  demoLang?: string;
  orders: number;
  pack?: Pack;
  _hay: string;
}

export interface CompareRow {
  key: string;
  label: string;
}

export interface Catalog {
  templates: Template[];
  packages: Pack[];
  compareRows: CompareRow[];
  popularDesign: string;
  popularPack: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>;

const DEFAULT_COLORS = ["#0d3b30", "#c9a34e", "#f4e2a8", "#fbf7ec"];

// ---------------------------------------------------------------- offers
const offerOff = (list: number, o: Offer) =>
  Math.min(list, Math.max(0, o.type === "percent" ? Math.round((list * o.value) / 100) : o.value));

export function withOffer<T extends Priced>(x: T, offers: Offer[], covers: (o: Offer) => boolean): T {
  const listPrice = x.price;
  let offer: Offer | null = null;
  let bestOff = 0;
  if (typeof listPrice === "number" && listPrice > 0) {
    for (const o of offers.filter(covers)) {
      const off = offerOff(listPrice, o);
      if (off > bestOff) {
        offer = o;
        bestOff = off;
      }
    }
  }
  return { ...x, listPrice, offer, price: offer && typeof listPrice === "number" ? listPrice - offerOff(listPrice, offer) : x.price };
}

export const offerShort = (o: Offer) => (o.type === "percent" ? `${o.value}% off` : `${money(o.value)} off`);
const untilText = (o: Offer) =>
  o.ends ? ` until ${new Date(`${o.ends}T12:00:00+06:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "";
export const offerLine = (o: Offer) => `${o.name}: ${offerShort(o)}${untilText(o)}`;

// ---------------------------------------------------------------- loading
function haystack(t: Template): string {
  return [t.name, t.code, t.category, t.style, t.tagline, t.description, ...(t.features || []), ...(t.ceremonies || []), t.pack ? t.pack.tag : ""]
    .join(" ")
    .toLowerCase();
}

export function topOf(pairs: [string, number][]): string {
  let best = "";
  let max = 0;
  for (const [id, n] of pairs) {
    if (n > max) {
      max = n;
      best = id;
    }
  }
  return best;
}

/** Builds the catalogue from templates.json, the live prices (/api/prices, may be null) and packages.json. */
export function enrich(rawTemplates: Raw[], live: Raw | null, file: Raw): Catalog {
  const prices: Record<string, number | null> = live?.prices || {};
  const orders: Record<string, number> = live?.orders || {};
  const starts: Record<string, number> = live?.starts || {};
  const offers: Offer[] = (Array.isArray(live?.offers) ? (live?.offers as Raw[]) : []).map((o) => ({
    ...o,
    packages: o.packages ?? [],
    designs: o.designs ?? [],
  })) as Offer[];
  const everything = (o: Offer) => !o.packages.length && !o.designs.length;
  const fileCompare: Record<string, unknown> = Object.fromEntries((file.packages || []).map((p: Raw) => [p.id, p.compare]));

  const packs: Raw[] = (live?.packages || file.packages || []).map((p: Raw) =>
    withOffer<Raw>({ ...p, compare: p.compare || fileCompare[p.id] }, offers, (o) => everything(o) || o.packages.includes(p.id)),
  );

  const temps: Raw[] = rawTemplates.map((t: Raw) => {
    const price = t.id in prices ? prices[t.id] : t.price;
    const base = { ...t, price, colors: t.colors?.length ? t.colors : DEFAULT_COLORS };
    const priced = withOffer(base, offers, (o) => everything(o) || o.designs.includes(t.id) || o.packages.includes(t.package));
    const count = (Number(t.id in starts ? starts[t.id] : t.ordersStart) || 0) + (Number(orders[t.id]) || 0);
    return { ...priced, orders: count };
  });

  const packages = packs.map((p) => ({
    ...p,
    orders: temps.filter((t) => t.package === p.id).reduce((n, t) => n + t.orders, 0),
  })) as Pack[];
  const byId: Record<string, Pack> = Object.fromEntries(packages.map((p) => [p.id, p]));

  const templates: Template[] = temps.map((t) => {
    const x = { ...t, pack: byId[t.package] } as Template;
    return { ...x, _hay: haystack(x) };
  });

  return {
    templates,
    packages,
    compareRows: file.compareRows || [],
    popularDesign: topOf(templates.map((t) => [t.id, t.orders] as [string, number])),
    popularPack: topOf(packages.map((p) => [p.id, p.orders] as [string, number])),
  };
}

// ---------------------------------------------------------------- labels
export const isNew = (t: Template) => !!t.added && Date.now() - Date.parse(t.added) < 45 * 86400000;
export const ordersLine = (n: number) => (n > 0 ? `${n.toLocaleString("en-IN")} order${n === 1 ? "" : "s"} to date` : "");
export const ceremoniesOf = (t: Template): string[] => t.ceremonies || [];
const andList = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
export function metaLine(t: Template): string {
  const c = ceremoniesOf(t);
  return t.category ? `${t.category}${c.length ? `, for ${andList(c)}` : ""}` : andList(c);
}

// ---------------------------------------------------------------- colourways
export const palettesOf = (t: Template): Palette[] =>
  t.palettes && t.palettes.length ? t.palettes : [{ id: "", name: "", colors: t.colors }];
export const palId = (p: Palette) => (p.shift ? p.id : "");
export const findPal = (t: Template, id?: string): Palette =>
  palettesOf(t).find((p) => palId(p) === (id || "")) || palettesOf(t)[0];
export const demoUrl = (t: Template, id: string) => `/templates/${t.id}/${id ? `?palette=${encodeURIComponent(id)}` : ""}`;

export function chooseText(t: Template, id?: string): string {
  const p = findPal(t, id);
  const colour = palettesOf(t).length > 1 && p.name ? ` in ${p.name}` : "";
  return `Assalamu alaikum! We'd like the ${t.name} design (${t.code})${colour}.`;
}

// ---------------------------------------------------------------- filtering
export type SortKey = "featured" | "new" | "price-asc" | "price-desc" | "name";

export const SORTS: Record<SortKey, (a: Template, b: Template) => number> = {
  featured: (a, b) => Number(b.featured === true) - Number(a.featured === true) || (b.added || "").localeCompare(a.added || ""),
  new: (a, b) => (b.added || "").localeCompare(a.added || ""),
  "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
  name: (a, b) => a.name.localeCompare(b.name),
};

export const isSort = (s: string | null): s is SortKey => !!s && Object.prototype.hasOwnProperty.call(SORTS, s);

export interface Filters {
  occasion: string;
  q: string;
  ceremony: string;
  style: string;
  sort: SortKey;
}

export function viewOf(all: Template[], F: Filters): Template[] {
  const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
  return all
    .filter(
      (t) =>
        (!F.occasion || t.package === F.occasion) &&
        (!F.ceremony || ceremoniesOf(t).includes(F.ceremony)) &&
        (!F.style || t.category === F.style) &&
        words.every((w) => t._hay.includes(w)),
    )
    .sort(SORTS[F.sort] || SORTS.featured);
}

/** Counts values, most common first (ties A–Z), for the filter menus. */
export function counts(list: Template[], fn: (t: Template) => string | string[] | undefined): [string, number][] {
  const m = new Map<string, number>();
  list.forEach((t) => {
    const v = fn(t);
    (Array.isArray(v) ? v : [v]).filter(Boolean).forEach((x) => m.set(x as string, (m.get(x as string) || 0) + 1));
  });
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
