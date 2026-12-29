/* ======================================================================
   AY-VEE · AUDIO STATE AND THE ANALYSER
   what it hears

   CONTENTS
     · what is playing, and the queue's list
     · the bass pulse: the measured beat
     · Auto: the song's own arc
     · one listen (analyse): the four bands, the hits, the voice, the highs
     · earsStart: listening, apart from the frames
   ====================================================================== */

// audio state
let mic = false,
  tabbing = false,
  track = false,
  actx = null,
  analyser = null,
  freq = null,
  trackSrc = null,
  gain = null;
const queue = [];
let qi = -1;
let repeat = 0; // 0 off, 1 all, 2 one
const audio = new Audio();
audio.preload = 'auto';
let objUrl = null;
let sens = 1.4;
// true while it is hearing something: the mic, a shared tab, or a song that is playing
function isListening() {
  return mic || tabbing || (track && !audio.paused);
}

// bands: bass, synths, voice, highs. each read between its own floor (the quiet it sits on)
// and its own ceiling (the loudest recent moment, ~1s memory): a quiet verse re-scales
// instead of living in the chorus's shadow. sensitivity is the knee above the floor.
const band = [0, 0, 0, 0],
  bandAvg = [0, 0, 0, 0];
let sub = 0,
  subF = 0.02,
  subC = 0.12,
  fGlow = 0;
/* how much of what it hears is the note F, against the other eleven notes (F3 up to F7) */
function fRead(binHz) {
  let tot = 0,
    fe = 0;
  for (let pc = 0; pc < 12; pc++) {
    let e = 0;
    for (let oc = 3; oc <= 7; oc++) {
      const f = 440 * Math.pow(2, (pc - 9) / 12 + (oc - 4));
      const b = Math.round(f / binHz);
      if (b < freq.length) e += freq[b];
    }
    tot += e;
    if (pc === 5) fe = e;
  }
  const share = tot > 60 ? fe / (tot / 12) : 0;
  fGlow += ((share > 1.75 ? 1 : 0) - fGlow) * (share > 1.75 ? 0.25 : 0.04);
}
const floorB = [0.02, 0.02, 0.02, 0.02],
  ceilB = [0.12, 0.12, 0.12, 0.12],
  lvl = [0, 0, 0, 0];
const BAND_GAIN = 1.4; // the old default sensitivity, kept as a constant so nothing downstream moves

// the bass pulse: onsets in the low band on their own, their spacing, and how that spacing reads
const lowHist = [];
let prevLow = 0,
  lowCool = 0;
const onsets = [];
let pulsePeriod = 0,
  pulseAt = -1e9,
  pulsePerMin = 0,
  pulseBpm = 0,
  pulseRead = '';
// record what it hears
let rec = null,
  liveClock = 0;
// where we are in the song, in seconds (or how long it has been listening, for the mic and a tab)
function songTime() {
  return track && audio.src && !isNaN(audio.currentTime) ? audio.currentTime : liveClock;
}
// works out the bass pulse from the gaps between the last bass hits
function pulseUpdate() {
  const k = onsets.slice(-16);
  if (k.length < 5) return;
  const d = [];
  for (let i = 1; i < k.length; i++) {
    const g = k[i] - k[i - 1];
    if (g >= 0.12 && g <= 2.0) d.push(g);
  }
  if (d.length < 4) return;
  d.sort((a, b) => a - b);
  const p = d[d.length >> 1];
  pulsePeriod = pulsePeriod ? pulsePeriod + (p - pulsePeriod) * 0.5 : p;
  pulsePerMin = 60 / pulsePeriod;
  // read the pulse as a subdivision of a beat that sits in a human tempo window
  if (pulsePerMin > 260) {
    pulseRead = 'sixteenths';
    pulseBpm = pulsePerMin / 4;
  } else if (pulsePerMin > 130) {
    pulseRead = 'eighths';
    pulseBpm = pulsePerMin / 2;
  } else if (pulsePerMin >= 65) {
    pulseRead = 'quarters';
    pulseBpm = pulsePerMin;
  } else {
    pulseRead = 'halves';
    pulseBpm = pulsePerMin * 2;
  }
}
// true while there is a bass pulse to follow (a bass hit in the last 2.5 seconds)
function pulseLive() {
  return pulsePeriod > 0 && performance.now() / 1000 - pulseAt < 2.5;
}
let beatCool = 0,
  voxCool = 0,
  punch = 0,
  vox = 0,
  level = 0;
let prevBins = null;
const fluxHist = [];
let prevFlux = 0;

// how loud the sound is between two frequencies (lo and hi, in Hz), 0 to 1
function avgBand(lo, hi, binHz) {
  const n = freq.length;
  const a = Math.max(1, Math.floor(lo / binHz));
  let b = Math.min(n - 1, Math.ceil(hi / binHz));
  if (b <= a) b = a + 1;
  let s = 0;
  for (let i = a; i < b; i++) s += freq[i];
  return s / ((b - a) * 255);
}

/* α1.3.2 · Auto follows the song's own arc.
   Before, Auto added up the four bands, and each band is read between its own floor and its own ceiling,
   so every part of a song read full: Auto sat in Chorus from the first second to the last.
   Now it holds how loud the song truly is right now (arcNow) against the loudest the song has been (arcTop).
   At the top of its own range the song is in its chorus; a tenth under it, in its verse.
   It only knows the song so far, so the verses before the first big chorus still read high. */
const arcAvg = [0, 0, 0, 0];
let arcNow = 0,
  arcTop = AV.AUTO.open,
  arc = 0,
  arcFresh = 0,
  arcWaited = 0, // seconds this song has played
  arcFound = false, // has this song reached its own top yet
  arcClock = performance.now(); // the arc keeps real time itself: the ears' own step is capped, and a busy machine would slow the arc down
// a new source: the arc starts over. a file starts from the usual top of a finished song;
// the mic and a tab have no usual level, so for their first second the top is simply what they hear.
function arcReset(fromFile) {
  for (let i = 0; i < 4; i++) arcAvg[i] = 0;
  arcNow = 0;
  arc = 0;
  arcTop = fromFile ? AV.AUTO.open : 0;
  arcFresh = fromFile ? 0 : 1;
  arcWaited = 0;
  arcFound = false;
  arcClock = performance.now();
}
// one listen of the arc. returns where the intensity should head.
function autoArc(raw, earsDt) {
  const A = AV.AUTO;
  // real seconds since the last listen (a long gap, a tab left in the background, counts as half a second at most)
  const clockNow = performance.now(),
    dt = earsDt > 0 ? clamp((clockNow - arcClock) / 1000, 0, 0.5) : 0;
  arcClock = clockNow;
  const k = 1 - Math.exp(-dt / A.listen);
  arcNow = 0;
  for (let i = 0; i < 4; i++) {
    arcAvg[i] += (raw[i] - arcAvg[i]) * k;
    arcNow += arcAvg[i] * A.weights[i];
  }
  if (arcFresh > 0) {
    arcFresh -= dt;
    arcTop = Math.max(arcTop, arcNow);
  }
  // a quiet song (a voice and a guitar, say) never comes near where the top starts: after a while the top comes to it
  arcWaited += dt;
  const letGo = !arcFound && arcWaited > A.patience ? A.hurry : A.letGo;
  arcTop += (arcNow - arcTop) * (1 - Math.exp(-dt / (arcNow > arcTop ? A.rise : letGo)));
  const want = clamp(1 - (arcTop - arcNow - A.slack) / A.span, 0, 1);
  if (want > 0.9) arcFound = true;
  arc += (want - arc) * (1 - Math.exp(-dt / (want > arc ? A.up : A.down)));
  // the four bands still decide how much is going on at all: near silence stays quiet whatever the arc says
  const busy = clamp((band[0] * 0.25 + band[1] * 0.32 + band[2] * 0.28 + band[3] * 0.15) * 1.35, 0, 1.8);
  return (A.verse + A.reach * arc) * Math.min(1, busy / 1.2);
}

// the ears: one listen. reads the sound, updates the four bands, the bass pulse, and sets off whatever a beat sets off.
function analyse(dt) {
  if (!analyser) return;
  analyser.getByteFrequencyData(freq);
  const binHz = actx.sampleRate / 2 / freq.length;
  // the four bands, read between the frequencies the db names (AV.BANDS)
  const raw = AV.BANDS.map((b) => avgBand(b[0], b[1], binHz));
  hearPelvyBand(binHz);
  fRead(binHz);
  const rise = hearRise(binHz);
  const beat = hearBeat(rise.flux);
  hearBassOnset(rise.low, dt);
  const sum = hearBands(raw);
  if (!(track && audio.src)) liveClock += dt;
  recStep();
  level += (sum / 4 - level) * 0.2;
  targetI = autoArc(raw, dt);
  beatCool -= dt;
  voxCool -= dt;
  if (beat.isPeak && beatCool <= 0) onBeat(rise.flux, beat.thresh);
  onVoice(raw);
  onHighs(raw);
  /* α1.5: what the song is doing (the moments), and the finer ear that listens for his thread */
  moments(dt, raw, binHz);
  threadListen(dt);
  if (shape === 'bode' && cardStands('bode')) beListen(dt); // Bod-e's own, for her dance
}
// Pelvy's band: 20-60 Hz, the part you feel. its own floor and ceiling, like the four.
function hearPelvyBand(binHz) {
  const r = avgBand(AV.PELVY.band[0], AV.PELVY.band[1], binHz);
  subF += (r - subF) * (r < subF ? 0.05 : 0.0008);
  subC += (r - subC) * (r > subC ? 0.6 : 0.01);
  if (subC < subF + 0.03) subC = subF + 0.03;
  const v = clamp((r - subF - (subC - subF) * 0.25) / Math.max(0.02, (subC - subF) * 0.75), 0, 1);
  sub += (v - sub) * (v > sub ? 0.4 : 0.08);
}
// how much louder the sound just got, bin by bin: in the low end (30-180 Hz) and in the middle (150-2500 Hz)
function hearRise(binHz) {
  if (!prevBins || prevBins.length !== freq.length) prevBins = new Float32Array(freq.length);
  let fk = 0,
    fs = 0;
  const kA = Math.max(1, Math.floor(30 / binHz)),
    kB = Math.floor(180 / binHz),
    sA = Math.floor(150 / binHz),
    sB = Math.floor(2500 / binHz);
  for (let i = kA; i < sB; i++) {
    const d = freq[i] - prevBins[i];
    if (d > 0) {
      if (i < kB) fk += d;
      if (i >= sA) fs += d;
    }
    prevBins[i] = freq[i];
  }
  fk /= (kB - kA) * 255;
  fs /= (sB - sA) * 255;
  return { low: fk, flux: fk * 1.0 + fs * 0.55 };
}
// is this a beat? the rise is held against its own recent history (about the last 43 listens)
function hearBeat(flux) {
  fluxHist.push(flux);
  if (fluxHist.length > 43) fluxHist.shift();
  const sorted = fluxHist.slice().sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)] || 0;
  let mean = 0;
  for (const f of fluxHist) mean += f;
  mean /= fluxHist.length || 1;
  const thresh = Math.max(0.006, med * 1.6 + mean * 0.4) / Math.max(0.6, sens * 0.8);
  const isPeak = flux > thresh && flux >= prevFlux && fluxHist.length > 10;
  prevFlux = flux;
  return { isPeak: isPeak, thresh: thresh };
}
// the bass on its own: onsets in 30-180 Hz, their own adaptive threshold
function hearBassOnset(fk, dt) {
  lowHist.push(fk);
  if (lowHist.length > 43) lowHist.shift();
  const ls = lowHist.slice().sort((a, b) => a - b);
  const lmed = ls[ls.length >> 1] || 0;
  let lmean = 0;
  for (const f of lowHist) lmean += f;
  lmean /= lowHist.length || 1;
  const lthresh = Math.max(0.004, lmed * 1.5 + lmean * 0.4) / Math.max(0.6, sens * 0.8);
  lowCool -= dt;
  if (fk > lthresh && fk >= prevLow && lowHist.length > 10 && lowCool <= 0) {
    lowCool = 0.11;
    const tn = performance.now() / 1000;
    onsets.push(tn);
    if (onsets.length > 24) onsets.shift();
    pulseAt = tn;
    pulseUpdate();
    if (rec) rec.onsets.push(+songTime().toFixed(3));
  }
  prevLow = fk;
}
// each of the four bands, read against its own floor and ceiling. returns the four raw readings added up.
function hearBands(raw) {
  let sum = 0;
  const gate = lerp(0.4, 0.03, clamp((sens - 0.5) / 2, 0, 1)); // sensitivity: the knee above the floor
  for (let i = 0; i < 4; i++) {
    // floor: follows the quiet down quickly, climbs very slowly (the silence a layer sits on, not its held notes)
    floorB[i] += (raw[i] - floorB[i]) * (raw[i] < floorB[i] ? 0.05 : 0.0006);
    // ceiling: jumps to the loudest moment, lets go in about a second so a quiet section re-scales
    ceilB[i] += (raw[i] - ceilB[i]) * (raw[i] > ceilB[i] ? 0.6 : 0.01);
    if (ceilB[i] < floorB[i] + 0.03) ceilB[i] = floorB[i] + 0.03;
    if (floorB[i] > ceilB[i] - 0.03) floorB[i] = ceilB[i] - 0.03;
    const knee = floorB[i] + (ceilB[i] - floorB[i]) * gate;
    lvl[i] = Math.pow(clamp((raw[i] - knee) / Math.max(0.02, ceilB[i] - knee), 0, 1), 0.7);
    const nrm = lvl[i] * BAND_GAIN;
    band[i] += (nrm - band[i]) * (nrm > band[i] ? (calm ? 0.03 : 0.5) : calm ? 0.015 : 0.12);
    bandAvg[i] += (raw[i] - bandAvg[i]) * 0.05;
    sum += raw[i];
  }
  return sum;
}
// a beat landed: the punch, and what each embodiment does with it
function onBeat(flux, thresh) {
  beatCool = 0.15;
  const full = clamp(((flux - thresh) / (thresh + 0.02)) * 0.6 + 0.35, 0.3, 1); // how hard the song hit
  momentsBeat(full);
  if (full > 0.5) pelvyThrow(full); // in Calm too: Echoes are worth catching there as well
  const p = full * (calm ? CALM.hit : 1); // what it does to the light
  punch = Math.max(punch, p);
  if (shape === 'hinge' && HZ.s) {
    for (const sl of HZ.s) {
      if (sl.band === 0) hzKick(sl, (0.5 + p * 1.5) * (0.3 + clamp(I, 0, 1) * 0.7));
      else if (sl.band === 1 && band[1] > 0.5) hzKick(sl, 0.6 + p * 1.2);
    }
  }
  if (shape === 'cyn') {
    cynCrack(p);
    wrenCinders(Math.round(4 + p * 8), 0.5 + p * 0.5);
    if (I > 0.9 && p > 0.65) wrenWildfire(p);
  }
  if (shape === 'tyde' && cardStands('tyde')) {
    // she hears the hit herself (gbListen)
  } else if (shape === 'tyde') {
    galiSwell(0.5 + p * 1.2);
    if (I > 0.8 && p > 0.6 && Math.random() < 0.5) galiSplash(0.2 + Math.random() * 0.6, 0.55 + Math.random() * 0.35, p);
  } else {
    const q = P[Math.floor(Math.random() * P.length)];
    burst(q.sx, q.sy, Math.floor(cshift + Math.random() * 3) % COLS.length, 0.7 + p * 1.0);
  }
}
// the voice jumped above its own average: the swell (and Hingez's voice hinges)
function onVoice(raw) {
  if (raw[2] > bandAvg[2] * 1.2 && raw[2] > 0.08 && voxCool <= 0) {
    voxCool = 0.12;
    vox = Math.max(vox, clamp((raw[2] - bandAvg[2]) * 4 * BAND_GAIN, 0.2, 1) * (calm ? CALM.hit : 1));
    if (shape === 'hinge' && HZ.s) {
      for (const sl of HZ.s) {
        if (sl.band === 2) hzKick(sl, 0.8 + vox * 1.6);
      }
    }
  }
}
// the highs jumped: now and then, Hingez's top hinges
function onHighs(raw) {
  if (shape === 'hinge' && HZ.s && raw[3] > bandAvg[3] * 1.35 && raw[3] > 0.05 && Math.random() < 0.3) {
    for (const sl of HZ.s) {
      if (sl.band === 3) hzKick(sl, 1 + band[3] * 2);
    }
  }
}

/* α1.1: the ears run on their own clock, ~80 times a second, whatever the screen manages.
   on a slow machine the picture drops frames, the bass pulse no longer does. */
let anaLast = performance.now();
// starts the ears' own clock
function earsStart() {
  setInterval(() => {
    const n = performance.now(),
      d = Math.min(0.05, (n - anaLast) / 1000);
    anaLast = n;
    if (paused || !analyser) return;
    if (isListening()) analyse(d);
  }, 12);
}
