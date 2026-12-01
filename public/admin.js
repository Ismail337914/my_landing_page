(function () {
  "use strict";

  // Confirm destructive actions
  document.querySelectorAll("form[data-confirm]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      if (!window.confirm(f.getAttribute("data-confirm"))) e.preventDefault();
    });
  });

  var form = document.querySelector("[data-editor]");
  if (!form) return;
  var csrf = form.querySelector("[name=_csrf]").value;
  var dirty = false;
  var submitting = false;
  form.addEventListener("input", function () { dirty = true; });
  form.addEventListener("submit", function () { submitting = true; });
  window.addEventListener("beforeunload", function (e) {
    if (dirty && !submitting) { e.preventDefault(); e.returnValue = ""; }
  });

  /* Markdown toolbar */
  var ta = form.querySelector("[data-body]");
  form.querySelectorAll("[data-md]").forEach(function (b) {
    b.addEventListener("click", function () {
      var parts = b.getAttribute("data-md").split("|");
      var s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e);
      var lineStart = parts[1] === "" && !/^\*\*|^\*$/.test(parts[0]);
      if (lineStart && s > 0 && ta.value[s - 1] !== "\n") { parts[0] = "\n" + parts[0]; }
      ta.value = ta.value.slice(0, s) + parts[0] + sel + parts[1] + ta.value.slice(e);
      var pos = s + parts[0].length + sel.length;
      ta.focus();
      ta.setSelectionRange(sel ? pos + parts[1].length : pos, sel ? pos + parts[1].length : pos);
      dirty = true;
    });
  });

  /* Live preview (rendered by the server with the same renderer the public site uses) */
  var pv = form.querySelector("[data-preview]");
  var pt = form.querySelector("[data-preview-toggle]");
  if (pt && pv) {
    pt.addEventListener("click", function () {
      var on = pt.getAttribute("aria-pressed") !== "true";
      pt.setAttribute("aria-pressed", String(on));
      pt.textContent = on ? "Uređivanje" : "Pregled";
      ta.hidden = on;
      pv.hidden = !on;
      if (on) {
        pv.textContent = "Učitavanje…";
        fetch("/admin/preview", {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8", "X-CSRF": csrf },
          body: ta.value,
        })
          .then(function (r) { return r.text(); })
          .then(function (h) { pv.innerHTML = h || "<p>Nema teksta.</p>"; })
          .catch(function () { pv.textContent = "Pregled trenutno nije dostupan."; });
      }
    });
  }

  /* Attachments */
  var input = form.querySelector("[data-att-input]");
  var list = form.querySelector("[data-att]");
  var fileInput = form.querySelector("[data-file]");
  var drop = form.querySelector("[data-drop]");
  if (!input || !list) return;
  var items = [];
  try { items = JSON.parse(input.value || "[]"); } catch (e) {}
  var isImg = function (f) { return /\.(jpe?g|png|webp|gif)$/i.test(f); };

  function sync() { input.value = JSON.stringify(items); }
  function draw() {
    list.innerHTML = "";
    items.forEach(function (a, i) {
      var li = document.createElement("li");
      var thumb;
      if (isImg(a.file)) { thumb = document.createElement("img"); thumb.src = "/uploads/" + a.file; thumb.alt = ""; }
      else { thumb = document.createElement("span"); thumb.className = "ext"; thumb.textContent = a.file.split(".").pop().toUpperCase(); }
      var n = document.createElement("span");
      n.className = "n";
      n.textContent = a.name;
      var rm = document.createElement("button");
      rm.type = "button";
      rm.textContent = "Ukloni";
      rm.addEventListener("click", function () { items.splice(i, 1); sync(); draw(); dirty = true; });
      li.appendChild(thumb); li.appendChild(n); li.appendChild(rm);
      list.appendChild(li);
    });
  }
  draw();

  function upload(file) {
    var li = document.createElement("li");
    li.className = "busy";
    li.textContent = "Šaljem " + file.name + "…";
    list.appendChild(li);
    return fetch("/admin/upload?name=" + encodeURIComponent(file.name), {
      method: "POST",
      headers: { "X-CSRF": csrf, "Content-Type": "application/octet-stream" },
      body: file,
    })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "Greška"); return j; }); })
      .then(function (j) { items.push(j); })
      .catch(function (err) { window.alert(file.name + ": " + err.message); });
  }
  function handle(files) {
    var chain = Promise.resolve();
    Array.prototype.forEach.call(files, function (f) { chain = chain.then(function () { return upload(f); }); });
    chain.then(function () { sync(); draw(); dirty = true; });
  }
  fileInput.addEventListener("change", function () { handle(fileInput.files); fileInput.value = ""; });
  ["dragenter", "dragover"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-over"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("is-over"); });
  });
  drop.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files.length) handle(e.dataTransfer.files); });
})();
