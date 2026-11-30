const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Escape text for use in HTML content and attribute values.
export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => MAP[c]);

// Join template fragments, skipping falsy values.
export const join = (items, sep = "") => items.filter(Boolean).join(sep);
