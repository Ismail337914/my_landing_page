(function () {
  "use strict";
  var btn = document.querySelector("[data-menu-btn]");
  var nav = document.querySelector("[data-nav]");
  if (btn && nav) {
    var set = function (open) {
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  }

  // Photo lightbox
  var links = document.querySelectorAll("[data-lightbox]");
  if (links.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog");
    dlg.className = "lb";
    dlg.innerHTML = '<img alt=""><button type="button">Zatvori</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector("img");
    dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        img.src = a.href;
        img.alt = (a.querySelector("img") || {}).alt || "";
        dlg.showModal();
      });
    });
  }
})();
