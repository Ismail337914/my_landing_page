// Service glyphs: 24px grid, 1.6 stroke, drawn for this project.
const wrap = (body) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const serviceIcons = {
  web: wrap('<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 9.5h18"/><path d="M7 14.5h5"/>'),
  app: wrap('<rect x="4" y="4" width="16" height="6.5" rx="2"/><rect x="4" y="13.5" width="7" height="6.5" rx="2"/><rect x="14" y="13.5" width="6" height="6.5" rx="2"/>'),
  uiux: wrap('<path d="M6 4l12.5 6.5-5.4 1.8L10.6 18.5z"/><path d="M4 20.5h4"/>'),
  software: wrap('<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="6" cy="18" r="2.2"/><path d="M8 7l8 4M8 17l8-4"/>'),
  qa: wrap('<path d="M12 3l7 3v5.2c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V6z"/><path d="M8.8 12.2l2.3 2.3 4.2-4.6"/>'),
};

export const serviceOrder = ["web", "app", "uiux", "software", "qa"];

// Wordmark symbol: two concentric rounded squares (outer radius 8, inset 6, inner radius 2).
export const logoMark = `<svg class="logo-mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false"><rect x="1" y="1" width="26" height="26" rx="9" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7" y="7" width="14" height="14" rx="3" fill="var(--accent)"/></svg>`;
