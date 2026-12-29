// Bod-e does the same in the same time at 30, 60, 120 and 144 frames a second
import { startBrowser, startServer, open } from '../lib.mjs';
const b = await startBrowser(), srv = await startServer(new URL('../../preview/index.html', import.meta.url).pathname);
const p = await open(b, srv.url + '/build.html', { size: { width: 320, height: 180 }, proven: true, init: () => { window.__byHand = true; } });
for (const f of [30, 60, 120, 144]) console.log(JSON.stringify(await p.evaluate((fps) => {
  let s = 5; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (const [k, v] of [['grip', 0.2], ['burst', 0], ['tall', 1]]) Object.assign(BB[k], { v, s: 0 });
  for (const q of BB.spine) Object.assign(q, { x: 0, z: 0, a: 0, vx: 0, vz: 0, va: 0 });
  BE.steady = 1; BE.period = 0.5; BE.beats = 0; BE.voice = 0.6; BE.bass = 0.6; BE.came = BD.came = 0; BD.way = 1; BD.to.x = BD.to.z = BD.v.x = BD.v.z = 0; BD.tick = 0; for (const k of ['hip', 'reach', 'deep', 'roll']) BD[k].fill(0); for (const k of ['drop', 'hips', 'chest']) Object.assign(BD[k], { v: 0, s: 0 }); BD.much = 0;
  for (const l of BB.lost) Object.assign(l, { on: false, open: 0, out: 0, vo: 0, heal: 0, big: 0 });
  Object.assign(BB.swing, { x: 0, z: 0, vx: 0, vz: 0 });
  Object.assign(BB, { t: 0, run: 0, turn: 0, wander: 0, idle: 0, strain: 0.3, core: 0.6, was: { slam: 0, punch: 0 } }); BB.sparks.length = 0;
  dt = 1 / fps; synth = 0.5; highs = 0; Ii = 0.6; vox = 0; punch = 0; MO.slam = MO.rise = MO.hush = 0; ff.on = false;
  BE.thump = BE.syllable = BE.stop = BE.held = 0;
  let sway = 0, burst = 0, grip = 0, out = 0, fights = 0, was = 0;
  for (let i = 1; i <= 6 * fps; i++) { const t = i / fps, w = (i - 1) / fps; punch *= Math.exp(-7 * dt); MO.slam = Math.max(0, MO.slam - dt / 1.1); for (const h of [0.5, 1.1, 1.7]) if (w < h && t >= h) punch = 0.9; if (w < 1 && t >= 1) bbLose(0, 0.6, 0.9); MO.rise = t > 2.6 && t < 3.6 ? 1 : 0; if (w < 3.6 && t >= 3.6) MO.slam = 1; BE.beats += dt / BE.period; BE.thump *= Math.exp(-8 * dt); BE.held += dt; BE.syllable *= Math.exp(-6 * dt); for (const h of [0.4, 1.3, 2.2]) if (w < h && t >= h) { BE.came++; BE.on = true; BE.held = 0; BE.syllable = BE.force = 1; BE.apart = 0.9; BE.thump = 1; } bbStep(dt); sway = Math.max(sway, Math.abs(BB.spine[8].x)); burst = Math.max(burst, BB.burst.v); grip = Math.max(grip, BB.grip.v); if (t < 2.6) out = Math.max(out, ...BB.lost.map((l) => l.out)); }
  return { fps, sway: +sway.toFixed(3), light_out: +out.toFixed(3), grip: +grip.toFixed(3), burst: +burst.toFixed(3), run: +BB.run.toFixed(2), turned: +BB.turn.toFixed(2), light: +BB.core.toFixed(3) };
}, f)));
await b.close(); srv.close(); process.exit(0);
