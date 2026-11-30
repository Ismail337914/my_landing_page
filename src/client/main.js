// Nexora Digital client script. Progressive enhancement only: the page is
// fully readable and navigable without it.
(function () {
  "use strict";

  var doc = document.documentElement;
  var header = document.querySelector("[data-header]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG_KEY = "nexora-lang";

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Header background once the page has scrolled */
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  if (header) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu */
  var menuBtn = document.querySelector("[data-menu-btn]");
  var menu = document.querySelector("[data-menu]");
  function setMenu(open) {
    if (!menuBtn || !header) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", menuBtn.getAttribute(open ? "data-label-close" : "data-label-open"));
    header.classList.toggle("menu-open", open);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a[href^='#']")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.matchMedia("(min-width: 62rem)").addEventListener("change", function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* Active section in the navigation */
  var activeId = "home";
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  function setActive(id) {
    activeId = id;
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Language switcher: keep the current section and remember the choice */
  document.querySelectorAll("[data-lang-link]").forEach(function (a) {
    a.addEventListener("click", function () {
      try {
        localStorage.setItem(LANG_KEY, a.getAttribute("data-lang-link"));
      } catch (e) {}
      var hash = location.hash || (activeId && activeId !== "home" ? "#" + activeId : "");
      var base = a.getAttribute("href").split("#")[0];
      a.setAttribute("href", base + hash);
    });
  });

  /* Process line draws once when it scrolls into view */
  var steps = document.querySelector("[data-steps]");
  if (steps && "IntersectionObserver" in window && !reduceMotion) {
    doc.classList.add("js-steps");
    var drawn = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    drawn.observe(steps);
  }

  /* Hero: soft light follows the pointer */
  var visual = document.querySelector("[data-hero-visual]");
  if (visual && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    var frame = 0;
    window.addEventListener(
      "pointermove",
      function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          var r = visual.getBoundingClientRect();
          var x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
          var y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
          visual.style.setProperty("--mx", x + "%");
          visual.style.setProperty("--my", y + "%");
        });
      },
      { passive: true }
    );
  }

  /* Contact form: real validation, real submission */
  var form = document.querySelector("[data-form]");
  if (!form) return;

  var msg = JSON.parse(form.getAttribute("data-messages"));
  var endpoint = form.getAttribute("data-endpoint");
  var toEmail = form.getAttribute("data-email");
  var statusEl = form.querySelector("[data-status]");
  var submit = form.querySelector("[data-submit]");
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(name, text) {
    var input = form.elements[name];
    var err = form.querySelector("#e-" + name);
    if (text) {
      input.setAttribute("aria-invalid", "true");
      err.textContent = text;
      err.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      err.textContent = "";
      err.hidden = true;
    }
    return !text;
  }

  function validateField(name) {
    var value = form.elements[name].value.trim();
    if (name === "name") return setError(name, value ? "" : msg.nameRequired);
    if (name === "email") {
      if (!value) return setError(name, msg.emailRequired);
      return setError(name, EMAIL_RE.test(value) ? "" : msg.emailInvalid);
    }
    if (!value) return setError(name, msg.messageRequired);
    return setError(name, value.length >= 20 ? "" : msg.messageShort);
  }

  ["name", "email", "message"].forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener("blur", function () {
      if (input.value.trim() || input.hasAttribute("aria-invalid")) validateField(name);
    });
    input.addEventListener("input", function () {
      if (input.hasAttribute("aria-invalid")) validateField(name);
    });
  });

  function setStatus(text, state) {
    statusEl.textContent = text;
    if (state) statusEl.setAttribute("data-state", state);
    else statusEl.removeAttribute("data-state");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("");

    var results = ["name", "email", "message"].map(validateField);
    var firstBad = ["name", "email", "message"].filter(function (_, i) { return !results[i]; })[0];
    if (firstBad) {
      setStatus(msg.summary, "error");
      form.elements[firstBad].focus();
      return;
    }
    if (form.elements.website.value) return; // honeypot

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
    };

    if (endpoint) {
      submit.disabled = true;
      submit.textContent = msg.sending;
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          form.reset();
          setStatus(msg.success, "success");
        })
        .catch(function () {
          setStatus(msg.failure, "error");
        })
        .then(function () {
          submit.disabled = false;
          submit.textContent = submit.getAttribute("data-label");
        });
      return;
    }

    // No endpoint configured: hand the message to the visitor's email app.
    var subject = msg.subject.replace("{name}", data.name);
    var body = data.message + "\n\n" + data.name + "\n" + data.email;
    window.location.href =
      "mailto:" + toEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    setStatus(msg.mailto, "success");
  });
})();
