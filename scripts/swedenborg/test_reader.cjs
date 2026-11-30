// Run: node test_reader.cjs <site root>
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

module.exports = async function test(root) {
  const shared = fs.readFileSync(path.join(root, 'assets/js/swedenborg-library.js'), 'utf8');
  const source = fs.readFileSync(path.join(root, 'meta/swedenborg/passage.md'), 'utf8');
  const scripts = [...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x => x[1]);
  async function open(query) {
    const app = {innerHTML: ''}, location = {search: query, replace: x => {location.redirect = x;}};
    const context = {URLSearchParams, console, location,
      document: {title: '', getElementById: () => app},
      fetch: async url => {
        if (url.endsWith('bkv-chapters.json')) return {ok: true, json: async () => ({})};
        const file = path.join(root, url.replace(/^\/bkv\//, ''));
        return {ok: fs.existsSync(file), status: 404, json: async () => JSON.parse(fs.readFileSync(file, 'utf8'))};
      }};
    context.window = context; context.BKV_BASE = '/bkv';
    vm.createContext(context); vm.runInContext(shared, context);
    vm.runInContext(scripts[scripts.length-1], context);
    for (let i=0; i<8; i++) await new Promise(resolve => setImmediate(resolve));
    assert(!app.innerHTML.includes('Could not load'), query + ': load failed');
    return {html: app.innerHTML, location};
  }
  let checks = 0;
  async function nav(id, prev, next) {
    const {html} = await open('?id=' + encodeURIComponent(id));
    for (const [rel, value] of [['prev',prev],['next',next]]) {
      const match = html.match(new RegExp('<a rel="'+rel+'" href="([^"]+)"'));
      assert.equal(match && decodeURIComponent(match[1]).split('?id=')[1], value);
      checks++;
    }
  }
  await nav('AE 375d', 'AE 375c', 'AE 375e');
  await nav('AE 375e', 'AE 375d', 'AE 376a');
  await nav('AC 1332', 'AC 1331', 'AC 1334');
  await nav('AC 1', null, 'AC 2');
  await nav('AC 10837', 'AC 10836', null);
  await nav('AC 99', 'AC 98', 'AC 100');
  for (const [query, id, sub] of [
    ['?id=AC%202826&sub=11', 'AC 2826', '11'],
    ['?ref=AE%20696&sub=19', 'AE 696c', '19'],
    ['?id=CL%2082&sub=2', 'CL 82', '2']
  ]) {
    const {html} = await open(query);
    const work = id.split(' ')[0], chunk = String(Math.floor(parseInt(id.split(' ')[1])/100));
    const rec = JSON.parse(fs.readFileSync(path.join(root, `meta/swedenborg/data/reader/${work}/${chunk}.json`)))[id];
    const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
    for (const focused of rec.subs[sub]) {assert(html.includes(escape(focused.x))); checks++;}
    assert(html.includes('#page=' + rec.subs[sub][0].page)); checks++;
    if (rec.subs[sub].length > 1) {assert(html.includes('printed more than once')); checks++;}
  }
  assert((await open('?ref=HH%20241&sub=99')).html.includes('not marked in this edition')); checks++;
  assert((await open('?ref=AC%201333')).html.includes('There is no passage')); checks++;
  assert((await open('?ref=SE%201')).html.includes('not yet in the library')); checks++;
  assert((await open('?id=PP%20(whole)')).html.includes('<h1>PP (whole)')); checks++;
  assert((await open('?ref=HH%200')).location.redirect.endsWith('/work/?w=HH')); checks++;
  const end = await open('?ref=AE%20696&sub=end');
  assert(end.html.includes('AE 696d')); checks++;
  const plain = await open('?id=AC%2016');
  assert(plain.html.includes('AC 16')); checks++;
  for (const file of ['index.md','chapter.md','work.md','passage.md']) {
    const text = fs.readFileSync(path.join(root,'meta/swedenborg',file),'utf8');
    for (const m of text.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
  }
  async function page(file, query, target) {
    const nodes = {};
    function node(id) {return nodes[id] ||= {innerHTML:'', addEventListener(){}, querySelectorAll(){return [];}};}
    const context = {URLSearchParams, console, location:{search:query,hash:''},
      document:{title:'',getElementById:node},
      fetch: async url => {
        if (url.endsWith('bkv-chapters.json')) return {ok:true,json:async()=>({'Genesis 1':{url:'/bkv/genesis01/',title:'Genesis'}})};
        const p=path.join(root,url.replace(/^\/bkv\//,''));
        return {ok:fs.existsSync(p),json:async()=>JSON.parse(fs.readFileSync(p,'utf8'))};
      }};
    context.window=context;context.BKV_BASE='/bkv';vm.createContext(context);vm.runInContext(shared,context);
    const text=fs.readFileSync(path.join(root,'meta/swedenborg',file),'utf8');
    const parts=[...text.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
    vm.runInContext(parts.at(-1)[1],context);
    for(let i=0;i<8;i++) await new Promise(resolve=>setImmediate(resolve));
    return node(target).innerHTML;
  }
  assert((await page('chapter.md','?c=psalms-23','swed-chapter')).includes('The Lord is my shepherd'));checks++;
  assert((await page('chapter.md','?c=genesis-1','swed-chapter')).includes('/bkv/genesis01/'));checks++;
  assert((await page('chapter.md','?c=ruth-1','swed-chapter')).includes('does not cite this chapter'));checks++;
  assert((await page('work.md','?w=AC','list')).includes('AC 16'));checks++;
  assert((await page('work.md','?w=PP','swed-work')).includes('Open the excerpt'));checks++;
  assert((await page('index.md','','swed-books')).includes('1★'));checks++;
  return {checks, scripts: 'all four page scripts parse', result: 'PASS'};
};
if (require.main === module) module.exports(process.argv[2]).then(console.log).catch(e => {console.error(e); process.exitCode=1;});
