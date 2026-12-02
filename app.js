(function () {
  "use strict";

  // Demo contact data. Replace with the real values before going live.
  var WHATSAPP = "38761000000";

  var CARS = [
    { id: "eco", art: "car-eco", price: 35, seats: 4, bags: 1, gear: "m" },
    { id: "compact", art: "car-compact", price: 45, seats: 5, bags: 2, gear: "m" },
    { id: "sedan", art: "car-sedan", price: 70, seats: 5, bags: 3, gear: "a" },
    { id: "suv", art: "car-suv", price: 95, seats: 5, bags: 3, gear: "a" },
    { id: "van", art: "car-van", price: 110, seats: 9, bags: 5, gear: "m" }
  ];

  var T = {
    bs: {
      skip: "Preskoči na vozila",
      "top.city": "Sarajevo, Bosna i Hercegovina",
      "nav.fleet": "Vozila", "nav.how": "Kako radi", "nav.terms": "Uslovi", "nav.faq": "Pitanja", "nav.contact": "Kontakt", "nav.book": "Rezerviši",
      "hero.l1": "Vozilo za Sarajevo", "hero.l2": "i dalje.",
      "hero.text": "Odaberite kategoriju, pošaljite termin, a mi potvrdimo ponudu. Bez komplikacija.",
      "hero.t1": "Preuzimanje u Sarajevu", "hero.t2": "Odgovor na upit isti dan", "hero.t3": "Podrška na bosanskom i engleskom",
      "quick.title": "Brzi upit", "quick.from": "Preuzimanje", "quick.to": "Povrat",
      "quick.cat": "Kategorija", "quick.name": "Ime i prezime", "quick.send": "Pošalji upit",
      "quick.hint": "Upit se otvara u WhatsAppu, spreman za slanje.",
      "perk.1t": "Preuzimanje u gradu", "perk.1p": "Mjesto i vrijeme dogovaramo prema vama.",
      "perk.2t": "Jasna ponuda", "perk.2p": "Cijena i uslovi pišu se unaprijed.",
      "perk.3t": "Brz odgovor", "perk.3p": "Upit potvrđujemo isti dan.",
      "perk.4t": "Podrška na dva jezika", "perk.4p": "Bosanski i engleski, i telefonom i porukom.",
      "fleet.title": "Vozila",
      "fleet.intro": "Pet kategorija za različite potrebe. Konkretan model potvrđujemo pri rezervaciji.",
      "fleet.note": "Cijene i specifikacije su primjer za demo i ne predstavljaju stvarnu ponudu.",
      "fleet.perDay": "KM / dan", "fleet.from": "od", "fleet.pick": "Odaberi kategoriju",
      "spec.seats": "Sjedišta", "spec.bags": "Kofera", "spec.gear": "Mjenjač", "gear.m": "Ručni", "gear.a": "Automatik",
      "band.title": "Dođete, uzmete ključeve, vozite.", "band.text": "Sve ostalo dogovorimo prije dolaska.", "band.cta": "Pošalji upit",
      "how.title": "Kako radi",
      "how.s1t": "Pošaljite upit", "how.s1p": "Termin i kategorija. Traje minutu.",
      "how.s2t": "Potvrdimo ponudu", "how.s2p": "Javimo cijenu i dostupnost.",
      "how.s3t": "Preuzmite ključeve", "how.s3p": "Dogovorimo mjesto preuzimanja u Sarajevu.",
      "terms.title": "Šta vam treba", "terms.intro": "Za preuzimanje vozila pripremite sljedeće.",
      "terms.1": "Važeća vozačka dozvola", "terms.2": "Lična karta ili pasoš", "terms.3": "Platna kartica za depozit", "terms.4": "Minimalna dob prema kategoriji vozila",
      "terms.note": "Uslovi su primjer. Stvarne uslove definiše firma.",
      "faq.title": "Česta pitanja",
      "faq.q1": "Kako rezervisati vozilo?", "faq.a1": "Pošaljite upit s terminom i kategorijom. Potvrdimo dostupnost i cijenu, a rezervaciju završavamo dogovorom.",
      "faq.q2": "Da li je potreban depozit?", "faq.a2": "Visina depozita zavisi od kategorije vozila i navodi se u ponudi.",
      "faq.q3": "Mogu li voziti van Bosne i Hercegovine?", "faq.a3": "Moguće je uz prethodni dogovor i potrebnu dokumentaciju.",
      "faq.q4": "Mogu li promijeniti termin?", "faq.a4": "Javite nam što prije, pa novi termin dogovaramo prema dostupnosti.",
      "contact.title": "Kontakt", "contact.text": "Pitanja prije rezervacije? Javite se.", "contact.call": "Pozovi",
      "contact.phone": "Telefon", "contact.mail": "E-pošta", "contact.hours": "Radno vrijeme", "contact.hoursv": "Svaki dan, 08:00 do 20:00 (primjer)",
      "contact.city": "Grad", "contact.ph": "(primjer)",
      "foot.tag": "Iznajmljivanje vozila u Sarajevu.",
      "foot.demo": "Demo stranica. Sadržaj, cijene i kontakt podaci su primjeri.",
      "err.dates": "Odaberite datume preuzimanja i povrata.",
      "err.order": "Povrat mora biti nakon preuzimanja.",
      "err.name": "Upišite ime i prezime.",
      msg: "Zdravo, želim upit za vozilo.\nKategorija: {cat}\nOd: {from}\nDo: {to}\nIme: {name}",
      cars: {
        eco: ["Ekonomična", "Mali gradski auto, štedljiv i lak za parkiranje."],
        compact: ["Kompaktna", "Udobna za grad i putovanja za dvoje do četvero."],
        sedan: ["Limuzina", "Više prostora i mira na dužim relacijama."],
        suv: ["SUV", "Za planinske ceste i cijelu porodicu."],
        van: ["Kombi", "Do devet sjedišta za grupe i veći prtljag."]
      }
    },
    en: {
      skip: "Skip to vehicles",
      "top.city": "Sarajevo, Bosnia and Herzegovina",
      "nav.fleet": "Vehicles", "nav.how": "How it works", "nav.terms": "Requirements", "nav.faq": "FAQ", "nav.contact": "Contact", "nav.book": "Book now",
      "hero.l1": "A car for Sarajevo", "hero.l2": "and beyond.",
      "hero.text": "Pick a category, send your dates, and we confirm the offer. No hassle.",
      "hero.t1": "Pick-up in Sarajevo", "hero.t2": "Same-day reply to your request", "hero.t3": "Support in Bosnian and English",
      "quick.title": "Quick request", "quick.from": "Pick-up", "quick.to": "Return",
      "quick.cat": "Category", "quick.name": "Full name", "quick.send": "Send request",
      "quick.hint": "The request opens in WhatsApp, ready to send.",
      "perk.1t": "Pick-up in the city", "perk.1p": "We agree the place and time to suit you.",
      "perk.2t": "A clear offer", "perk.2p": "Price and terms are written down up front.",
      "perk.3t": "Fast reply", "perk.3p": "We confirm your request the same day.",
      "perk.4t": "Two-language support", "perk.4p": "Bosnian and English, by phone and message.",
      "fleet.title": "Vehicles",
      "fleet.intro": "Five categories for different needs. The exact model is confirmed at booking.",
      "fleet.note": "Prices and specifications are demo examples and not a real offer.",
      "fleet.perDay": "KM / day", "fleet.from": "from", "fleet.pick": "Choose category",
      "spec.seats": "Seats", "spec.bags": "Bags", "spec.gear": "Gearbox", "gear.m": "Manual", "gear.a": "Automatic",
      "band.title": "Arrive, collect the keys, drive.", "band.text": "We settle everything else before you arrive.", "band.cta": "Send request",
      "how.title": "How it works",
      "how.s1t": "Send a request", "how.s1p": "Dates and category. Takes a minute.",
      "how.s2t": "We confirm the offer", "how.s2p": "We reply with price and availability.",
      "how.s3t": "Collect the keys", "how.s3p": "We agree a pick-up spot in Sarajevo.",
      "terms.title": "What you need", "terms.intro": "Please have the following ready at pick-up.",
      "terms.1": "A valid driving licence", "terms.2": "ID card or passport", "terms.3": "A payment card for the deposit", "terms.4": "Minimum age depending on vehicle category",
      "terms.note": "These requirements are examples. The company sets the real terms.",
      "faq.title": "Frequently asked questions",
      "faq.q1": "How do I book a vehicle?", "faq.a1": "Send a request with your dates and category. We confirm availability and price, then finalise the booking together.",
      "faq.q2": "Is a deposit required?", "faq.a2": "The deposit depends on the vehicle category and is stated in the offer.",
      "faq.q3": "Can I drive outside Bosnia and Herzegovina?", "faq.a3": "Possible by prior arrangement and with the required documents.",
      "faq.q4": "Can I change my dates?", "faq.a4": "Let us know as early as possible and we will rearrange based on availability.",
      "contact.title": "Contact", "contact.text": "Questions before booking? Get in touch.", "contact.call": "Call",
      "contact.phone": "Phone", "contact.mail": "Email", "contact.hours": "Opening hours", "contact.hoursv": "Every day, 08:00 to 20:00 (example)",
      "contact.city": "City", "contact.ph": "(example)",
      "foot.tag": "Car rental in Sarajevo.",
      "foot.demo": "Demo site. Content, prices and contact details are examples.",
      "err.dates": "Choose pick-up and return dates.",
      "err.order": "Return must be after pick-up.",
      "err.name": "Enter your full name.",
      msg: "Hello, I would like to request a vehicle.\nCategory: {cat}\nFrom: {from}\nTo: {to}\nName: {name}",
      cars: {
        eco: ["Economy", "Small city car, frugal and easy to park."],
        compact: ["Compact", "Comfortable for town and trips for two to four."],
        sedan: ["Sedan", "More room and calm on longer routes."],
        suv: ["SUV", "For mountain roads and the whole family."],
        van: ["Van", "Up to nine seats for groups and bigger luggage."]
      }
    }
  };

  var KEY = "elite-lang";
  var lang = "bs";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "bs" || saved === "en") lang = saved;
  } catch (e) {}

  var form = document.getElementById("quick");
  var select = document.getElementById("cat");
  var list = document.getElementById("fleetList");
  var errEl = document.getElementById("qerr");

  function render() {
    var t = T[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t[el.getAttribute("data-i18n")];
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });

    var current = select.value || "eco";
    select.innerHTML = CARS.map(function (c) {
      return '<option value="' + c.id + '">' + t.cars[c.id][0] + "</option>";
    }).join("");
    select.value = current;

    list.innerHTML = CARS.map(function (c) {
      var n = t.cars[c.id];
      return (
        '<li class="car"><div class="car-art" aria-hidden="true"><svg viewBox="0 0 220 70"><use href="#' + c.art + '"/></svg></div>' +
        '<div class="car-body"><h3>' + n[0] + "</h3><p>" + n[1] + "</p>" +
        '<ul class="specs"><li>' + t["spec.seats"] + ": <b>" + c.seats + "</b></li><li>" + t["spec.bags"] + ": <b>" + c.bags + "</b></li><li>" + t["spec.gear"] + ": <b>" + t["gear." + c.gear] + "</b></li></ul>" +
        '<div class="price"><span>' + t["fleet.from"] + "</span><strong>" + c.price + "</strong><span>" + t["fleet.perDay"] + "</span></div>" +
        '<button class="pick" type="button" data-pick="' + c.id + '">' + t["fleet.pick"] + "</button></div></li>"
      );
    }).join("");
  }

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem(KEY, lang); } catch (e) {}
      errEl.hidden = true;
      render();
    });
  });

  list.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-pick]");
    if (!btn) return;
    select.value = btn.getAttribute("data-pick");
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    form.elements.from.focus({ preventScroll: true });
  });

  var today = new Date().toISOString().slice(0, 10);
  form.elements.from.min = today;
  form.elements.to.min = today;

  function fail(key, field) {
    errEl.textContent = T[lang][key];
    errEl.hidden = false;
    field.setAttribute("aria-invalid", "true");
    field.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    ["from", "to", "name"].forEach(function (n) { f[n].removeAttribute("aria-invalid"); });
    errEl.hidden = true;

    if (!f.from.value) return fail("err.dates", f.from);
    if (!f.to.value) return fail("err.dates", f.to);
    if (f.to.value <= f.from.value) return fail("err.order", f.to);
    if (!f.name.value.trim()) return fail("err.name", f.name);

    var t = T[lang];
    var text = t.msg
      .replace("{cat}", t.cars[f.cat.value][0])
      .replace("{from}", f.from.value)
      .replace("{to}", f.to.value)
      .replace("{name}", f.name.value.trim());
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });

  document.getElementById("y").textContent = String(new Date().getFullYear());
  render();
})();
