// POST /api/login  { username, password }  -> sets session cookie
// POST /api/logout                          -> clears cookie
// GET  /api/me                              -> { user: {username, name, role} | null, configured }
import { json, error, authenticate, signSession, sessionCookie, currentUser, metaStore, clientIp } from "../lib/shared.mjs";

const MAX_FAILS = 8;
const WINDOW_MS = 15 * 60 * 1000;

export default async (req, context) => {
  const path = new URL(req.url).pathname;

  if (path === "/api/me") {
    const user = await currentUser(req);
    return json({ user, admin: user?.role === "admin", configured: Boolean(process.env.ADMIN_PASSWORD) });
  }

  if (req.method !== "POST") return error("Method not allowed", 405);

  if (path === "/api/logout") {
    return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
  }

  // /api/login
  if (!process.env.ADMIN_PASSWORD) return error("Set the ADMIN_PASSWORD environment variable in Netlify first.", 500);
  if (req.headers.get("x-wis") !== "1") return error("Missing request header", 403);

  // Simple brute-force protection per IP, stored in Blobs.
  const ip = clientIp(req, context).replace(/[^a-zA-Z0-9.:_-]/g, "_").slice(0, 64);
  const store = metaStore();
  const key = `login-fails/${ip}`;
  const rec = (await store.get(key, { type: "json" })) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > WINDOW_MS) { rec.n = 0; rec.t = Date.now(); }
  if (rec.n >= MAX_FAILS) return error("Too many attempts. Try again in 15 minutes.", 429);

  let body = {};
  try { body = await req.json(); } catch {}

  const user = await authenticate(body.username, body.password || "");
  if (!user) {
    rec.n += 1;
    await store.setJSON(key, rec);
    await new Promise((r) => setTimeout(r, 600));
    return error("Wrong username or password", 401);
  }

  await store.delete(key);
  return json({ ok: true, user }, 200, { "set-cookie": sessionCookie(signSession(user)) });
};

export const config = { path: ["/api/login", "/api/logout", "/api/me"] };
