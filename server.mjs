import { createServer } from "node:http";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, resolve, sep } from "node:path";
import { db, save, ROOT, UPLOADS, CATEGORIES, EVENT_TYPES } from "./lib/store.mjs";
import { ensureAdmin, createSession, getSession, destroySession, destroyUserSessions, checkPw, hashPw, makeUser, tempPassword, throttled, noteFail, clearFails } from "./lib/auth.mjs";
import { id, slugify, today } from "./lib/util.mjs";
import { md } from "./lib/md.mjs";
import * as pub from "./views/public.mjs";
import * as adm from "./views/admin.mjs";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const PUBLIC = join(ROOT, "public");
const MAX_UPLOAD = 15 * 1024 * 1024;
const FILE_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif", "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "zip"]);
const IMG_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
const MIME = { ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8" };

const CSP = "default-src 'self'; img-src 'self' data:; frame-src https://www.youtube-nocookie.com; style-src 'self'; script-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

/* ---------- helpers ---------- */

const parseCookies = (h = "") => Object.fromEntries(h.split(/;\s*/).filter(Boolean).map((p) => { const i = p.indexOf("="); return [p.slice(0, i), decodeURIComponent(p.slice(i + 1))]; }));

function readBody(req, limit) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let n = 0;
    req.on("data", (d) => {
      n += d.length;
      if (n > limit) { fail(Object.assign(new Error("too large"), { status: 413 })); req.destroy(); return; }
      chunks.push(d);
    });
    req.on("end", () => ok(Buffer.concat(chunks)));
    req.on("error", fail);
  });
}

function makeCtx(req, res) {
  const url = new URL(req.url, "http://localhost");
  const cookies = parseCookies(req.headers.cookie);
  const found = getSession(cookies.sid);
  const secure = process.env.COOKIE_SECURE === "1" || req.headers["x-forwarded-proto"] === "https";
  const out = [];
  const c = {
    req, res, url, cookies, method: req.method, path: decodeURIComponent(url.pathname),
    user: found?.user || null, session: found?.session || null, sid: cookies.sid,
    settings: db.settings, flash: cookies.flash || null, form: {}, secure,
    ip: req.socket.remoteAddress,
    cookie(name, value, maxAge) {
      out.push(`${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`);
    },
    send(status, body, type = "text/html; charset=utf-8", headers = {}) {
      if (c.flash && cookies.flash) c.cookie("flash", "", 0);
      if (out.length) res.setHeader("Set-Cookie", out);
      res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", ...headers });
      res.end(body);
    },
    html(body, status = 200) { c.send(status, body); },
    redirect(to, flash) {
      if (flash) c.cookie("flash", flash, 30);
      else if (cookies.flash) c.cookie("flash", "", 0);
      if (out.length) res.setHeader("Set-Cookie", out);
      res.writeHead(303, { Location: to, "Cache-Control": "no-store" });
      res.end();
    },
    json(data, status = 200) { c.send(status, JSON.stringify(data), "application/json; charset=utf-8"); },
  };
  return c;
}

async function serveFile(c, file, { download = false, cache = "public, max-age=3600" } = {}) {
  let data;
  try { data = await readFile(file); } catch { return false; }
  const ext = extname(file).toLowerCase();
  const headers = { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" };
  if (download) {
    headers["Content-Disposition"] = `attachment; filename="${file.split(sep).pop()}"`;
    headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
  }
  c.res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", ...headers });
  c.res.end(data);
  return true;
}

const inside = (base, target) => { const r = resolve(base, "." + sep + target); return r.startsWith(base + sep) ? r : null; };

const ok = (c, tpl) => c.html(tpl);

/* ---------- admin actions ---------- */

const fileRe = /^[a-f0-9]{12}-[a-z0-9-]*\.[a-z0-9]+$/;
const clean = (s, n) => String(s ?? "").trim().slice(0, n);

function parseAttachments(raw) {
  try {
    return JSON.parse(raw || "[]")
      .filter((a) => a && typeof a.file === "string" && fileRe.test(a.file) && existsSync(join(UPLOADS, a.file)))
      .map((a) => ({ name: clean(a.name, 140) || a.file, file: a.file, size: Number(a.size) || 0 }))
      .slice(0, 60);
  } catch { return []; }
}

async function gcFiles(candidates) {
  const used = new Set(db.posts.flatMap((p) => (p.attachments || []).map((a) => a.file)));
  for (const f of candidates) if (!used.has(f) && fileRe.test(f)) await unlink(join(UPLOADS, f)).catch(() => {});
}

function postFromForm(f, base = {}) {
  const title = clean(f.title, 180);
  if (!title) return { error: "Naslov je obavezan." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.publishedAt || "")) return { error: "Unesite ispravan datum objave." };
  return {
    post: {
      ...base,
      title,
      excerpt: clean(f.excerpt, 300),
      body: String(f.body || "").slice(0, 100000),
      category: CATEGORIES.includes(f.category) ? f.category : "Obavijesti",
      status: f.status === "draft" ? "draft" : "published",
      publishedAt: f.publishedAt,
      pinned: f.pinned === "1",
      attachments: parseAttachments(f.attachments),
      updatedAt: new Date().toISOString(),
    },
  };
}

function uniqueSlug(title, exceptId) {
  const base = slugify(title);
  let s = base, i = 2;
  while (db.posts.some((p) => p.slug === s && p.id !== exceptId)) s = `${base}-${i++}`;
  return s;
}

/* ---------- router ---------- */

export async function handle(req, res) {
  const c = makeCtx(req, res);
  const { method, path } = c;

  res.setHeader("Content-Security-Policy", CSP);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  if (c.secure) res.setHeader("Strict-Transport-Security", "max-age=31536000");

  if (method !== "GET" && method !== "HEAD" && method !== "POST") return c.send(405, "Metoda nije dozvoljena", "text/plain; charset=utf-8");

  // Static files
  if (path.startsWith("/static/")) {
    const f = inside(PUBLIC, path.slice(8));
    if (f && (await serveFile(c, f))) return;
    return c.send(404, "Not found", "text/plain");
  }
  if (path.startsWith("/uploads/")) {
    const name = path.slice(9);
    const f = fileRe.test(name) ? join(UPLOADS, name) : null;
    const img = f && IMG_EXT.has(name.split(".").pop());
    if (f && (await serveFile(c, f, { download: !img, cache: "public, max-age=86400" }))) return;
    return c.send(404, "Not found", "text/plain");
  }
  if (path === "/robots.txt") return c.send(200, "User-agent: *\nDisallow: /admin\nDisallow: /prijava\n", "text/plain; charset=utf-8");

  // Same-origin check for every POST
  if (method === "POST") {
    const origin = req.headers.origin;
    if (origin) {
      let okOrigin = false;
      try { okOrigin = new URL(origin).host === req.headers.host; } catch {}
      if (!okOrigin) return c.send(403, "Zabranjeno", "text/plain; charset=utf-8");
    }
  }

  const csrfOk = () => c.session && (c.form._csrf === c.session.csrf || req.headers["x-csrf"] === c.session.csrf);
  const readForm = async () => {
    const buf = await readBody(req, 4 * 1024 * 1024);
    c.form = Object.fromEntries(new URLSearchParams(buf.toString("utf8")));
  };

  /* ----- auth ----- */
  if (path === "/prijava") {
    if (method === "GET") return c.user ? c.redirect("/admin") : ok(c, pub.login(c));
    await readForm();
    const username = clean(c.form.username, 60).toLowerCase();
    const key = `${c.ip}|${username}`;
    if (throttled(key)) return c.html(pub.login(c, "Previše pokušaja. Pokušajte ponovo za 10 minuta.", username), 429);
    const user = db.users.find((u) => u.username === username);
    if (!checkPw(String(c.form.password || ""), user)) {
      noteFail(key);
      return c.html(pub.login(c, "Pogrešno korisničko ime ili lozinka.", username), 401);
    }
    clearFails(key);
    c.cookie("sid", createSession(user.id), 7 * 24 * 3600);
    return c.redirect("/admin");
  }
  if (path === "/odjava" && method === "POST") {
    await readForm();
    if (csrfOk()) destroySession(c.sid);
    c.cookie("sid", "", 0);
    return c.redirect("/");
  }

  /* ----- admin ----- */
  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!c.user) return c.redirect("/prijava");
    if (c.user.mustChange && path !== "/admin/lozinka") return c.redirect("/admin/lozinka");
    return admin(c, path, method, readForm, csrfOk);
  }

  /* ----- public ----- */
  if (method !== "GET" && method !== "HEAD") return c.send(405, "Metoda nije dozvoljena", "text/plain; charset=utf-8");
  if (path === "/") return ok(c, pub.home(c));
  if (path === "/obavijesti") return ok(c, pub.postsList(c));
  if (path === "/termini") return ok(c, pub.eventsView(c));
  if (path === "/galerije") return ok(c, pub.galleries(c));
  if (path === "/kontakt") return ok(c, pub.contact(c));

  let m;
  if ((m = /^\/(obavijesti|galerije)\/([a-z0-9-]+)$/.exec(path))) {
    const gal = m[1] === "galerije";
    const p = db.posts.find((x) => x.slug === m[2] && (x.category === "Galerija") === gal);
    const visible = p && ((p.status === "published" && p.publishedAt <= today()) || c.user);
    if (visible) return ok(c, pub.postDetail(c, p, gal));
  }
  if ((m = /^\/([a-z0-9-]+)$/.exec(path))) {
    const pg = db.pages.find((x) => x.slug === m[1]);
    if (pg) return ok(c, pub.pageView(c, pg));
  }
  return c.html(pub.notFound(c), 404);
}

async function admin(c, path, method, readForm, csrfOk) {
  const { req } = c;
  const isAdmin = c.user.role === "admin";
  let m;

  // Upload (raw body, CSRF via header)
  if (path === "/admin/upload" && method === "POST") {
    if (req.headers["x-csrf"] !== c.session.csrf) return c.json({ error: "Sesija je istekla. Osvježite stranicu." }, 403);
    const orig = clean(c.url.searchParams.get("name"), 200);
    const ext = (orig.split(".").pop() || "").toLowerCase();
    if (!FILE_EXT.has(ext)) return c.json({ error: "Tip datoteke nije dozvoljen." }, 415);
    let buf;
    try { buf = await readBody(req, MAX_UPLOAD); } catch { return c.json({ error: "Datoteka je veća od 15 MB." }, 413); }
    if (!buf.length) return c.json({ error: "Prazna datoteka." }, 400);
    const base = orig.replace(/\.[^.]+$/, "");
    const file = `${id()}-${slugify(base).slice(0, 40)}.${ext}`;
    await writeFile(join(UPLOADS, file), buf);
    return c.json({ name: orig, file, size: buf.length });
  }

  if (path === "/admin/preview" && method === "POST") {
    if (req.headers["x-csrf"] !== c.session.csrf) return c.send(403, "", "text/plain");
    const buf = await readBody(req, 1024 * 1024);
    return c.send(200, md(buf.toString("utf8")));
  }

  if (method === "POST") {
    await readForm();
    if (!csrfOk()) return c.redirect("/admin", "!Sesija je istekla. Pokušajte ponovo.");
  }

  /* dashboard */
  if (path === "/admin" && method === "GET") return c.html(adm.dashboard(c));

  /* posts */
  if (path === "/admin/objave" && method === "GET") return c.html(adm.postsAdmin(c));
  if (path === "/admin/objave/nova" && method === "GET") return c.html(adm.postForm(c, null));
  if (path === "/admin/objave" && method === "POST") {
    const r = postFromForm(c.form, { id: id(), author: c.user.name });
    if (r.error) return c.redirect("/admin/objave/nova", "!" + r.error);
    r.post.slug = uniqueSlug(r.post.title);
    db.posts.push(r.post);
    save();
    return c.redirect(`/admin/objave/${r.post.id}`, r.post.status === "draft" ? "Skica je sačuvana." : "Objava je sačuvana.");
  }
  if ((m = /^\/admin\/objave\/([a-f0-9]+|p\d)$/.exec(path))) {
    const p = db.posts.find((x) => x.id === m[1]);
    if (!p) return c.redirect("/admin/objave", "!Objava nije pronađena.");
    if (method === "GET") return c.html(adm.postForm(c, p));
    const r = postFromForm(c.form, p);
    if (r.error) return c.redirect(`/admin/objave/${p.id}`, "!" + r.error);
    const before = (p.attachments || []).map((a) => a.file);
    Object.assign(p, r.post);
    save();
    await gcFiles(before);
    return c.redirect(`/admin/objave/${p.id}`, "Izmjene su sačuvane.");
  }
  if ((m = /^\/admin\/objave\/([a-f0-9]+|p\d)\/brisi$/.exec(path)) && method === "POST") {
    const i = db.posts.findIndex((x) => x.id === m[1]);
    if (i >= 0) {
      const [gone] = db.posts.splice(i, 1);
      save();
      await gcFiles((gone.attachments || []).map((a) => a.file));
    }
    return c.redirect("/admin/objave", "Objava je obrisana.");
  }

  /* events */
  if (path === "/admin/dogadjaji" && method === "GET") return c.html(adm.eventsAdmin(c));
  if (path === "/admin/dogadjaji/novi" && method === "GET") return c.html(adm.eventForm(c, null));
  const evFrom = (f, base = {}) => ({
    ...base,
    title: clean(f.title, 160),
    type: EVENT_TYPES.includes(f.type) ? f.type : "Ostalo",
    date: /^\d{4}-\d{2}-\d{2}$/.test(f.date || "") ? f.date : "",
    time: /^\d{2}:\d{2}$/.test(f.time || "") ? f.time : "",
    place: clean(f.place, 120),
    description: clean(f.description, 800),
  });
  if (path === "/admin/dogadjaji" && method === "POST") {
    const e = evFrom(c.form, { id: id() });
    if (!e.title || !e.date) return c.redirect("/admin/dogadjaji/novi", "!Naziv i datum su obavezni.");
    db.events.push(e);
    save();
    return c.redirect("/admin/dogadjaji", "Događaj je dodan.");
  }
  if ((m = /^\/admin\/dogadjaji\/([a-f0-9]+)$/.exec(path))) {
    const e = db.events.find((x) => x.id === m[1]);
    if (!e) return c.redirect("/admin/dogadjaji", "!Događaj nije pronađen.");
    if (method === "GET") return c.html(adm.eventForm(c, e));
    const n = evFrom(c.form, e);
    if (!n.title || !n.date) return c.redirect(`/admin/dogadjaji/${e.id}`, "!Naziv i datum su obavezni.");
    Object.assign(e, n);
    save();
    return c.redirect("/admin/dogadjaji", "Događaj je sačuvan.");
  }
  if ((m = /^\/admin\/dogadjaji\/([a-f0-9]+)\/brisi$/.exec(path)) && method === "POST") {
    db.events = db.events.filter((x) => x.id !== m[1]);
    save();
    return c.redirect("/admin/dogadjaji", "Događaj je obrisan.");
  }

  /* pages */
  if (path === "/admin/stranice" && method === "GET") return c.html(adm.pagesAdmin(c));
  if ((m = /^\/admin\/stranice\/([a-z0-9-]+)$/.exec(path))) {
    const pg = db.pages.find((x) => x.slug === m[1]);
    if (!pg) return c.redirect("/admin/stranice", "!Stranica nije pronađena.");
    if (method === "GET") return c.html(adm.pageForm(c, pg));
    pg.title = clean(c.form.title, 120) || pg.title;
    pg.body = String(c.form.body || "").slice(0, 100000);
    save();
    return c.redirect(`/admin/stranice/${pg.slug}`, "Stranica je sačuvana.");
  }

  /* settings */
  if (path === "/admin/postavke") {
    if (method === "GET") return c.html(adm.settingsForm(c));
    const s = db.settings;
    for (const [k, n] of [["siteName", 120], ["tagline", 200], ["address", 200], ["phone", 60], ["email", 120], ["hours", 160]]) s[k] = clean(c.form[k], n);
    s.siteName ||= "Srednja muzička škola Zenica";
    for (const k of ["edneviknUrl", "webmailUrl", "facebook"]) {
      const v = clean(c.form[k], 300);
      s[k] = /^https?:\/\//i.test(v) ? v : "";
    }
    save();
    return c.redirect("/admin/postavke", "Postavke su sačuvane.");
  }

  /* own password */
  if (path === "/admin/lozinka") {
    if (method === "GET") return c.html(adm.passwordForm(c, c.user.mustChange));
    const { current = "", next = "", again = "" } = c.form;
    if (!checkPw(current, c.user)) return c.redirect("/admin/lozinka", "!Trenutna lozinka nije tačna.");
    if (next.length < 10) return c.redirect("/admin/lozinka", "!Nova lozinka mora imati najmanje 10 znakova.");
    if (next !== again) return c.redirect("/admin/lozinka", "!Nove lozinke se ne podudaraju.");
    if (next === current) return c.redirect("/admin/lozinka", "!Nova lozinka mora biti drugačija.");
    Object.assign(c.user, hashPw(next), { mustChange: false });
    save();
    destroyUserSessions(c.user.id, c.sid);
    return c.redirect("/admin", "Lozinka je promijenjena.");
  }

  /* users (admin only) */
  if (path.startsWith("/admin/korisnici")) {
    if (!isAdmin) return c.redirect("/admin", "!Nemate pravo pristupa.");
    if (path === "/admin/korisnici" && method === "GET") return c.html(adm.usersAdmin(c));
    if (path === "/admin/korisnici" && method === "POST") {
      const username = clean(c.form.username, 24).toLowerCase();
      const name = clean(c.form.name, 80);
      if (!/^[a-z0-9._-]{3,24}$/.test(username) || !name) return c.redirect("/admin/korisnici", "!Provjerite ime i korisničko ime.");
      if (db.users.some((u) => u.username === username)) return c.redirect("/admin/korisnici", "!Korisničko ime je zauzeto.");
      const pw = tempPassword();
      db.users.push(makeUser(username, name, c.form.role === "admin" ? "admin" : "editor", pw));
      save();
      c.flash = `Korisnik ${username} je kreiran. Privremena lozinka (prikazuje se samo sada): ${pw}`;
      return c.html(adm.usersAdmin(c));
    }
    if ((m = /^\/admin\/korisnici\/([a-f0-9]+)\/reset$/.exec(path)) && method === "POST") {
      const u = db.users.find((x) => x.id === m[1]);
      if (!u) return c.redirect("/admin/korisnici", "!Korisnik nije pronađen.");
      const pw = tempPassword();
      Object.assign(u, hashPw(pw), { mustChange: true });
      save();
      destroyUserSessions(u.id);
      c.flash = `Nova privremena lozinka za ${u.username} (prikazuje se samo sada): ${pw}`;
      return c.html(adm.usersAdmin(c));
    }
    if ((m = /^\/admin\/korisnici\/([a-f0-9]+)\/brisi$/.exec(path)) && method === "POST") {
      const u = db.users.find((x) => x.id === m[1]);
      if (!u || u.id === c.user.id) return c.redirect("/admin/korisnici", "!Ovog korisnika nije moguće obrisati.");
      db.users = db.users.filter((x) => x.id !== u.id);
      save();
      destroyUserSessions(u.id);
      return c.redirect("/admin/korisnici", "Korisnik je obrisan.");
    }
  }

  return c.html(adm.dashboard(c), 404);
}

export const handler = (req, res) =>
  handle(req, res).catch((e) => {
    console.error(e);
    if (res.headersSent) return res.end();
    res.writeHead(e.status || 500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(e.status === 413 ? "Zahtjev je prevelik." : "Greška na serveru.");
  });

const first = ensureAdmin();
if (!process.env.VERCEL) {
  createServer(handler).listen(PORT, HOST, () => {
    console.log(`\nSMŠ Zenica portal: http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
    console.log(`Administracija:    http://localhost:${PORT}/admin`);
    if (first) {
      console.log("\nKreiran je prvi administrator:");
      console.log(`  korisničko ime: ${first.username}`);
      console.log(first.password ? `  lozinka:        ${first.password}   (promijenite je pri prvoj prijavi)` : "  lozinka:        iz ADMIN_PASSWORD");
    }
  });
}
