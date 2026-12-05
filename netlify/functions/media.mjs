// GET /media/:slug/:file  -> serves photos and songs from Netlify Blobs.
// File names are unique per upload, so responses are cached forever.
// Supports HTTP Range requests (required for audio playback on iPhone Safari).
import { mediaStore, SLUG_RE, FILE_RE } from "../lib/shared.mjs";

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

export default async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  const [, , slug, file] = new URL(req.url).pathname.split("/");
  if (!SLUG_RE.test(slug || "") || !FILE_RE.test(file || "")) return notFound();

  const entry = await mediaStore().getWithMetadata(`${slug}/${file}`, { type: "arrayBuffer" });
  if (!entry) return notFound();

  const data = entry.data;
  const size = data.byteLength;
  const headers = {
    "content-type": entry.metadata?.type || "application/octet-stream",
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000, immutable",
    "netlify-cdn-cache-control": "public, max-age=31536000, immutable, durable",
    "x-content-type-options": "nosniff",
  };

  const range = req.headers.get("range");
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (m) {
    let start = m[1] === "" ? size - Number(m[2]) : Number(m[1]);
    let end = m[1] === "" || m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
    if (Number.isNaN(start) || start < 0) start = 0;
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${size}` } });
    }
    const body = req.method === "HEAD" ? null : data.slice(start, end + 1);
    return new Response(body, {
      status: 206,
      headers: {
        ...headers,
        // Don't let the CDN store partial responses as if they were the whole file.
        "netlify-cdn-cache-control": "no-store",
        "content-range": `bytes ${start}-${end}/${size}`,
        "content-length": String(end - start + 1),
      },
    });
  }

  return new Response(req.method === "HEAD" ? null : data, {
    status: 200,
    headers: { ...headers, "content-length": String(size) },
  });
};

export const config = { path: "/media/:slug/:file" };
