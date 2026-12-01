// Site-wide settings. Everything marked PLACEHOLDER must be replaced before launch.
// Values can be overridden at build time through environment variables.

const env = process.env;

export const site = {
  name: "Nexora Digital",
  // Public origin used for canonical URLs, hreflang and sitemap.
  url: (env.NEXORA_SITE_URL || "https://nexora-digital.example").replace(/\/$/, ""),
  // Sub-path when hosted below the domain root, e.g. "/my_landing_page" on GitHub Pages.
  basePath: (env.NEXORA_BASE_PATH || "").replace(/\/$/, ""),
  languages: ["bs", "en", "de"], // order = order in the language switcher
  defaultLanguage: "bs", // served at "/" and used as x-default
  locales: { en: "en_US", de: "de_DE", bs: "bs_BA" },
  contact: {
    email: env.NEXORA_EMAIL || "hello@nexora-digital.example", // PLACEHOLDER
    whatsapp: env.NEXORA_WHATSAPP || "387000000000", // PLACEHOLDER, digits only, with country code
    whatsappDisplay: env.NEXORA_WHATSAPP_DISPLAY || "+387 00 000 000", // PLACEHOLDER
  },
  // Contact form. If NEXORA_FORM_ENDPOINT is set (e.g. a Formspree URL) the form
  // posts JSON there. Otherwise it opens the visitor's mail app with the message.
  formEndpoint: env.NEXORA_FORM_ENDPOINT || "",
  // Leave a url empty to hide that link. Replace with real profiles.
  socials: [
    { id: "linkedin", label: "LinkedIn", url: env.NEXORA_LINKEDIN || "" },
    { id: "github", label: "GitHub", url: env.NEXORA_GITHUB || "" },
    { id: "instagram", label: "Instagram", url: env.NEXORA_INSTAGRAM || "" },
  ],
};
