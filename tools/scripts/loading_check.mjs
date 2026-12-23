/* what a build in files can do that a build in one file could not: be half here.
     node tools/scripts/loading_check.mjs [every]      "every" loses each file in turn, one by one (a few minutes)
   1 from disk and from a site, PC and phone: every file in, no error, the home comes up, start opens the studio
   2 while the files are still coming (the last six, or only the very last one): the dark covers the studio, no key
     does anything, Tab and Enter included, and nothing throws
   3 a file that never comes, or comes as a web page: the words say so, on top, readable, and "load it again" loads it
     again. a file that is not ours, or one that fails once the home is up, says nothing
   4 no name the files share takes over one of the browser's own */
import { startBrowser, startServer, BUILD } from '../lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const every = process.argv[2] === 'every';
const browser = await startBrowser(), server = await startServer(BUILD, 8141), site = server.url + '/build.html';
let bad = 0;
const say = (ok, what, got = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + what + (got ? ' · ' + got : '')); };
const SIZE = { pc: { viewport: { width: 1904, height: 901 } }, phone: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
async function fresh(where) {
  const c = await browser.newContext(SIZE[where]), p = await c.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(String(e.message)));
  await p.addInitScript(() => localStorage.setItem('ayvee.seen', '1'));
  return p;
}
const covered = () => [[0.5, 0.5], [0.05, 0.1], [0.95, 0.1], [0.5, 0.95], [0.1, 0.6]].every(([x, y]) => { const e = document.elementFromPoint(innerWidth * x, innerHeight * y); return e && e.closest('#avHome'); });
for (const where of ['pc', 'phone'])
  for (const [from, url] of [['the site', site], ['disk', 'file://' + BUILD]]) {
    const p = await fresh(where);
    await p.goto(url); await p.waitForTimeout(700);
    const up = await p.evaluate(() => window.AVHome.isOpen());
    await p.click('#avStart'); await p.waitForTimeout(900);
    const inn = await p.evaluate(() => document.getElementById('avHome').hidden && !document.getElementById('hud').hidden && !document.documentElement.classList.contains('lost'));
    say(up && inn && !p.errs.length, `opens from ${from} (${where})`, p.errs.join(' | '));
    await p.context().close();
  }
for (const [where, late] of ['pc', 'phone'].flatMap((w) => [[w, /js\/(help|clip|tell|tour|start|home)\.js/], [w, /js\/home\.js/]])) {
  const p = await fresh(where), what = String(late).includes('clip') ? 'the last six late' : 'only the home late';
  await p.addInitScript(() => localStorage.setItem('ayvee.utopia', JSON.stringify({ echo: 5, charges: 3, level: 2 })));
  const held = [];
  let hold = true;
  await p.route(late, async (r) => { if (hold) await new Promise((ok) => held.push(ok)); r.continue(); });
  p.goto(site).catch(() => {});
  await p.waitForFunction(() => { try { return typeof seekSays === 'function' && !!window.AVpeek; } catch { return false; } });
  await p.waitForTimeout(400);
  const kept = () => p.evaluate(() => localStorage.getItem('ayvee.utopia') + JSON.stringify(Object.keys(localStorage).sort()) + document.querySelectorAll('.on, .open, .show, .overlay:not(.hide)').length + document.body.className + !!document.fullscreenElement);
  const was = await kept(), over = await p.evaluate(covered);
  const shot = await p.screenshot();
  const flat = await p.evaluate(async (b64) => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const k = document.createElement('canvas'); k.width = 200; k.height = 200; const g = k.getContext('2d'); g.drawImage(i, 0, 0, 200, 200); const d = g.getImageData(0, 0, 200, 200).data; let m = 0; for (let j = 0; j < d.length; j += 4) m = Math.max(m, d[j], d[j + 1], d[j + 2]); return m; }, shot.toString('base64'));
  for (const k of ['c', 'f', 's', 'r', 'm', 'd', 'h', 'i', 't', ' ', 'Escape', 'Tab']) await p.keyboard.press(k === ' ' ? 'Space' : k);
  for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); await p.keyboard.press(i % 2 ? 'Enter' : 'Space'); }
  await p.setViewportSize({ width: SIZE[where].viewport.width - 40, height: SIZE[where].viewport.height - 30 });
  await p.waitForTimeout(200);
  const now = await kept(), still = now === was;
  say(over && flat < 20 && still && !p.errs.length, `half loaded, ${what} (${where}): dark over everything, 92 keys do nothing, no error`, `brightest pixel ${flat} ${still ? '' : was + ' -> ' + now} ${p.errs.slice(0, 3).join(' | ')}`);
  hold = false; held.forEach((f) => f());
  await p.waitForFunction(() => window.AVHome && window.AVHome.isOpen());
  await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(700); await p.keyboard.press('d'); await p.waitForTimeout(200);
  say(await p.evaluate(() => document.getElementById('avHome').hidden && document.getElementById('layersPanel').classList.contains('open')) && !p.errs.length, `then the rest arrives (${where}): the home, start, and the keys work`, p.errs.join(' | '));
  await p.context().close();
}
const files = [...fs.readFileSync(BUILD, 'utf8').matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"?]+)/g)].map((m) => m[1]);
let lost = 0, tried = 0, why = [];
for (const f of every ? files : ['css/base.css', 'css/home.css', 'js/db.js', 'js/ears.js', 'js/tour.js', 'js/home.js'])
  for (const [where, how] of [['pc', 'never comes'], ['phone', 'never comes'], ['pc', 'comes as a web page']]) {
    const p = await fresh(where);
    let gone = true;
    await p.route('**/' + f + '*', (r) => (!gone ? r.continue() : how === 'never comes' ? r.abort() : r.fulfill({ status: 200, contentType: 'text/html', body: '<!DOCTYPE html><p>Sign in to this network</p>' })));
    await p.goto(site); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const w = document.getElementById('avLost'), b = document.getElementById('avAgain').getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { shown: !w.hidden && w.getClientRects().length > 0, top: !!e && e.id === 'avAgain', start: document.getElementById('avStart').getClientRects().length }; });
    await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    if (f === 'js/db.js') await p.screenshot({ path: path.join(path.dirname(BUILD), 'tools', 'out', `lost-${where}.png`) });
    gone = false;
    await p.click('#avAgain', { timeout: 2000 }).catch(() => {}); await p.waitForFunction(() => window.AVHome && window.AVHome.isOpen(), null, { timeout: 8000 }).catch(() => {});
    const back = await p.evaluate(() => !!window.AVHome && window.AVHome.isOpen() && document.getElementById('avLost').hidden);
    tried++;
    if (r.shown && r.top && !r.start && back) lost++;
    else why.push(f + ' ' + how + ' ' + where + ' ' + JSON.stringify({ ...r, back }));
    await p.context().close();
  }
say(lost === tried, 'a lost file: the words are up, nothing else can be pressed, "load it again" brings it back', `${lost} of ${tried} ${why.slice(0, 4).join(' ')}`);
{
  // a file that is not ours, before and after the home is up; and one of ours asked for again and lost once it is
  const p = await fresh('pc');
  await p.addInitScript(() => new MutationObserver((_, o) => { if (!document.head) return; o.disconnect(); const s = document.createElement('script'); s.src = 'http://127.0.0.1:9/other.js'; document.head.append(s); }).observe(document, { childList: true, subtree: true }));
  await p.goto(site); await p.waitForTimeout(500); await p.click('#avStart'); await p.waitForTimeout(600);
  await p.evaluate(() => ['http://127.0.0.1:9/late.js', 'js/not-there.js'].forEach((u) => { const s = document.createElement('script'); s.src = u; document.head.append(s); }));
  await p.waitForTimeout(400); await p.keyboard.press('d'); await p.waitForTimeout(200);
  say(await p.evaluate(() => !document.documentElement.classList.contains('lost') && document.getElementById('layersPanel').classList.contains('open')), "somebody else's lost file, or one after the start, says nothing and the keys go on working");
}
{
  // the shared names as the browser itself holds them: every let and const, and every function that became the window's
  const blank = await (await browser.newContext()).newPage();
  const all = () => { const o = []; for (let w = window; w; w = Object.getPrototypeOf(w)) o.push(...Object.getOwnPropertyNames(w)); return o; };
  const own = new Set(await blank.evaluate(all));
  const p = await fresh('pc');
  await p.goto(site); await p.waitForTimeout(400);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Runtime.enable');
  const { names } = await cdp.send('Runtime.globalLexicalScopeNames');
  const made = await p.evaluate(() => Object.getOwnPropertyNames(window).filter((n) => typeof window[n] === 'function' && !/\[native code\]/.test(Function.prototype.toString.call(window[n]))));
  const taken = [...names, ...made].filter((n) => own.has(n));
  say(!taken.length && names.length > 200 && made.length > 200, "no shared name takes one of the browser's own", names.length + ' names and ' + made.length + ' functions ' + taken.join(' '));
}
await browser.close(); server.close();
process.exit(bad ? 1 : 0);
