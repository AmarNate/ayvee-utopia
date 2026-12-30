// Bod-e does the same in the same time at 30, 60, 120 and 144 frames a second
import { startBrowser, startServer, open } from '../lib.mjs';
const b = await startBrowser(), srv = await startServer(new URL('../../preview/index.html', import.meta.url).pathname);
const p = await open(b, srv.url + '/build.html', { size: { width: 320, height: 180 }, proven: true, init: () => { window.__byHand = true; } });
for (const f of [30, 60, 120, 144]) console.log(JSON.stringify(await p.evaluate((fps) => {
  Math.random = () => 0.37;
  for (const [k, v] of [['grip', 0.2], ['burst', 0], ['tall', 1]]) Object.assign(BB[k], { v, s: 0 });
  for (const q of BB.spine) Object.assign(q, { x: 0, z: 0, a: 0, vx: 0, vz: 0, va: 0 });
  BE.steady = 1; BE.period = 0.5; BE.beats = 0; BE.voice = 0.6; BE.bass = 0.6; BE.came = 0; BM.came = 0; BM.steps = BE.steps; Object.assign(BM, { p: [0, 0.12, 0], v: [0, 0, 0], q: [0.13, 0, 0.3, 0.94], w: [0, 0, 0], pour: [0, 0, 0], late: [0, 0, 0], way: [0, 1, 0], goal: [0.4, 0.2, 0], goalFor: 3, tick: 0, much: 1, far: 0, hairOn: false, hairDue: 0, shut: { v: 0, s: 0 } }); for (const f of BM.face) Object.assign(f, { v: 0, s: 0, to: 0 });
  for (const l of BB.lost) Object.assign(l, { on: false, open: 0, out: 0, vo: 0, heal: 0, big: 0 });
  Object.assign(BB.swing, { x: 0, z: 0, vx: 0, vz: 0 });
  Object.assign(BB, { t: 0, run: 0, turn: 0, wander: 0, idle: 0, strain: 0.3, core: 0.6, was: { slam: 0, punch: 0 } }); BB.sparks.length = 0;
  dt = 1 / fps; synth = 0.5; highs = 0; Ii = 0.6; vox = 0; punch = 0; MO.slam = MO.rise = MO.hush = 0; ff.on = false;
  BE.thump = BE.syllable = BE.stop = BE.held = 0;
  let far = 0, shut = 0, pour = 0, burst = 0, grip = 0, out = 0, fights = 0, was = 0;
  for (let i = 1; i <= 6 * fps; i++) { const t = i / fps, w = (i - 1) / fps; punch *= Math.exp(-7 * dt); MO.slam = Math.max(0, MO.slam - dt / 1.1); for (const h of [0.5, 1.1, 1.7]) if (w < h && t >= h) punch = 0.9; if (w < 1 && t >= 1) bbLose(0, 0.6, 0.9); MO.rise = t > 2.6 && t < 3.6 ? 1 : 0; if (w < 3.6 && t >= 3.6) MO.slam = 1; BE.beats += dt / BE.period; BE.thump *= Math.exp(-8 * dt); BE.held += dt; BE.syllable *= Math.exp(-6 * dt); for (const h of [0.4, 1.3, 2.2]) if (w < h && t >= h) { BE.came++; BE.on = true; BE.held = 0; BE.syllable = BE.force = 1; BE.apart = 0.9; BE.thump = 1; } bbStep(dt); far = Math.max(far, v3len(BM.p)); shut = Math.max(shut, BM.shut.v); pour = Math.max(pour, v3len(BM.pour)); burst = Math.max(burst, BB.burst.v); grip = Math.max(grip, BB.grip.v); if (t < 2.6) out = Math.max(out, ...BB.lost.map((l) => l.out)); }
  return { fps, far: +far.toFixed(3), at: BM.p.map((v) => +v.toFixed(2)), turned_to: +BM.m[4].toFixed(2), closed: +shut.toFixed(3), pour: +pour.toFixed(3), hair: +BM.hairNow[30].toFixed(2), light_out: +out.toFixed(3), grip: +grip.toFixed(3), burst: +burst.toFixed(3), run: +BB.run.toFixed(2), round: +BB.turn.toFixed(2), light: +BB.core.toFixed(3) };
}, f)));
await b.close(); srv.close(); process.exit(0);
