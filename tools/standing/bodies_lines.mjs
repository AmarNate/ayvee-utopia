// the lines of the standing Bod-e and Wren, by the stepped clock (gali_lines.mjs has Gali's)
import { startBrowser, startServer, open } from '../lib.mjs';
import path from 'node:path';
const build = path.resolve(process.argv[2] || new URL('../../preview/index.html', import.meta.url).pathname);
const b = await startBrowser(), srv = await startServer(build); let bad = 0;
const say = (n, ok, g = '') => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', n, g); };
const p = await open(b, srv.url + '/build.html', { size: { width: 480, height: 270 }, proven: true, init: () => { window.__byHand = true; } });
await p.evaluate(() => { const N = 1024; actx = { createAnalyser: () => ({ fftSize: 2048, get frequencyBinCount() { return this.fftSize / 2; }, connect() {}, getFloatFrequencyData(a) { a.fill(-120); } }), createChannelSplitter: () => ({ connect() {} }), createGain: () => ({ gain: { value: 1 }, connect() {} }), sampleRate: 48000, state: 'running', resume() {} }; analyser = { connect() {}, fftSize: 2048, frequencyBinCount: N, getByteFrequencyData: AnalyserNode.prototype.getByteFrequencyData, context: { sampleRate: 48000 } }; freq = new Uint8Array(N); threadListen = () => {}; paused = false; mic = true; arcReset(true); const g = CARD.gl, d = g.drawArrays.bind(g), di = g.drawArraysInstanced.bind(g); window.__draw = true; g.drawArrays = (...a) => { if (window.__draw) d(...a); }; g.drawArraysInstanced = (...a) => { if (window.__draw) di(...a); }; });
const run = (ms) => p.evaluate((ms) => { window.__draw = false; window.__pass(Math.max(0, ms - 20)); window.__draw = true; window.__pass(20); }, ms);
const pic = () => p.evaluate(() => { const k = document.createElement('canvas'); k.width = 240; k.height = 135; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 240, 135); return Array.from(g.getImageData(0, 0, 240, 135).data); });
const apart = (a, z) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - z[i]); return s / a.length; };
const draw = (who) => p.evaluate((who) => { const d = dt, m = Math.random; Math.random = () => 0.5; dt = 0; realDt = 0; who === 'bode' ? bodeFrame() : wrenFrame(); dt = d; Math.random = m; }, who);
const focus = async (key, charges) => p.evaluate(([key, charges]) => { you.charges = charges; echoUI(); (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); }, [key, charges]);
for (const [who, name, layers] of [['bode', 'Bod-e', ['swirl', 'edge', 'bursts', 'lights', 'lamp', 'floor']], ['cyn', 'Wren', ['wtrail', 'wshards', 'wcoals', 'wdust', 'wfloor']]]) {
  await p.evaluate((w) => document.querySelector('#shapes [data-shape=' + w + ']').click(), who); await run(3000);
  say(name + ' stands, from the button', await p.evaluate((w) => shape === w && cardStands(w), who), await p.evaluate(() => CARD.why));
  await p.evaluate(() => { cyn.coals.forEach((c) => (c.lit = 1)); cynCrack(1); });
  await draw(who); const base = await pic(); await draw(who); const same = apart(base, await pic());
  for (const l of layers) {
    if (l === 'bursts') { const n = await p.evaluate(() => { const go = () => { BB.sparks.length = 0; for (const l of BB.lost) Object.assign(l, { on: false, open: 0, big: 0 }); bbLose(0, 0.5, 1); return BB.sparks.length; }; const a = go(); LY.bursts = false; const z = go(); LY.bursts = true; BB.sparks.length = 0; return [a, z]; }); say(name + ' layer bursts', n[0] > 3 && n[1] <= 1, n.join(' / ')); continue; }
    await p.evaluate((l) => { window.__s = [cyn.shards.slice(), cyn.cinders.slice()]; LY[l] = false; }, l); await draw(who); const d = apart(base, await pic());
    await p.evaluate((l) => { LY[l] = true; cyn.shards.push(...(cyn.shards.length ? [] : window.__s[0])); cyn.cinders.push(...(cyn.cinders.length ? [] : window.__s[1])); }, l);
    say(name + ' layer ' + l + ' changes the picture', d > same + 0.002, d.toFixed(3) + ' (still ' + same.toFixed(4) + ')');
  }
  for (const [key, n] of [['f', 1], ['s', 2], ['s', 3]]) {
    await focus(key, n); await run(6000);
    const f = await p.evaluate(() => ({ on: ff.on, level: ff.level, left: you.charges, room: +BB.room.toFixed(2), storm: (cyn.storm || []).length, pieces: CARD.ok }));
    say(name + ' Focus on ' + n, f.on && f.level === n && (who === 'bode' ? f.room > 0.9 : f.storm === STORM(n)), JSON.stringify(f));
    await run(32000); say(name + ' comes back from it', await p.evaluate((w) => !ff.on && (w === 'bode' ? BB.room === 0 : !(cyn.storm || []).length), who));
  }
  if (who === 'bode') {
    const f = await p.evaluate(() => {
      const quiet = () => { for (const l of BB.lost) Object.assign(l, { on: false, open: 0, out: 0, vo: 0, heal: 0, big: 0 }); BB.strain = 0; for (const q of BB.spine) Object.assign(q, { x: 0, z: 0, vx: 0, vz: 0 }); };
      const m = Math.random; Math.random = () => 0.9; mic = false; punch = 0; MO.slam = MO.rise = MO.hush = 0; Ii = 0; BD.much = 0; const was = BE.steady; quiet();
      const q = bbLose(0, 0.6, 1); let out = 0, open = 0, drag = 0, foot = 0, back = 0, t = 0, shut = 0;
      for (; t < 6 && q.on; t += 1 / 60) { BB.strain = 0; BD.much = 0; bbStep(1 / 60); out = Math.max(out, q.out); open = Math.max(open, q.open); if (q.age < q.stay) drag = Math.max(drag, BB.spine[5].x); else back = Math.min(back, BB.spine[8].vx); foot = Math.max(foot, Math.abs(BB.spine[0].x)); shut = Math.max(shut, q.heal); }
      Math.random = m; mic = true; return { out: +out.toFixed(2), open: +open.toFixed(2), drag: +drag.toFixed(2), back: +back.toFixed(2), foot, closes_after: +t.toFixed(1), heal: +shut.toFixed(2) };
    });
    say('Bod-e loses a place, is dragged, throws herself back, and closes it', f.out > 0.3 && f.open > 0.8 && f.drag > 0.08 && f.back < -0.5 && f.closes_after < 5.5 && f.heal > 0.5, JSON.stringify(f));
    say('Bod-e is rooted: her foot never moves', f.foot === 0, String(f.foot));
    const g = await p.evaluate(() => { const n = () => BB.lost.filter((l) => l.on && l.big > 0.5).length; for (const l of BB.lost) Object.assign(l, { on: false, open: 0, big: 0 }); MO.rise = 1; BB.strain = 1.4; for (let i = 0; i < 6; i++) { BB.was.punch = 0; punch = 1; bbListen(); } const held = n(); MO.rise = 0; BB.was.punch = 0; punch = 1; bbListen(); return [held, n()]; });
    say('Bod-e loses nothing in a build, and a place once it is over', g[0] === 0 && g[1] === 1, g.join(' / '));
  }
  if (who === 'bode') {
    // her ears and her dance, by sounds made here: a kick every 0.48 s, and a voice on one straight note that comes in, holds and stops
    const g = await p.evaluate(() => {
      const N = 2048, keep = [actx, analyser, listening], out = {};
      let now = 0, note = () => 69, sing = () => 1;
      const spec = (a) => { a.fill(-95); const bin = 48000 / 4096; const kick = Math.exp(-(((now + 0.48 - 0.06) % 0.48) / 0.07)); /* a real ear hears a hit about this much late */ for (let i = 3; i < 700; i++) if (kick > 0.05) a[i] = Math.max(a[i], -40 - i * 0.05 + 20 * Math.log10(kick)); const f = 440 * Math.pow(2, (note(now) - 69) / 12), v = sing(now); if (v > 0.001) for (let k = 1; k < 9; k++) for (let i = Math.floor((f * k) / bin) - 3; i < (f * k) / bin + 4; i++) { const d = i - (f * k) / bin; a[i] = Math.max(a[i], -30 - k * 3 - d * d * 6 + 20 * Math.log10(v)); } };
      let first = true;
      actx = { ...actx, createAnalyser: () => { const main = first; first = false; return { fftSize: 4096, frequencyBinCount: N, connect() {}, getFloatFrequencyData(a) { main ? spec(a) : a.fill(-120); } }; } };
      analyser = { connect() {} };
      const go = (secs, each) => { for (let i = 0; i < secs * 60; i++) { now += 1 / 60; listening = true; beListen(1 / 60); beClock(1 / 60); punch = 0; BB.strain = 0; BD.much = 1; bbStep(1 / 60); each && each(now); } };
      const m = Math.random; Math.random = () => 0.9; dt = 1 / 60; Ii = 1; punch = 0; MO.rise = MO.slam = MO.hush = MO.thread = 0;
      for (const l of BB.lost) Object.assign(l, { on: false, open: 0, big: 0, out: 0 });
      sing = (t) => (t % 1.92 < 1.1 ? 1 : 0.001); go(14);
      out.beat = +BE.period.toFixed(3); const c0 = BE.came, t0 = now; let hipOn = 0, hipOff = 0, a = 0, b = 0, top = 0, still = 0, tn = 0, sn = 0, foot = 0, wire = 0;
      go(9.6, (t) => { const u = (t % 0.48) / 0.48, h = Math.abs(BB.spine[3].x), v = Math.hypot(BB.spine[7].vx, BB.spine[7].vz), s = t % 1.92; if (u < 0.1 || u > 0.9) { hipOn += h; a++; } if (u > 0.4 && u < 0.6) { hipOff += h; b++; } if (s < 0.3) { top += v; tn++; } if (s > 1.25 && s < 1.6) { still += v; sn++; } if (s > 0.5 && s < 1) wire = Math.max(wire, BE.wire); foot = Math.max(foot, Math.abs(BB.spine[0].x)); });
      out.came = BE.came - c0; out.on = +(hipOn / a).toFixed(3); out.off = +(hipOff / b).toFixed(3); out.moves = +(top / tn).toFixed(2); out.stops = +(still / sn).toFixed(2); out.wire = +wire.toFixed(2); out.foot = foot;
      sing = () => 1; note = (t) => 69 + 0.5 * Math.sin(2 * Math.PI * 6 * t); go(3); wire = 0; go(3, () => (wire = Math.max(wire, BE.wire))); out.throat = +wire.toFixed(2);
      note = (t) => (t % 0.96 < 0.48 ? 69 : 71); go(2); const s0 = BE.steps; go(4.8); out.steps = BE.steps - s0;
      [actx, analyser, listening] = keep; Math.random = m; BE.from = null; return out;
    });
    say('Bod-e finds the beat', Math.abs(g.beat - 0.48) < 0.012, g.beat);
    say('Bod-e lands her hips on it', g.on > g.off * 1.5, g.on + ' on, ' + g.off + ' between');
    say('Bod-e hears one note come in, again and again', g.came >= 4 && g.came <= 6, g.came + ' of 5');
    say('Bod-e moves as the voice comes in, and stops when it stops', g.moves > g.stops * 1.7, g.moves + ' / ' + g.stops);
    say('Bod-e knows a machine from a throat', g.wire > 0.8 && g.throat < 0.2, g.wire + ' straight, ' + g.throat + ' with a vibrato');
    say('Bod-e takes the square steps', g.steps >= 8 && g.steps <= 11, g.steps + ' of 10');
    say('her foot still never moves', g.foot === 0, g.foot);
  }
  const t = await p.evaluate((w) => { const n = BB.lost.filter((l) => l.big > 0.8).length; c.dispatchEvent(new PointerEvent('pointerdown', { clientX: 250, clientY: 110 })); return w === 'bode' ? BB.lost.filter((l) => l.big > 0.8).length > n : !!cyn.goto; }, who); say(name + ' answers a tap', t);
}
function STORM(n) { return [0, 14, 32, 70][n]; }
// Wren's flight is the old one: the same seed, the same seconds, standing and flat
const fly = (flat) => p.evaluate((flat) => { let s = 99; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; Object.assign(cyn, { x: 0.5, y: 0.5, z: 0.5, vx: 0, vy: 0, vz: 0, heat: 0.3, flare: 0, dim: 0, seed: 5, goto: null, wild: 0 }); for (const k of ['trail', 'shards', 'cinders', 'kin', 'fly', 'stuck']) cyn[k].length = 0; t = 10; dt = realDt = 1 / 60; const out = []; for (let i = 0; i < 600; i++) { t += dt; clk += dt; synth = 0.6 + 0.5 * Math.sin(i / 40); highs = 0; wrenMood(); wrenAim(); wrenFocus(); wrenMove(); if (flat === 1) { const q = cynProj(cyn.x, cyn.y, cyn.z); out.push(q[0], q[1]); } else { eyeIs(wbPitch); const w = wbPlace(cyn.x, cyn.y, cyn.z), e = [w[0], w[1] * eyeC + w[2] * eyeS, -w[1] * eyeS + w[2] * eyeC], k = D / (e[2] + D); out.push(cx + e[0] * k * R, cy - e[1] * k * R); } } return out; }, flat);
const A = await fly(1), Z = await fly(0); let most = 0; A.forEach((v, i) => (most = Math.max(most, Math.abs(v - Z[i])))); say('Wren is on the same spot of the screen as before, 600 frames', most < 0.01, most.toFixed(5) + ' px at most');
say('no page error', !p.errs.length, p.errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAIL' : 'all pass'); await b.close(); srv.close(); process.exit(0);
