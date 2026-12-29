/* ======================================================================
   AY-VEE · BOD-E · WHAT SHE DANCES TO (α1.6 sketch)
   her own ears, finer than the four bands. on a loud song the bands sit at their ceiling and stop moving; these never do,
   because everything here is measured against the song's own last few seconds and nothing is cut off at the top.

   CONTENTS
     · the ear itself: the middle of the sound, and its sides
     · a reading held against its own recent range
     · the voice: it comes in, it holds, it stops, it fades. that is what she moves to, even when the note stays the same
     · the melody: how high it is singing, and whether a machine is holding the note
     · the beat: how far apart, and where in it we are, so she can land on it and not after it
   ====================================================================== */

const BE_LOW = 55, // the melody is looked for from G3
  BE_NOTES = 31, // to C#6
  BE_TICK = 0.01,
  BE_KEEP = 800; // eight seconds of hits, for finding the beat
const BE = {
  an: null,
  side: null, // what is not in the middle
  from: null,
  buf: null,
  sides: null,
  bass: 0, // 0..1, in its own range right now
  thump: 0, // jumps to 1 as the bass lands, and falls
  voice: 0,
  sung: 0, // the melody: -1 low, 0 in its middle, 1 high
  sure: 0, // how clearly there is one
  clear: 0, // the same, right this moment
  // the voice, as it is delivered
  syllable: 0, // jumps as it comes in (as much as it came in by), and falls
  came: 0, // how many times it has come in
  force: 0, // how hard, the last time
  held: 0, // how long it has been held since, in seconds
  gone: 0, // how long it has been silent
  stop: 0, // 1: it stopped, clean. she stops with it
  on: false,
  top: 0,
  low: 0,
  apart: 1, // seconds between the last two times it came in
  // the note a machine holds: a line with no bend in it, that gets from one note to the next in a square step
  wire: 0, // 0 a throat, 1 a machine
  steps: 0, // how many square steps so far
  leap: 0, // the last one, in piano keys, up or down
  fine: 0, // the note to a hundredth of a key
  bend: 40, // how much it has been bending, in hundredths of a key
  sat: 67, // the key it was sitting on
  bassR: { lo: -60, hi: -30 },
  voiceR: { lo: -60, hi: -30 },
  soft: 0,
  hit: 0,
  moved: 0,
  hop: false,
  note: 67,
  mid: 67,
  wide: 3,
  hits: new Float32Array(BE_KEEP),
  last: null, // the sound a moment ago
  at: 0,
  left: 0,
  think: 0,
  period: 0.5, // seconds from one beat to the next
  beats: 0, // how many beats have gone by, with the part of the one we are in
  steady: 0, // how sure the beat is, 0..1
};
/* how much just started, low to high: every place in the sound that got louder counts, by how many times louder it got. a hit
   shows here even when the song is as loud as it can be */
function beHitNow(bin) {
  const n = Math.min(BE.buf.length, Math.floor(8000 / bin));
  if (!BE.last) BE.last = new Float32Array(n).fill(-80);
  let s = 0;
  for (let i = 2; i < n; i++) {
    const v = Math.max(-80, BE.buf[i]);
    if (v > BE.last[i]) s += Math.min(20, v - BE.last[i]);
    BE.last[i] = v;
  }
  return s / n;
}
/* a singer stands in the middle of a mix and most of the rest is spread to the sides. so: one ear on everything, one on
   what differs between left and right, and what is left when the second is taken from the first is mostly the voice (and
   the bass). a sound with no sides loses nothing by it */
function beEar() {
  if (BE.from !== analyser) {
    const ear = () => {
      const a = actx.createAnalyser();
      a.fftSize = 4096;
      a.smoothingTimeConstant = 0;
      return a;
    };
    BE.an = ear();
    BE.side = ear();
    analyser.connect(BE.an);
    const split = actx.createChannelSplitter(2);
    analyser.connect(split);
    [0.5, -0.5].forEach((k, i) => {
      const g = actx.createGain();
      g.gain.value = k;
      split.connect(g, i);
      g.connect(BE.side);
    });
    BE.buf = new Float32Array(BE.an.frequencyBinCount);
    BE.sides = new Float32Array(BE.an.frequencyBinCount);
    BE.from = analyser;
    BE.last = null;
  }
  BE.an.getFloatFrequencyData(BE.buf);
  BE.side.getFloatFrequencyData(BE.sides);
  const bin = actx.sampleRate / BE.an.fftSize;
  BE.hit = beHitNow(bin);
  // from here on BE.buf is the middle alone, in decibels
  for (let i = 1; i < Math.min(BE.buf.length, 3400 / bin); i++) {
    const all = Math.pow(10, Math.max(-120, BE.buf[i]) / 10),
      out = Math.pow(10, Math.max(-120, BE.sides[i]) / 10);
    BE.buf[i] = 10 * Math.log10(Math.max(all - 1.4 * out, all * 0.01) + 1e-12);
  }
  return bin;
}
const beEase = (d, secs) => 1 - Math.exp(-d / secs);
// a reading against its own last few seconds: 0 the least of it, 1 the most. least: the smallest range that counts as moving
function beRange(r, v, d, least) {
  r.hi += (v - r.hi) * beEase(d, v > r.hi ? 0.03 : 3);
  r.lo += (v - r.lo) * beEase(d, v < r.lo ? 0.06 : 3);
  const mid = (r.hi + r.lo) / 2,
    half = Math.max(least, r.hi - r.lo) / 2;
  return clamp((v - mid) / (half * 2) + 0.5, 0, 1);
}
// how loud it is between two frequencies, in decibels
function beLoud(lo, hi, bin) {
  let s = 1e-10;
  for (let i = Math.max(1, Math.floor(lo / bin)); i <= Math.ceil(hi / bin); i++) s += Math.pow(10, Math.max(-120, BE.buf[i]) / 10);
  return 10 * Math.log10(s);
}
/* how the voice is delivered. v: how much of it there is, 0..1. coming in is a rise from the last quiet moment; a stop is a
   fall that takes no time; anything slower is a fade, and a fade does not freeze her, it lets her down */
function beVoice(v, d) {
  BE.soft += (v - BE.soft) * beEase(d, 0.012);
  const e = BE.soft;
  if (!BE.on) {
    BE.gone += d;
    BE.low = Math.min(BE.low + d * 0.12, e);
    // a drum is loud but has no note in it: only something that sings counts as the voice coming in
    if (e > BE.low + 0.17 && e > 0.24 && BE.clear > 0.25) {
      BE.on = true;
      BE.force = clamp((e - BE.low) * 1.5, 0.35, 1);
      BE.apart = Math.min(2, BE.held);
      Object.assign(BE, { syllable: BE.force, came: BE.came + 1, held: 0, gone: 0, stop: 0, top: e });
    } else if (BE.gone > 0.2 && e > 0.16 && e > BE.low - 0.05 && BE.clear > 0.5) {
      // it never left: a drum was only louder for a moment
      Object.assign(BE, { on: true, gone: 0, stop: 0, top: e });
    }
  } else {
    // still in: the top follows it up at once, and comes down slower than a stop does
    BE.top = Math.max(e, BE.top - d * 0.9);
    // less of it, and no note left in it: gone. a great deal less of it: gone too, whatever still rings behind it
    if ((e < BE.top - 0.13 && BE.clear < 0.3) || e < BE.top - 0.27 || e < 0.1) {
      BE.on = false;
      BE.low = e;
      if (e < BE.top - 0.13) BE.stop = clamp((BE.top - e) * 3, 0.4, 1);
    }
  }
}
/* the note that stands out most, with its own overtones counted in, and a pull toward the note before it: a melody moves in
   steps more than in leaps */
function beMelody(bin, d) {
  const loud = (m) => {
    const f = (440 * Math.pow(2, (m - 69) / 12)) / bin,
      i = Math.floor(f);
    return Math.max(-95, lerp(BE.buf[i], BE.buf[i + 1], f - i), BE.buf[Math.round(f)]);
  };
  let best = -1e9,
    at = BE.note,
    all = 0;
  for (let n = 0; n < BE_NOTES; n++) {
    const m = BE_LOW + n,
      own = loud(m) + 0.55 * loud(m + 12) + 0.3 * loud(m + 19),
      s = own - 0.55 * Math.min(12, Math.abs(m - BE.note));
    all += own / BE_NOTES;
    if (s > best) {
      best = s;
      at = m;
    }
  }
  const clear = clamp((best - all - 12) / 22, 0, 1);
  BE.clear = clear;
  BE.sure += (clear - BE.sure) * beEase(d, 0.12);
  BE.note += (at - BE.note) * beEase(d, 0.035);
  BE.mid += (BE.note - BE.mid) * beEase(d, 3);
  BE.wide += (Math.abs(BE.note - BE.mid) - BE.wide) * beEase(d, 4);
  const v = clamp((BE.note - BE.mid) / (1.5 * BE.wide + 1.2), -1, 1) * clamp(BE.sure * 1.6, 0, 1);
  BE.sung += (v - BE.sung) * beEase(d, 0.05);
  beWire(at, bin, d);
}
/* is a machine holding this note? a throat bends a note all the time, by a tenth of a key and more; tuned hard, it sits still
   to within a few hundredths, and goes to the next one without passing through what is between them */
function beWire(at, bin, d) {
  // its strongest overtone shows the bend best: read where that peak truly is, between the steps the ear hears in
  let top = -200,
    cents = BE.fine;
  for (let k = 1; k <= 4; k++) {
    const f = (440 * Math.pow(2, (at - 69) / 12) * k) / bin;
    let i = Math.round(f);
    for (let j = Math.floor(f * 0.972); j <= Math.ceil(f * 1.029); j++) if (BE.buf[j] > BE.buf[i]) i = j;
    const a = BE.buf[i - 1],
      b = BE.buf[i],
      c = BE.buf[i + 1];
    if (b <= top || b < a || b < c) continue;
    top = b;
    cents = 1200 * Math.log2(((i + (0.5 * (a - c)) / (a - 2 * b + c || 1)) * bin) / k / 440) + 6900;
  }
  const off = Math.abs(cents - BE.fine);
  if (off > 65) {
    // it is somewhere else already
    BE.fine = cents;
    BE.moved = 0;
    BE.hop = true;
  } else {
    BE.moved += d;
    BE.fine += (cents - BE.fine) * beEase(d, 0.06);
    BE.bend += (off - BE.bend) * beEase(d, 0.07);
    const sat = Math.round(BE.fine / 100);
    if (BE.moved > 0.04) {
      // it left one key and sat down on another with nothing in between
      if (sat !== BE.sat && BE.hop && BE.on && Math.abs(sat - BE.sat) < 8 && BE.bend < 18) {
        BE.steps++;
        BE.leap = sat - BE.sat;
      }
      BE.sat = sat;
      BE.hop = false;
    }
  }
  // in the middle of a step there is nothing to read: what it was a moment ago still holds
  if (BE.on && BE.moved < 0.05) return;
  const is = BE.on ? clamp((19 - BE.bend) / 9, 0, 1) * clamp(BE.sure * 1.5 - 0.35, 0, 1) : 0;
  BE.wire += (is - BE.wire) * beEase(d, is > BE.wire ? 0.045 : 0.1);
}

/* ---- the beat ----
   the last eight seconds of hits are laid over themselves at every distance a beat can have; the distance where they fall
   on each other is the beat. then: where in it are we? */
function beHit(j) {
  return BE.hits[(((BE.at - 1 - j) % BE_KEEP) + BE_KEEP) % BE_KEEP];
}
function beFindBeat() {
  let mean = 0;
  for (const v of BE.hits) mean += v / BE_KEEP;
  const flat = new Float32Array(BE_KEEP);
  let self = 1e-6;
  for (let j = 0; j < BE_KEEP; j++) {
    flat[j] = beHit(j) - mean;
    self += flat[j] * flat[j];
  }
  const same = (lag) => {
    let s = 0;
    for (let j = 0; j + lag < BE_KEEP; j++) s += flat[j] * flat[j + lag];
    return s / self / (1 - lag / BE_KEEP);
  };
  let best = -1,
    lag = 50;
  for (let l = 38; l <= 88; l++) {
    // a beat sits best around 110 a minute; one already found is not given up lightly
    const like = Math.exp(-Math.pow(Math.log2(l / 54) / 0.75, 2)),
      kept = Math.abs(l * BE_TICK - BE.period) < 0.025 ? 1.15 : 1,
      s = (same(l) + 0.6 * same(l * 2) + 0.4 * same(l * 4)) * like * kept;
    if (s > best) {
      best = s;
      lag = l;
    }
  }
  BE.steady += (clamp(best * 1.3, 0, 1) - BE.steady) * 0.35;
  BE.period += (lag * BE_TICK - BE.period) * (Math.abs(lag * BE_TICK - BE.period) > 0.04 ? 0.6 : 0.2);
  // where the hits line up: how long ago the last beat was
  let most = -1e9,
    ago = 0;
  const step = BE.period / BE_TICK;
  for (let p = 0; p < step; p++) {
    let s = 0;
    for (let k = 0; k < 9; k++) {
      const j = Math.round(p + k * step);
      if (j < BE_KEEP - 1) s += (beHit(j) + 0.5 * (beHit(Math.max(0, j - 1)) + beHit(j + 1))) * Math.pow(0.86, k);
    }
    if (s > most) {
      most = s;
      ago = p;
    }
  }
  const off = ago / step - (BE.beats - Math.floor(BE.beats));
  BE.beats += (off - Math.round(off)) * (BE.steady > 0.3 ? 0.3 : 0.12);
}
// what only passes with time, once a frame: how far into the beat, how long since. d: real seconds
function beClock(d) {
  BE.thump *= Math.exp(-d * 8);
  BE.syllable *= Math.exp(-d * 6);
  BE.stop *= Math.exp(-d * 2.2);
  BE.held += d;
  BE.beats += d / BE.period;
  if (listening) return;
  // nothing playing: she sways to herself
  BE.steady += (0 - BE.steady) * beEase(d, 0.8);
  for (const k of ['bass', 'voice', 'sung', 'sure', 'wire']) BE[k] += (0 - BE[k]) * beEase(d, 0.3);
}
/* one listen. it goes with Ay-Vee's own ears (analyse), about eighty times a second whatever the screen manages: on a slow
   machine she drops frames, never a word */
function beListen(d) {
  const bin = beEar(),
    low = beLoud(35, 130, bin),
    mid = beLoud(220, 3000, bin),
    b = beRange(BE.bassR, low, d, 7),
    v = beRange(BE.voiceR, mid, d, 9);
  if (b > BE.bass + 0.3) BE.thump = Math.max(BE.thump, b);
  BE.bass += (b - BE.bass) * beEase(d, b > BE.bass ? 0.018 : 0.09);
  BE.voice += (v - BE.voice) * beEase(d, v > BE.voice ? 0.03 : 0.12);
  beMelody(bin, d);
  beVoice(v, d);
  const n = Math.floor((BE.left + d) / BE_TICK);
  BE.left += d - n * BE_TICK;
  for (let i = 0; i < n; i++) {
    BE.hits[BE.at] = BE.hit / Math.max(1, n);
    BE.at = (BE.at + 1) % BE_KEEP;
  }
  BE.think += d;
  if (BE.think > 0.25) {
    BE.think = 0;
    beFindBeat();
  }
}
