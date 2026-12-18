/* Progressive enhancement only. The site reads fine without this file. */
(function () {
  document.documentElement.classList.add("js");

  initShare();

  var list = document.querySelector(".claims-list");
  if (!list) return;
  var claims = Array.prototype.slice.call(list.querySelectorAll(".claim"));
  var state = { thread: "", status: "" };
  var countEl = document.querySelector(".count");

  function parseHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    var m;
    if ((m = /thread=([a-z-]+)/.exec(h))) state.thread = m[1];
    if ((m = /status=([a-z-]+)/.exec(h))) state.status = m[1];
  }

  function apply() {
    var shown = 0;
    claims.forEach(function (c) {
      var ok = (!state.thread || c.dataset.thread === state.thread) &&
               (!state.status || c.dataset.status === state.status);
      c.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll("[data-filter-thread]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.filterThread === state.thread));
    });
    document.querySelectorAll("[data-filter-status]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.filterStatus === state.status));
    });
    if (countEl) countEl.textContent = "Showing " + shown + " of " + claims.length + " claims.";
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-filter-thread],[data-filter-status]");
    if (!t) return;
    if (t.hasAttribute("data-filter-thread")) state.thread = t.dataset.filterThread;
    if (t.hasAttribute("data-filter-status")) state.status = t.dataset.filterStatus;
    apply();
  });

  parseHash();
  apply();
  // a claim linked by id must be visible
  var target = location.hash && /^#L\d+$/.test(location.hash) ? document.querySelector(location.hash) : null;
  if (target) { target.hidden = false; target.scrollIntoView(); }

  function initShare() {
    var copy = document.querySelector("[data-copy-link]");
    var share = document.querySelector("[data-share]");
    var note = document.querySelector(".copied");
    if (!copy) return;
    var url = location.href.split("#")[0];
    if (share && navigator.share) {
      share.hidden = false;
      share.addEventListener("click", function () {
        navigator.share({ title: document.title, url: url }).catch(function () {});
      });
    }
    copy.addEventListener("click", function () {
      function done(ok) { if (note) note.textContent = ok ? "Link copied." : "Copy failed. The address bar has the link."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else {
        try {
          var ta = document.createElement("textarea"); ta.value = url; document.body.appendChild(ta); ta.select();
          done(document.execCommand("copy")); document.body.removeChild(ta);
        } catch (e) { done(false); }
      }
    });
  }
})();
