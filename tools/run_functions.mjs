// runs the whole function list (tools/functions.mjs) on a build and writes every line's result.
//   first, once: python3 tools/make_test_songs.py
//   node tools/run_functions.mjs [seconds to spend] [id,id,...] [out.json]
// it can be stopped and started again: lines already in the out file are not run twice (named ids always are).
import { LINES } from './functions.mjs';
import { startBrowser, startServer, open, BUILD, OUT } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [, , budget = '36000', only = '', outF = path.join(OUT, 'function-check.json')] = process.argv;
fs.mkdirSync(path.dirname(outF), { recursive: true });
const done = fs.existsSync(outF) ? JSON.parse(fs.readFileSync(outF)) : [];
const t0 = Date.now(),
  ids = only ? only.split(',') : null;
let browser = await startBrowser();
const server = await startServer(BUILD);
const memo = {};
const T = {
  base: server.url + '/build.html',
  memo: (k, f) => (memo[k] = memo[k] || f()),
  pages: [],
  errs: [],
  open: async (o = {}) => {
    const p = await open(browser, o.file ? 'file://' + BUILD : server.url + '/build.html', o);
    T.pages.push(p);
    return p;
  },
};
// the lines that draw a lot go last, so a run that is cut short has the most lines behind it
const heavy = (L) => (/^(focus\.(tap|F|S2|S3|tyde|hinge|cyn|release)|layer\.|stage\.tap\.|tools\.(mood|freeze)|hud\.immerse|pelvy\.)/.test(L.id) ? 1 : 0);
let left = 0;
for (const L of [...LINES].sort((a, b) => heavy(a) - heavy(b)))
  for (const where of L.where) {
    if (ids && !ids.includes(L.id)) continue;
    if (!ids && done.some((d) => d.id === L.id && d.where === where)) continue;
    if ((Date.now() - t0) / 1000 > +budget) {
      left++;
      continue;
    }
    if (!browser.isConnected()) {
      browser = await startBrowser();
      for (const k in memo) delete memo[k];
    }
    const s0 = Date.now(),
      mine = T.pages.length;
    let r;
    try {
      r = await Promise.race([L.run(T, where), new Promise((_, no) => setTimeout(() => no(new Error('line timed out 400 s')), 400000))]);
    } catch (e) {
      r = { pass: false, got: 'THREW: ' + String(e.message || e).split('\n').slice(0, 3).join(' ') };
    }
    const errs = T.pages.slice(mine).flatMap((p) => p.errs);
    const status = !r.pass || errs.length ? 'FAIL' : L.hands ? 'NEEDS HIS HANDS' : 'PASS';
    const row = { id: L.id, where, group: L.group, status, got: r.got + (errs.length ? ' PAGE ERRORS: ' + errs.join(' | ') : ''), hands: L.hands || '', seconds: Math.round((Date.now() - s0) / 1000) };
    const i = done.findIndex((d) => d.id === row.id && d.where === where);
    if (i >= 0) done[i] = row;
    else done.push(row);
    fs.writeFileSync(outF, JSON.stringify(done, null, 1));
    console.log(status.padEnd(16), (L.id + ' ' + where).padEnd(28), row.seconds + 's', status === 'FAIL' ? row.got.slice(0, 400) : '');
    for (const p of T.pages.slice(mine)) await p.context().close().catch(() => {});
  }
const n = (s) => done.filter((d) => d.status === s).length;
console.log(done.length + ' runs · ' + n('PASS') + ' PASS · ' + n('NEEDS HIS HANDS') + ' NEEDS HIS HANDS · ' + n('FAIL') + ' FAIL · left ' + left);
await browser.close();
server.close();
process.exit(0);
