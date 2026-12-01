import { db, CATEGORIES, EVENT_TYPES } from "../lib/store.mjs";
import { esc, fmtDate, today, fmtSize } from "../lib/util.mjs";

const ICON = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  post: "M5 4h11l3 3v13H5zM8 10h8M8 14h8M8 18h5",
  event: "M4 6h16v14H4zM4 10h16M8 3v6M16 3v6",
  page: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  gear: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  users: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 5a3 3 0 010 6M19 20c0-2.5-1-4-3-5",
  key: "M14 10a4 4 0 11-3 6.6L4 20v-3l2-2v-2h2l2.4-2.4A4 4 0 0114 10zM16 8h.01",
};
const ico = (k) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

export function adminLayout(c, { title, body, active = "", wide = false }) {
  const u = c.user;
  const items = [
    ["/admin", "Pregled", "home"],
    ["/admin/objave", "Objave", "post"],
    ["/admin/dogadjaji", "Događaji", "event"],
    ["/admin/stranice", "Stranice", "page"],
    ["/admin/postavke", "Postavke", "gear"],
    ...(u.role === "admin" ? [["/admin/korisnici", "Korisnici", "users"]] : []),
    ["/admin/lozinka", "Moj račun", "key"],
  ];
  return `<!doctype html>
<html lang="bs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} · Administracija</title>
<link rel="icon" href="/static/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/static/admin.css">
</head>
<body>
<a class="skip" href="#content">Preskoči na sadržaj</a>
<div class="shell">
  <aside class="side">
    <a class="side-brand" href="/admin"><b>SMŠ Zenica</b><small>Administracija</small></a>
    <nav aria-label="Administracija">
      <ul>${items.map(([p, l, i]) => `<li><a href="${p}"${active === p ? ' aria-current="page"' : ""}>${ico(i)}<span>${l}</span></a></li>`).join("")}</ul>
    </nav>
    <div class="side-foot">
      <a href="/" target="_blank" rel="noopener">Pogledaj stranicu ↗</a>
      <form method="post" action="/odjava"><input type="hidden" name="_csrf" value="${esc(c.session.csrf)}"><button type="submit">Odjava (${esc(u.username)})</button></form>
    </div>
  </aside>
  <main class="main" id="content">
    ${c.flash ? `<p class="flash flash--${c.flash.startsWith("!") ? "err" : "ok"}" role="status">${esc(c.flash.replace(/^!/, ""))}</p>` : ""}
    <div class="${wide ? "" : "main-in"}">${body}</div>
  </main>
</div>
<script src="/static/admin.js" defer></script>
</body>
</html>`;
}

const csrf = (c) => `<input type="hidden" name="_csrf" value="${esc(c.session.csrf)}">`;
const head = (title, actions = "") => `<header class="page-top"><h1>${esc(title)}</h1><div class="actions">${actions}</div></header>`;
const field = (label, name, value = "", o = {}) => `<label class="f${o.wide ? " f--wide" : ""}"><span>${esc(label)}${o.required ? " *" : ""}</span><input name="${name}" type="${o.type || "text"}" value="${esc(value)}"${o.required ? " required" : ""}${o.ph ? ` placeholder="${esc(o.ph)}"` : ""}${o.max ? ` maxlength="${o.max}"` : ""}>${o.help ? `<small>${esc(o.help)}</small>` : ""}</label>`;
const select = (label, name, opts, cur) => `<label class="f"><span>${esc(label)}</span><select name="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
const empty = (t, href, cta) => `<div class="empty"><p>${t}</p>${href ? `<a class="btn" href="${href}">${cta}</a>` : ""}</div>`;

export function dashboard(c) {
  const posts = db.posts;
  const drafts = posts.filter((p) => p.status === "draft");
  const live = posts.filter((p) => p.status === "published");
  const ev = db.events.filter((e) => e.date >= today());
  const recent = [...posts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  const body = `${head(`Dobar dan, ${c.user.name.split(" ")[0]}`, `<a class="btn btn--primary" href="/admin/objave/nova">+ Nova objava</a><a class="btn" href="/admin/dogadjaji/novi">+ Novi događaj</a>`)}
<div class="stats">
  <div class="stat"><b>${live.length}</b><span>objavljenih objava</span></div>
  <div class="stat"><b>${drafts.length}</b><span>u pripremi</span></div>
  <div class="stat"><b>${ev.length}</b><span>nadolazećih termina</span></div>
  <div class="stat"><b>${db.pages.length}</b><span>uredivih stranica</span></div>
</div>
<section class="card">
  <h2>Nedavno uređeno</h2>
  ${recent.length ? postTable(recent) : empty("Još nema objava.", "/admin/objave/nova", "Napiši prvu objavu")}
</section>
${!c.settings.edneviknUrl || !c.settings.email ? `<section class="card note"><h2>Dovršite postavke</h2><p>Dodajte kontakt podatke i vezu na eDnevnik da se prikažu na javnoj stranici.</p><a class="btn" href="/admin/postavke">Otvori postavke</a></section>` : ""}`;
  return adminLayout(c, { title: "Pregled", body, active: "/admin" });
}

function postTable(list) {
  return `<div class="table-wrap"><table>
  <thead><tr><th>Naslov</th><th>Kategorija</th><th>Datum</th><th>Status</th></tr></thead>
  <tbody>${list
    .map(
      (p) => `<tr><td><a class="t-link" href="/admin/objave/${p.id}">${esc(p.title)}</a>${p.pinned ? ' <span class="tag tag--amber">istaknuto</span>' : ""}</td><td>${esc(p.category)}</td><td>${fmtDate(p.publishedAt)}</td><td><span class="tag ${p.status === "published" ? "tag--ok" : ""}">${p.status === "published" ? (p.publishedAt > today() ? "zakazano" : "objavljeno") : "skica"}</span></td></tr>`
    )
    .join("")}</tbody></table></div>`;
}

export function postsAdmin(c) {
  const st = c.url.searchParams.get("status") || "";
  const q = (c.url.searchParams.get("q") || "").toLowerCase();
  let list = [...db.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.updatedAt.localeCompare(a.updatedAt));
  if (st) list = list.filter((p) => p.status === st);
  if (q) list = list.filter((p) => p.title.toLowerCase().includes(q));
  const body = `${head("Objave", `<a class="btn btn--primary" href="/admin/objave/nova">+ Nova objava</a>`)}
<form class="toolbar" method="get">
  <input type="search" name="q" value="${esc(q)}" placeholder="Pretraži naslove" aria-label="Pretraga">
  <select name="status" aria-label="Status"><option value="">Svi statusi</option><option value="published"${st === "published" ? " selected" : ""}>Objavljeno</option><option value="draft"${st === "draft" ? " selected" : ""}>Skice</option></select>
  <button class="btn" type="submit">Filtriraj</button>
</form>
<section class="card">${list.length ? postTable(list) : empty("Nema objava za ovaj izbor.", "/admin/objave/nova", "Nova objava")}</section>`;
  return adminLayout(c, { title: "Objave", body, active: "/admin/objave" });
}

export function postForm(c, p) {
  const isNew = !p;
  p ||= { title: "", category: "Obavijesti", status: "published", pinned: false, publishedAt: today(), excerpt: "", body: "", attachments: [] };
  const body = `${head(isNew ? "Nova objava" : "Uredi objavu", isNew ? "" : `<a class="btn" href="${p.category === "Galerija" ? "/galerije/" : "/obavijesti/"}${esc(p.slug)}" target="_blank" rel="noopener">Pogledaj ↗</a>`)}
<form method="post" action="${isNew ? "/admin/objave" : `/admin/objave/${p.id}`}" class="editor" data-editor>
  ${csrf(c)}
  <div class="editor-main">
    <label class="f f--title"><span>Naslov *</span><input name="title" value="${esc(p.title)}" required maxlength="180" placeholder="Naslov objave"></label>
    <label class="f"><span>Kratki opis</span><input name="excerpt" value="${esc(p.excerpt)}" maxlength="300" placeholder="Jedna do dvije rečenice za listu obavijesti (neobavezno)"></label>
    <div class="f f--body">
      <span>Tekst</span>
      <div class="tools" role="toolbar" aria-label="Oblikovanje">
        <button type="button" data-md="**|**" title="Podebljano"><b>B</b></button>
        <button type="button" data-md="*|*" title="Kurziv"><i>I</i></button>
        <button type="button" data-md="## |" title="Naslov">H</button>
        <button type="button" data-md="- |" title="Lista">• Lista</button>
        <button type="button" data-md="[|](https://)" title="Veza">Veza</button>
        <button type="button" data-md="@video |" title="YouTube video">Video</button>
        <button type="button" class="tools-right" data-preview-toggle aria-pressed="false">Pregled</button>
      </div>
      <textarea name="body" rows="16" data-body>${esc(p.body)}</textarea>
      <div class="preview prose" data-preview hidden></div>
    </div>
    <div class="f">
      <span>Prilozi i fotografije</span>
      <div class="drop" data-drop>
        <input type="file" id="file" multiple data-file accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip">
        <label for="file" class="btn">Dodaj datoteke</label>
        <small>JPG, PNG, WEBP, PDF, Word, Excel, ZIP do 15 MB. Fotografije se prikazuju kao galerija, ostalo kao prilog za preuzimanje.</small>
      </div>
      <ul class="att" data-att></ul>
      <input type="hidden" name="attachments" value="${esc(JSON.stringify(p.attachments || []))}" data-att-input>
    </div>
  </div>
  <aside class="editor-side">
    <div class="card">
      <h2>Objavljivanje</h2>
      ${select("Status", "status", [["published", "Objavljeno"], ["draft", "Skica (nije javno)"]], p.status)}
      ${field("Datum objave", "publishedAt", p.publishedAt, { type: "date", required: true, help: "Budući datum zakazuje objavu." })}
      <label class="check"><input type="checkbox" name="pinned" value="1"${p.pinned ? " checked" : ""}> Istakni na vrhu</label>
      ${select("Kategorija", "category", CATEGORIES.map((x) => [x, x]), p.category)}
      <button class="btn btn--primary btn--block" type="submit">Sačuvaj</button>
    </div>
    ${
      isNew
        ? ""
        : `<form method="post" action="/admin/objave/${p.id}/brisi" data-confirm="Obrisati ovu objavu? Ovo se ne može poništiti.">${csrf(c)}<button class="btn btn--danger btn--block" type="submit">Obriši objavu</button></form>`
    }
  </aside>
</form>`;
  return adminLayout(c, { title: isNew ? "Nova objava" : "Uredi objavu", body, active: "/admin/objave", wide: true });
}

export function eventsAdmin(c) {
  const list = [...db.events].sort((a, b) => b.date.localeCompare(a.date));
  const body = `${head("Događaji", `<a class="btn btn--primary" href="/admin/dogadjaji/novi">+ Novi događaj</a>`)}
<section class="card">${
    list.length
      ? `<div class="table-wrap"><table><thead><tr><th>Naziv</th><th>Vrsta</th><th>Datum</th><th>Mjesto</th></tr></thead><tbody>${list
          .map((e) => `<tr><td><a class="t-link" href="/admin/dogadjaji/${e.id}">${esc(e.title)}</a></td><td>${esc(e.type || "")}</td><td>${fmtDate(e.date)} ${esc(e.time || "")}</td><td>${esc(e.place || "")}</td></tr>`)
          .join("")}</tbody></table></div>`
      : empty("Nema događaja. Dodajte koncerte, roditeljske sastanke i takmičenja.", "/admin/dogadjaji/novi", "Dodaj događaj")
  }</section>`;
  return adminLayout(c, { title: "Događaji", body, active: "/admin/dogadjaji" });
}

export function eventForm(c, e) {
  const isNew = !e;
  e ||= { title: "", type: "Koncert", date: today(), time: "", place: "", description: "" };
  const body = `${head(isNew ? "Novi događaj" : "Uredi događaj")}
<form method="post" action="${isNew ? "/admin/dogadjaji" : `/admin/dogadjaji/${e.id}`}" class="card form-grid">
  ${csrf(c)}
  ${field("Naziv", "title", e.title, { required: true, wide: true, max: 160 })}
  ${select("Vrsta", "type", EVENT_TYPES.map((x) => [x, x]), e.type)}
  ${field("Datum", "date", e.date, { type: "date", required: true })}
  ${field("Vrijeme", "time", e.time, { type: "time" })}
  ${field("Mjesto", "place", e.place, { ph: "npr. Koncertna sala" })}
  <label class="f f--wide"><span>Opis</span><textarea name="description" rows="4" maxlength="800">${esc(e.description)}</textarea></label>
  <div class="form-actions"><button class="btn btn--primary" type="submit">Sačuvaj</button><a class="btn" href="/admin/dogadjaji">Odustani</a></div>
</form>
${isNew ? "" : `<form method="post" action="/admin/dogadjaji/${e.id}/brisi" data-confirm="Obrisati ovaj događaj?">${csrf(c)}<button class="btn btn--danger" type="submit">Obriši događaj</button></form>`}`;
  return adminLayout(c, { title: "Događaj", body, active: "/admin/dogadjaji" });
}

export function pagesAdmin(c) {
  const body = `${head("Stranice")}
<p class="hint">Stalne stranice javnog sitea. Naslov i tekst možete mijenjati, adresa ostaje ista.</p>
<section class="card"><div class="table-wrap"><table><thead><tr><th>Stranica</th><th>Adresa</th></tr></thead><tbody>${db.pages
    .map((p) => `<tr><td><a class="t-link" href="/admin/stranice/${esc(p.slug)}">${esc(p.title)}</a></td><td>/${esc(p.slug)}</td></tr>`)
    .join("")}</tbody></table></div></section>`;
  return adminLayout(c, { title: "Stranice", body, active: "/admin/stranice" });
}

export function pageForm(c, p) {
  const body = `${head(p.title, `<a class="btn" href="/${esc(p.slug)}" target="_blank" rel="noopener">Pogledaj ↗</a>`)}
<form method="post" action="/admin/stranice/${esc(p.slug)}" class="editor editor--single" data-editor>
  ${csrf(c)}
  <div class="editor-main">
    ${field("Naslov", "title", p.title, { required: true })}
    <div class="f f--body">
      <span>Tekst</span>
      <div class="tools" role="toolbar" aria-label="Oblikovanje">
        <button type="button" data-md="**|**" title="Podebljano"><b>B</b></button>
        <button type="button" data-md="*|*" title="Kurziv"><i>I</i></button>
        <button type="button" data-md="## |" title="Naslov">H</button>
        <button type="button" data-md="- |" title="Lista">• Lista</button>
        <button type="button" data-md="[|](https://)" title="Veza">Veza</button>
        <button type="button" data-md="@video |" title="YouTube video">Video</button>
        <button type="button" class="tools-right" data-preview-toggle aria-pressed="false">Pregled</button>
      </div>
      <textarea name="body" rows="22" data-body>${esc(p.body)}</textarea>
      <div class="preview prose" data-preview hidden></div>
    </div>
    <div class="form-actions"><button class="btn btn--primary" type="submit">Sačuvaj</button></div>
  </div>
</form>`;
  return adminLayout(c, { title: p.title, body, active: "/admin/stranice", wide: true });
}

export function settingsForm(c) {
  const s = c.settings;
  const body = `${head("Postavke")}
<form method="post" action="/admin/postavke" class="card form-grid">
  ${csrf(c)}
  ${field("Naziv škole", "siteName", s.siteName, { required: true, wide: true })}
  <label class="f f--wide"><span>Kratki opis (naslovna, podnožje)</span><input name="tagline" value="${esc(s.tagline)}" maxlength="200"></label>
  ${field("Adresa", "address", s.address)}
  ${field("Telefon", "phone", s.phone)}
  ${field("E-pošta", "email", s.email, { type: "email" })}
  ${field("Radno vrijeme", "hours", s.hours)}
  ${field("Veza na eDnevnik", "edneviknUrl", s.edneviknUrl, { type: "url", ph: "https://", help: "Prikazuje se kao dugme u zaglavlju." })}
  ${field("Veza na Webmail", "webmailUrl", s.webmailUrl, { type: "url", ph: "https://" })}
  ${field("Facebook stranica", "facebook", s.facebook, { type: "url", ph: "https://facebook.com/…" })}
  <div class="form-actions"><button class="btn btn--primary" type="submit">Sačuvaj postavke</button></div>
</form>`;
  return adminLayout(c, { title: "Postavke", body, active: "/admin/postavke" });
}

export function usersAdmin(c) {
  const body = `${head("Korisnici")}
<section class="card"><div class="table-wrap"><table><thead><tr><th>Ime</th><th>Korisničko ime</th><th>Uloga</th><th></th></tr></thead><tbody>${db.users
    .map(
      (u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${u.role === "admin" ? "Administrator" : "Urednik"}</td><td class="row-actions">
      <form method="post" action="/admin/korisnici/${u.id}/reset" data-confirm="Generisati novu privremenu lozinku za ${esc(u.username)}?">${csrf(c)}<button class="link" type="submit">Nova lozinka</button></form>
      ${u.id === c.user.id ? "" : `<form method="post" action="/admin/korisnici/${u.id}/brisi" data-confirm="Obrisati korisnika ${esc(u.username)}?">${csrf(c)}<button class="link link--danger" type="submit">Obriši</button></form>`}</td></tr>`
    )
    .join("")}</tbody></table></div></section>
<section class="card">
  <h2>Novi korisnik</h2>
  <form method="post" action="/admin/korisnici" class="form-grid">
    ${csrf(c)}
    ${field("Ime i prezime", "name", "", { required: true })}
    ${field("Korisničko ime", "username", "", { required: true, help: "Mala slova i brojevi, 3 do 24 znaka." })}
    ${select("Uloga", "role", [["editor", "Urednik (objave, događaji, stranice)"], ["admin", "Administrator (sve + korisnici)"]], "editor")}
    <div class="form-actions"><button class="btn btn--primary" type="submit">Kreiraj korisnika</button><small>Privremena lozinka se prikaže jednom. Korisnik je mora promijeniti pri prvoj prijavi.</small></div>
  </form>
</section>`;
  return adminLayout(c, { title: "Korisnici", body, active: "/admin/korisnici" });
}

export function passwordForm(c, forced = false) {
  const body = `${head("Moj račun")}
${forced ? '<p class="flash flash--err" role="alert">Prije nastavka postavite novu lozinku.</p>' : ""}
<form method="post" action="/admin/lozinka" class="card form-grid form-grid--narrow">
  ${csrf(c)}
  <h2 class="f--wide">Promjena lozinke</h2>
  ${field("Trenutna lozinka", "current", "", { type: "password", required: true, wide: true })}
  ${field("Nova lozinka", "next", "", { type: "password", required: true, wide: true, help: "Najmanje 10 znakova." })}
  ${field("Ponovite novu lozinku", "again", "", { type: "password", required: true, wide: true })}
  <div class="form-actions"><button class="btn btn--primary" type="submit">Promijeni lozinku</button></div>
</form>`;
  return adminLayout(c, { title: "Moj račun", body, active: "/admin/lozinka" });
}

export { fmtSize };
