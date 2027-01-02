// what is only Pelvy's: that he is in the room. by the stepped clock, a minute of him in every room, with luck that is the same every time
//   node pelvy_lines.mjs
import { startBrowser, startServer, open } from '../lib.mjs';
const b = await startBrowser(), srv = await startServer(new URL('../../index.html', import.meta.url).pathname);
let bad = 0;
const say = (n, ok, g = '') => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', n, typeof g === 'string' ? g : JSON.stringify(g)); };
const errs = [];
const page = async (who, flat) => {
  const p = await open(b, srv.url + '/build.html', { size: { width: 960, height: 540 }, proven: true, init: flat ? () => {} : () => { window.__byHand = true; } });
  await p.evaluate((who) => {
    document.querySelector(`#shapes [data-shape=${who}]`).click();
    window.__pass(1200);
    paused = true; // from here on only these checks move him
    window.__stands = cardStands(shape);
    window.__one = () => { clk += 1 / 60; if (window.__stands) PV.card = clk; pelvyMove(1 / 60); };
    window.__luck = (n) => { Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    /* s seconds of him at so many frames a second: a hit every half second, an Echo thrown every three. her own clock stands still, so he is
       the only one who moves */
    window.__live = (s, fps, each, o = {}) => {
      __luck(o.luck || 5);
      Object.assign(PV, { seated: '', idea: null, loop: 0, hit: 0, got: 0, hopT: 1, punched: 0, moteAcc: 0, held: -1, charge: 0, in: 0 });
      you.charges = o.charges || 0; you.echo = 40; you.caught = 0; ff.on = false; listening = true; sub = 0.3; vox = 0.2; Ii = 0.6; punch = 0;
      const d = 1 / fps, got = { thrown: 0 }, n = Math.round(s * fps);
      for (let i = 1; i <= n; i++) {
        const t = i * d, at = (e) => Math.floor(t / e + 1e-9) > Math.floor((t - d) / e + 1e-9);
        clk += d; dt = realDt = d; if (window.__stands) PV.card = clk;
        if (!o.still && at(0.5)) punch = 0.9;
        if (!o.still && at(3)) { PV.lastThrow = -9; pelvyThrow(0.8); got.thrown++; }
        pelvyMove(d);
        punch *= Math.exp(-d * 7);
        each && each(t, pelvyAt(), d);
      }
      got.caught = you.caught;
      return got;
    };
  }, who);
  errs.push(p.errs);
  return p;
};
for (const who of ['bode', 'tyde', 'cyn', 'hinge']) {
  const p = await page(who);
  const r = await p.evaluate(() => {
    const room = pelvyRoom(), o = { out: 0, n: 0, in: 0, low: 9, ahead: 0, behind: 0, big: 0, small: 9, went: 0, top: 0, straight: 0 };
    let was = null;
    Object.assign(o, __live(60, 60, (t, q, d) => {
      const [x1, y1] = room.window(q), k = PV.eyeAt / (PV.eyeAt - q[2]), side = Math.hypot(q[0] - PV.host[0], q[2] - PV.host[2]);
      o.n++;
      if (x1 < 0 || x1 > W || y1 < H * 0.02 || y1 > H) o.out++;
      if (side < room.body * 0.6) o.in++;
      o.low = Math.min(o.low, q[1] - PV.floor); o.big = Math.max(o.big, k); o.small = Math.min(o.small, k);
      if (q[2] < PV.host[2] - 0.3) o.behind++; if (q[2] > PV.host[2] + 0.3) o.ahead++;
      if (was) { const v = pvFar(q, was) / d; o.went += v * d; o.top = Math.max(o.top, v); }
      was = q.slice();
    }));
    for (const k of ['out', 'in', 'behind', 'ahead']) o[k] = +((100 * o[k]) / o.n).toFixed(1);
    for (const k of ['low', 'big', 'small', 'went', 'top']) o[k] = +o[k].toFixed(2);
    delete o.n; delete o.straight;
    return o;
  });
  const flat = who === 'hinge';
  say(who + ': he has Echoes', r.caught >= r.thrown * 0.75, r.caught + ' of ' + r.thrown);
  say(who + ': he stays where you can see him', r.out < 3, r.out + ' % of the time outside');
  say(who + ': he does not fly through her, nor into the floor', r.in < 4 && r.low > 0, { in_her: r.in + ' %', over_the_floor: r.low });
  say(who + (flat ? ': nothing hides him, so he stays in front' : ': he goes behind her and in front of her'), flat ? r.behind === 0 : r.behind > 12 && r.ahead > 12, { behind: r.behind, in_front: r.ahead });
  say(who + ': near he is big, far he is small', r.big / r.small > (flat ? 1.25 : 1.8), { big: r.big, small: r.small, went: r.went, fastest: r.top });
  const same = [];
  for (const fps of [30, 60, 120, 144]) {
    same.push(await p.evaluate((fps) => {
      const o = { fps, at: [], went: 0 }; let was = null;
      __live(12, fps, (t, q) => { if (was) o.went += pvFar(q, was); was = q.slice(); for (const s of [2, 4, 6]) if (Math.abs(t - s) < 1e-6) o.at.push(...q.map((v) => +v.toFixed(2))); }, { still: true });
      o.went = +o.went.toFixed(2); return o;
    }, fps));
  }
  const off = Math.max(...same.map((s) => Math.max(...s.at.map((v, i) => Math.abs(v - same[2].at[i])))));
  say(who + ': the same way at 30, 60, 120 and 144', off < 0.12 && Math.max(...same.map((s) => Math.abs(s.went / same[2].went - 1))) < 0.05, { apart: +off.toFixed(3), went: same.map((s) => s.went) });
  await p.close();
}
{
  const p = await page('bode');
  const r = await p.evaluate(() => {
    const o = {}, k = PV_ROOMS.bode.k, J = RIG.at;
    DANCE.free = 0; hidesNow();
    const seenAt = (z, dx = 0) => { see(J.waist[0] + dx, J.waist[1], J.waist[2] + z); return +behindHer(2).toFixed(2); };
    Object.assign(o, { behind: seenAt(-0.9), front: seenAt(0.9), beside: seenAt(-0.9, 1.1), k: +k.toFixed(2) });
    // three stacks: how far he gets in a second, and that his rings are lit
    __live(8, 60, null, { charges: 3 });
    o.lit = PV.held; o.fill = +PV.fill.toFixed(2);
    // a ring is won: it opens wide and comes home
    __live(3, 60, null, { charges: 1, still: true }); earn(60); __one();
    o.won = [PV.held, +PV.ring[1].toFixed(2), +PV.ring[0].toFixed(2), +PV.loop.toFixed(2)];
    for (let i = 0; i < 90; i++) { __one(); } o.home = [PV.ring[1], PV.loop];
    // calm: no hop and no loop
    calm = true; let top = 0, was = null; __live(8, 60, (t, q) => { if (was) top = Math.max(top, pvFar(q, was) * 60); was = q.slice(); }, { charges: 3 }); o.calm = [+top.toFixed(2), PV.loop];
    calm = false; top = 0; was = null; __live(8, 60, (t, q) => { if (was) top = Math.max(top, pvFar(q, was) * 60); was = q.slice(); }, { charges: 3 }); o.wild = +top.toFixed(2);
    // a Focus: into her heart, and he stays there
    you.charges = 3; focusFire(true); for (let i = 0; i < 90; i++) { ff.t += 1 / 60; __one(); }
    hidesNow(); see(...RIG.at.heart); o.shows = +behindHer(2).toFixed(2); o.heart = +pvFar(PV.p, PV.host).toFixed(3); o.gives = PV.held; ff.on = false; for (let i = 0; i < 90; i++) { __one(); } o.after = [PV.held, +pvFar(PV.p, PV.host).toFixed(2)];
    // what drawing him costs here
    LY.pelvy = true; STROKES.n = GLOWS.n = 0; const t0 = performance.now(); window.__real = 0; pelvyDraw(); o.strokes = STROKES.n; o.glows = GLOWS.n;
    LY.pelvy = false; paused = false; window.__pass(200); o.off = [PV.motes.length, PV.chase.length];
    return o;
  });
  say('behind her he is hidden, in front of her and beside her he is not', r.behind < 0.3 && r.front === 1 && r.beside === 1, [r.behind, r.front, r.beside]);
  say('three stacks are three lit rings, and he is full', r.lit === 3 && r.fill > 0.9, [r.lit, r.fill]);
  say('a ring that is won opens, comes home, and he loops for it', r.won[0] === 2 && r.won[1] < 0.1 && r.won[2] === 1 && r.won[3] > 0.8 && r.home[0] === 1 && r.home[1] === 0, r);
  say('calm light: no hops, no loops', r.calm[0] < r.wild * 0.75 && r.calm[1] === 0, { calm: r.calm[0], else: r.wild });
  say('a Focus: into her heart, and he stays; after it he comes out, empty', r.heart < 0.08 && r.shows > 0.95 && r.gives === 3 && r.after[0] === 0 && r.after[1] > 0.5, [r.heart, r.shows, r.gives, r.after]);
  say('he is drawn in few strokes', r.strokes < 420 && r.glows < 14, [r.strokes, r.glows]);
  say('his layer off: nothing of him is left', r.off[0] === 0 && r.off[1] === 0, r.off);
  await p.close();
}
{
  const p = await page('bode', true);
  const r = await p.evaluate(() => { paused = false; window.__pass(2000); const d = ex.getImageData(0, 0, ec.width, ec.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return { room: pelvyRoom() === PV_ROOMS.flat, n }; });
  say('no card: the flat room has him, on his own layer', r.room && r.n > 200, r);
  await p.close();
}
{
  // the phone: a narrow window, and Bod-e's eye goes round her as it really does
  const p = await open(b, srv.url + '/build.html', { size: { width: 402, height: 874 }, where: 'phone', proven: true, init: () => { window.__byHand = true; } });
  const r = await p.evaluate(() => {
    document.querySelector('#shapes [data-shape=bode]').click(); window.__pass(1200); paused = true; let out = 0, n = 0, far = 0; listening = true;
    let s = 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60 * 60; i++) { clk += 1 / 60; LT.t += 1 / 60; PV.card = clk; eyeSet(1 / 60); if (i % 180 === 0) { PV.lastThrow = -9; pelvyThrow(0.8); } pelvyMove(1 / 60); const [x1] = pelvyRoom().window(pelvyAt()); n++; if (x1 < 0 || x1 > W) { out++; far = Math.max(far, x1 < 0 ? -x1 : x1 - W); } }
    return { out: +((100 * out) / n).toFixed(1), far: Math.round(far) };
  });
  say('on the phone he stays where you can see him', r.out < 3, r);
  await p.close();
}
say('no page error', errs.flat().length === 0, errs.flat().slice(0, 3));
console.log(bad ? bad + ' FAIL' : 'all pass');
await b.close(); srv.close(); process.exit(0);
