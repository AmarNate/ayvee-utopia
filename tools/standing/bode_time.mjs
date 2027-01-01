// Bod-e does the same in the same time at 30, 60, 120 and 144 frames a second
import { startBrowser, startServer, open } from '../lib.mjs';
const b = await startBrowser(), srv = await startServer(new URL('../../preview/index.html', import.meta.url).pathname), rows = [];
for (const fps of [30, 60, 120, 144]) {
  const p = await open(b, srv.url + '/build.html', { size: { width: 320, height: 180 }, proven: true, init: () => { window.__byHand = true; } });
  rows.push(await p.evaluate((fps) => {
    document.querySelector('#shapes [data-shape=bode]').click(); window.__pass(300); paused = true;
    // the same start, the same luck, the same song: three kicks, a clap, a held note; then she lets go
    Math.random = () => 0.37; RIG.at = null; RIG.mem.length = 0; RIG.clock = RIG.ring = RIG.busy = 0; RIG.elbow = [null, null]; RIG.chains = [null, null, null, null]; RIG.kicks = RIG.claps = 0;
    for (const q of [RIG.hips, RIG.turned, RIG.back, RIG.head, ...RIG.arms, RIG.chest, RIG.place, RIG.face, RIG.voice, RIG.bass, RIG.open]) { q.v.fill(0); q.d.fill(0); q.push.fill(0); } RIG.arm.v = PATHS.hug.slice(); RIG.arm.d.fill(0);
    Object.assign(DANCE, { beat: 0, free: 0, gather: 0, since: 0, path: 'hug', rested: 0, loud: 0.6, calm: 0.2, alive: 1, face: 0, x: 0, z: 0, spin: null, spun: 0, way: 'throw', wayFor: 0, carry: {} }); DANCE.out.on = false;
    Object.assign(LT, { t: 0, due: 0 }); SP.here.fill(0); SP.held.fill(0);
    listening = true; for (const k in MO) MO[k] = 0; ff.on = false; Ii = 0.8; synth = 0.8; BE.steady = 0; BE.voice = 0.5; BE.bass = 0.5; BH.held = 0; BH.out.length = 0;
    const out = { fps }, n = (v) => v.map((q) => +q.toFixed(2)), d = 1 / fps;
    for (let i = 1; i <= Math.round(9 * fps); i++) {
      const t = i / fps, was = (i - 1) / fps, at = (s) => was < s && t >= s - 1e-9;
      for (const s of [0.5, 1, 1.5]) if (at(s)) BH.out.push(['kick', 1, 0, performance.now()]); if (at(1.25)) BH.out.push(['clap', 1, 0, performance.now()]);
      BH.held = t > 2 && t < 4 ? 1 : 0;
      if (at(5)) { DANCE.rested = 99; arcWaited = 99; MO.slam = 1; } MO.slam = Math.max(0, MO.slam - d / 1.1); dt = realDt = d; bodeMoves(d);
      if (at(1.75)) Object.assign(out, { heart: n(RIG.at.heart), head: n(RIG.at.head), hand: n(RIG.at.arm[0][9]) });
      if (at(3.5)) Object.assign(out, { thread: +seam.a.toFixed(2), long: +seam.long.toFixed(2), hair: n([...HAIR[3].at.slice(33)]) });
      if (at(8)) { let r = 0, k = 0, tail = 0; for (let m = 0; m < SP_ALL; m++) if (SP.here[m]) { r += Math.hypot(SP.x[m], SP.y[m], SP.z[m]); k++; tail += SP.held[m]; } Object.assign(out, { free: +DANCE.free.toFixed(2), light_out: +(r / k).toFixed(2), tails: +(tail / k).toFixed(1) }); }
    }
    return out;
  }, fps));
  await p.close();
}
for (const r of rows) console.log(JSON.stringify(r));
const far = (k) => Math.max(...rows.map((r) => Math.hypot(...[].concat(r[k]).map((v, i) => v - [].concat(rows[2][k])[i]))));
const ok = far('heart') < 0.06 && far('head') < 0.09 && far('hand') < 0.12 && far('thread') < 0.05 && far('light_out') < 0.35 && far('free') < 0.03 && far('tails') < 2;
console.log(ok ? 'PASS' : 'FAIL', 'the same at 30, 60, 120 and 144', ['heart', 'head', 'hand', 'thread', 'hair', 'light_out', 'tails'].map((k) => k + ' ' + far(k).toFixed(3)).join(', '));
await b.close(); srv.close(); process.exit(0);
