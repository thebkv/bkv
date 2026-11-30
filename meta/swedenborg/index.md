---
title: "Swedenborg's Writings"
permalink: /meta/swedenborg/
---

# Swedenborg's Writings

Emanuel Swedenborg (1688–1772) wrote verse-by-verse explanations of Genesis, Exodus and Revelation, and cited thousands of other passages throughout his works. This library lets you start from any chapter of the Bible and see what he wrote about it, verse by verse, or look up a passage directly.

The text is the Swedenborg Foundation’s Standard Edition (electronic version, 2009), which the Foundation provides free of charge. Pages here show excerpts, with a link to each full passage in the Foundation’s free PDF. As with everything in the Reference Library, test it against Scripture.

<h2 id="lookup">Look up a passage</h2>
<form id="swed-lookup" style="display:flex;flex-wrap:wrap;gap:.5rem;margin:.4rem 0 1rem;">
  <input type="search" id="swed-ref" placeholder="e.g. AC 2826, HH 101, TCR 339" required style="flex:1 1 220px;min-width:0;padding:.6rem;font:inherit;">
  <button type="submit" style="padding:.6rem 1rem;font:inherit;">Open</button>
</form>

<h2 id="by-chapter">By Bible chapter</h2>
<p style="opacity:.8;font-size:.9em;">Chapters marked ★ have a BKV chapter page.</p>
<div id="swed-books"><p>Loading…</p></div>

<h2 id="works">The works</h2>
<div id="swed-works"><p>Loading…</p></div>

<script>window.BKV_BASE = '{{ site.baseurl }}';</script>
<script src="{{ '/assets/js/swedenborg-library.js' | relative_url }}"></script>
<script>
(function () {
  var L = SwedLib;
  document.getElementById('swed-lookup').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = document.getElementById('swed-ref').value.trim().replace(/\s+/g, ' ');
    var m = /^(\S+) (\d+[a-z]?)(?:\s*[\[:]\s*(\d+)\]?)?$/.exec(v);
    if (!m) return;
    location.href = L.url('/meta/swedenborg/passage/?ref=' + encodeURIComponent(m[1] + ' ' + m[2]) + (m[3] ? '&sub=' + m[3] : ''));
  });
  Promise.all([L.getJSON('/meta/swedenborg/data/chapter-index.json'), L.works(), L.bkvChapters()]).then(function (r) {
    var idx = r[0], W = r[1], bkv = r[2], books = [], by = {};
    idx.forEach(function (c) { if (!by[c.b]) { by[c.b] = []; books.push(c.b); } by[c.b].push(c); });
    document.getElementById('swed-books').innerHTML = books.map(function (b) {
      var total = by[b].reduce(function (s, c) { return s + c.n; }, 0);
      return '<details style="margin:.3rem 0;"><summary><strong>' + L.esc(b) + '</strong> <span style="opacity:.65;font-size:.85em;">' +
        (total ? total + ' passage references' : 'not cited') + '</span></summary><p style="line-height:2.1;margin:.4rem 0 1rem;">' +
        by[b].map(function (c) {
          var star = bkv[b + ' ' + c.c] ? '★' : '';
          return c.n ? '<a href="' + L.chapterHref(c.k) + '" title="' + c.n + ' passages">' + c.c + star + '</a>'
                     : '<span style="opacity:.4;" title="no passages">' + c.c + star + '</span>';
        }).join(' &nbsp;') + '</p></details>';
    }).join('');
    document.getElementById('swed-works').innerHTML = '<ul>' + W.works.map(function (w) {
      return '<li><a href="' + L.url('/meta/swedenborg/work/?w=' + w.id) + '"><strong>' + L.esc(w.title) + '</strong></a>' +
        ' <span style="opacity:.65;font-size:.85em;">' + L.esc(w.id) + (w.sections > 1 ? ' · ' + w.sections + ' sections' : '') + '</span></li>';
    }).join('') + '</ul>';
  });
})();
</script>
