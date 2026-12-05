// Team accounts (admins only).
// GET    /api/users               -> { users: [...] }   (the owner is listed first)
// POST   /api/users               -> create { username, name, password, role }
// PATCH  /api/users/:username     -> update { name?, role?, password? }
// DELETE /api/users/:username     -> delete the account (their invitations and revenue stay)
import {
  json, error, requireUser, mutateUsers, loadUsers, hashPassword, publicUser, USERNAME_RE, ROLES, OWNER,
} from "../lib/shared.mjs";

const cleanName = (v) => (typeof v === "string" ? v.replace(/[\u0000-\u001F]/g, "").trim().slice(0, 60) : "");
const passwordProblem = (pw) =>
  typeof pw !== "string" || pw.length < 8 ? "Use a password of at least 8 characters." : pw.length > 200 ? "That password is too long." : "";

export default async (req) => {
  const { user, denied } = await requireUser(req, { admin: true });
  if (denied) return denied;

  // `netlify dev` retries 403/404 answers as "<path>.html" and ".htm"; drop that suffix so the real answer comes back.
  const target = decodeURIComponent(new URL(req.url).pathname.split("/")[3] || "").toLowerCase().replace(/\.html?$/, "");
  let body = {};
  if (req.method === "POST" || req.method === "PATCH") {
    try { body = await req.json(); } catch { return error("Invalid JSON"); }
  }

  if (!target) {
    if (req.method === "GET") {
      const users = Object.values(await loadUsers()).map(publicUser).sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
      return json({ users: [{ username: OWNER, name: "Owner", role: "admin", owner: true }, ...users] });
    }
    if (req.method !== "POST") return error("Method not allowed", 405);

    const username = String(body.username || "").trim().toLowerCase();
    const name = cleanName(body.name) || username;
    const role = ROLES.includes(body.role) ? body.role : "staff";
    if (!USERNAME_RE.test(username)) return error("Username: 3–32 lowercase letters, numbers, dots, dashes or underscores.");
    if (username === OWNER) return error("That username is reserved.");
    const pwErr = passwordProblem(body.password);
    if (pwErr) return error(pwErr);

    const now = new Date().toISOString();
    const { result } = await mutateUsers((users) => {
      if (users[username]) return "taken";
      users[username] = { username, name, role, ...hashPassword(body.password), createdAt: now, createdBy: user.username, since: 0 };
      return "ok";
    });
    if (result === "taken") return error("That username is already used.", 409);
    return json({ user: publicUser({ username, name, role, createdAt: now, createdBy: user.username }) }, 201);
  }

  if (target === OWNER) return error("The owner account is managed with the ADMIN_PASSWORD setting on Netlify.", 400);
  if (!USERNAME_RE.test(target)) return error("Not found", 404);

  if (req.method === "PATCH") {
    if (body.password !== undefined) {
      const pwErr = passwordProblem(body.password);
      if (pwErr) return error(pwErr);
    }
    if (target === user.username && body.role && body.role !== "admin") return error("You can't remove your own admin access.");
    const { result } = await mutateUsers((users) => {
      const u = users[target];
      if (!u) return null;
      if (typeof body.name === "string" && cleanName(body.name)) u.name = cleanName(body.name);
      if (ROLES.includes(body.role)) {
        if (u.role !== body.role) u.since = Math.floor(Date.now() / 1000); // role change signs them out
        u.role = body.role;
      }
      if (typeof body.password === "string") {
        Object.assign(u, hashPassword(body.password));
        u.since = Math.floor(Date.now() / 1000); // signs out every existing session of this account
      }
      return publicUser(u);
    });
    return result ? json({ user: result }) : error("Not found", 404);
  }

  if (req.method === "DELETE") {
    if (target === user.username) return error("You can't delete your own account.");
    const { result } = await mutateUsers((users) => {
      if (!users[target]) return false;
      delete users[target];
      return true;
    });
    return result ? json({ ok: true }) : error("Not found", 404);
  }

  return error("Method not allowed", 405);
};

export const config = { path: ["/api/users", "/api/users/:username"] };
