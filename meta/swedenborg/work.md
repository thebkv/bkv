---
title: "Swedenborg — work"
permalink: /meta/swedenborg/work/
---

<div id="swed-work"><p>Loading…</p></div>

<p style="margin-top:2rem;font-size:.9em;opacity:.8;">
<a href="{{ '/meta/swedenborg/' | relative_url }}">← Swedenborg's Writings</a> ·
<a href="{{ '/meta/' | relative_url }}">Reference Library</a>
</p>

<script>window.BKV_BASE = '{{ site.baseurl }}';</script>
<script src="{{ '/assets/js/swedenborg-library.js' | relative_url }}"></script>
<script>
(function () {
  var L = SwedLib, app = document.getElementById('swed-work');
  var id = new URLSearchParams(location.search).get('w');
  L.works().then(function (W) {
    var w = W.by[id];
    if (!w) { app.innerHTML = '<p>Unknown work.</p>'; return; }
    document.title = w.title + ' — Swedenborg — The Bible Key Vision';
    var h = '<h1>' + L.esc(w.title) + '</h1>';
    h += '<p style="opacity:.85;">' + (w.latin ? '<em>' + L.esc(w.latin) + '</em> · ' : '') + 'cited as <strong>' + L.esc(w.id) + '</strong>' +
         (w.potts_abbr ? ' (Potts: ' + L.esc(w.potts_abbr) + ')' : '') +
         (w.translators.length ? ' · tr. ' + L.esc(w.translators.join(', ')) : '') + '</p>';
    if (w.notes) h += '<p style="font-size:.9em;opacity:.8;">' + L.esc(w.notes) + '</p>';
    if (w.pdfs.length) h += '<p>Full text (free PDF from the Swedenborg Foundation): ' + w.pdfs.map(function (p) {
      return '<a href="' + p.url + '" target="_blank" rel="noopener">' + L.esc(p.label) + '</a>'; }).join(' · ') + '</p>';
    if (w.structure === 'unnumbered') {
      h += '<p>This work has no section numbers in this edition. <a href="' + L.passageHref(w.id + ' (whole)') + '">Open the excerpt →</a></p>';
      app.innerHTML = h; return;
    }
    h += '<form id="go" style="display:flex;gap:.5rem;margin:1rem 0;"><input id="gon" type="number" min="1" placeholder="Section number" style="padding:.5rem;font:inherit;width:12rem;">' +
         '<button style="padding:.5rem 1rem;font:inherit;">Open</button></form>';
    var gaps = (w.gaps || []);
    if (gaps.length) h += '<p style="font-size:.85em;opacity:.75;">Numbers not in this edition: ' + gaps.map(function (g) {
      return g.missing[0] + (g.missing[1] !== g.missing[0] ? '–' + g.missing[1] : '') + (g.note ? ' (“' + L.esc(g.note.replace(/^\d+\s?\.\s*/, '')) + '”)' : '');
    }).join('; ') + '</p>';
    if (w.structure === 'numbered') {
      var chunks = [];
      for (var c = Math.floor(w.first / 100); c <= Math.floor(w.last / 100); c++) chunks.push(c);
      h += '<h2>Sections</h2><p style="line-height:2;">' + chunks.map(function (c) {
        var a = Math.max(w.first, c * 100), b = Math.min(w.last, c * 100 + 99);
        return '<a href="#" data-c="' + c + '">' + a + '–' + b + '</a>';
      }).join(' · ') + '</p><div id="list"></div>';
    } else {
      h += '<h2>Sections</h2><div id="list"></div>';
    }
    app.innerHTML = h;
    document.getElementById('go').addEventListener('submit', function (e) {
      e.preventDefault(); var n = document.getElementById('gon').value;
      if (n) location.href = L.url('/meta/swedenborg/passage/?ref=' + encodeURIComponent(w.id + ' ' + n));
    });
    function show(chunk) {
      L.getJSON('/meta/swedenborg/data/passages/' + w.id + '/' + chunk + '.json').then(function (d) {
        var ps = Object.keys(d).map(function (k) { return d[k]; }).filter(function (p) { return p.label; });
        document.getElementById('list').innerHTML = '<ul>' + ps.map(function (p) {
          return '<li><a href="' + L.passageHref(p.id) + '"><strong>' + L.esc(p.id) + '</strong></a> ' +
            '<span style="opacity:.8;">' + L.esc((p.x || '').replace(/^\S+\s*/, '').slice(0, 110)) + '…</span></li>';
        }).join('') + '</ul>';
      });
    }
    app.querySelectorAll('a[data-c]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); show(a.getAttribute('data-c')); });
    });
    if (w.structure !== 'numbered') show('all'); else show(String(Math.floor(w.first / 100)));
  });
})();
</script>
