/* Client-side search over assets/search-index.js. No network, no third party. */
(function () {
  var idx = window.SEARCH_INDEX || [];
  var input = document.getElementById("q");
  var list = document.getElementById("results");
  var status = document.getElementById("search-status");
  var gline = document.getElementById("google-line");
  var glink = document.getElementById("google-link");
  if (!input || !list) return;
  var prefix = "../"; // this page sits one folder down
  var href0 = glink ? glink.getAttribute("href") : "";
  var site = href0.replace(/^.*site%3A/, "");
  if (gline) gline.hidden = false;

  function terms(q) { return q.toLowerCase().split(/[^a-z0-9À-ɏ'-]+/).filter(Boolean); }

  function run(q) {
    list.textContent = "";
    var ts = terms(q);
    if (!ts.length) { status.textContent = ""; return; }
    var res = [];
    idx.forEach(function (e) {
      var tl = e.t.toLowerCase(), xl = e.x.toLowerCase(), score = 0, first = -1;
      for (var i = 0; i < ts.length; i++) {
        var inT = tl.indexOf(ts[i]) >= 0, p = xl.indexOf(ts[i]);
        if (!inT && p < 0) return;
        score += (inT ? 10 : 0) + (p >= 0 ? 1 + Math.min(xl.split(ts[i]).length - 1, 20) / 20 : 0);
        if (p >= 0 && (first < 0 || p < first)) first = p;
      }
      res.push({ e: e, score: score, first: first });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    status.textContent = res.length ? (res.length > 40 ? "Showing 40 of " + res.length + " pages." : res.length + (res.length === 1 ? " page." : " pages.")) : "Nothing found for that. Try fewer or shorter words.";
    res.slice(0, 40).forEach(function (r) {
      var li = document.createElement("li"), a = document.createElement("a"), sn = document.createElement("span");
      a.href = prefix + r.e.u; a.textContent = r.e.t;
      sn.className = "sum";
      var st = Math.max(0, r.first - 70), txt = r.e.x.slice(st, st + 200);
      sn.textContent = (st > 0 ? "…" : "") + txt + (st + 200 < r.e.x.length ? "…" : "");
      li.appendChild(a); li.appendChild(document.createTextNode(" ")); li.appendChild(sn); list.appendChild(li);
    });
    if (glink) glink.href = "https://www.google.com/search?q=" + encodeURIComponent(q) + "+site%3A" + site;
  }

  var m = /[?&]q=([^&]*)/.exec(location.search);
  if (m) { input.value = decodeURIComponent(m[1].replace(/\+/g, " ")); run(input.value); }
  input.addEventListener("input", function () { run(input.value); });
  var f = input.form;
  if (f) f.addEventListener("submit", function (e) { e.preventDefault(); run(input.value); });
})();
