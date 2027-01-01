/* ======================================================================
   AY-VEE UTOPIA · TOOLS · WHAT EVERY CHECK SHARES
   the browser, the server, the page as he opens it, the stepped clock, the picture, the caught files.

   The first one lived in an old session's folder and never reached the repo, so from α1.5c to α1.5.1 the
   function check could not run. Rebuilt for the health check of 22 Dec 2026, in the repo since α1.5.2.
   Needs: node, playwright with Chrome, ffmpeg. AVBUILD checks another build's index.html (in files or in one), AVPORT moves the port,
   AVPLAYWRIGHT says where playwright is installed.
   ====================================================================== */
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export const HERE = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(process.env.AVPLAYWRIGHT || HERE + '/')('playwright');
export const SONGS = process.env.AVSONGS || path.join(HERE, 'songs');
export const BUILD = path.resolve(process.env.AVBUILD || path.join(HERE, '..', 'index.html'));
export const OUT = path.join(HERE, 'out');
export const song = (n) => path.join(SONGS, n);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export async function startBrowser(extra = []) {
  return chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--auto-select-tab-capture-source-by-title=NOPE', ...extra] });
}
export async function startServer(build, port = +(process.env.AVPORT || 8101)) {
  const root = path.dirname(build);
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    let f = u === '/build.html' || u === '/' ? build : path.join(SONGS, path.basename(u));
    if (!fs.existsSync(f)) f = path.join(root, u);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('no'); }
    const size = fs.statSync(f).size, h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (m) { const a = +m[1], b = m[2] ? +m[2] : size - 1; r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
    else { r.writeHead(200, { ...h, 'Content-Length': size }); fs.createReadStream(f).pipe(r); }
  });
  await new Promise((ok) => srv.listen(port, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + port, close: () => { srv.closeAllConnections(); srv.close(); } };
}
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
const outRoot = path.join(OUT, 'files');
fs.mkdirSync(outRoot, { recursive: true });
let serial = 0;
export async function open(browser, url, o = {}) {
  const where = o.where || 'pc';
  const phone = where === 'phone';
  const vp = o.size || (phone ? { width: 402, height: 874 } : where === 'small' ? { width: 1200, height: 700 } : { width: 1600, height: 900 });
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: o.dpr || (phone ? 3 : 1), isMobile: phone, hasTouch: phone, acceptDownloads: true, reducedMotion: o.reduced ? 'reduce' : 'no-preference', ...(phone && !o.realUA ? { userAgent: IPHONE } : {}) });
  if (/^http/.test(url)) await ctx.grantPermissions(['clipboard-read', 'clipboard-write', ...(o.noMic ? [] : ['microphone'])]).catch(() => {});
  const page = await ctx.newPage();
  page.where = where; page.files = []; page.errs = []; page.logs = [];
  page.on('pageerror', (e) => page.errs.push(String(e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') page.logs.push(m.type() + ': ' + m.text()); });
  page.on('download', (d) => {
    const to = path.join(o.outDir || outRoot, Date.now() + '-' + ++serial + '-' + d.suggestedFilename());
    const f = { name: d.suggestedFilename(), path: to }; f.done = d.saveAs(to).then(() => (f.ok = true), (e) => (f.failed = String(e)));
    page.files.push(f);
  });
  if (o.clock) { await page.clock.install({ time: new Date('2026-12-22T12:00:00') }); }
  if (o.proven) await page.addInitScript(() => {
    // a clock that stands still until pass() turns it: timers, frames and performance.now all follow it, in order
    let now = 1000, id = 1; const q = new Map(); const add = (fn, ms, every, raf) => { q.set(++id, { at: now + Math.max(raf ? 0 : 1, ms || 0), fn, every, raf }); return id; };
    performance.now = () => now;
    window.setTimeout = (f, ms, ...a) => add(() => f(...a), ms); window.setInterval = (f, ms, ...a) => add(() => f(...a), ms, Math.max(1, ms || 1));
    window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = (i) => q.delete(i);
    window.requestAnimationFrame = (f) => { const T = window.__tick || 16; return add(f, window.__tick ? (Math.floor(now / T + 1e-6) + 1) * T - now : 16 - (now % 16), 0, true); }; // __tick: milliseconds from one frame to the next
    window.__pass = (ms) => { const end = now + ms; for (;;) { let k = 0, b = null; for (const [i, t] of q) if (t.at <= end && (!b || t.at < b.at)) { b = t; k = i; } if (!b) break; now = Math.max(now, b.at); if (b.every) b.at = now + b.every; else q.delete(k); b.fn(b.raf ? now : undefined); } now = end; };
  });
  await page.addInitScript(({ keep, firstVisit, proven, passHome, pre }) => {
    window.__t = { audios: [] };
    const A = window.Audio;
    window.__t.gains = []; const cg = BaseAudioContext.prototype.createGain; BaseAudioContext.prototype.createGain = function () { const g = cg.call(this); window.__t.gains.push(g); return g; };
    window.Audio = function (...a) { const e = new A(...a); window.__t.audios.push(e); return e; };
    if (!sessionStorage.getItem('__set')) {
      sessionStorage.setItem('__set', '1');
      if (!firstVisit) localStorage.setItem('ayvee.seen', '1');
      for (const [k, v] of Object.entries(keep || {})) localStorage.setItem(k, v);
    }
    if (proven) {
      for (const k of ['stroke', 'fill', 'fillRect', 'drawImage', 'clearRect']) { const P = CanvasRenderingContext2D.prototype, o = P[k]; P[k] = function (...a) { if (!window.__blind) return o.apply(this, a); }; }
      let s = 1234567; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      window.__fixedDt = 1 / 60; window.__noGuard = true;
      const lvl = (hz) => { const t = performance.now() / 1000, b = t % 0.5; if (hz < 150) return 235 * Math.exp(-5 * b) + 10; if (hz < 650) return 120 + 60 * Math.sin(t * 2.1); if (hz < 3200) return 95 + 70 * Math.sin(t * 3.3); if (hz < 11000) return 50 + 45 * Math.sin(t * 9.7); return 4; };
      AnalyserNode.prototype.getByteFrequencyData = function (a) { const hz = this.context.sampleRate / this.fftSize; for (let i = 0; i < a.length; i++) a[i] = Math.max(0, Math.min(255, lvl(i * hz) + 6 * Math.sin(i * 1.7))); };
      AnalyserNode.prototype.getFloatFrequencyData = function (a) { const hz = this.context.sampleRate / this.fftSize; for (let i = 0; i < a.length; i++) a[i] = lvl(i * hz) / 2.55 - 110; };
    }
    if (passHome) document.addEventListener('DOMContentLoaded', () => queueMicrotask(() => {
      // what he does on every open since α1.5.1: presses start. The overlay is then taken away at once (no 0.4 s wait).
      const go = () => { const b = document.getElementById('avStart'); if (!b || !window.AVHome || !window.AVHome.isOpen()) return false; b.click(); document.getElementById('avHome').hidden = true; return true; };
      if (!go()) window.addEventListener('DOMContentLoaded', go);
    }));
  }, { keep: o.keep || {}, firstVisit: !!o.firstVisit, proven: !!o.proven, passHome: !o.firstVisit && !o.keepHome, pre: 0 });
  if (o.init) await page.addInitScript(o.init);
  await page.goto(url + (o.query || ''));
  await (o.proven ? page.waitForTimeout(300) : page.waitForFunction(() => window.AV, null, { polling: 50 }));
  if (!o.firstVisit && !o.keepHome && !o.proven) await page.waitForFunction(() => !window.AVHome || !window.AVHome.isOpen(), null, { polling: 50 });
  if (o.proven) { // the page's own timers stand still, so waiting is done from here
    page.proven = true;
    page.waitForFunction = async (f, a, opt = {}) => { const end = Date.now() + (opt.timeout || 30000); while (Date.now() < end) { if (await page.evaluate(f, a)) return; await new Promise((r) => setTimeout(r, 50)); } throw new Error('waited too long'); };
  }
  return page;
}
export const pass = (page, ms) => (page.proven ? page.evaluate(async (n) => { for (let i = 0; i < n; i += 240) { window.__pass(Math.min(240, n - i)); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } }, ms) : page.waitForTimeout(ms));
export const bubble = (page) => page.evaluate(() => { const m = document.getElementById('msg'); return m && getComputedStyle(m).display !== 'none' && m.style.display !== 'none' && m.textContent ? m.textContent : ''; });
export async function bubbleSays(page, re, ms = 2000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const b = await bubble(page); if (re.test(b)) return b; await new Promise((r) => setTimeout(r, 50)); }
  return '';
}
export const picture = (page) => page.evaluate(() => {
  const k = document.createElement('canvas'); k.width = 96; k.height = 56; const g = k.getContext('2d', { willReadFrequently: true });
  g.drawImage(document.getElementById('c'), 0, 0, 96, 56); g.globalCompositeOperation = 'lighter'; g.drawImage(document.getElementById('echo'), 0, 0, 96, 56);
  return Array.from(g.getImageData(0, 0, 96, 56).data);
});
export const apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) if (i % 4 !== 3) s += Math.abs(a[i] - b[i]); return s / ((a.length / 4) * 3); };
export const bright = (a) => a.reduce((s, v) => s + v, 0) / a.length;
export const brightRGB = (a) => { let s = 0; for (let i = 0; i < a.length; i++) if (i % 4 !== 3) s += a[i]; return s / ((a.length / 4) * 3); };
export async function caught(page, before = 0, ms = 5000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const f = page.files[before]; if (f) { await f.done; return f.ok ? f : null; } await new Promise((r) => setTimeout(r, 50)); }
  return null;
}
export function videoFacts(file) {
  const out = { ok: false, size: fs.statSync(file).size };
  try {
    const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', file], { maxBuffer: 1e8 }).toString());
    const v = j.streams.find((s) => s.codec_type === 'video'), a = j.streams.find((s) => s.codec_type === 'audio');
    out.video = v ? v.codec_name + ' ' + v.width + 'x' + v.height : ''; out.audio = a ? a.codec_name + ' ' + a.sample_rate : ''; out.frames = v ? +v.nb_read_packets : 0;
    out.vsec = v ? +v.duration : 0; out.asec = a ? +a.duration : 0; out.vstart = v ? +v.start_time : 0; out.astart = a ? +a.start_time : 0;
    out.seconds = +(+j.format.duration || out.vsec).toFixed(2);
    const px = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', 'fps=2,scale=32:18', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 1e8 });
    let s = 0; for (const b of px) s += b; out.brightness = +(s / Math.max(1, px.length)).toFixed(1); out.ok = out.frames > 1 && px.length > 0;
    if (a) { const r = spawnSync('ffmpeg', ['-i', file, '-af', 'volumedetect', '-vn', '-f', 'null', '-']).stderr.toString(); out.loudest = +(/max_volume: (-?[\d.]+)/.exec(r) || [0, -99])[1]; }
  } catch (e) { out.err = String(e).slice(0, 300); }
  return out;
}
export const pick = async (page, names) => (await page.$('#file')).setInputFiles(names.map(song));
export const player = (page) => page.evaluate(() => { const a = window.__t.audios[0]; return { paused: a.paused, at: a.currentTime, long: +(a.duration || 0).toFixed(2), src: a.getAttribute('src') || '', empty: !a.getAttribute('src') && a.networkState === 0, volume: window.__t.gains[0] ? window.__t.gains[0].gain.value : a.volume }; });
export const reachable = (page, sel) => page.evaluate((s) => {
  const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
  const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
  const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h) || (h.closest && h.closest('label') === e));
}, sel);
