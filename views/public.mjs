import { db, CATEGORIES } from "../lib/store.mjs";
import { esc, fmtDate, fmtLong, dayOf, monOf, stripMd, clip, today, fmtSize } from "../lib/util.mjs";
import { md } from "../lib/md.mjs";

const NAV = [
  ["/obavijesti", "Obavijesti"],
  ["/o-nama", "O nama"],
  ["/nastava", "Nastava"],
  ["/ucenici", "Učenici"],
  ["/nagrade", "Nagrade"],
  ["/galerije", "Galerije"],
  ["/video", "Video"],
  ["/termini", "Termini"],
];

const mark = `<svg class="mark" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="12" fill="currentColor"/><g stroke="var(--paper)" stroke-width="1.6" stroke-linecap="round"><path d="M8 12h24M8 17.5h24M8 23h24M8 28.5h24"/></g><circle cx="16" cy="23" r="3.4" fill="var(--amber)"/><circle cx="27" cy="17.5" r="3.4" fill="var(--amber)"/></svg>`;

const staff = `<svg class="staff" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.5" opacity=".22"><path d="M0 60H1200M0 90H1200M0 120H1200M0 150H1200M0 180H1200"/></g>
  <g fill="currentColor" opacity=".9">
    <g class="n n1"><ellipse cx="760" cy="150" rx="15" ry="11" transform="rotate(-18 760 150)"/><rect x="772" y="68" width="3" height="82"/></g>
    <g class="n n2"><ellipse cx="860" cy="120" rx="15" ry="11" transform="rotate(-18 860 120)"/><rect x="872" y="40" width="3" height="80"/></g>
    <g class="n n3"><ellipse cx="960" cy="90" rx="15" ry="11" transform="rotate(-18 960 90)"/><rect x="972" y="10" width="3" height="80"/></g>
    <g class="n n4"><ellipse cx="1060" cy="150" rx="15" ry="11" transform="rotate(-18 1060 150)"/><rect x="1072" y="68" width="3" height="82"/></g>
  </g>
  <rect class="playhead" x="0" y="30" width="3" height="170" fill="var(--amber)"/>
</svg>`;

const arrow = `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function layout(c, { title, desc, body, active = "", home = false }) {
  const s = c.settings;
  const full = title ? `${title} · ${s.siteName}` : s.siteName;
  const ed = s.edneviknUrl ? `<a class="btn btn--amber btn--sm" href="${esc(s.edneviknUrl)}" target="_blank" rel="noopener noreferrer">eDnevnik</a>` : "";
  return `<!doctype html>
<html lang="bs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc || s.tagline)}">
<meta name="theme-color" content="#12163A">
<link rel="icon" href="/static/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/static/site.css">
</head>
<body${home ? ' class="is-home"' : ""}>
<a class="skip" href="#main">Preskoči na sadržaj</a>
<header class="head" data-header>
  <div class="wrap head-bar">
    <a class="brand" href="/" aria-label="${esc(s.siteName)}, naslovna">${mark}<span class="brand-t"><small>Srednja muzička škola</small><b>Zenica</b></span></a>
    <nav class="nav" id="nav" aria-label="Glavna navigacija" data-nav>
      <ul>
        ${NAV.map(([p, l]) => `<li><a href="${p}"${active === p ? ' aria-current="page"' : ""}>${l}</a></li>`).join("")}
      </ul>
    </nav>
    <div class="head-tools">
      ${ed}
      <a class="staff-link" href="${c.user ? "/admin" : "/prijava"}">${c.user ? "Administracija" : "Prijava"}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" data-menu-btn><span class="sr-only">Meni</span><i></i><i></i></button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div>
      <a class="brand brand--foot" href="/">${mark}<span class="brand-t"><small>Srednja muzička škola</small><b>Zenica</b></span></a>
      <p class="foot-tag">${esc(s.tagline)}</p>
    </div>
    <nav aria-label="Podnožje">
      <ul class="foot-links">
        ${NAV.slice(0, 4).map(([p, l]) => `<li><a href="${p}">${l}</a></li>`).join("")}
        <li><a href="/kontakt">Kontakt</a></li>
      </ul>
    </nav>
    <address class="foot-contact">
      ${s.address ? `<span>${esc(s.address)}</span>` : ""}
      ${s.phone ? `<a href="tel:${esc(s.phone.replace(/[^+\d]/g, ""))}">${esc(s.phone)}</a>` : ""}
      ${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}
      ${s.facebook ? `<a href="${esc(s.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a>` : ""}
      ${s.webmailUrl ? `<a href="${esc(s.webmailUrl)}" target="_blank" rel="noopener noreferrer">Webmail</a>` : ""}
    </address>
  </div>
  <div class="wrap foot-base"><p>© ${new Date().getFullYear()} ${esc(s.siteName)}</p><a href="#main">Na vrh</a></div>
</footer>
<script src="/static/site.js" defer></script>
</body>
</html>`;
}

/* ---------- data helpers ---------- */

export const published = () =>
  db.posts
    .filter((p) => p.status === "published" && p.publishedAt <= today())
    .sort((a, b) => (b.pinned - a.pinned) || b.publishedAt.localeCompare(a.publishedAt) || b.updatedAt.localeCompare(a.updatedAt));

const isImg = (f) => /\.(jpe?g|png|webp|gif)$/i.test(f);
const cover = (p) => (p.attachments || []).find((a) => isImg(a.file));

export const upcoming = () => db.events.filter((e) => e.date >= today()).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));

function postRow(p) {
  const ex = p.excerpt || clip(stripMd(p.body), 170);
  return `<article class="post">
    <time class="post-date" datetime="${esc(p.publishedAt)}"><b>${dayOf(p.publishedAt)}</b><span>${monOf(p.publishedAt)} ${p.publishedAt.slice(0, 4)}</span></time>
    <div class="post-main">
      <p class="meta"><span class="chip">${esc(p.category)}</span>${p.pinned ? '<span class="chip chip--pin">Istaknuto</span>' : ""}</p>
      <h3><a href="/obavijesti/${esc(p.slug)}">${esc(p.title)}</a></h3>
      <p>${esc(ex)}</p>
    </div>
  </article>`;
}

function eventCard(e) {
  return `<article class="event">
    <time class="event-date" datetime="${esc(e.date)}"><b>${dayOf(e.date)}</b><span>${monOf(e.date)}</span></time>
    <div>
      <p class="meta"><span class="chip">${esc(e.type || "Događaj")}</span></p>
      <h3>${esc(e.title)}</h3>
      <p class="event-meta">${esc([e.time, e.place].filter(Boolean).join(" · "))}</p>
      ${e.description ? `<p>${esc(e.description)}</p>` : ""}
    </div>
  </article>`;
}

/* ---------- pages ---------- */

export function home(c) {
  const posts = published();
  const lead = posts[0];
  const rest = posts.slice(1, 6);
  const ev = upcoming().slice(0, 3);
  const albums = posts.filter((p) => p.category === "Galerija" && cover(p)).slice(0, 4);
  const s = c.settings;
  const body = `
<section class="hero">
  ${staff}
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1>Muzika se<br>uči <em>svakim danom.</em></h1>
      <p class="hero-lead">${esc(s.tagline)}</p>
      <div class="hero-actions">
        <a class="btn btn--amber" href="/obavijesti">Najnovije obavijesti ${arrow}</a>
        ${s.edneviknUrl ? `<a class="btn btn--line" href="${esc(s.edneviknUrl)}" target="_blank" rel="noopener noreferrer">eDnevnik</a>` : `<a class="btn btn--line" href="/o-nama">O školi</a>`}
      </div>
    </div>
    ${
      lead
        ? `<aside class="spot" aria-label="Istaknuta obavijest">
      <div class="spot-in">
        <p class="meta"><span class="chip chip--dark">${esc(lead.category)}</span><span class="spot-date">${fmtDate(lead.publishedAt)}</span></p>
        <h2><a href="/obavijesti/${esc(lead.slug)}">${esc(lead.title)}</a></h2>
        <p>${esc(lead.excerpt || clip(stripMd(lead.body), 140))}</p>
        <a class="more" href="/obavijesti/${esc(lead.slug)}">Pročitaj ${arrow}</a>
      </div>
    </aside>`
        : ""
    }
  </div>
</section>

<section class="quick wrap" aria-label="Brze veze">
  <a href="/obavijesti?kategorija=Upisi"><b>Upisi</b><span>Konkursi i rang liste</span></a>
  <a href="/obavijesti?kategorija=Nastava"><b>Nastava</b><span>Rasporedi i obavještenja</span></a>
  <a href="/termini"><b>Termini</b><span>Koncerti i roditeljski sastanci</span></a>
  <a href="/galerije"><b>Galerije</b><span>Fotografije sa događaja</span></a>
</section>

<section class="section wrap news">
  <header class="sec-head"><h2>Obavijesti</h2><a class="more" href="/obavijesti">Sve obavijesti ${arrow}</a></header>
  <div class="post-list">${rest.length ? rest.map(postRow).join("") : '<p class="empty">Još nema objavljenih obavijesti.</p>'}</div>
</section>

<section class="section section--tint">
  <div class="wrap two">
    <div>
      <header class="sec-head"><h2>Nadolazeći termini</h2><a class="more" href="/termini">Svi termini ${arrow}</a></header>
      <div class="event-list">${ev.length ? ev.map(eventCard).join("") : '<p class="empty">Trenutno nema najavljenih termina.</p>'}</div>
    </div>
    <div class="about-card">
      <h2>O školi</h2>
      <p>${esc(s.tagline)}</p>
      <a class="btn btn--ink" href="/o-nama">Saznaj više ${arrow}</a>
    </div>
  </div>
</section>

${
  albums.length
    ? `<section class="section wrap"><header class="sec-head"><h2>Iz galerije</h2><a class="more" href="/galerije">Sve galerije ${arrow}</a></header>
  <div class="album-grid">${albums.map(albumCard).join("")}</div></section>`
    : ""
}`;
  return layout(c, { body, home: true, desc: s.tagline });
}

function albumCard(p) {
  const img = cover(p);
  return `<a class="album" href="/galerije/${esc(p.slug)}"><span class="album-img"><img src="/uploads/${esc(img.file)}" alt="" loading="lazy"></span><span class="album-t"><b>${esc(p.title)}</b><small>${fmtDate(p.publishedAt)}</small></span></a>`;
}

function pageHead(title, lead) {
  return `<section class="page-head"><div class="wrap">${staffMini}<h1>${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ""}</div></section>`;
}
const staffMini = `<svg class="staff-mini" viewBox="0 0 120 24" width="120" height="24" aria-hidden="true"><path d="M0 2h120M0 7h120M0 12h120M0 17h120M0 22h120" stroke="currentColor" stroke-width="1" opacity=".35"/><circle cx="26" cy="17" r="4" fill="var(--amber)"/><circle cx="52" cy="7" r="4" fill="var(--amber)"/><circle cx="78" cy="12" r="4" fill="var(--amber)"/></svg>`;

export function postsList(c) {
  const q = (c.url.searchParams.get("q") || "").trim().toLowerCase();
  const cat = c.url.searchParams.get("kategorija") || "";
  const page = Math.max(1, parseInt(c.url.searchParams.get("str") || "1", 10) || 1);
  let list = published().filter((p) => p.category !== "Galerija");
  if (CATEGORIES.includes(cat)) list = list.filter((p) => p.category === cat);
  if (q) list = list.filter((p) => (p.title + " " + p.excerpt + " " + stripMd(p.body)).toLowerCase().includes(q));
  const per = 8;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * per, cur * per);
  const qs = (o) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("kategorija", cat);
    for (const [k, v] of Object.entries(o)) v && p.set(k, v);
    const s = p.toString();
    return "/obavijesti" + (s ? "?" + s : "");
  };
  const chips = `<ul class="chips" aria-label="Kategorije"><li><a class="chip-link"${!cat ? ' aria-current="true"' : ""} href="${q ? "/obavijesti?q=" + encodeURIComponent(q) : "/obavijesti"}">Sve</a></li>${CATEGORIES.filter((x) => x !== "Galerija")
    .map((x) => `<li><a class="chip-link"${cat === x ? ' aria-current="true"' : ""} href="/obavijesti?kategorija=${encodeURIComponent(x)}${q ? "&q=" + encodeURIComponent(q) : ""}">${x}</a></li>`)
    .join("")}</ul>`;
  const body = `${pageHead("Obavijesti", "Konkursi, rang liste, rasporedi i ostala službena obavještenja.")}
<div class="wrap listing">
  <form class="filter" method="get" action="/obavijesti" role="search">
    <label class="sr-only" for="q">Pretraga obavijesti</label>
    <input id="q" name="q" type="search" value="${esc(q)}" placeholder="Pretraži obavijesti">
    ${cat ? `<input type="hidden" name="kategorija" value="${esc(cat)}">` : ""}
    <button class="btn btn--ink btn--sm" type="submit">Traži</button>
  </form>
  ${chips}
  <div class="post-list">${slice.length ? slice.map(postRow).join("") : '<p class="empty">Nema obavijesti za zadani izbor.</p>'}</div>
  ${
    pages > 1
      ? `<nav class="pager" aria-label="Stranice">${cur > 1 ? `<a href="${qs({ str: cur - 1 })}">Novije</a>` : "<span></span>"}<span>Stranica ${cur} od ${pages}</span>${cur < pages ? `<a href="${qs({ str: cur + 1 })}">Starije</a>` : "<span></span>"}</nav>`
      : ""
  }
</div>`;
  return layout(c, { title: "Obavijesti", body, active: "/obavijesti" });
}

function attachments(p) {
  const files = (p.attachments || []).filter((a) => !isImg(a.file));
  if (!files.length) return "";
  return `<section class="files" aria-label="Prilozi"><h2>Prilozi</h2><ul>${files
    .map((a) => `<li><a href="/uploads/${esc(a.file)}" download><span class="ext">${esc(a.file.split(".").pop().toUpperCase())}</span><span>${esc(a.name)}<small>${fmtSize(a.size || 0)}</small></span></a></li>`)
    .join("")}</ul></section>`;
}

const imageGrid = (p) => {
  const imgs = (p.attachments || []).filter((a) => isImg(a.file));
  return imgs.length
    ? `<div class="photos">${imgs.map((a) => `<a href="/uploads/${esc(a.file)}" data-lightbox><img src="/uploads/${esc(a.file)}" alt="${esc(a.name)}" loading="lazy"></a>`).join("")}</div>`
    : "";
};

export function postDetail(c, p, isGallery = false) {
  const base = isGallery ? "/galerije" : "/obavijesti";
  const list = published().filter((x) => (x.category === "Galerija") === isGallery);
  const i = list.findIndex((x) => x.id === p.id);
  const newer = list[i - 1];
  const older = list[i + 1];
  const body = `<article class="article">
  <header class="wrap article-head">
    <a class="back" href="${base}">← ${isGallery ? "Galerije" : "Obavijesti"}</a>
    <p class="meta"><span class="chip">${esc(p.category)}</span><time datetime="${esc(p.publishedAt)}">${fmtLong(p.publishedAt)}</time></p>
    <h1>${esc(p.title)}</h1>
  </header>
  <div class="wrap article-body prose">${md(p.body)}${imageGrid(p)}${attachments(p)}</div>
  <nav class="wrap pager pager--art" aria-label="Susjedne objave">
    ${older ? `<a href="${base}/${esc(older.slug)}"><small>Starije</small>${esc(older.title)}</a>` : "<span></span>"}
    ${newer ? `<a href="${base}/${esc(newer.slug)}"><small>Novije</small>${esc(newer.title)}</a>` : "<span></span>"}
  </nav>
</article>`;
  return layout(c, { title: p.title, desc: p.excerpt || clip(stripMd(p.body), 150), body, active: base });
}

export function pageView(c, pg) {
  const body = `${pageHead(pg.title)}<div class="wrap prose prose--page">${md(pg.body)}</div>`;
  return layout(c, { title: pg.title, body, active: "/" + pg.slug, desc: clip(stripMd(pg.body), 150) });
}

export function eventsView(c) {
  const up = upcoming();
  const past = db.events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  const body = `${pageHead("Termini", "Koncerti, roditeljski sastanci i druga događanja u školi.")}
<div class="wrap listing">
  <h2 class="sub">Nadolazeći</h2>
  <div class="event-list">${up.length ? up.map(eventCard).join("") : '<p class="empty">Trenutno nema najavljenih termina.</p>'}</div>
  ${past.length ? `<h2 class="sub">Prošli termini</h2><div class="event-list event-list--past">${past.map(eventCard).join("")}</div>` : ""}
</div>`;
  return layout(c, { title: "Termini", body, active: "/termini" });
}

export function galleries(c) {
  const albums = published().filter((p) => p.category === "Galerija");
  const body = `${pageHead("Galerije", "Fotografije sa koncerata, takmičenja i školskih događaja.")}
<div class="wrap listing"><div class="album-grid album-grid--big">${albums.length ? albums.map(albumCard).join("") : '<p class="empty">Galerije će uskoro biti dodane.</p>'}</div></div>`;
  return layout(c, { title: "Galerije", body, active: "/galerije" });
}

export function contact(c) {
  const s = c.settings;
  const rows = [
    ["Adresa", s.address],
    ["Telefon", s.phone && `<a href="tel:${esc(s.phone.replace(/[^+\d]/g, ""))}">${esc(s.phone)}</a>`],
    ["E-pošta", s.email && `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`],
    ["Radno vrijeme", s.hours],
    ["Facebook", s.facebook && `<a href="${esc(s.facebook)}" target="_blank" rel="noopener noreferrer">${esc(s.facebook)}</a>`],
  ].filter((r) => r[1]);
  const body = `${pageHead("Kontakt")}<div class="wrap prose prose--page">
  ${rows.length ? `<dl class="contact-dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${k === "Telefon" || k === "E-pošta" || k === "Facebook" ? v : esc(v)}</dd></div>`).join("")}</dl>` : '<p class="empty">Kontakt podaci će uskoro biti objavljeni.</p>'}
</div>`;
  return layout(c, { title: "Kontakt", body });
}

export function login(c, error = "", username = "") {
  const body = `<section class="login">
  <div class="login-card">
    <h1>Prijava</h1>
    <p class="lead">Za nastavnike i administraciju škole.</p>
    <form method="post" action="/prijava" class="form" autocomplete="on">
      ${error ? `<p class="alert" role="alert">${esc(error)}</p>` : ""}
      <label>Korisničko ime<input name="username" value="${esc(username)}" autocomplete="username" required autofocus></label>
      <label>Lozinka<input name="password" type="password" autocomplete="current-password" required></label>
      <button class="btn btn--ink btn--block" type="submit">Prijavi se</button>
    </form>
  </div>
</section>`;
  return layout(c, { title: "Prijava", body });
}

export function notFound(c) {
  const body = `<section class="login"><div class="login-card"><h1>Stranica nije pronađena</h1><p class="lead">Adresa možda ne postoji ili je sadržaj uklonjen.</p><a class="btn btn--ink" href="/">Na naslovnu</a></div></section>`;
  return layout(c, { title: "Nije pronađeno", body });
}
