/* بوصلة — الصفحة الرئيسية بنمط دليل الأدوات: أدواتي، الفلاتر السريعة، بطاقات الأدوات.
   ES5 فقط (ويندوز ٧ ومتصفح قديم): var و function، بلا أسهم ولا قوالب نصية. */
(function () {
  "use strict";

  var SAVED_KEY = "bawsala.saved.v1";
  var USE_KEY = "bawsala.use.v1";
  var DEFAULT = ["gemini", "chatgpt", "claude", "grok", "deepseek", "perplexity"];
  var COUNTER = "https://sami-counters.samisaleh875.workers.dev/api/count?site=bawsala-t-";
  var state = { sort: "", savedOnly: false };

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v === null || typeof v === "undefined" ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function saved() {
    var v = read(SAVED_KEY, null);
    if (!v || !v.length) { v = DEFAULT.slice(0); write(SAVED_KEY, v); }
    return v;
  }
  function usage() { return read(USE_KEY, {}); }

  function vid() {
    var K = "bawsala.vid", v = "";
    try { v = localStorage.getItem(K) || ""; } catch (e) {}
    if (!v) {
      v = "v" + new Date().getTime().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(K, v); } catch (e) {}
    }
    return v;
  }

  function cardOf(slug) {
    var list = qsa("#allgrid .tcard, .tf-grid .tcard");
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute("data-slug") === slug) return list[i];
    }
    return null;
  }

  /* ---------------- شريط أدواتي ---------------- */
  function renderMy() {
    var row = qs("#tfMyRow");
    if (!row) return;
    var list = saved();
    var html = "";
    for (var i = 0; i < list.length; i++) {
      var slug = list[i];
      var card = cardOf(slug);
      if (!card) continue;
      var logo = qs(".tc-logo", card);
      var link = qs("h3 a", card);
      if (!link) continue;
      var col = (logo && logo.style && logo.style.background) ? logo.style.background : "";
      var letter = logo ? (logo.textContent || "").replace(/^\s+|\s+$/g, "") : "";
      html += '<a class="tf-my-item" href="' + link.getAttribute("href") + '" title="' + link.textContent + '">' +
              '<span class="lg" style="background:' + col + '">' + letter + '</span>' +
              '<span class="nm">' + link.textContent + '</span></a>';
    }
    html += '<button class="tf-my-add" type="button" id="tfAddTile" aria-label="إضافة أداة إلى أدواتي"><span aria-hidden="true">+</span></button>';
    row.innerHTML = html;
    var add = qs("#tfAddTile");
    if (add) add.onclick = addHint;
  }

  function syncStars() {
    var list = saved();
    var stars = qsa(".tc-save");
    for (var i = 0; i < stars.length; i++) {
      var slug = stars[i].getAttribute("data-slug");
      var on = list.indexOf(slug) > -1;
      stars[i].className = on ? "tc-save on" : "tc-save";
      stars[i].textContent = on ? "★" : "☆";
      stars[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function toggleSave(slug) {
    var list = saved();
    var i = list.indexOf(slug);
    if (i > -1) list.splice(i, 1); else list.push(slug);
    write(SAVED_KEY, list);
    syncStars();
    renderMy();
  }

  function addHint() {
    var note = qs("#tfMyNote");
    if (note) note.textContent = "اضغط النجمة ☆ على أي أداة في القائمة أدناه لإضافتها إلى أدواتي.";
    var grid = qs("#alltools");
    if (grid && grid.scrollIntoView) grid.scrollIntoView({ block: "start" });
    var inp = qs("#q");
    if (inp && inp.focus) { try { inp.focus(); } catch (e) {} }
  }

  /* ---------------- عدّاد الاستخدام (عدّادنا نحن) ---------------- */
  function countUse(slug) {
    var u = usage();
    u[slug] = (u[slug] || 0) + 1;
    write(USE_KEY, u);
    try {
      var url = COUNTER + encodeURIComponent(slug) + "&hit=1&vid=" + encodeURIComponent(vid()) + "&_=" + new Date().getTime();
      if (navigator.sendBeacon) { navigator.sendBeacon(url); }
      else { fetch(url, { mode: "cors", cache: "no-store", keepalive: true }); }
    } catch (e) {}
  }

  /* ---------------- الفلاتر السريعة ---------------- */
  function cards() { return qsa("#allgrid .tcard"); }

  function reapplyBase() {
    if (typeof window.filterGrid === "function") { try { window.filterGrid(); } catch (e) {} }
  }

  function applySavedFilter() {
    var list = saved();
    var all = cards();
    for (var i = 0; i < all.length; i++) {
      var slug = all[i].getAttribute("data-slug");
      if (state.savedOnly && list.indexOf(slug) < 0) all[i].style.display = "none";
    }
  }

  function sortBy(fn) {
    var grid = qs("#allgrid");
    if (!grid) return;
    var list = cards();
    list.sort(fn);
    for (var i = 0; i < list.length; i++) grid.appendChild(list[i]);
  }

  function note(text) {
    var n = qs("#tfChipNote");
    if (n) n.textContent = text || "";
  }

  function setChip(el, on) {
    if (!el) return;
    el.className = on ? "tf-chip on" : "tf-chip";
    el.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function clearChips(except) {
    var all = qsa("#tfChips .tf-chip");
    for (var i = 0; i < all.length; i++) {
      if (all[i] !== except) { all[i].className = "tf-chip"; all[i].setAttribute("aria-pressed", "false"); }
    }
    var and = qs("#fand"); if (and) and.checked = false;
    var free = qs('.fpr[value="free"]'); if (free) free.checked = false;
    state.savedOnly = false;
    state.sort = "";
  }

  function restoreOrder() {
    sortBy(function (a, b) {
      return (+a.getAttribute("data-i")) - (+b.getAttribute("data-i"));
    });
  }

  function onChip(el) {
    var act = el.getAttribute("data-act");
    var isOn = el.className.indexOf("on") > -1;
    clearChips(el);
    reapplyBase();
    if (isOn) { setChip(el, false); restoreOrder(); note(""); reapplyBase(); return; }
    setChip(el, true);

    if (act === "new") {
      state.sort = "new";
      sortBy(function (a, b) {
        var da = a.getAttribute("data-d") || "", db = b.getAttribute("data-d") || "";
        if (da === db) return (+a.getAttribute("data-i")) - (+b.getAttribute("data-i"));
        if (!da) return 1;
        if (!db) return -1;
        return da < db ? 1 : -1;
      });
      note("مرتَّب من الأحدث: تاريخ آخر تحديث حقيقي لكل أداة في الدليل.");
    } else if (act === "used") {
      state.sort = "used";
      var u = usage();
      sortBy(function (a, b) {
        var ua = u[a.getAttribute("data-slug")] || 0, ub = u[b.getAttribute("data-slug")] || 0;
        if (ua === ub) return (+a.getAttribute("data-i")) - (+b.getAttribute("data-i"));
        return ub - ua;
      });
      note("مرتَّب حسب عدد مرات الاستخدام المسجَّلة عندك على هذا المتصفح، وكل استخدام يُسجَّل في عدّاد الموقع.");
    } else if (act === "apps") {
      var and = qs("#fand");
      if (and) and.checked = true;
      note("الأدوات التي لها تطبيق أندرويد رسمي على Google Play.");
    } else if (act === "free") {
      var free = qs('.fpr[value="free"]');
      if (free) free.checked = true;
      note("الأدوات المجانية بالكامل فقط.");
    } else if (act === "saved") {
      state.savedOnly = true;
      note("الأدوات التي حفظتها في أدواتي.");
    }
    reapplyBase();
    if (state.savedOnly) applySavedFilter();
  }

  /* ---------------- التهيئة ---------------- */
  function init() {
    renderMy();
    syncStars();

    document.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t) return;
      var star = t.closest ? t.closest(".tc-save") : null;
      if (star) {
        ev.preventDefault();
        toggleSave(star.getAttribute("data-slug"));
        if (state.savedOnly) { reapplyBase(); applySavedFilter(); }
        return;
      }
      var chip = t.closest ? t.closest("#tfChips .tf-chip") : null;
      if (chip) { ev.preventDefault(); onChip(chip); return; }
      var out = t.closest ? t.closest("a.tc-site, a.tc-play") : null;
      if (out) {
        var card = out.closest ? out.closest(".tcard") : null;
        if (card) countUse(card.getAttribute("data-slug"));
      }
    });

    var add = qs("#tfAdd");
    if (add) add.onclick = addHint;

    var go = qs("#tfGo");
    if (go) go.onclick = function () {
      var inp = qs("#q");
      var v = inp ? (inp.value || "").replace(/^\s+|\s+$/g, "") : "";
      if (v) location.href = "/search/?q=" + encodeURIComponent(v);
      else if (inp && inp.focus) inp.focus();
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
