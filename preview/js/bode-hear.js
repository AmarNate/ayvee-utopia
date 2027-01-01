/* ======================================================================
   AY-VEE · BOD-E · WHAT LANDS IN HER (α1.6 sketch)
   the hits, the quiet things at the back, and the line that holds. bode-ears.js hears how the song goes; this hears what
   happens in it, the moment it happens. all of it is measured against the song's own last few seconds, so a soft sound in a
   quiet place counts as much as a loud one in a loud place.

   CONTENTS
     · five bands, each with its own floor and its own top
     · one listen: what just started, band by band
     · a kick, a clap, a note, a quiet hit
     · the held line: one clear high note that stays where it is while everything else comes and goes
     · how wide the sound stands (its echo)
   ====================================================================== */

const BH_BANDS = [
    [30, 150], // the kick
    [180, 500],
    [500, 1300],
    [1300, 3500],
    [3500, 10000],
  ],
  BH_LINE = [1800, 7200], // where a held line is looked for: its overtones stand clear of the voice there
  BH_KEYS = 13, // and which note it can be, from A4 up
  BH_FROM = 69;
const BH = {
  quick: null, // an ear of its own for what lands: a short one, so she knows within a fiftieth of a second
  from: null,
  buf: null,
  now: null, // the sound, squeezed so that quiet things show
  was: null, // a moment ago
  wasWas: null,
  // base, top, most: how it usually is, its top just now, its hardest lately. now: this instant. a, b: the last two, told
  // between its base and its top. hard: how hard for this song. lately, since: its last hit, and how long ago. cool, rest: waits
  band: BH_BANDS.map(() => ({ base: 0, top: 0.05, most: 0.05, now: 0, a: 0, b: 0, hard: 0, lately: 0, since: 0, cool: 0, rest: 0 })),
  fine: null, // the same sound, heard finely
  stays: null, // how far each place stands out from what is round it, and stays
  held: 0, // 0..1: the line sounds
  key: 0, // which note
  on: false,
  sure: 0, // how clear it is right now
  lost: 0, // seconds since it was clear
  next: 0, // the note it may be going to, and for how long
  same: 0,
  plucks: 0, // how many times it has changed
  wide: 0,
  wideR: { lo: 0, hi: 0.4 },
  // what just happened, for her to take: each is [what, how hard, which band or note, when]
  out: [],
  kicks: 0,
  claps: 0,
};
function bhReady(fine) {
  if (BH.from !== analyser) {
    BH.quick = actx.createAnalyser();
    BH.quick.fftSize = 1024;
    BH.quick.smoothingTimeConstant = 0;
    analyser.connect(BH.quick);
    BH.from = analyser;
    BH.buf = new Float32Array(BH.quick.frequencyBinCount);
    for (const k of ['now', 'was', 'wasWas']) BH[k] = new Float32Array(BH.buf.length);
  }
  if (BH.fine && BH.fine.length === fine) return;
  BH.fine = new Float32Array(fine);
  BH.stays = new Float32Array(fine);
}
const bhSqueeze = (db) => Math.log1p(70 * Math.pow(10, Math.max(-120, db) / 20));
// what just started in each band, and is this the top of it? (a hit is known one listen after its top: a hundredth of a second)
function bhRises(bin, d) {
  return BH_BANDS.map(([lo, hi], k) => {
    const a = Math.max(1, Math.round(lo / bin)),
      b = Math.max(a + 2, Math.min(BH.now.length, Math.round(hi / bin))),
      q = BH.band[k];
    let s = 0;
    for (let i = a; i < b; i++) s += Math.max(0, BH.now[i] - BH.wasWas[i]);
    s /= Math.max(1, b - a);
    q.base += (s - q.base) * beEase(d, 1.6);
    q.top = Math.max(s, q.top + (q.base - q.top) * beEase(d, 3.5));
    q.most = Math.max(s, q.most * Math.exp(-d / 40)); // and the hardest it has been lately
    q.now = s;
    const y = clamp((s - q.base) / (q.top - q.base + 0.02), 0, 1),
      peak = q.b > q.a && q.b >= y ? q.b : 0;
    q.a = q.b;
    q.b = y;
    q.cool -= d;
    q.rest -= d;
    return peak;
  });
}
function bhSay(what, hard, which) {
  if (BH.out.length > 23) BH.out.shift();
  BH.out.push([what, hard, which, performance.now()]);
}
/* which of them are hits that push her (a kick, a clap), and which only touch her light (a note, a quiet hit). a kick is the
   low end and the place just over it at the same moment, and hard for this song; a bass line moves the low end alone. a clap
   is the very top, hard, with the place under it */
function bhKick(y) {
  const [low, over] = BH.band,
    next = over.lately;
  return y[0] > 0.5 && next > 0.45 && y[0] + next > 1.3 && low.hard > 0.33 && over.hard > 0.26 ? (y[0] + next) / 2 : 0;
}
function bhClap(y) {
  const [, , , under, top] = BH.band,
    next = under.lately;
  return y[4] > 0.6 && next > 0.3 && top.hard > 0.58 ? y[4] : 0;
}
function bhHits(y, d) {
  const B = BH.band;
  for (const q of B) {
    q.hard = Math.max(q.now / q.most, q.hard * Math.exp(-d / 0.094));
    // the click of a kick comes up to a twentieth of a second before its weight
    q.since = q.b >= q.lately ? 0 : q.since + d;
    if (q.since === 0 || q.since > 0.055) q.lately = q.b;
  }
  const kick = bhKick(y),
    clap = bhClap(y);
  if (kick && B[0].cool <= 0) {
    B[0].cool = 0.24;
    BH.kicks++;
    bhSay('kick', clamp(0.2 + 0.9 * kick * Math.min(1, B[0].hard + 0.1), 0.5, 1.1), 0);
  } else if (y[0] > 0.6 && B[0].cool <= 0 && B[0].rest <= 0) {
    B[0].rest = 0.2;
    bhSay('soft', 0.6 * y[0], 0);
  }
  if (clap && B[4].cool <= 0) {
    B[3].cool = B[4].cool = 0.24;
    BH.claps++;
    bhSay('clap', clamp(0.35 + 0.65 * clap, 0.4, 1), 4);
  }
  const note = Math.max(y[1], y[2]);
  if (note > 0.5 && B[1].cool <= 0) {
    B[1].cool = B[2].cool = 0.12;
    bhSay('note', note, Math.round(BE.note) % 10);
  }
  for (let k = 1; k < 5; k++) {
    if (y[k] < 0.22 || B[k].cool > 0) continue;
    B[k].cool = 0.11;
    bhSay('soft', y[k], k - 1);
  }
}
/* the held line. a place counts when it stands well over its neighbours and keeps standing there: a fifth of a second of
   it at least. then: which note has the most such places among its overtones? */
function bhStays(bin, d) {
  const a = Math.round(BH_LINE[0] / bin) - 2,
    b = Math.round(BH_LINE[1] / bin) + 2,
    N = BH.fine,
    up = beEase(d, 0.16),
    down = beEase(d, 0.05);
  let round = 0;
  for (let i = a - 9; i <= a + 9; i++) round += N[i];
  for (let i = a; i < b; i++) {
    const near = (round - N[i - 1] - N[i] - N[i + 1]) / 16,
      v = clamp(((Math.max(N[i - 1], N[i], N[i + 1]) + 1e-4) / (near + 1e-4) - 2.2) / 4, 0, 1);
    BH.stays[i] += (v - BH.stays[i]) * (v > BH.stays[i] ? up : down);
    round += N[i + 10] - N[i - 9];
  }
}
function bhLine(bin, d) {
  bhStays(bin, d);
  let best = 0,
    key = BH.key,
    all = 0;
  for (let k = 0; k < BH_KEYS; k++) {
    const f = 440 * Math.pow(2, (BH_FROM + k - 69) / 12);
    let s = 0,
      n = 0;
    for (let h = Math.ceil(BH_LINE[0] / f); h * f < BH_LINE[1]; h++) {
      s += BH.stays[Math.round((h * f) / bin)];
      n++;
    }
    s /= n;
    all += s / BH_KEYS;
    if (s > best) {
      best = s;
      key = k;
    }
  }
  const sure = clamp(best - all * 0.6, 0, 1);
  BH.sure = sure;
  if (sure > 0.3) BH.on = true;
  // everything at once can cover it for a moment: it is given half a second before it counts as gone
  BH.lost = sure < 0.13 ? BH.lost + d : 0;
  if (BH.lost > 0.5) BH.on = false;
  if (BH.on && sure > 0.24) {
    BH.same = key === BH.next ? BH.same + d : 0;
    BH.next = key;
    if (BH.same > 0.09 && (key !== BH.key || BH.held < 0.05)) {
      BH.key = key;
      BH.plucks++;
    }
  }
  const to = BH.on ? clamp(0.45 + sure * 1.1, 0, 1) : 0;
  BH.held += (to - BH.held) * beEase(d, to > BH.held ? 0.09 : 0.42);
}
// how much of the sound stands to the sides: a room round the song, an echo that hangs on
function bhWide(bin, d) {
  let all = 1e-9,
    out = 0;
  for (let i = Math.round(300 / bin); i < 3000 / bin; i += 2) {
    all += Math.pow(10, Math.max(-120, BE.buf[i]) / 10);
    out += Math.pow(10, Math.max(-120, BE.sides[i]) / 10);
  }
  const v = beRange(BH.wideR, Math.sqrt(out / all), d, 0.2);
  BH.wide += (v - BH.wide) * beEase(d, v > BH.wide ? 0.04 : 0.25);
}
// another song: nothing of the last one counts any more (arcReset, ears.js)
function bhForget() {
  for (const q of BH.band) q.top = q.most = 0.05;
  BH.out.length = 0;
}
// one listen. it goes with her other ears, before they take the sides out of the sound
function bdHear(bin, d) {
  const n = Math.ceil((BH_LINE[1] + 200) / bin) + 12;
  bhReady(n);
  [BH.wasWas, BH.was, BH.now] = [BH.was, BH.now, BH.wasWas];
  BH.quick.getFloatFrequencyData(BH.buf);
  for (let i = 0; i < BH.buf.length; i++) BH.now[i] = bhSqueeze(BH.buf[i]);
  for (let i = Math.floor(BH_LINE[0] / bin) - 14; i < n; i++) BH.fine[i] = bhSqueeze(BE.buf[i]);
  bhHits(bhRises(actx.sampleRate / BH.quick.fftSize, d), d);
  bhLine(bin, d);
  bhWide(bin, d);
}
