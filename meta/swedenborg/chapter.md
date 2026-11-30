---
title: "Swedenborg on a Bible chapter"
permalink: /meta/swedenborg/chapter/
---

<div id="swed-chapter"><p>Loading…</p></div>

<p style="margin-top:2rem;font-size:.9em;opacity:.8;">
<a href="{{ '/meta/swedenborg/' | relative_url }}">← Swedenborg's Writings</a> ·
<a href="{{ '/meta/' | relative_url }}">Reference Library</a>
</p>

<script>window.BKV_BASE = '{{ site.baseurl }}';</script>
<script src="{{ '/assets/js/swedenborg-library.js' | relative_url }}"></script>
<script>
(function () {
  var L = SwedLib, app = document.getElementById('swed-chapter');
  var key = new URLSearchParams(location.search).get('c') || '';
  if (!key) { app.innerHTML = '<p>No chapter given.</p>'; return; }

  Promise.all([L.getJSON('/meta/swedenborg/data/chapters/' + key + '.json'), L.works(), L.bkvChapters()])
    .then(function (r) { render(r[0], r[1], r[2]); })
    .catch(function () { app.innerHTML = '<p>That chapter was not found.</p>'; });

  function title(W, id) { var w = W.by[id.split(' ')[0]]; return w ? w.title : ''; }

  function itemHtml(it, W) {
    var h = '<li style="margin:.2rem 0 1rem;list-style:none;">';
    h += '<a href="' + L.passageHref(it.p) + '"><strong>' + L.esc(L.displayId(it.p)) + '</strong></a>';
    h += ' <span style="opacity:.75;font-size:.85em;">' + L.esc(title(W, it.p)) + ' — ' + L.esc(L.REL[it.r] || '') +
         (it.a ? ', cited as <em>' + L.esc(it.a) + '</em>' : '') +
         (it.rg ? ' (verses ' + it.rg[0] + '–' + it.rg[1] + ')' : '') +
         (it.q === 'l' ? ' · <em>low confidence</em>' : '') + '</span>';
    if (it.x) h += '<div style="margin:.35rem 0 0;line-height:1.6;opacity:.92;">' + L.esc(it.x) + '</div>';
    return h + '</li>';
  }

  function render(d, W, bkv) {
    var name = d.b + ' ' + d.c;
    document.title = 'Swedenborg on ' + name + ' — The Bible Key Vision';
    var h = '<h1>' + L.esc(name) + '</h1>';
    h += '<p style="opacity:.85;">What Emanuel Swedenborg wrote about this chapter, verse by verse (KJV numbering). ' +
         'Excerpts are from the Swedenborg Foundation’s free Standard Edition; open a passage to read more.</p>';
    var page = bkv[name];
    if (page) h += '<p><a href="' + page.url + '"><strong>→ Read the BKV chapter: ' + L.esc(name) +
                   (page.title ? ' — ' + L.esc(page.title) : '') + '</strong></a></p>';
    if (!d.n) {
      h += '<p>Swedenborg does not cite this chapter. He counted only certain books as having an inner sense ' +
           '(<a href="' + L.passageHref('AC 10325') + '">Arcana Coelestia 10325</a> lists them: the five books of Moses, Joshua, Judges, ' +
           'Samuel, Kings, Psalms, the Prophets, the Gospels and Revelation) and seldom quotes the others.</p>';
      app.innerHTML = h; return;
    }
    var works = Object.keys(d.works).sort(function (a, b) { return d.works[b] - d.works[a]; });
    h += '<p style="opacity:.8;font-size:.9em;"><strong>' + d.n + '</strong> passages · ' +
         works.slice(0, 6).map(function (w) { return L.esc((W.by[w] || {}).title || w) + ' (' + d.works[w] + ')'; }).join(' · ') + '</p>';
    // verse jump links
    h += '<p style="font-size:.9em;">' + Object.keys(d.kjv).map(function (v) {
      return d.v[v] ? '<a href="#v' + v + '">' + v + '</a>' : '<span style="opacity:.4;">' + v + '</span>';
    }).join(' ') + '</p>';
    if (d.cl && d.cl.length) {
      h += '<h2 id="whole">On the whole chapter</h2><ul style="padding-left:0;">' +
           d.cl.slice(0, 12).map(function (it) { return itemHtml(it, W); }).join('') + '</ul>';
      if (d.cl.length > 12) h += '<p style="opacity:.75;">…and ' + (d.cl.length - 12) + ' more passages on the chapter as a whole.</p>';
    }
    Object.keys(d.kjv).forEach(function (v) {
      var items = d.v[v] || [];
      h += '<h2 id="v' + v + '" style="margin-top:2rem;">Verse ' + v + '</h2>';
      h += '<blockquote>' + L.esc(d.kjv[v]) + '</blockquote>';
      if (!items.length) { h += '<p style="opacity:.6;">No passages cite this verse directly.</p>'; return; }
      var shown = items.filter(function (it) { return it.x; });
      var rest = items.filter(function (it) { return !it.x; });
      h += '<ul style="padding-left:0;">' + shown.map(function (it) { return itemHtml(it, W); }).join('') + '</ul>';
      if (rest.length) h += '<p style="font-size:.9em;"><strong>Also:</strong> ' + rest.map(function (it) {
        return '<a href="' + L.passageHref(it.p) + '">' + L.esc(L.displayId(it.p)) + '</a>';
      }).join(', ') + '</p>';
    });
    app.innerHTML = h;
    if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }
})();
</script>
