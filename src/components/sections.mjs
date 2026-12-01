import { esc } from "./html.mjs";
import { serviceIcons, serviceOrder, logoMark } from "./icons.mjs";
import { projects } from "../data/projects.mjs";
import { site } from "../config.mjs";

const NAV = ["services", "work", "about", "contact"];

const url = (path) => `${site.basePath}${path}`;
const langHref = (lang, hash = "") => url(`/${lang}/${hash}`);

/* ---------- Navigation ---------- */

const logo = (t, lang) => `
  <a class="logo" href="${langHref(lang, "#home")}" aria-label="${esc(t.a11y.home)}">
    ${logoMark}
    <span class="logo-word">Nexora<span class="logo-sub"> Digital</span></span>
  </a>`;

export const langSwitch = (t, lang, variant) => {
  const index = site.languages.indexOf(lang);
  const links = site.languages
    .map((code) => {
      const current = code === lang;
      return `<a href="${langHref(code)}" hreflang="${code}" lang="${code}" data-lang-link="${code}"${current ? ' aria-current="true"' : ""}><span aria-hidden="true">${code.toUpperCase()}</span><span class="sr-only">${esc(t.a11y.languageNames[code])}</span></a>`;
    })
    .join("");
  return `<div class="lang lang--${variant}" role="group" aria-label="${esc(t.a11y.language)}" style="--i:${index}"><span class="lang-thumb" aria-hidden="true"></span>${links}</div>`;
};

export const nav = (t, lang) => `
<header class="site-header" data-header>
  <div class="header-bar container">
    <nav class="nav" aria-label="${esc(t.a11y.primaryNav)}">
      ${logo(t, lang)}
      <ul class="nav-links">
        ${NAV.map((id) => `<li><a href="#${id}" data-nav="${id}">${esc(t.nav[id])}</a></li>`).join("")}
      </ul>
      <div class="nav-tools">
        ${langSwitch(t, lang, "bar")}
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-btn data-label-open="${esc(t.a11y.openMenu)}" data-label-close="${esc(t.a11y.closeMenu)}" aria-label="${esc(t.a11y.openMenu)}">
          <span class="menu-icon" aria-hidden="true"><i></i><i></i></span>
        </button>
      </div>
    </nav>
    <div class="menu" id="mobile-menu" data-menu>
      <ul class="menu-links">
        ${NAV.map((id) => `<li><a href="#${id}" data-nav="${id}">${esc(t.nav[id])}</a></li>`).join("")}
      </ul>
      <div class="menu-foot">${langSwitch(t, lang, "menu")}</div>
    </div>
  </div>
</header>`;

/* ---------- Hero ---------- */

export const hero = (t) => `
<section id="home" class="hero" aria-labelledby="hero-title" data-section>
  <div class="container hero-grid">
    <div class="hero-copy">
      <h1 id="hero-title" class="hero-title">
        <span class="line"><span class="line-in">${esc(t.hero.line1)}</span></span>
        <span class="line"><span class="line-in">${esc(t.hero.line2)}</span></span>
      </h1>
      <p class="hero-text">${esc(t.hero.text)}</p>
      <div class="hero-actions">
        <a class="btn btn--primary btn--large" href="#work">${esc(t.hero.primary)}</a>
        <a class="btn btn--ghost btn--large" href="#contact">${esc(t.hero.secondary)}</a>
      </div>
    </div>
    <div class="hv" role="img" aria-label="${esc(t.a11y.heroVisual)}">
      <div class="hv-panel" aria-hidden="true">
        <div class="hv-card">
          <div class="hv-dots"><i></i><i></i><i></i></div>
          <div class="hv-lines"><span></span><span></span></div>
          <div class="hv-media"><span class="hv-b hv-b--1"></span><span class="hv-b hv-b--2"></span><span class="hv-b hv-b--3"></span></div>
          <div class="hv-cta"><span class="hv-pill"></span><span class="hv-pill hv-pill--ghost"></span></div>
        </div>
      </div>
    </div>
  </div>
</section>`;

/* ---------- Services ---------- */

export const services = (t) => `
<section id="services" class="section" aria-labelledby="services-title" data-section>
  <div class="container split">
    <header class="section-head section-head--sticky" data-reveal>
      <h2 id="services-title" class="h2">${esc(t.services.title)}</h2>
      <p class="lead">${esc(t.services.intro)}</p>
    </header>
    <ul class="service-list">
      ${t.services.items
        .map(
          (item, i) => `
      <li class="service" data-reveal style="--d:${i * 60}ms">
        <div class="svc-icon" aria-hidden="true"><div class="svc-plate">${serviceIcons[serviceOrder[i]]}</div></div>
        <h3 class="svc-title">${esc(item.title)}</h3>
        <p class="svc-text">${esc(item.text)}</p>
      </li>`,
        )
        .join("")}
    </ul>
  </div>
</section>`;

/* ---------- Selected work ---------- */

const placeholderFrame = (t, layout) => `
  <div class="shot shot--${layout}" role="img" aria-label="${esc(t.a11y.projectPlaceholder)}">
    <div class="shot-win">
      <div class="shot-top"><i></i><i></i><i></i></div>
      <div class="shot-body">
        <span class="shot-line"></span><span class="shot-line shot-line--short"></span><span class="shot-pill"></span>
        <span class="shot-block shot-block--a"></span><span class="shot-block shot-block--b"></span>
      </div>
    </div>
    <span class="shot-badge">${esc(t.work.placeholderBadge)}</span>
  </div>`;

const projectCard = (t, p, i) => {
  const copy = t.work.items[p.id];
  const title = p.url
    ? `<a class="card-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(copy.name)}<span class="sr-only"> (${esc(t.a11y.external)})</span></a>`
    : esc(copy.name);
  const image = p.image
    ? `<img src="${esc(p.image)}" alt="${esc(copy.name)}" loading="lazy" decoding="async" />`
    : placeholderFrame(t, p.layout);
  return `
    <article class="card card--${p.layout}" data-reveal style="--d:${(i % 2) * 80}ms">
      <div class="card-media">${image}</div>
      <div class="card-body">
        <div class="card-head">
          <h3 class="card-title">${title}</h3>
          <p class="card-cat">${esc(copy.category)}</p>
        </div>
        <p class="card-text">${esc(copy.description)}</p>
        <ul class="chips" aria-label="${esc(t.work.technologies)}">${p.technologies.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
    </article>`;
};

export const work = (t) => `
<section id="work" class="section" aria-labelledby="work-title" data-section>
  <div class="container">
    <header class="section-head section-head--row" data-reveal>
      <h2 id="work-title" class="h2">${esc(t.work.title)}</h2>
      <p class="lead">${esc(t.work.intro)}</p>
    </header>
    <div class="work-grid">
      ${projects.map((p, i) => projectCard(t, p, i)).join("")}
    </div>
  </div>
</section>`;

/* ---------- About ---------- */

export const about = (t) => `
<section id="about" class="section section--about" aria-labelledby="about-title" data-section>
  <div class="container about-grid">
    <h2 id="about-title" class="about-title" data-reveal>${esc(t.about.title)}</h2>
    <p class="about-text" data-reveal style="--d:120ms">${esc(t.about.text)}</p>
  </div>
</section>`;

/* ---------- Process ---------- */

export const process = (t) => `
<section id="process" class="section" aria-labelledby="process-title">
  <div class="container">
    <header class="section-head" data-reveal>
      <h2 id="process-title" class="h2">${esc(t.process.title)}</h2>
    </header>
    <ol class="steps" data-steps>
      ${t.process.steps
        .map(
          (s, i) => `
      <li class="step">
        <span class="step-node" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <h3 class="step-title">${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
      </li>`,
        )
        .join("")}
    </ol>
  </div>
</section>`;

/* ---------- Contact ---------- */

const socialLinks = (t, cls = "social") => {
  const items = site.socials.filter((s) => s.url);
  if (!items.length) return "";
  return `<ul class="${cls}" aria-label="${esc(t.contact.socialLabel)}">${items
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}<span class="sr-only"> (${esc(t.a11y.external)})</span></a></li>`)
    .join("")}</ul>`;
};

const field = (id, label, control) => `
  <div class="field" data-field="${id}">
    <label for="f-${id}">${esc(label)}</label>
    ${control}
    <p class="field-error" id="e-${id}" role="alert" hidden></p>
  </div>`;

export const contact = (t) => {
  const f = t.contact.form;
  const wa = `https://wa.me/${site.contact.whatsapp}`;
  const messages = JSON.stringify({
    ...f.errors,
    sending: f.sending,
    success: f.success,
    failure: f.failure,
    mailto: f.mailto,
    subject: f.mailSubject,
  });
  return `
<section id="contact" class="section section--contact" aria-labelledby="contact-title" data-section>
  <div class="container contact-grid">
    <div class="contact-copy" data-reveal>
      <h2 id="contact-title" class="contact-title">${esc(t.contact.title)}</h2>
      <p class="contact-lead">${esc(t.contact.text)}</p>
      <dl class="contact-list">
        <div><dt>${esc(t.contact.emailLabel)}</dt><dd><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></dd></div>
        <div><dt>${esc(t.contact.whatsappLabel)}</dt><dd><a href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${esc(site.contact.whatsappDisplay)}<span class="sr-only"> (${esc(t.a11y.external)})</span></a></dd></div>
      </dl>
      ${socialLinks(t)}
    </div>
    <form class="panel" novalidate data-reveal style="--d:120ms" data-form data-endpoint="${esc(site.formEndpoint)}" data-email="${esc(site.contact.email)}" data-messages="${esc(messages)}">
      ${field("name", f.name, `<input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="e-name" />`)}
      ${field("email", f.email, `<input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="e-email" />`)}
      ${field("message", f.message, `<textarea id="f-message" name="message" rows="5" required aria-describedby="e-message"></textarea>`)}
      <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>
      <button class="btn btn--primary btn--block" type="submit" data-submit data-label="${esc(f.submit)}">${esc(f.submit)}</button>
      <p class="form-status" role="status" aria-live="polite" data-status></p>
    </form>
  </div>
</section>`;
};

/* ---------- Footer ---------- */

export const footer = (t, lang, year) => `
<footer class="footer">
  <div class="container footer-grid">
    ${logo(t, lang)}
    <nav aria-label="${esc(t.a11y.footerNav)}">
      <ul class="footer-links">${NAV.map((id) => `<li><a href="#${id}">${esc(t.nav[id])}</a></li>`).join("")}</ul>
    </nav>
    <a class="footer-mail" href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a>
  </div>
  <div class="container footer-base">
    <p>© <span data-year>${year}</span> ${esc(site.name)}. ${esc(t.footer.rights)}</p>
    <a href="#home">${esc(t.footer.backToTop)}</a>
  </div>
</footer>`;

export const sections = { nav, hero, services, work, about, process, contact, footer };
