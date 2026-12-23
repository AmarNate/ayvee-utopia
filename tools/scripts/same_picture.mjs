/* the identity proof (for a pass that moves code without meaning to change anything): two builds, the same seed, a clock
   turned by hand at 60 frames a second, the guard off, a made-up sound. every stage and every screen, pixel for pixel.
     node tools/scripts/same_picture.mjs <old index.html> <new index.html> [pc|phone] [words of the lines to run]
   what differs is saved in tools/out/same/, both sides. */
import { startBrowser, startServer, open, pass, song, OUT } from '../lib.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const [, , OLD, NEW, only = '', words = ''] = process.argv;
const DIR = OUT + '/same';
fs.mkdirSync(DIR, { recursive: true });
const KEEP = { 'ayvee.utopia': JSON.stringify({ echo: 58, total: 900, level: 4, charges: 3 }) };
const STILL = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
const canvases = (p) => p.evaluate(() => ['c', 'echo'].map((id) => document.getElementById(id).toDataURL('image/png')));
const key = (p, k) => p.evaluate((q) => { window.dispatchEvent(new KeyboardEvent('keydown', { key: q })); window.dispatchEvent(new KeyboardEvent('keyup', { key: q })); }, k);
const hear = async (p) => { await p.evaluate(() => document.getElementById('mic').click()); await new Promise((r) => setTimeout(r, 900)); };
const click = (p, s) => p.evaluate((q) => document.querySelector(q).click(), s);
// one line: how it is opened, then its moments. every moment gives a name and is looked at.
const stage = (id) => [id, {}, async (p, look) => {
  await click(p, `#shapes [data-shape=${id}]`);
  await hear(p);
  await pass(p, 3000); await look('listening, 3 s');
  await key(p, 's'); await pass(p, 600); await look('Focus on three stacks, 0.6 s');
  await pass(p, 1500); await look('2.1 s');
  await pass(p, 4000); await look('6.1 s');
  await pass(p, 5000); await look('after it, 11 s');
}];
const screens = {
  layers: '#layersBtn', lab: '#labBtn', guide: '#legendBtn', tell: '#tellBtn', 'the ? card': '[data-help]',
};
const LINES = [
  ...['bode', 'tyde', 'hinge', 'cyn'].map(stage),
  ['calm', { reduced: true }, async (p, look) => { await hear(p); await pass(p, 2500); await look('2.5 s'); await key(p, 'f'); await pass(p, 1500); await look('Focus, 1.5 s'); }],
  ['the home', { keepHome: true }, async (p, look) => { for (const s of [300, 900, 1400, 3400]) { await pass(p, s); await look('+' + s + ' ms'); } await click(p, '#avNew'); await pass(p, 300); await look("what's new"); }],
  ['the first visit', { keepHome: true, firstVisit: true }, async (p, look) => { await pass(p, 3000); await look('the words'); await click(p, '#avTour'); for (let i = 1; i < 6; i++) { await pass(p, 900); await look('tour ' + i); await p.evaluate(() => [...document.querySelectorAll('.tour-card button')].find((b) => /next|done|finish/i.test(b.textContent))?.click()); } }],
  ...Object.entries(screens).map(([n, s]) => [n, {}, async (p, look) => { await pass(p, 500); await click(p, s); await pass(p, 1200); await look('open'); }]),
  ['the queue', {}, async (p, look) => { await (await p.$('#file')).setInputFiles(['test one.wav', 'test two.wav', 'test three.wav'].map(song)); await new Promise((r) => setTimeout(r, 900)); await p.evaluate(() => { const a = window.__t.audios[0]; a.pause(); a.currentTime = 0.5; }); await new Promise((r) => setTimeout(r, 400)); await pass(p, 600); if (p.where === 'phone') await click(p, '.miniq, #miniQ, #trackBtn').catch(() => {}); await pass(p, 600); await look('three songs, paused', true); }],
  ['the HUD put away', {}, async (p, look) => { await key(p, 'h'); await pass(p, 600); await look('hidden'); await key(p, 'h'); await pass(p, 600); await p.evaluate(() => document.querySelectorAll('.slideBtn').forEach((b) => b.click())); await pass(p, 900); await look('all slid away'); }],
];
const browser = await startBrowser();
async function run(build, port, where, line) {
  const server = await startServer(path.resolve(build), port);
  const p = await open(browser, server.url + '/build.html', { proven: true, where, size: where === 'pc' ? { width: 1904, height: 901 } : null, dpr: 1, keep: KEEP, ...line[1] });
  await p.addStyleTag({ content: STILL });
  const got = [];
  await line[2](p, async (name, noStage) => got.push({ name, stage: noStage ? [] : await canvases(p), shot: await p.screenshot() }));
  const errs = p.errs;
  await p.context().close(); server.close();
  return { got, errs };
}
// how far apart two screens are: [pixels that differ, the most any of them differs by]. the browser's own drawing of the
// HUD wobbles by 2 of 255 on about twenty pixels between two runs of one and the same build (measured), so up to 60
// pixels by 2 is called the same and said. the stage has no such room: it is the same to the last bit or it fails.
const scales = await (await browser.newContext()).newPage();
const far = (a, b) => scales.evaluate(async (two) => {
  const [m, n] = await Promise.all(two.map(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, k.width, k.height).data; }));
  let px = 0, most = m.length === n.length ? 0 : 255;
  for (let j = 0; j < m.length; j += 4) { const d = Math.max(Math.abs(m[j] - n[j]), Math.abs(m[j + 1] - n[j + 1]), Math.abs(m[j + 2] - n[j + 2])); if (d) { px++; most = Math.max(most, d); } }
  return [px, most];
}, [a.toString('base64'), b.toString('base64')]);
const h = (x) => crypto.createHash('sha1').update(x).digest('hex').slice(0, 10);
let bad = 0, n = 0;
for (const where of ['pc', 'phone']) {
  if (only && only !== where) continue;
  for (const line of LINES) {
    if (words && !words.split(',').includes(line[0])) continue;
    const a = await run(OLD, where === 'pc' ? 8131 : 8133, where, line), b = await run(NEW, where === 'pc' ? 8132 : 8134, where, line);
    const out = [];
    let wobble = 0;
    for (const [i, x] of a.got.entries()) {
      const y = b.got[i], st = x.stage.every((s, k) => h(s) === h(y.stage[k]));
      const [px, most] = h(x.shot) === h(y.shot) ? [0, 0] : await far(x.shot, y.shot), sc = px <= 60 && most <= 2;
      n++;
      if (sc) wobble = Math.max(wobble, px);
      if (st && sc) continue;
      bad++;
      const f = `${DIR}/${where}-${line[0]}-${i}`.replace(/ /g, '_');
      fs.writeFileSync(f + '-old.png', x.shot); fs.writeFileSync(f + '-new.png', y.shot);
      out.push(`${x.name}: ${st ? '' : 'the stage '}${sc ? '' : `the screen (${px} pixels, by ${most})`} differs`);
    }
    if (a.got.length !== b.got.length || b.errs.length) { bad++; out.push('errors: ' + b.errs.join(' | ')); }
    // two different moments must not be the same picture: a proof that compares two dead screens proves nothing
    const moving = new Set(a.got.map((x) => h(x.shot))).size;
    if (moving < a.got.length) { bad++; out.push('two moments are the same picture: nothing moved, so nothing is proven'); }
    console.log((out.length ? 'FAIL ' : 'SAME ') + where + ' · ' + line[0] + ' · ' + a.got.length + ' moments, ' + moving + ' different pictures' + (wobble ? ' (the browser\'s own wobble: ' + wobble + ' pixels by 2 at most)' : '') + (out.length ? '\n     ' + out.join('\n     ') : ''));
  }
}
console.log(n + ' moments looked at, ' + bad + ' differ');
await browser.close();
process.exit(bad || !n ? 1 : 0);
