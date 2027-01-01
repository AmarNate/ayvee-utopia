// what is only Bod-e's: her ears, her choice, her bones, what she does without a card. by the stepped clock, with sounds made here
import path from 'node:path';
import { startBrowser, startServer, open } from '../lib.mjs';
const build = path.resolve(process.argv[2] || new URL('../../preview/index.html', import.meta.url).pathname);
const b = await startBrowser(), srv = await startServer(build);
let bad = 0;
const say = (n, ok, g = '') => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', n, typeof g === 'string' ? g : JSON.stringify(g)); };
const p = await open(b, srv.url + '/build.html', { size: { width: 480, height: 270 }, proven: true, init: () => { window.__byHand = true; } });
await p.evaluate(() => {
  document.querySelector('#shapes [data-shape=bode]').click();
  window.__pass(1500);
  paused = true; // from here on only these checks move her
  /* a song made of: a kick every .5 s, a clap on every second, a quiet tick between, a low pad under it all, and one high note
     that holds from 8 to 12. real sound, heard through a real ear of whatever length is asked for */
  const rate = 48000, pcm = new Float32Array(20 * rate), luck = Math.random, tau = 2 * Math.PI;
  for (let i = 0; i < pcm.length; i++) {
    const t = i / rate, k = t % 0.5, c = (t + 0.5) % 1, q = (t + 0.25) % 0.5, noise = luck() * 2 - 1;
    let v = 0.55 * Math.sin(tau * (52 * k + 4 * (1 - Math.exp(-k * 30)))) * Math.exp(-k * 13) + 0.12 * noise * Math.exp(-k * 400);
    v += 0.3 * noise * Math.exp(-c * 32) + 0.035 * noise * Math.exp(-q * 90) + 0.03 * Math.sin(tau * 220 * t) + 0.02 * Math.sin(tau * 277 * t) + 0.0015 * noise;
    if (t > 8 && t < 12) for (let h = 1; h < 12; h++) v += ((0.05 * Math.min(1, (t - 8) * 8)) / h) * Math.sin(tau * 659.3 * h * t); // a bowed note has all its overtones
    pcm[i] = v;
  }
  const ear = () => ({
    N: 2048, set fftSize(N) { this.N = N; this.re = null; }, get fftSize() { return this.N; }, get frequencyBinCount() { return this.N / 2; }, connect() {},
    getFloatFrequencyData(a) {
      const N = this.N, e = Math.floor(window.__now * rate);
      if (!this.re) { this.re = new Float32Array(N); this.im = new Float32Array(N); this.win = new Float32Array(N).map((_, i) => 0.42 - 0.5 * Math.cos((tau * i) / N) + 0.08 * Math.cos((2 * tau * i) / N)); }
      const { re, im, win } = this;
      im.fill(0); for (let i = 0; i < N; i++) { const at = e - N + i; re[i] = at >= 0 && at < pcm.length ? pcm[at] * win[i] : 0; }
      for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
      for (let L = 2; L <= N; L <<= 1) for (let k = 0, h = L >> 1; k < h; k++) { const c = Math.cos((-tau * k) / L), s = Math.sin((-tau * k) / L); for (let i = 0; i < N; i += L) { const x = re[i + k + h] * c - im[i + k + h] * s, y = re[i + k + h] * s + im[i + k + h] * c; re[i + k + h] = re[i + k] - x; im[i + k + h] = im[i + k] - y; re[i + k] += x; im[i + k] += y; } }
      for (let k = 0; k < N / 2; k++) a[k] = 20 * Math.log10(Math.hypot(re[k], im[k]) / N + 1e-12);
    },
  });
  window.__now = 0;
  actx = { sampleRate: 48000, state: 'running', resume() {}, createAnalyser: ear, createChannelSplitter: () => ({ connect() {} }), createGain: () => ({ gain: { value: 1 }, connect() {} }) };
  window.__deaf = { connect() {} };
  window.__fresh = () => { Object.assign(DANCE, { free: 0, gather: 0, rested: 99, spin: null }); Object.assign(DANCE.out, { on: false, home: -1, t: 0 }); for (const k in MO) MO[k] = 0; ff.on = false; arcWaited = 99; arc = 0.9; Ii = 1; synth = 1; highs = 0.3; RIG.busy = 0; };
  window.__go = (secs, each, fps = 60) => { const d = 1 / fps; for (let i = 0; i < secs * fps; i++) { dt = realDt = d; each && each(i * d, d); MO.slam = Math.max(0, MO.slam - d / 1.1); bodeMoves(d); } };
});
const ears = await p.evaluate(() => {
  const keep = [analyser, listening], got = { held: 0, free: 0, when: 9 };
  analyser = window.__deaf; listening = true; __fresh();
  let k0 = 0, c0 = 0;
  for (let i = 0; i < 20 * 80; i++) {
    window.__now = i / 80; beListen(1 / 80); beClock(1 / 80);
    if (i === 4 * 80) { k0 = BH.kicks; c0 = BH.claps; }
    if (window.__now > 9 && window.__now < 11.8) got.held += BH.held / (2.8 * 80);
    if (window.__now > 14) got.free = Math.max(got.free, BH.held);
    BH.out.length = 0;
  }
  Object.assign(got, { beat: +BE.period.toFixed(3), kicks: BH.kicks - k0, claps: BH.claps - c0 });
  [analyser, listening] = keep; BE.from = BH.from = null;
  return got;
});
say('her ears: the beat', [0.5, 1].some((v) => Math.abs(ears.beat - v) < 0.02), ears.beat);
say('her ears: every kick, and nothing else as a kick', Math.abs(ears.kicks - 32) <= 2, ears.kicks + ' of 32');
say('her ears: every clap', Math.abs(ears.claps - 16) <= 2, ears.claps + ' of 16');
say('her ears: a high note that holds lights the thread, and it goes out after', ears.held > 0.5 && ears.free < 0.1, [ears.held.toFixed(2), ears.free.toFixed(2)]);
const two = await p.evaluate(() => {
  __fresh(); listening = true; BE.steady = 1; BE.period = 0.42; BE.bass = 0.8;
  const say_ = (...q) => BH.out.push([...q, performance.now()]), out = { nan: 0, heart: 0, wide: 0, top: 0, hand: 0, over: 0, n: 0, turns: 0, paths: {}, joint: 0 }; let last = null, lastV = null;
  __go(120, (t, d) => {
    BE.beats = t / 0.42; BE.voice = 0.5 + 0.5 * Math.sin(t * 1.7);
    if (Math.floor(t / 0.42) !== Math.floor((t - d) / 0.42)) say_('kick', 1, 0);
    if (Math.floor(t / 0.84) !== Math.floor((t - d) / 0.84)) say_('clap', 1, 0);
    if (Math.floor(t / 0.21) !== Math.floor((t - d) / 0.21)) { say_('soft', 0.8, Math.floor(t * 7) % 4); say_('note', 0.6, Math.floor(t * 3) % 10); };
    const J = RIG.at; if (!J || t < 2) return;
    out.paths[DANCE.path] = 1; out.n++;
    const all = [J.heart, J.head, ...J.back, ...J.arm.flat(), ...J.leg.flat()];
    if (!all.flat().every(Number.isFinite) || !SP.x.every(Number.isFinite)) out.nan++;
    out.heart = Math.max(out.heart, Math.hypot(J.heart[0], J.heart[1])); out.wide = Math.max(out.wide, ...all.map((q) => Math.abs(q[0]))); out.top = Math.max(out.top, ...all.map((q) => q[1]));
    if ([0, 1].some((i) => [6, 7, 8, 9].some((k) => v3.len(v3.sub(J.arm[i][k], J.head)) < 0.15))) out.over++;
    const h = J.arm[0][9], v = last && v3.mul(v3.sub(h, last), 1 / d);
    if (v && lastV && v3.dot(v, lastV) < 0 && v3.len(v) > 1 && v3.len(lastV) > 1) out.turns++;
    if (v) out.hand = Math.max(out.hand, v3.len(v));
    last = h; lastV = v;
  });
  return { nan: out.nan, heart: +out.heart.toFixed(2), wide: +out.wide.toFixed(2), top: +out.top.toFixed(2), hand: +out.hand.toFixed(1), over_her_head: +(out.over / out.n).toFixed(3), snaps: out.turns, paths: Object.keys(out.paths).length };
});
say('two minutes of a hard song: she fits the room, no hand snaps or lies on her head, and she uses her ways', !two.nan && two.heart < 1 && two.wide < 2.2 && two.top < 1.5 && two.hand < 9 && two.over_her_head < 0.04 && two.snaps < 3 && two.paths >= 5, two);
const drop = await p.evaluate(() => {
  const run = (set) => { __fresh(); set(); let free = 0, white = 0, t1 = 0; __go(20, (t) => { free = Math.max(free, DANCE.free); white = Math.max(white, outsNow().white); if (DANCE.out.on) t1 = t; }); return [+free.toFixed(2), +white.toFixed(2), +t1.toFixed(1)]; };
  const a = run(() => { MO.slam = 1; }), b = run(() => { MO.slam = 1; DANCE.rested = 10; }), d = run(() => { calm = true; MO.slam = 1; }); calm = false;
  __fresh(); MO.rise = 1; __go(1.5, () => { MO.rise = 1; }); const g = DANCE.gather; const w1 = [0, 1].map((i) => v3.len(v3.sub(RIG.at.arm[i][9], RIG.at.heart)));
  __fresh(); __go(2); const from = RIG.at.hips.slice(); let move = 0; __go(1.2, () => { MO.hush = 1; }); const at = RIG.at.heart.slice(); __go(1, () => { MO.hush = 1; move = Math.max(move, v3.len(v3.sub(RIG.at.heart, at))); });
  return { a, b, d, gather: +g.toFixed(2), hands: w1.map((v) => +v.toFixed(2)), hush: +move.toFixed(3), alive: +DANCE.alive.toFixed(2), from: from.length };
});
say('a drop: she lets go, the white is there once, and she comes back by herself', drop.a[0] > 0.98 && drop.a[1] > 0.9 && drop.a[2] < 17, drop.a);
say('a drop right after the last one: she does not', drop.b[0] === 0, drop.b);
say('calm light: no letting go on a drop, no white', drop.d[0] === 0 && drop.d[1] === 0, drop.d);
say('a build: she gathers, hands to her chest', drop.gather > 0.9 && Math.max(...drop.hands) < 0.45, [drop.gather, drop.hands]);
say('the hush: she stops where she is', drop.hush < 0.06 && drop.alive < 0.2, [drop.hush, drop.alive]);
const calmFocus = await p.evaluate(() => { __fresh(); calm = true; Object.assign(ff, { on: true, shape: 'bode', t: 0, dur: 20, level: 1 }); let free = 0, white = 0; __go(6, (t, d) => { ff.t += d; free = Math.max(free, DANCE.free); const o = outsNow(); white = Math.max(white, o.white, o.cut, o.black); }); calm = false; ff.on = false; __go(6); return [free, white, DANCE.free]; });
say('calm light: a Focus still opens her, without the knife, the white or the black', calmFocus[0] > 0.98 && calmFocus[1] === 0 && calmFocus[2] === 0, calmFocus);
// found by a cold reader of the code, 1 Jan 2027: each has its line
const cold = await p.evaluate(() => {
  const out = {}, now = () => performance.now(), push = (...q) => BH.out.push([...q, now()]);
  // what she leaves behind her is as bright at any number of pictures a second
  const k = document.createElement('canvas'); k.width = 240; k.height = 135; const g = k.getContext('2d', { willReadFrequently: true }), luck = Math.random;
  out.glow = [30, 60, 120].map((fps) => { __fresh(); listening = false; Math.random = () => 0.5; DRAW.seen = clk; SP.lit.fill(0); window.__blind = false; for (let i = 0; i < 1.5 * fps; i++) { clk += 1 / fps; dt = realDt = 1 / fps; bodeFrame(); } g.drawImage(c, 0, 0, 240, 135); const d = g.getImageData(0, 0, 240, 135).data; let v = 0; for (let i = 0; i < d.length; i += 4) v += d[i] + d[i + 1] + d[i + 2]; return +(v / d.length).toFixed(2); });
  Math.random = luck; listening = true;
  // calm light: the bass comes and goes slowly, a tap is soft, a quiet hit still has its hoop, and the eye does not jump
  __fresh(); calm = true; BE.bass = 0; __go(3); BE.bass = 1; __go(0.05); out.calmBass = +DANCE.bass.toFixed(2); BE.bass = 0.5;
  RIG.busy = 0; const r0 = heart.hit; bdPoke(W / 2, H / 2); out.calmTap = +Math.max(heart.hit, r0).toFixed(2); LT.hoops.length = 0; LT.hoopGap.fill(0); push('soft', 0.9, 1); bdTake(); out.calmHoop = LT.hoops.length;
  eyeSet(0.016); const e0 = LT.eye.slice(); calm = false; eyeSet(0.016); out.eye = +v3.len(v3.sub(LT.eye, e0)).toFixed(3);
  // a page that was away: old hits do not land. somebody else on the stage: she starts from herself
  const n0 = RIG.kicks; BH.out.push(['kick', 1, 0, now() - 900]); push('kick', 1, 0); bdTake(); out.late = RIG.kicks - n0;
  __fresh(); MO.slam = 1; __go(0.3); out.wasOut = DANCE.out.on; clk += 30; bodeFrame(); out.isOut = DANCE.out.on;
  // another song, and no song
  BH.band[4].most = 9; arcReset(true); out.most = BH.band[4].most; MO.thread = 1; listening = false; for (let i = 0; i < 240; i++) momentsFade(1 / 60); out.thread = +MO.thread.toFixed(2); listening = true;
  // in calm light she is home when the Focus is over
  __fresh(); calm = true; Object.assign(ff, { on: true, shape: 'bode', t: 0, dur: 20, level: 1 }); let end = -1; for (let i = 0; i < 20 * 60; i++) { ff.t += 1 / 60; dt = 0.5 / 60; realDt = 1 / 60; bodeMoves(dt); end = DANCE.free; } ff.on = false; calm = false; out.home = +end.toFixed(2);
  return out;
});
say('what she leaves behind is as bright at 30, 60 and 120', Math.max(...cold.glow) / Math.min(...cold.glow) < 1.15, cold.glow);
say('calm light: slow bass, a soft tap, hoops still there, no jump of the eye, home in time', cold.calmBass < 0.3 && cold.calmTap < 0.4 && cold.calmHoop === 1 && cold.eye < 0.02 && cold.home < 0.02, cold);
say('hits from while the page was away do not land, and she never wakes up in the middle of a letting go', cold.late === 1 && cold.wasOut && !cold.isOut, [cold.late, cold.wasOut, cold.isOut]);
say('a new song is judged by itself, and the thread goes out with the song', cold.most < 0.1 && cold.thread < 0.2, [cold.most, cold.thread]);
say('the card has nothing to complain about', !p.logs.some((l) => /feedback|INVALID/i.test(l)), p.logs.filter((l) => !/GPU stall|ReadPixels|willRead/i.test(l)).slice(0, 2).join(' | '));
const sharp = await p.evaluate(() => {
  __fresh(); listening = true; BE.steady = 1; BE.period = 0.42; BE.bass = BE.voice = 0.9; const got = []; let film = 0, echoes = 0;
  const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true }), read = (blur) => { g.filter = blur ? 'blur(3px)' : 'none'; g.drawImage(c, 0, 0, W, H); const d = g.getImageData(W * 0.25, 0, W * 0.5, H * 0.75).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(Math.max(d[i], d[i + 1], d[i + 2])); return v; };
  for (let i = 0; i < 360; i++) { clk += 1 / 60; dt = realDt = 1 / 60; if (i % 25 === 0) BH.out.push(['kick', 1, 0, performance.now()], ['soft', 0.8, i % 4, performance.now()]); if (i % 50 === 25) BH.out.push(['clap', 1, 0, performance.now()]); bodeFrame(); if (i > 120 && i % 30 === 5) { const a = read(false), b = read(true); let e = 0, s = 0; a.forEach((v, n) => { e += Math.abs(v - b[n]); s += v; }); got.push(e / s); film += a.filter((v) => v > 18 && v <= 70).length / a.length / 8; echoes = Math.max(echoes, LT.echoes.length); } }
  return { edge: +(got.reduce((x, y) => x + y) / got.length).toFixed(3), haze: haze(), film: +film.toFixed(2), echoes };
});
say('a loud song makes her sharper, not hazier', sharp.edge > 0.12 && sharp.haze === 0, sharp);
say('the gaps between her strings are dark, and a hard bass sends her outline out', sharp.film < 0.3 && sharp.echoes > 0, [sharp.film, sharp.echoes]);
// the card goes, and comes back
const card = await p.evaluate(async () => {
  const wait = (ms) => new Promise((r) => { const c = new MessageChannel(); let n = ms; c.port1.onmessage = () => (--n > 0 ? c.port2.postMessage(0) : r()); c.port2.postMessage(0); });
  __fresh(); paused = false; window.__pass(200); const l = CARD.gl.getExtension('WEBGL_lose_context'), before = cardStands('bode'), vao = DRAW.vao;
  l.loseContext(); await wait(3000); window.__pass(200); const flat = !cardStands('bode'); l.restoreContext(); await wait(6000); window.__pass(1500);
  return { before, flat, after: cardStands('bode'), remade: DRAW.vao !== vao && DRAW.vao === CARD.vao };
});
say('the card is lost: the flat Bod-e is there, and the standing one comes back with the card', card.before && card.flat && card.after && card.remade, card);
say('no page error', !p.errs.length, p.errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAIL' : 'all pass');
await b.close(); srv.close(); process.exit(0);
