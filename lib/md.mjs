import { esc } from "./util.mjs";

// Small, safe Markdown subset. All input is HTML-escaped first.
// Supports: ## / ### headings, paragraphs, - and 1. lists, > quotes,
// **bold**, *italic*, [text](url), ![alt](url), and "@video <YouTube link>".

const safeUrl = (u) => /^(https?:\/\/|mailto:|\/(?!\/))/i.test(u);
const isExternal = (u) => /^https?:\/\//i.test(u);

function inline(raw) {
  let t = esc(raw);
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, u) => (safeUrl(u) ? `<img src="${u}" alt="${alt}" loading="lazy">` : ""));
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, u) =>
    safeUrl(u) ? `<a href="${u}"${isExternal(u) ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>` : text
  );
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return t;
}

const ytId = (u) => {
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(u);
  return m ? m[1] : null;
};

export function md(src = "") {
  const out = [];
  let para = [];
  let list = null;
  const flushP = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };
  const flushL = () => {
    if (list) out.push(`<${list.t}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.t}>`);
    list = null;
  };
  for (const raw of String(src).replace(/\r\n?/g, "\n").split("\n")) {
    const l = raw.trim();
    if (!l) {
      flushP();
      flushL();
      continue;
    }
    let m;
    if ((m = /^(#{2,3})\s+(.+)$/.exec(l))) {
      flushP();
      flushL();
      out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);
    } else if ((m = /^@video\s+(\S+)$/.exec(l))) {
      flushP();
      flushL();
      const v = ytId(m[1]);
      out.push(
        v
          ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${v}" title="Video" loading="lazy" allowfullscreen></iframe></div>`
          : `<p><a href="${esc(m[1])}" target="_blank" rel="noopener noreferrer">${esc(m[1])}</a></p>`
      );
    } else if ((m = /^[-*]\s+(.+)$/.exec(l))) {
      flushP();
      if (!list || list.t !== "ul") {
        flushL();
        list = { t: "ul", items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = /^\d+[.)]\s+(.+)$/.exec(l))) {
      flushP();
      if (!list || list.t !== "ol") {
        flushL();
        list = { t: "ol", items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = /^>\s?(.+)$/.exec(l))) {
      flushP();
      flushL();
      out.push(`<blockquote>${inline(m[1])}</blockquote>`);
    } else {
      flushL();
      para.push(l);
    }
  }
  flushP();
  flushL();
  return out.join("\n");
}
