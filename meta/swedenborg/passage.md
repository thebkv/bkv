---
title: "Swedenborg passage"
permalink: /meta/swedenborg/passage/
---

<div id="swed-passage"><p>Loading…</p></div>

<p style="margin-top:2rem;font-size:.9em;opacity:.8;">
<a href="{{ '/meta/swedenborg/' | relative_url }}">← Swedenborg's Writings</a> ·
<a href="{{ '/meta/' | relative_url }}">Reference Library</a>
</p>

<script>window.BKV_BASE = '{{ site.baseurl }}';</script>
<script src="{{ '/assets/js/swedenborg-library.js' | relative_url }}"></script>
<script>
(function () {
  var L = SwedLib, app = document.getElementById('swed-passage');
  var q = new URLSearchParams(location.search);
  var id = q.get('id'), ref = q.get('ref'), sub = q.get('sub');

  Promise.all([L.works(), L.bkvChapters()]).then(function (r) {
    var W = r[0], bkv = r[1];
    if (id) return L.loadPassage(id).then(function (p) { p ? render(p, W, bkv) : notFound(W, id.split(' ')[0], id); });
    if (ref) return resolve(ref, W).then(L.enrichPassage).then(function (p) { p ? render(p, W, bkv) : notFound(W, ref.split(' ')[0], ref); });
    app.innerHTML = '<p>No passage given.</p>';
  }).catch(function (e) { app.innerHTML = '<p>Could not load this passage.</p>'; });

  // "AE 696" + sub, "AC 4930-4932", "CL 444b", "HH 0" (preface)
  function resolve(ref, W) {
    var m = /^(\S+)\s+(\d+)([a-z])?(?:-\d+)?$/.exec(ref.trim());
    if (!m || !W.by[m[1]]) return Promise.resolve(null);
    var w = W.by[m[1]], n = parseInt(m[2], 10), letter = m[3];
    if (n === 0) { location.replace(L.url('/meta/swedenborg/work/?w=' + w.id)); return new Promise(function () {}); }
    var chunk = w.structure === 'numbered' ? String(Math.floor(n / 100)) : 'all';
    return L.getJSON('/meta/swedenborg/data/passages/' + w.id + '/' + chunk + '.json').then(function (c) {
      var parts = Object.keys(c).map(function (k) { return c[k]; }).filter(function (p) {
        return p.n === n && (!letter || p.part === letter);
      });
      if (!parts.length) return null;
      if (sub) { var hit = parts.filter(function (p) { return (p.subs || []).indexOf(sub) >= 0; })[0]; if (hit) return hit; }
      if (sub === 'end' || sub === 'e') return parts[parts.length - 1];
      return parts[0];
    });
  }

  function notFound(W, work, what) {
    var w = W.by[work];
    var h = '<h1>' + L.esc(what) + '</h1>';
    if (!w) {
      h += '<p>This work is not yet in the library. (Potts also cites works not in this collection, ' +
           'such as Swedenborg’s <em>Spiritual Experiences</em> / Spiritual Diary.)</p>';
    } else {
      h += '<p>There is no passage with this number in <em>' + L.esc(w.title) + '</em> in this edition.</p>';
      var gaps = (w.gaps || []).filter(function (g) { return g.note; });
      if (gaps.length) h += '<p style="opacity:.8;font-size:.9em;">Edition notes on missing numbers in this work: ' +
        gaps.map(function (g) { return L.esc(g.note); }).join(' · ') + '</p>';
      h += '<p><a href="' + L.url('/meta/swedenborg/work/?w=' + w.id) + '">Browse ' + L.esc(w.title) + ' →</a></p>';
    }
    app.innerHTML = h;
  }

  function render(p, W, bkv) {
    var w = W.by[p.w] || {};
    var name = L.displayId(p.id);
    document.title = name + ' — Swedenborg — The Bible Key Vision';
    var h = '<h1>' + L.esc(name) + (sub ? '<span style="opacity:.7;">[' + L.esc(sub) + ']</span>' : '') + '</h1>';
    h += '<p style="opacity:.85;"><a href="' + L.url('/meta/swedenborg/work/?w=' + p.w) + '"><em>' + L.esc(w.title || p.w) + '</em></a>' +
         (w.translators && w.translators.length ? ' · tr. ' + L.esc(w.translators.join(', ')) : '') +
         (p.printed ? ' · printed as “' + L.esc(p.printed) + '”' : '') + '</p>';
    if (p.heads && p.heads.length) h += '<p style="opacity:.7;font-variant:small-caps;">' + p.heads.map(L.esc).join(' · ') + '</p>';
    if (sub && (p.subs || []).indexOf(sub) < 0 && sub !== 'end' && sub !== 'e')
      h += '<p style="font-size:.9em;opacity:.8;"><em>Subdivision [' + L.esc(sub) + '] is not marked in this edition; showing the opening excerpt. Use the PDF to read the full section.</em></p>';
    var reader = p.reader || {}, focus = sub && (reader.subs || {})[sub];
    if (sub === 'end' || sub === 'e') focus = reader.end ? [reader.end] : null;
    if (focus && focus.length > 1)
      h += '<p>This subdivision label is printed more than once. Excerpts from each occurrence follow.</p>';
    var shown = focus ? focus.map(function (f) { return f.x; }).join('\n\n') : (p.x || '');
    var pdf = focus && focus.length ? p.pdf.replace(/#page=\d+$/, '#page=' + focus[0].page) : p.pdf;
    var paras = shown.split('\n\n');
    h += '<div style="line-height:1.75;">' + paras.map(function (t) { return '<p>' + L.esc(t) + '</p>'; }).join('') + '</div>';
    var partial = !!focus || (shown && shown.slice(-1) === '…');
    h += '<p style="margin:1.2rem 0;"><a href="' + L.esc(pdf) + '" target="_blank" rel="noopener"><strong>' +
         (partial ? 'Read the full passage' : 'See this passage') + ' in the Swedenborg Foundation’s free edition (PDF) →</strong></a>' +
         '<br><span style="font-size:.85em;opacity:.7;">Excerpt from the Standard Edition (electronic, 2009), provided free of charge by the Swedenborg Foundation.</span></p>';
    // neighbours
    var neighbours = [];
    if (reader.prev) neighbours.push('<a rel="prev" href="' + L.passageHref(reader.prev) + '">← ' + L.esc(reader.prev) + '</a>');
    if (reader.next) neighbours.push('<a rel="next" href="' + L.passageHref(reader.next) + '">' + L.esc(reader.next) + ' →</a>');
    if (neighbours.length) h += '<nav aria-label="Passage navigation">' + neighbours.join(' · ') + '</nav>';
    if (p.bible && p.bible.length) {
      h += '<h2>Bible verses in this passage</h2><p style="line-height:2;">' + p.bible.map(function (b) {
        var chName = b.k.replace(/:.*$/, '');
        var bk = bkv[chName];
        var link = '<a href="' + L.chapterHref(b.c) + '#v' + (b.k.split(':')[1] || '').split('–')[0] + '">' + L.esc(b.k) + '</a>';
        return link + (bk ? ' <a href="' + bk.url + '" title="BKV chapter" style="font-size:.8em;">(BKV)</a>' : '');
      }).join(' · ') + '</p>';
    }
    if (p.potts && p.potts.length) {
      h += '<h2>Potts Concordance entries</h2><p style="font-size:.85em;opacity:.75;">From John Faulkner Potts, <em>Swedenborg Concordance</em> (1888–1902). Summaries are Potts’s words.</p><ul>';
      h += p.potts.map(function (t) {
        return '<li><a href="' + L.url('/meta/potts/entry/?entry=' + encodeURIComponent(t.slug)) + '"><strong>' + L.esc(t.term) + '</strong></a>' +
          (t.sub ? ' [' + L.esc(t.sub) + ']' : '') + (t.summary ? ' — ' + L.esc(t.summary) : '') + '</li>';
      }).join('') + '</ul>';
    }
    app.innerHTML = h;
  }
})();
</script>

