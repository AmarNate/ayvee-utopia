/* ======================================================================
   AY-VEE · WHAT THE SONG DOES
   the moments the embodiments react to (α1.5, They Come Alive)

   CONTENTS
     · the moments: rise, slam, hush, back, sus, adlib, slide, still
     · the thread: marked, learned, recognised
     · this frame's values: worked out once a frame, read by every embodiment

   the moments the embodiments react to, read by the ears on every listen. each is 0 to 1.
     rise    the song climbs (a build or a riser): Bod-e braces and leans up
     slam    the drop after a build: she slams her walls, Gali cannonballs                    (a kick, fades)
     hush    the song stopped dead: she holds her breath                                       (held)
     back    the sound came back after a hush: she exhales into it                             (a kick, fades)
     sus     a hit followed by a note that rings on: her shell fades, comes back and echoes   (a kick, now and then)
     adlib   a short vocal ad lib over a quiet voice: Gali splashes back                       (a kick)
     slide   the bass slides or wobbles: Gali wobbles along, a beat late                       (a kick)
     still   the song turned slow and quiet: Gali goes glassy                                  (held)
     thread  the element he marked is playing: they soften, the woven line runs the room      (held)
   ====================================================================== */

const MO = { rise: 0, slam: 0, hush: 0, back: 0, sus: 0, adlib: 0, slide: 0, still: 0, thread: 0 };
window.MO = MO;
// what the moments remember between listens
const MOM = {
  loudS: 0, // how loud the song is right now (about a third of a second)
  loudL: 0, // how loud it has been lately (about four seconds)
  steps: [], // the loudness every tenth of a second, the last three seconds: is it climbing?
  stepAcc: 0,
  riseHeld: 0, // the highest the rise got in the last second and a half (a drop needs a build before it)
  slamCool: 0,
  hushed: 0, // seconds the hush has held
  lastHit: -9, // when the last hit landed, and how loud the middle was right then
  hitMid: 0,
  susCool: 10,
  midAvg: 0,
  voxQuiet: 0, // seconds the voice has stayed quiet (an ad lib needs a quiet voice before it)
  adlibCool: 0,
  lowBin: 0, // where the bass sits, bin by bin, for the slide
  lowWas: [],
  slideCool: 0,
  slowT: 0,
  clock: 0,
};
// one listen of the moments (dt: seconds since the last listen; raw: the four bands as heard)
function moments(dt, raw, binHz) {
  const M = MOM;
  M.clock += dt;
  const loud = arcNow;
  M.loudS += (loud - M.loudS) * (1 - Math.exp(-dt / 0.3));
  M.loudL += (loud - M.loudL) * (1 - Math.exp(-dt / 4));
  momentsRise(dt);
  momentsHush(dt);
  momentsSustain(dt);
  momentsAdlib(dt, raw);
  momentsSlide(dt, binHz);
  // slow and quiet: low on its own arc, and no bass pulse (or a slow one) for a while
  const slow = arc < 0.3 && (!pulseLive() || pulsePerMin < 70);
  M.slowT = slow ? M.slowT + dt : 0;
  MO.still += ((M.slowT > 4 ? 1 : 0) - MO.still) * (1 - Math.exp(-dt / (M.slowT > 4 ? 2 : 0.8)));
}
// the rise: the loudness climbs on most of the last twenty tenths of a second, and by enough to hear
function momentsRise(dt) {
  const M = MOM;
  M.stepAcc += dt;
  if (M.stepAcc >= 0.1) {
    M.stepAcc -= 0.1;
    M.steps.push(M.loudS);
    if (M.steps.length > 30) M.steps.shift();
  }
  let ups = 0;
  const s = M.steps,
    n = Math.min(20, s.length - 1);
  for (let i = s.length - n; i < s.length; i++) if (s[i] > s[i - 1]) ups++;
  const gain = n > 0 ? s[s.length - 1] - s[s.length - 1 - n] : 0;
  // not in a song's first six seconds: a song coming in from silence (and the ears settling on it) is not a build
  const want = arcWaited > 6 && n >= 15 && ups >= n * 0.7 && gain > 0.03 ? clamp(gain / 0.12, 0, 1) : 0;
  MO.rise += (want - MO.rise) * (1 - Math.exp(-dt / (want > MO.rise ? 0.5 : 0.35)));
  M.riseHeld = Math.max(MO.rise, M.riseHeld - dt / 1.5);
  M.slamCool -= dt;
}
// a beat landed (from onBeat): after a build, that beat is the drop
function momentsBeat(p) {
  const M = MOM;
  M.lastHit = M.clock;
  // a note that starts with the hit (well above what the middle has been doing), not a pad that was already there
  const mid = Math.max(band[1], band[2]);
  M.hitMid = p > 0.6 && mid > M.midAvg * 1.25 ? mid : 0;
  M.midAvg += (Math.max(band[1], band[2]) - M.midAvg) * 0.02;
  // after a build, or a jump well over the last few seconds (that one once the song's own level has settled: 12 s)
  const jump = arcWaited > 12 && M.loudS - M.loudL > 0.06;
  if (arcWaited > 6 && M.slamCool <= 0 && p > 0.6 && (M.riseHeld > 0.35 || jump)) {
    MO.slam = calm ? CALM.hit : 1;
    M.slamCool = 4;
    M.riseHeld = 0;
  }
}
// the hush: the song drops far under what it has been lately; when it comes back, the exhale
function momentsHush(dt) {
  const M = MOM;
  const quiet = M.loudL > 0.05 && M.loudS < M.loudL * 0.3;
  MO.hush += ((quiet ? 1 : 0) - MO.hush) * (1 - Math.exp(-dt / (quiet ? 0.15 : 0.25)));
  M.hushed = quiet ? M.hushed + dt : M.hushed;
  if (!quiet && M.hushed > 0.4 && M.loudS > M.loudL * 0.6) {
    MO.back = 1;
    M.hushed = 0;
  }
  if (!quiet && M.hushed > 0 && M.loudS > M.loudL * 0.6) M.hushed = 0;
}
/* the sustain: a strong hit that starts a note, and that note keeps ringing for most of half a second.
   a pad that was already there does not count. now and then only (twelve to twenty seconds apart, and a
   little luck), so it stays a moment. */
function momentsSustain(dt) {
  const M = MOM;
  M.susCool -= dt;
  const since = M.clock - M.lastHit;
  if (M.susCool > 0 || since < 0.4 || since > 0.5 || M.hitMid < 0.35) return;
  const mid = Math.max(band[1], band[2]);
  if (mid >= M.hitMid * 0.8 && Math.random() < 0.55) {
    MO.sus = 1;
    M.susCool = 12 + Math.random() * 8; // rare: it is a moment, not a habit
  } else M.susCool = 0.6;
  M.hitMid = 0;
}
// an ad lib: the voice jumps after staying quiet for a second and a half
function momentsAdlib(dt, raw) {
  const M = MOM;
  M.adlibCool -= dt;
  M.voxQuiet = band[2] < 0.35 ? M.voxQuiet + dt : 0;
  if (M.voxQuiet > 1.5 && raw[2] > bandAvg[2] * 1.45 && raw[2] > 0.06 && M.adlibCool <= 0) {
    MO.adlib = 1;
    M.adlibCool = 2.5;
    M.voxQuiet = 0;
  }
}
// the slide: the loudest bass bin walks two bins or more the same way within a third of a second
function momentsSlide(dt, binHz) {
  const M = MOM;
  M.slideCool -= dt;
  const a = Math.max(1, Math.floor(40 / binHz)),
    b = Math.ceil(160 / binHz);
  let best = a;
  for (let i = a; i <= b; i++) if (freq[i] > freq[best]) best = i;
  M.lowWas.push(freq[best] > 150 ? best : -1);
  if (M.lowWas.length > 28) M.lowWas.shift();
  const w = M.lowWas;
  if (M.slideCool > 0 || w.length < 28 || w[0] < 0 || w[w.length - 1] < 0 || band[0] < 0.3) return;
  const span = w[w.length - 1] - w[0];
  let steady = true;
  for (let i = 1; i < w.length; i++) if (w[i] < 0 || (w[i] - w[i - 1]) * span < 0) steady = false;
  if (steady && Math.abs(span) >= 2) {
    MO.slide = 1;
    M.slideCool = 1;
  }
}
// the kicks fade on the picture's clock: slam half a second, back under a second, sus 0.9 s, the rest quickly
function momentsFade(dt) {
  MO.slam = Math.max(0, MO.slam - dt / 1.1); // the drop: crumple, burst, settle (Bod-e)
  MO.back = Math.max(0, MO.back - dt / 0.8);
  MO.sus = Math.max(0, MO.sus - dt / 2.4); // the held note: she lets go, snaps back, it rings out
  MO.adlib = Math.max(0, MO.adlib - dt / 0.6);
  MO.slide = Math.max(0, MO.slide - dt / 0.6);
  if (!listening) {
    MO.rise *= fade120(0.9);
    MO.hush *= fade120(0.9);
    MO.still *= fade120(0.98);
    MO.thread *= fade120(0.98);
  }
}

/* ---- the thread (α1.5): the element woven through a song, marked by him, learned by Ay-Vee ----
   He holds the Thread button (or T) while his element plays. Ay-Vee listens through a finer ear than the
   four bands (an 8192-point read, note by note from E1 to C6) and keeps what stood out of the song while
   he held it: the six notes that rose most above the song's own recent sound. Every time those notes rise
   again by as much, the thread is playing. Saved in this browser per song, so a song stays known.
   Checked on 22hrs (2:05 to 2:10 held): the notes it keeps are the low G and its stack. */
const TH = {
  an: null,
  buf: null,
  note: [],
  avg: null,
  now: null,
  smooth: null,
  acc: 0,
  marking: false,
  held: [],
  since: 0,
  fp: null,
  key: '',
  on: false,
  minOn: 0,
  ready: false,
};
const TH_NOTES = [28, 84]; // MIDI E1 to C6
const TH_TOP = 6;
// the finer ear, hung off the main one (sound passes through an analyser unchanged)
function threadEar() {
  if (TH.an || !analyser) return;
  TH.an = actx.createAnalyser();
  TH.an.fftSize = 8192;
  TH.an.smoothingTimeConstant = 0.3;
  analyser.connect(TH.an);
  TH.buf = new Float32Array(TH.an.frequencyBinCount);
  const binHz = actx.sampleRate / TH.an.fftSize;
  for (let m = TH_NOTES[0]; m <= TH_NOTES[1]; m++) {
    const lo = 440 * Math.pow(2, (m - 0.5 - 69) / 12),
      hi = 440 * Math.pow(2, (m + 0.5 - 69) / 12);
    TH.note.push([Math.max(1, Math.floor(lo / binHz)), Math.max(Math.floor(lo / binHz) + 1, Math.ceil(hi / binHz))]);
  }
  const n = TH.note.length;
  TH.now = new Float32Array(n);
  TH.smooth = new Float32Array(n);
}
// the song that is on right now (null while the mic or a tab is heard, or nothing is loaded)
const songOn = () => (track && queue[qi]) || null;
// the name a thread is kept under: the song's name, or the tab, or the mic
function threadKey() {
  if (track && qi >= 0 && queue[qi]) return 'song:' + (queue[qi].name || '');
  return tabbing ? 'tab' : mic ? 'mic' : '';
}
const threadStore = () => kept('ayvee.threads', {});
// a new song: forget the song's recent sound, and look up whether he marked a thread in it
function threadNewSong() {
  TH.avg = null;
  TH.since = 0;
  TH.on = false;
  TH.key = threadKey();
  TH.fp = threadStore()[TH.key] || null;
  threadUI();
}
// one read of the finer ear, every twentieth of a second
function threadListen(dt) {
  threadEar();
  if (!TH.an) return;
  TH.acc += dt;
  if (TH.acc < 0.05) return;
  const step = TH.acc;
  TH.acc = 0;
  if (threadKey() !== TH.key) threadNewSong();
  TH.an.getFloatFrequencyData(TH.buf);
  const n = TH.note.length;
  if (!TH.avg) TH.avg = new Float32Array(n);
  TH.since += step;
  const kAvg = Math.max(1 - Math.exp(-step / 10), Math.min(1, step / Math.max(step, TH.since)));
  const kS = 1 - Math.exp(-step / 0.5);
  for (let j = 0; j < n; j++) {
    let v = -140;
    for (let b = TH.note[j][0]; b < TH.note[j][1]; b++) v = Math.max(v, TH.buf[b]);
    if (!isFinite(v)) v = -140;
    TH.avg[j] += (v - TH.avg[j]) * (TH.since <= step ? 1 : kAvg);
    TH.now[j] = v - TH.avg[j];
    TH.smooth[j] += (TH.now[j] - TH.smooth[j]) * kS;
  }
  if (TH.marking) TH.held.push(Float32Array.from(TH.now));
  threadMatch(step);
}
// how far the thread's notes stand out right now, against the rest, as a share of how far they stood out when marked
function threadScore(fp, v) {
  let a = 0,
    all = 0;
  for (const j of fp.notes) a += v[j];
  for (let j = 0; j < v.length; j++) all += v[j];
  return (a / fp.notes.length - all / v.length) / Math.max(1, fp.ref);
}
// is the thread playing? on above 0.6 of its marked strength, off under 0.35, and on for at least half a second
function threadMatch(step) {
  const fp = TH.fp;
  TH.minOn -= step;
  if (!fp || TH.marking) {
    if (!TH.marking) TH.on = false;
  } else if (fp.at && track) {
    /* α1.5 (23 Nov: the thread is about the moment that was marked): in a song file the thread is the stretch
       he marked, on every play. the same notes come back elsewhere in a song (22hrs: four more times), and by
       sound alone those can't be told from his moment, so the song's own clock decides. */
    const now = songTime();
    TH.on = now >= fp.at[0] && now <= fp.at[1];
  } else {
    // a tab or the mic has no song clock: the notes have to stand out as much, and in the same shape, as his mark
    const s = threadScore(fp, TH.smooth),
      shapeOk = !fp.v || threadShape(fp.v, TH.smooth) > 0.95;
    if (!TH.on && s > 0.6 && shapeOk && TH.since > 2) {
      TH.on = true;
      TH.minOn = 0.5;
    } else if (TH.on && (s < 0.35 || !shapeOk) && TH.minOn <= 0) TH.on = false;
  }
  MO.thread += ((TH.on || TH.marking ? 1 : 0) - MO.thread) * (1 - Math.exp(-step / (TH.on || TH.marking ? 0.4 : 0.9)));
  if ((TH.tick = (TH.tick | 0) + 1) % 4 === 0) threadUI();
}
// how alike two note profiles are, by their shape (1 the same, 0 unrelated)
function threadShape(a, b) {
  let ma = 0,
    mb = 0;
  for (let j = 0; j < a.length; j++) {
    ma += a[j] / a.length;
    mb += b[j] / a.length;
  }
  let ab = 0,
    aa = 0,
    bb = 0;
  for (let j = 0; j < a.length; j++) {
    ab += (a[j] - ma) * (b[j] - mb);
    aa += (a[j] - ma) ** 2;
    bb += (b[j] - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb + 1e-9);
}
// he holds Thread: Ay-Vee keeps what it hears until he lets go
function threadHold(on) {
  if (on) {
    if (TH.marking) return;
    if (!isListening() || !threadKey()) {
      say('Play a song first, then hold Thread while your element plays.', 3200);
      return;
    }
    TH.marking = true;
    TH.markT = performance.now();
    TH.markAt = songTime();
    TH.held = [];
    threadUI();
    return;
  }
  if (!TH.marking) return;
  TH.marking = false;
  threadLearn(TH.held, (performance.now() - TH.markT) / 1000);
  TH.held = [];
  threadUI();
}
// what he held becomes the thread: the six notes that stood out most, and how far they stood out
function threadLearn(held, secs) {
  if (secs < 0.6 || held.length < 4) {
    say('Hold it a little longer, for as long as your element plays.', 3000);
    return;
  }
  const n = held[0].length,
    mean = new Float32Array(n);
  for (const h of held) for (let j = 0; j < n; j++) mean[j] += h[j] / held.length;
  const order = Array.from(mean.keys()).sort((a, b) => mean[b] - mean[a]);
  const fp = { notes: order.slice(0, TH_TOP), ref: 1, v: Array.from(mean, (q) => +q.toFixed(2)) };
  if (track && TH.key.startsWith('song:')) fp.at = [+TH.markAt.toFixed(2), +songTime().toFixed(2)];
  fp.ref = Math.max(1, threadScore({ notes: fp.notes, ref: 1 }, mean));
  const all = threadStore();
  all[TH.key] = fp;
  let kept = true;
  try {
    localStorage.setItem('ayvee.threads', JSON.stringify(all));
  } catch {
    kept = false;
  }
  TH.fp = fp;
  const name = TH.key.startsWith('song:') ? cleanName(TH.key.slice(5)).t : TH.key === 'tab' ? 'this tab' : 'the mic';
  say(
    (fp.at
      ? 'Got your thread in ' + name + ', ' + fmtClock(fp.at[0]) + ' to ' + fmtClock(fp.at[1]) + '. Every time it plays, they will feel it.'
      : 'Got your thread in ' + name + '. When it comes back, they will feel it.') +
      (kept ? '' : ' This browser would not store it, so it is gone when you close the page.'),
    kept ? 4500 : 6500,
  );
}
// the Thread button: lit while it plays, marked while he holds, a small dot when a thread is known for this song
function threadUI() {
  const b = document.getElementById('threadBtn');
  if (!b) return;
  b.classList.toggle('live', TH.marking);
  b.classList.toggle('on', !TH.marking && TH.on);
  b.classList.toggle('known', !!TH.fp);
  b.firstElementChild.textContent = TH.marking ? 'Listening' : 'Thread';
}

// ---- this frame's values ----
// frame() works them out once, and every step of every embodiment reads them.
//   dt: seconds since the last frame.   listening: is it hearing anything.
//   Ii: the intensity, 0 to 1.   Ix: the same, allowed up to 1.6.
//   synth, highs: those two bands (or a stand-in made from Ii when nothing is playing).
//   speed: how fast her own clock (t) runs this frame.
let dt = 0,
  realDt = 0, // the same, before Calm slows her down
  listening = false,
  Ii = 0,
  Ix = 0,
  synth = 0,
  highs = 0,
  speed = 1;
