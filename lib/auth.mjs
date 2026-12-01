import { scryptSync, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { db, save } from "./store.mjs";
import { id } from "./util.mjs";

export const hashPw = (pw, salt = randomBytes(16).toString("hex")) => ({ salt, hash: scryptSync(pw, salt, 64).toString("hex") });

export function checkPw(pw, user) {
  const salt = user?.salt || "0".repeat(32); // constant work when the user does not exist
  const h = scryptSync(pw, salt, 64);
  if (!user) return false;
  const b = Buffer.from(user.hash, "hex");
  return b.length === h.length && timingSafeEqual(b, h);
}

export const makeUser = (username, name, role, password, mustChange = true) => ({
  id: id(), username: username.toLowerCase(), name, role, ...hashPw(password), mustChange, createdAt: new Date().toISOString(),
});

export const tempPassword = () => randomBytes(9).toString("base64url");

/** Creates the first administrator. Password comes from ADMIN_PASSWORD or is generated and printed once. */
export function ensureAdmin() {
  if (db.users.length) return null;
  const pw = process.env.ADMIN_PASSWORD || tempPassword();
  db.users.push(makeUser(process.env.ADMIN_USER || "admin", "Administrator", "admin", pw, !process.env.ADMIN_PASSWORD));
  save();
  return { username: process.env.ADMIN_USER || "admin", password: process.env.ADMIN_PASSWORD ? null : pw };
}

const sha = (s) => createHash("sha256").update(s).digest("hex");
const TTL = 1000 * 60 * 60 * 24 * 7;

export function createSession(userId) {
  const sid = randomBytes(32).toString("base64url");
  db.sessions[sha(sid)] = { uid: userId, csrf: randomBytes(18).toString("base64url"), exp: Date.now() + TTL };
  save();
  return sid;
}

export function getSession(sid) {
  if (!sid) return null;
  const s = db.sessions[sha(sid)];
  if (!s) return null;
  if (s.exp < Date.now()) {
    delete db.sessions[sha(sid)];
    return null;
  }
  const user = db.users.find((u) => u.id === s.uid);
  return user ? { session: s, user } : null;
}

export function destroySession(sid) {
  if (sid && db.sessions[sha(sid)]) {
    delete db.sessions[sha(sid)];
    save();
  }
}

export function destroyUserSessions(uid, exceptSid) {
  for (const [k, s] of Object.entries(db.sessions)) if (s.uid === uid && k !== sha(exceptSid || "")) delete db.sessions[k];
  save();
}

// Login throttling: 5 failures per ip+username lock that pair for 10 minutes.
const fails = new Map();
export const throttled = (key) => {
  const f = fails.get(key);
  return !!f && f.n >= 5 && f.until > Date.now();
};
export const noteFail = (key) => {
  const f = fails.get(key);
  const n = f && f.until > Date.now() ? f.n + 1 : 1;
  fails.set(key, { n, until: Date.now() + 10 * 60 * 1000 });
};
export const clearFails = (key) => fails.delete(key);
