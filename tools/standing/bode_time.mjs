// Bod-e does the same in the same time at 30, 60, 120 and 144 frames a second
import { startBrowser, startServer, open } from '../lib.mjs';
const b = await startBrowser(), srv = await startServer(new URL('../../preview/index.html', import.meta.url).pathname);
const p = await open(b, srv.url + '/build.html', { size: { width: 320, height: 180 }, proven: true, init: () => { window.__byHand = true; } });
for (const f of [30, 60, 120, 144]) console.log(JSON.stringify(await p.evaluate((fps) => {
  let s = 5; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (const [k, v] of [['wind', 1.5], ['band', 0.6], ['crown', 0.06], ['lean', 0], ['hip', 0.12], ['hop', 0]]) Object.assign(BB[k], { v, s: 0 });
  Object.assign(BB, { t: 0, turn: 0, press: 0, side: 1, core: 0.6, was: { slam: 0, punch: 0 } }); BB.sparks.length = 0;
  dt = 1 / fps; synth = 0.5; highs = 0; Ii = 0.6; vox = 0; punch = 0; MO.slam = MO.rise = MO.hush = 0; ff.on = false;
  let hop = 0, open_ = 0, shut = 0, n = 0;
  for (let i = 1; i <= 6 * fps; i++) { const t = i / fps, w = (i - 1) / fps; punch *= Math.exp(-7 * dt); MO.slam = Math.max(0, MO.slam - dt / 1.1); for (const h of [0.5, 1.1, 1.7]) if (w < h && t >= h) punch = 0.9; MO.rise = t > 2.2 && t < 3.6 ? 1 : 0; if (w < 3.6 && t >= 3.6) MO.slam = 1; bbStep(dt); hop = Math.max(hop, BB.hop.v); open_ = Math.max(open_, BB.crown.v); shut = Math.max(shut, BB.band.v); n = Math.max(n, BB.sparks.length); }
  return { fps, hop: +hop.toFixed(3), shuts_to: +shut.toFixed(3), opens_to: +open_.toFixed(3), turned: +BB.turn.toFixed(2), light: +BB.core.toFixed(3), most_sparks: n };
}, f)));
await b.close(); srv.close(); process.exit(0);
