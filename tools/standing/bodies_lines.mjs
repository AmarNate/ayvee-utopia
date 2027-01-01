// the lines of the standing Bod-e and Wren, by the stepped clock (gali_lines.mjs has Gali's; bode_lines.mjs has what is only Bod-e's)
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
for (const [who, name, layers] of [['bode', 'Bod-e', ['swirl', 'edge', 'bursts', 'grit', 'lights', 'lamp', 'floor']], ['cyn', 'Wren', ['wtrail', 'wshards', 'wcoals', 'wdust', 'wfloor']]]) {
  await p.evaluate((w) => document.querySelector('#shapes [data-shape=' + w + ']').click(), who); await run(3000);
  say(name + ' stands, from the button', await p.evaluate((w) => shape === w && cardStands(w), who), await p.evaluate(() => CARD.why));
  await p.evaluate(() => { cyn.coals.forEach((c) => (c.lit = 1)); cynCrack(1); if (shape === 'bode') { LT.ringGap = 0; LT.hoopGap.fill(0); circle(1, 1, 2); hoop(1, 1, 3, 1); LT.rings.at(-1).age = LT.hoops.at(-1).age = 0.15; } });
  await draw(who); const base = await pic(); await draw(who); const same = apart(base, await pic());
  for (const l of layers) {
    await p.evaluate((l) => { window.__s = [cyn.shards.slice(), cyn.cinders.slice()]; LY[l] = false; }, l); await draw(who); const d = apart(base, await pic());
    await p.evaluate((l) => { LY[l] = true; cyn.shards.push(...(cyn.shards.length ? [] : window.__s[0])); cyn.cinders.push(...(cyn.cinders.length ? [] : window.__s[1])); }, l);
    say(name + ' layer ' + l + ' changes the picture', d > same + 0.002, d.toFixed(3) + ' (still ' + same.toFixed(4) + ')');
  }
  for (const [key, n] of [['f', 1], ['s', 2], ['s', 3]]) {
    await focus(key, n); await run(6000);
    const f = await p.evaluate(() => ({ on: ff.on, level: ff.level, left: you.charges, room: +DANCE.free.toFixed(2), storm: (cyn.storm || []).length, pieces: CARD.ok }));
    say(name + ' Focus on ' + n, f.on && f.level === n && (who === 'bode' ? f.room > 0.9 : f.storm === STORM(n)), JSON.stringify(f));
    await run(32000); say(name + ' comes back from it', await p.evaluate((w) => !ff.on && (w === 'bode' ? DANCE.free === 0 : !(cyn.storm || []).length), who));
  }
  const t = await p.evaluate((w) => { const n = RIG.kicks; c.dispatchEvent(new PointerEvent('pointerdown', { clientX: 250, clientY: 110 })); return w === 'bode' ? RIG.kicks > n && LT.pulses.length > 0 : !!cyn.goto; }, who); say(name + ' answers a tap', t);
}
function STORM(n) { return [0, 14, 32, 70][n]; }
// Wren's flight is the old one: the same seed, the same seconds, standing and flat
const fly = (flat) => p.evaluate((flat) => { let s = 99; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; Object.assign(cyn, { x: 0.5, y: 0.5, z: 0.5, vx: 0, vy: 0, vz: 0, heat: 0.3, flare: 0, dim: 0, seed: 5, goto: null, wild: 0 }); for (const k of ['trail', 'shards', 'cinders', 'kin', 'fly', 'stuck']) cyn[k].length = 0; t = 10; dt = realDt = 1 / 60; const out = []; for (let i = 0; i < 600; i++) { t += dt; clk += dt; synth = 0.6 + 0.5 * Math.sin(i / 40); highs = 0; wrenMood(); wrenAim(); wrenFocus(); wrenMove(); if (flat === 1) { const q = cynProj(cyn.x, cyn.y, cyn.z); out.push(q[0], q[1]); } else { eyeIs(wbPitch); const w = wbPlace(cyn.x, cyn.y, cyn.z), e = [w[0], w[1] * eyeC + w[2] * eyeS, -w[1] * eyeS + w[2] * eyeC], k = D / (e[2] + D); out.push(cx + e[0] * k * R, cy - e[1] * k * R); } } return out; }, flat);
const A = await fly(1), Z = await fly(0); let most = 0; A.forEach((v, i) => (most = Math.max(most, Math.abs(v - Z[i])))); say('Wren is on the same spot of the screen as before, 600 frames', most < 0.01, most.toFixed(5) + ' px at most');
say('no page error', !p.errs.length, p.errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAIL' : 'all pass'); await b.close(); srv.close(); process.exit(0);
