/* Swedenborg section of the BKV Reference Library — shared helpers.
   Data lives in /meta/swedenborg/data/ (built from the BKV Source Corpus, Stages 01–09). */
(function (global) {
  var cache = {};
  var base = global.BKV_BASE || '';

  function url(path) { return base + path; }
  function getJSON(path) {
    if (!cache[path]) cache[path] = fetch(url(path)).then(function (r) {
      if (!r.ok) throw new Error(r.status + ' ' + path);
      return r.json();
    });
    return cache[path];
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
  function slug(book, ch) { return book.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + ch; }
  function passageHref(id, sub) {
    return url('/meta/swedenborg/passage/?id=' + encodeURIComponent(id) + (sub ? '&sub=' + encodeURIComponent(sub) : ''));
  }
  function chapterHref(s) { return url('/meta/swedenborg/chapter/?c=' + encodeURIComponent(s)); }
  function displayId(id) {
    var m = /^(\S+) interstitial@/.exec(id);
    return m ? m[1] + ' — Bible chapter text' : id;
  }
  function chunkOf(work, structure, id) {
    if (/ interstitial@/.test(id)) return 'inter';
    var m = new RegExp('^' + work + ' (\\d+)[a-z]?$').exec(id);
    return m ? String(Math.floor(parseInt(m[1], 10) / 100)) : 'all';
  }
  function works() {
    return getJSON('/meta/swedenborg/data/works.json').then(function (d) {
      var by = {}; d.works.forEach(function (w) { by[w.id] = w; }); d.by = by; return d;
    });
  }
  function bkvChapters() {
    return getJSON('/meta/swedenborg/bkv-chapters.json').catch(function () { return {}; });
  }
  function loadPassage(id) {
    var work = id.split(' ')[0];
    return works().then(function (W) {
      var w = W.by[work]; if (!w) return null;
      return getJSON('/meta/swedenborg/data/passages/' + work + '/' + chunkOf(work, w.structure, id) + '.json')
        .then(function (c) { return enrichPassage(c[id] || null); });
    });
  }
  function enrichPassage(p) {
    if (!p || / interstitial@/.test(p.id)) return Promise.resolve(p);
    return getJSON('/meta/swedenborg/data/reader/' + p.w + '/' + chunkOf(p.w, '', p.id) + '.json')
      .then(function (data) { p.reader = data[p.id]; return p; });
  }
  var REL = { e: 'explains this verse', t: "Swedenborg's translation of the chapter", c: 'cites', m: 'mentions', h: 'on the chapter' };

  global.SwedLib = { url: url, getJSON: getJSON, esc: esc, slug: slug, passageHref: passageHref,
    chapterHref: chapterHref, displayId: displayId, chunkOf: chunkOf, works: works,
    bkvChapters: bkvChapters, loadPassage: loadPassage, enrichPassage: enrichPassage, REL: REL };
})(window);

