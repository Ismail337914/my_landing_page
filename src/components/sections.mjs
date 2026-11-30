import { esc, join } from "./html.mjs";
import { serviceIcons, serviceOrder, logoMark } from "./icons.mjs";
import { projects } from "../data/projects.mjs";
import { site } from "../config.mjs";

const NAV = [
  ["home", "home"],
  ["services", "services"],
  ["work", "work"],
  ["about", "about"],
  ["contact", "contact"],
];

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
  <div class="header-bar">
    <nav class="nav" aria-label="${esc(t.a11y.primaryNav)}">
      ${logo(t, lang)}
      <ul class="nav-links">
        ${NAV.map(([id, key]) => `<li><a href="#${id}" data-nav="${id}">${esc(t.nav[key])}</a></li>`).join("")}
      </ul>
      <div class="nav-tools">
        ${langSwitch(t, lang, "bar")}
        <a class="btn btn--primary btn--small nav-cta" href="#contact">${esc(t.nav.cta)}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-btn data-label-open="${esc(t.a11y.openMenu)}" data-label-close="${esc(t.a11y.closeMenu)}" aria-label="${esc(t.a11y.openMenu)}">
          <span class="menu-icon" aria-hidden="true"><i></i><i></i></span>
        </button>
      </div>
    </nav>
    <div class="menu" id="mobile-menu" data-menu>
      <ul class="menu-links">
        ${NAV.map(([id, key]) => `<li><a href="#${id}" data-nav="${id}">${esc(t.nav[key])}</a></li>`).join("")}
      </ul>
      <div class="menu-foot">
        ${langSwitch(t, lang, "menu")}
        <a class="btn btn--primary" href="#contact">${esc(t.nav.cta)}</a>
      </div>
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
        <span class="line line--soft"><span class="line-in">${esc(t.hero.line2)}</span></span>
      </h1>
      <p class="hero-text">${esc(t.hero.text)}</p>
      <div class="hero-actions">
        <a class="btn btn--primary btn--large" href="#work">${esc(t.hero.primary)}</a>
        <a class="btn btn--ghost btn--large" href="#contact">${esc(t.hero.secondary)}</a>
      </div>
    </div>
    <div class="hero-visual" role="img" aria-label="${esc(t.a11y.heroVisual)}" data-hero-visual>
      <div class="rings" aria-hidden="true">
        <div class="ring ring--1"><div class="ring ring--2"><div class="ring ring--3"><div class="ring ring--4"><div class="ring ring--core"></div></div></div></div></div>
      </div>
    </div>
  </div>
</section>`;

/* ---------- Services ---------- */

export const services = (t) => `
<section id="services" class="section" aria-labelledby="services-title" data-section>
  <div class="container split">
    <header class="section-head section-head--sticky">
      <h2 id="services-title" class="h2">${esc(t.services.title)}</h2>
      <p class="lead">${esc(t.services.intro)}</p>
    </header>
    <ul class="service-list">
      ${t.services.items
        .map(
          (item, i) => `
      <li class="service">
        <div class="svc-icon" aria-hidden="true"><div class="svc-plate">${serviceIcons[serviceOrder[i]]}</div></div>
        <div class="svc-body">
          <h3 class="h3">${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </div>
      </li>`,
        )
        .join("")}
    </ul>
  </div>
</section>`;

/* ---------- Selected work ---------- */

const placeholderFrame = (t, layout) => `
  <div class="shot shot--${layout}" role="img" aria-label="${esc(t.a11y.projectPlaceholder)}">
    <span class="shot-badge">${esc(t.work.placeholderBadge)}</span>
    <span class="shot-bar"></span><span class="shot-bar shot-bar--short"></span>
    <span class="shot-block"></span><span class="shot-block shot-block--b"></span><span class="shot-block shot-block--c"></span>
  </div>`;

const projectCard = (t, p) => {
  const copy = t.work.items[p.id];
  const name = p.url
    ? `<a class="card-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(copy.name)}<span class="sr-only"> (${esc(t.a11y.external)})</span></a>`
    : esc(copy.name);
  const image = p.image
    ? `<img src="${esc(p.image)}" alt="${esc(copy.name)}" loading="lazy" decoding="async" />`
    : placeholderFrame(t, p.layout);
  return `
    <article class="card card--${p.layout}">
      <div class="card-media">
        ${image}
        <div class="card-overlay">
          <p class="card-cat">${esc(copy.category)}</p>
          <h3 class="card-title">${name}</h3>
          <div class="card-more">
            <p>${esc(copy.description)}</p>
            <ul class="chips" aria-label="${esc(t.work.technologies)}">${p.technologies.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            ${p.caseStudyUrl ? `<a class="card-case" href="${esc(p.caseStudyUrl)}">${esc(t.work.caseStudy)}</a>` : ""}
          </div>
        </div>
      </div>
    </article>`;
};

export const work = (t) => `
<section id="work" class="section" aria-labelledby="work-title" data-section>
  <div class="container">
    <header class="section-head section-head--row">
      <h2 id="work-title" class="h2">${esc(t.work.title)}</h2>
      <p class="lead">${esc(t.work.intro)}</p>
    </header>
    <div class="work-grid">
      ${projects.map((p) => projectCard(t, p)).join("")}
    </div>
  </div>
</section>`;

/* ---------- About ---------- */

export const about = (t) => `
<section id="about" class="section section--about" aria-labelledby="about-title" data-section>
  <div class="container about-grid">
    <h2 id="about-title" class="about-title">${esc(t.about.title)}</h2>
    <div class="about-body">
      <p class="lead lead--large">${esc(t.about.text)}</p>
      <dl class="points">
        ${t.about.points.map((p) => `<div class="point"><dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd></div>`).join("")}
      </dl>
    </div>
  </div>
</section>`;

/* ---------- Process ---------- */

export const process = (t) => `
<section id="process" class="section" aria-labelledby="process-title">
  <div class="container">
    <header class="section-head section-head--row">
      <h2 id="process-title" class="h2">${esc(t.process.title)}</h2>
      <p class="lead">${esc(t.process.intro)}</p>
    </header>
    <ol class="steps" data-steps>
      ${t.process.steps
        .map(
          (s, i) => `
      <li class="step" style="--n:${i}">
        <span class="step-node" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <h3 class="h3">${esc(s.title)}</h3>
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

const field = (id, label, control, hint = "") => `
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
    <div class="contact-copy">
      <h2 id="contact-title" class="h2 h2--large">${esc(t.contact.title)}</h2>
      <p class="lead">${esc(t.contact.text)}</p>
      <dl class="contact-list">
        <div><dt>${esc(t.contact.emailLabel)}</dt><dd><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></dd></div>
        <div><dt>${esc(t.contact.whatsappLabel)}</dt><dd><a href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${esc(site.contact.whatsappDisplay)}<span class="sr-only"> (${esc(t.a11y.external)})</span></a></dd></div>
      </dl>
      ${socialLinks(t)}
    </div>
    <form class="panel" novalidate data-form data-endpoint="${esc(site.formEndpoint)}" data-email="${esc(site.contact.email)}" data-messages="${esc(messages)}">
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
    <div class="footer-brand">
      ${logo(t, lang)}
      <p>${esc(t.footer.tagline)}</p>
    </div>
    <nav aria-label="${esc(t.a11y.footerNav)}">
      <h2 class="footer-h">${esc(t.footer.navigation)}</h2>
      <ul>${NAV.map(([id, key]) => `<li><a href="#${id}">${esc(t.nav[key])}</a></li>`).join("")}</ul>
    </nav>
    <div>
      <h2 class="footer-h">${esc(t.footer.services)}</h2>
      <ul>${t.services.items.map((s) => `<li>${esc(s.title)}</li>`).join("")}</ul>
    </div>
    <div>
      <h2 class="footer-h">${esc(t.footer.contact)}</h2>
      <ul>
        <li><a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></li>
        <li><a href="https://wa.me/${esc(site.contact.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp<span class="sr-only"> (${esc(t.a11y.external)})</span></a></li>
      </ul>
      ${socialLinks(t, "social social--footer")}
    </div>
  </div>
  <div class="container footer-base">
    <p>© <span data-year>${year}</span> ${esc(site.name)}. ${esc(t.footer.rights)}</p>
    <a href="#home">${esc(t.footer.backToTop)}</a>
  </div>
</footer>`;

export const sections = { nav, hero, services, work, about, process, contact, footer };
export { join };
