// Portfolio data. The UI only renders what is described here.
//
// To add a real project:
//   1. Add an entry below (id must be unique).
//   2. Add `work.items.<id>` { name, category, description } to every file in src/i18n.
//   3. Put the screenshot in public/projects/ and set `image` to its URL path.
//
// `url` and `caseStudyUrl` are optional. When empty, no link is rendered.
// `layout` controls the composition of the grid: "wide", "tall" or "square".
// `placeholder: true` shows a clearly marked placeholder instead of a screenshot.

export const projects = [
  {
    id: "p1",
    layout: "wide",
    image: null,
    placeholder: true,
    technologies: ["Next.js", "TypeScript"],
    url: "",
    caseStudyUrl: "",
  },
  {
    id: "p2",
    layout: "tall",
    image: null,
    placeholder: true,
    technologies: ["React", "Node.js"],
    url: "",
    caseStudyUrl: "",
  },
  {
    id: "p3",
    layout: "square",
    image: null,
    placeholder: true,
    technologies: ["Figma"],
    url: "",
    caseStudyUrl: "",
  },
  {
    id: "p4",
    layout: "wide",
    image: null,
    placeholder: true,
    technologies: ["Python", "PostgreSQL"],
    url: "",
    caseStudyUrl: "",
  },
];
