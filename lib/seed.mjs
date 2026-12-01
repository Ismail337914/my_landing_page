// Initial content. The five announcement titles and dates come from the current
// smuze.ba front page; their full texts still need to be moved over by the school.
// Contact data is intentionally empty: it is filled in under Admin > Postavke.

const now = new Date().toISOString();
const post = (id, slug, title, category, publishedAt, excerpt, extra = {}) => ({
  id, slug, title, category, status: "published", pinned: false, publishedAt, updatedAt: now,
  author: "Uredništvo", excerpt, body: excerpt + "\n\nPuni tekst dokumenta bit će dostupan u prilogu.", attachments: [], ...extra,
});

export function seed() {
  return {
    settings: {
      siteName: "Srednja muzička škola Zenica",
      tagline: "Javna ustanova za srednje muzičko obrazovanje u Zenici.",
      address: "",
      phone: "",
      email: "",
      hours: "",
      edneviknUrl: "",
      webmailUrl: "",
      facebook: "",
    },
    users: [],
    sessions: {},
    posts: [
      post("p5", "odluka-o-izboru-najpovoljnijeg-ponudjaca-nabavka-robe", "Odluka o izboru najpovoljnijeg ponuđača u postupku nabavke robe", "Javne nabavke", "2025-12-24",
        "Odluka o izboru najpovoljnijeg ponuđača u postupku nabavke robe: nabavka dva klavira."),
      post("p4", "preliminarna-lista-po-konkursu-nasa-rijec-2025", "Preliminarna lista po konkursu objavljenom u Našoj Riječi od 22.07.2025. godine", "Upisi", "2025-08-05",
        "Preliminarna lista kandidata po konkursu za prijem učenika."),
      post("p3", "konkurs-za-prijem-ucenika-u-prvi-razred", "Konkurs za prijem učenika u prvi razred Srednje muzičke škole", "Upisi", "2024-06-11",
        "Konkurs za prijem učenika u prvi razred Srednje muzičke škole."),
      post("p2", "konacna-rang-lista-kandidata", "Konačna rang lista kandidata", "Upisi", "2023-09-19",
        "Konačna rang lista kandidata."),
      post("p1", "raspored-casova-2023-2024", "Raspored časova za 2023/2024. godinu", "Nastava", "2023-08-30",
        "Raspored časova za školsku 2023/2024. godinu."),
    ],
    events: [],
    pages: [
      { slug: "o-nama", title: "O nama", body: "## Srednja muzička škola Zenica\nJavna ustanova za srednje muzičko obrazovanje u Zenici.\n\nOvdje dodajte historiju škole, odsjeke, nastavnički kolektiv i projekte." },
      { slug: "nastava", title: "Nastava", body: "## Predmeti\nOvdje navedite nastavne predmete, odsjeke i nastavne planove.\n\n- Predmet\n- Predmet" },
      { slug: "ucenici", title: "Učenici", body: "## Generacije\nPopis generacija učenika i maturanata (1981. do danas) dodajte po školskim godinama." },
      { slug: "nagrade", title: "Nagrade", body: "## Nagrade i priznanja\nNagrade učenika i nastavnika na takmičenjima, po školskim godinama." },
      { slug: "video", title: "Video zapisi", body: "## Video zapisi\nZalijepite YouTube link u zasebnom redu uz oznaku @video, npr.:\n\n@video https://www.youtube.com/watch?v=XXXXXXXXXXX" },
    ],
  };
}
