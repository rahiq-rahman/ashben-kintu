// POST /api/upload?slug=&kind=photo|song|og|emblem&ext=jpg&id=&part=0&total=1
// Body: raw file bytes (not base64, not multipart).
// Large files (songs) are sent in chunks of <= 4 MB because Netlify Functions
// accept at most ~6 MB per request. The last chunk assembles the file.
import { json, error, requireUser, canAccess, invitesStore, mediaStore, SLUG_RE, randomId } from "../lib/shared.mjs";

const TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
};
const KINDS = {
  photo: { exts: ["jpg", "webp", "png"], max: 3 * 1024 * 1024 },
  og: { exts: ["jpg"], max: 1 * 1024 * 1024 },
  emblem: { exts: ["png", "webp", "jpg"], max: 2 * 1024 * 1024 },
  song: { exts: ["mp3", "m4a"], max: 15 * 1024 * 1024 },
};
const MAX_PART = 4.5 * 1024 * 1024;

function looksLike(ext, bytes) {
  const b = new Uint8Array(bytes.slice(0, 12));
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  switch (ext) {
    case "jpg": return b[0] === 0xff && b[1] === 0xd8;
    case "png": return b[0] === 0x89 && ascii(1, 4) === "PNG";
    case "webp": return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "mp3": return ascii(0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
    case "m4a": return ascii(4, 8) === "ftyp";
    default: return false;
  }
}

export default async (req) => {
  const { user, denied } = await requireUser(req);
  if (denied) return denied;
  if (req.method !== "POST") return error("Method not allowed", 405);

  const q = new URL(req.url).searchParams;
  const slug = q.get("slug") || "";
  const kind = q.get("kind") || "";
  const ext = (q.get("ext") || "").toLowerCase();
  const part = Number(q.get("part") || 0);
  const total = Number(q.get("total") || 1);
  const id = (q.get("id") || "").replace(/[^a-z0-9]/g, "").slice(0, 24);

  if (!SLUG_RE.test(slug)) return error("Bad link name");
  // Staff may only upload to their own invitations (or a link name nobody has saved yet).
  const owner = await invitesStore().get(`${slug}.json`, { type: "json" });
  if (owner && !canAccess(user, owner)) return error("That link name is already used. Pick another one.", 409);
  const rule = KINDS[kind];
  if (!rule || !rule.exts.includes(ext)) return error("File type not allowed");
  if (!Number.isInteger(part) || !Number.isInteger(total) || total < 1 || total > 8 || part < 0 || part >= total) {
    return error("Bad chunk info");
  }
  if (total > 1 && !id) return error("Missing upload id");

  const bytes = await req.arrayBuffer();
  if (!bytes.byteLength) return error("Empty file");
  if (bytes.byteLength > MAX_PART) return error("Chunk too large");
  if (part === 0 && !looksLike(ext, bytes)) return error("That file doesn't look like a valid ." + ext);

  const media = mediaStore();
  const file = `${kind}-${randomId()}.${ext}`;
  const key = `${slug}/${file}`;

  if (total === 1) {
    if (bytes.byteLength > rule.max) return error(`File too large (max ${Math.round(rule.max / 1048576)} MB)`);
    await media.set(key, bytes, { metadata: { type: TYPES[ext], size: bytes.byteLength } });
    return json({ src: `/media/${key}` });
  }

  // Chunked upload
  const partKey = `_parts/${slug}/${id}/${part}`;
  await media.set(partKey, bytes);
  if (part < total - 1) return json({ ok: true, part });

  // Last chunk: assemble.
  const chunks = [];
  let size = 0;
  for (let i = 0; i < total; i++) {
    const c = await media.get(`_parts/${slug}/${id}/${i}`, { type: "arrayBuffer" });
    if (!c) return error("A chunk is missing, please retry the upload", 409);
    chunks.push(new Uint8Array(c));
    size += c.byteLength;
  }
  if (size > rule.max) return error(`File too large (max ${Math.round(rule.max / 1048576)} MB)`);
  const out = new Uint8Array(size);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.byteLength; }

  await media.set(key, out.buffer, { metadata: { type: TYPES[ext], size } });
  await Promise.all(chunks.map((_, i) => media.delete(`_parts/${slug}/${id}/${i}`)));
  return json({ src: `/media/${key}` });
};

export const config = { path: "/api/upload" };
