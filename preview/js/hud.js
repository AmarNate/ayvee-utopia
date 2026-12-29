/* ======================================================================
   AY-VEE · THE HUD
   what every control does

   CONTENTS
     · the message bubble, the meter's word, the numbers
     · Immerse; taps on the stage
     · the layers; the title; the sliders
     · slide-away
     · Thread, and the keys
     · Calm; repeat, play; picking an embodiment; the Hingez note
     · the cards: guide, what's new; the panels
   ====================================================================== */

const mB = [0, 1, 2, 3].map((i) => document.getElementById('m' + i)),
  msg = document.getElementById('msg');
// the message bubble: shows a line for a few seconds
function say(s, ms) {
  msg.textContent = s;
  document.getElementById('msgHeard').textContent = s; // α1.5.2: the same words, for a screen reader (AV9)
  msg.style.display = 'block';
  clearTimeout(say.t);
  say.t = setTimeout(() => (msg.style.display = 'none'), ms || 3200);
}
let readTick = 0;
const readEl = document.getElementById('read');
// seconds as m:ss.s
function fmtT(s) {
  s = Math.max(0, s);
  const m = Math.floor(s / 60),
    r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
}
// the word beside the meter: MIC, TAB, LIVE, PAUSED or IDLE
function meterState(listening) {
  const el = document.getElementById('meterState');
  const st = listening ? (mic ? 'MIC' : tabbing ? 'TAB' : 'LIVE') : track && audio.src ? 'PAUSED' : 'IDLE';
  if (el.textContent !== st) {
    el.textContent = st;
    el.classList.toggle('live', listening);
  }
}
// the numbers: what it hears, as text (only while the Lab has them switched on)
function readout() {
  if (readEl.classList.contains('hide')) return;
  const on = pulseLive();
  readEl.innerHTML =
    '<b>' +
    fmtT(songTime()) +
    '</b>  <span class="l0">bass ' +
    lvl[0].toFixed(2) +
    '</span>  <span class="l1">syn ' +
    lvl[1].toFixed(2) +
    '</span>  <span class="l2">voice ' +
    lvl[2].toFixed(2) +
    '</span>  <span class="l3">highs ' +
    lvl[3].toFixed(2) +
    '</span>' +
    '<br>' +
    (on
      ? 'bass pulse <b>' +
        Math.round(pulsePerMin) +
        '</b>/min <i>&middot;</i> read as <b>' +
        pulseRead +
        '</b> at <b>' +
        Math.round(pulseBpm) +
        '</b> <i>&middot; ' +
        pulsePeriod.toFixed(2) +
        's</i>'
      : '<i>bass pulse: listening&hellip;</i>') +
    '<span class="frm"> <i class="dot">&middot;</i> <i>frame</i> <b>' +
    Math.round(fps) +
    '</b> <i>fps</i>' +
    (cardStands(shape)
      ? ' <i>&middot; guard</i> <b>' + ['full', '82% as fine', '68% as fine', '55% as fine'][GOV.q] + '</b>'
      : shape === 'bode'
        ? ' <i>&middot; guard</i> <b>' + GOV_NAME[GOV.q] + '</b>'
        : '') +
    '</span>' +
    (rec
      ? '<br><span class="rec"><i class="rec-dot"></i> recording</span> <i>' +
        rec.parts.reduce((s, q) => s + q.low.length, 0) +
        ' steps &middot; ' +
        rec.parts.reduce((s, q) => s + q.onsets.length, 0) +
        ' onsets &middot; ' +
        rec.parts.reduce((s, q) => s + q.markers.length, 0) +
        ' marks</i>'
      : '');
}

// Immerse: the dark around the edges of the stage
function immersionVignette() {
  if (!immersed) return;
  x.globalCompositeOperation = 'source-over';
  const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.62)');
  x.fillStyle = vg;
  x.fillRect(0, 0, W, H);
}
// Immerse on or off: fullscreen, no HUD, and the screen kept awake where the browser allows it
async function immerse(on) {
  immersed = on;
  document.body.classList.toggle('immersed', on);
  hud(!on);
  try {
    if (on && !document.fullscreenElement) await document.documentElement.requestFullscreen();
    else if (!on && document.fullscreenElement) await document.exitFullscreen();
  } catch {}
  if (on && !immersed) {
    // he was out again before the browser answered: the window goes back too
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    return;
  }
  if (on) {
    if ('wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        say('Immersed. Screen will stay awake. Esc or I to come back.', 3000);
      } catch {
        say('Immersed. (Screen lock needs a secure page - the PC may still sleep.) Esc or I to come back.', 4500);
      }
    } else say("Immersed. (This browser can't hold the screen awake.) Esc or I to come back.", 4000);
  } else {
    if (wakeLock) {
      try {
        await wakeLock.release();
      } catch {}
      wakeLock = null;
    }
  }
}
document.getElementById('immerseBtn').addEventListener('click', () => immerse(!immersed));
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && immersed) immerse(false);
});
document.addEventListener('visibilitychange', async () => {
  if (immersed && document.visibilityState === 'visible' && 'wakeLock' in navigator) {
    try {
      wakeLock = await navigator.wakeLock.request('screen');
    } catch {}
  }
});

c.addEventListener('pointerdown', (e) => {
  if (paused) return;
  trickleEarn(0.5);
  if (shape === 'bode' && cardStands('bode')) {
    bbPoke((e.clientX - cx) / R, (cy - e.clientY) / R);
    return;
  }
  if (shape === 'tyde' && cardStands('tyde')) {
    gbPoke((e.clientX - cx) / R, (cy - e.clientY) / R);
    return;
  }
  if (shape === 'tyde') {
    const u = clamp((e.clientX - W / 2) / (W * lerp(0.55, 1.35, 0.8)) + 0.5, 0, 1);
    const v = clamp(Math.sqrt(Math.max(0, (e.clientY - H * 0.36) / (H * 0.62))), 0.3, 1);
    galiSplash(u, v, 0.9);
    return;
  }
  if (shape === 'hinge') {
    hzTap(e.clientX, e.clientY);
    return;
  }
  if (shape === 'cyn') {
    const u = e.clientX / W,
      vy = e.clientY / H;
    const z = clamp((vy - 0.4) / 0.48, 0.15, 1);
    const px = clamp((u - 0.5) / lerp(0.55, 1.3, z) + 0.5, 0, 1);
    const py = clamp((H * 0.4 + z * z * H * 0.48 - e.clientY) / (H * 0.42 * lerp(0.35, 1, z)), 0.02, 0.9);
    cyn.goto = { x: px, y: py, z: z, t: 2.5 };
    return;
  }
  punch = Math.max(punch, 0.9);
  vox = Math.max(vox, 0.5);
  burst(e.clientX, e.clientY, Math.floor(Math.random() * COLS.length));
  if (I > 0.6)
    setTimeout(
      () => burst(e.clientX + (Math.random() - 0.5) * 60, e.clientY + (Math.random() - 0.5) * 60, Math.floor(Math.random() * COLS.length)),
      140,
    );
});

function buildLayers() {
  const set = (LYSETS[shape] || []).concat([['pelvy', 'Pelvy\u2019s echo']]);
  const who = document.getElementById('layersTitle');
  who.dataset.shape = shape;
  who.innerHTML = '<i></i>' + ((AV.EMB.find((q) => q.id === shape) || {}).name || shape);
  document.getElementById('layerList').innerHTML = set
    .map(
      ([k, n]) =>
        '<label class="ly' +
        (LY[k] ? '' : ' off') +
        '"><input type="checkbox" data-ly="' +
        k +
        '"' +
        (LY[k] ? ' checked' : '') +
        '> ' +
        n +
        '</label>',
    )
    .join('');
  document.querySelectorAll('#layerList input').forEach((cb) =>
    cb.addEventListener('change', () => {
      LY[cb.dataset.ly] = cb.checked;
      cb.parentNode.classList.toggle('off', !cb.checked);
      layersLit();
    }),
  );
  layersLit();
}
// α1.3.1: the count at the top of Layers: how many of this embodiment's layers are lit
function layersLit() {
  const all = document.querySelectorAll('#layerList input');
  const lit = document.querySelectorAll('#layerList input:checked');
  document.getElementById('layersLit').innerHTML = '<b>' + lit.length + '</b>/' + all.length + ' lit';
}
buildLayers();
// α1.3.1: the title's second line: the version and who is on the stage
function titleLine() {
  const nm = (AV.EMB.find((q) => q.id === shape) || {}).name || shape;
  document.getElementById('titleSub').textContent = AV.version + ' \u00b7 ' + nm.toUpperCase();
  document.getElementById('layersBtn').textContent = 'Layers of ' + nm;
  document.body.dataset.shape = shape;
}
titleLine();
/* α1.3.1: the sliders are drawn (a recessed track, a lamp fill, a machined knob). the fill has to be told
   how far the knob is; the 7px keeps the end of the fill under the middle of the knob. */
function sliderFill(el) {
  const k = (el.value - el.min) / (el.max - el.min);
  el.style.setProperty('--fill', 'calc(7px + (100% - 14px) * ' + k.toFixed(3) + ')');
}
document.querySelectorAll('input[type="range"]').forEach((el) => {
  el.addEventListener('input', () => sliderFill(el));
  sliderFill(el);
});
function hud(on) {
  document.body.classList.toggle('hud-off', !on);
  if (on) hudMotion(0, true);
}
/* α1.3: slide-away. every plate has a small arrow; it slides the plate off to its edge and leaves a small tab
   there that slides it back. remembered in this browser only. on the phone: the title, the meter and the row
   of embodiments (the dock stays, it holds everything else). */
const SLIDE_PC = [
  ['title', 'l'],
  ['meter', 'r'],
  ['rail', 'l'],
  ['track', 'b'],
  ['transport', 'b'],
  ['pelvy', 'b'],
  ['tools', 'b'],
];
const SLIDE_RIDES = {}; // a pane that slides with another (none on this layout)
const SLIDE_PH = [
  ['title', 'l'],
  ['meter', 'r'],
  ['rail', 'l'],
];
const ARW = { l: ['left', 'right'], r: ['right', 'left'], b: ['down', 'up'] };
const slid = kept('ayvee.slid', []);
const slideList = () => (window.matchMedia('(min-width:960px) and (min-aspect-ratio:5/4)').matches ? SLIDE_PC : SLIDE_PH);
function slideRect(el) {
  el.classList.add('measuring');
  const t = el.style.transform;
  el.style.transform = 'none';
  const r = el.getBoundingClientRect();
  el.style.transform = t;
  void el.offsetWidth;
  el.classList.remove('measuring');
  return r;
}
function slideApply() {
  const L = slideList();
  for (const [id, edge] of SLIDE_PC) {
    const el = document.getElementById(id);
    if (!el) continue;
    const on = slid.includes(id) && L.some((q) => q[0] === id);
    el.classList.toggle('slid', on);
    el.classList.toggle('to-' + edge, on);
    for (const rid of SLIDE_RIDES[id] || []) {
      const r = document.getElementById(rid);
      r.classList.toggle('slid', on);
      r.classList.toggle('to-' + edge, on);
    }
  }
  document.querySelectorAll('.slideTab').forEach((t) => t.remove());
  for (const [id, edge] of L) {
    if (!slid.includes(id)) continue;
    const el = document.getElementById(id);
    if (!el) continue;
    const r = slideRect(el);
    const tb = document.createElement('button');
    tb.className = 'slideTab e-' + edge;
    tb.innerHTML = icon(ARW[edge][1]);
    tb.setAttribute('aria-label', 'Bring it back');
    tb.dataset.slide = id;
    if (edge === 'b') tb.style.left = Math.round(clamp(r.left + r.width / 2 - 23, 4, innerWidth - 50)) + 'px';
    else tb.style.top = Math.round(clamp(r.top + r.height / 2 - 23, 4, innerHeight - 50)) + 'px';
    tb.addEventListener('click', () => slideSet(id, false));
    document.body.appendChild(tb);
  }
}
function slideSet(id, on) {
  const k = slid.indexOf(id);
  if (on && k < 0) slid.push(id);
  if (!on && k >= 0) slid.splice(k, 1);
  const el = document.getElementById(id);
  if (el) {
    el.classList.toggle('unslid', !on);
  }
  try {
    localStorage.setItem('ayvee.slid', JSON.stringify(slid));
  } catch {}
  slideApply();
}
for (const [id, edge] of SLIDE_PC) {
  const el = document.getElementById(id);
  if (!el) continue;
  const bt = document.createElement('button');
  bt.className = 'slideBtn at-' + (edge === 'r' ? 'l' : 'r');
  bt.innerHTML = icon(ARW[edge][0]);
  bt.title = 'Slide it away';
  bt.setAttribute('aria-label', 'Slide it away');
  bt.addEventListener('click', (e) => {
    e.stopPropagation();
    slideSet(id, true);
  });
  el.appendChild(bt);
}
window.addEventListener('resize', () => {
  clearTimeout(slideApply.t);
  slideApply.t = setTimeout(slideApply, 120);
});
slideApply();
/* α1.5.2: the HUD tab, H and Esc all leave Immerse whole (the tab and H used to bring the HUD back and leave the
   window fullscreen and the screen held awake, AV13) */
const hudBack = () => (immersed ? immerse(false) : hud(true));
const hudTabEl = document.getElementById('hudTab');
hudTabEl.addEventListener('click', hudBack);
hudTabEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  e.stopPropagation();
  hudBack();
});
/* α1.5 · Thread: hold the button or T while his element plays; let go, and Ay-Vee keeps it */
const threadBtnEl = document.getElementById('threadBtn');
threadBtnEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  threadHold(true);
});
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) threadBtnEl.addEventListener(ev, () => threadHold(false));
window.addEventListener('keyup', (e) => {
  if (e.key === 't' || e.key === 'T') threadHold(false);
});
window.addEventListener('blur', () => threadHold(false)); // α1.5.2: Alt+Tab with T held left it listening (AV20)
// is he moving with the keyboard or with a hand? the last of the two decides
let byKeys = true;
window.addEventListener('pointerdown', () => (byKeys = false), true);
window.addEventListener('keydown', (e) => e.key === 'Tab' && (byKeys = true), true);
window.addEventListener('keydown', (e) => {
  const tn = (e.target && e.target.tagName) || '',
    ty = (e.target && e.target.type) || '';
  if (
    (tn === 'INPUT' && /^(text|url|search|email|number|password)$/.test(ty)) ||
    tn === 'TEXTAREA' ||
    tn === 'SELECT' ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  ) {
    if (e.key === 'Escape' && cardUp()) cardsClose(); // Esc closes a card from inside its text box as well
    return;
  }
  if (e.key === 'Escape') {
    if (tour.on) endTour(false);
    if (cardUp()) {
      cardsClose();
      return;
    }
    closeSheets();
    if (immersed) immerse(false);
    return;
  }
  // α1.5.2: while a card is open, the studio behind it hears nothing (AV18: F spent a stack nobody saw)
  if (tour.on || cardUp() || !document.getElementById('tut').classList.contains('hide')) return;
  if ((e.key === 't' || e.key === 'T') && !e.repeat) threadHold(true);
  if (e.key === 'c' || e.key === 'C') {
    clipToggle();
    return;
  }
  /* α1.5.2: Space works the thing the keyboard is on; it plays the song when nothing is (AV8: a layer could not be
     switched without a mouse). a button that was only clicked does not count as "on". */
  if (e.key === ' ') {
    const on = document.activeElement;
    if (byKeys && on && on !== document.body && on.closest('button, input, label, [role="button"], [role="slider"]')) return;
    if (on && on.blur) on.blur();
  }
  if (e.key === 'f' || e.key === 'F') {
    focusFire(false);
  }
  if (e.key === 's' || e.key === 'S') {
    focusFire(true);
  }
  if (e.key === 'i' || e.key === 'I') {
    immerse(!immersed);
  }
  if (e.key === 'd' || e.key === 'D') {
    openSheet('layersPanel');
  }
  if (e.key === 'h' || e.key === 'H') {
    if (document.body.classList.contains('hud-off')) hudBack();
    else hud(false);
  }
  if (e.key === 'r' || e.key === 'R') {
    rec ? recStop() : recStart();
  }
  if (e.key === 'm' || e.key === 'M') {
    mark();
  }
  if (e.key === ' ') {
    e.preventDefault();
    playBtn.click();
  }
});
/* α1.5.2: volume, sensitivity and Calm are remembered in this browser (they were forgotten at every reload).
   Calm is on by itself where the system asks for less motion, until he sets it himself. */
const setup = kept('ayvee.set', {});
function keepSet() {
  setup.vol = +volEl.value;
  setup.sens = sens;
  try {
    localStorage.setItem('ayvee.set', JSON.stringify(setup));
  } catch {}
}
const calmBox = document.getElementById('calmBox');
calmBox.checked = calm = typeof setup.calm === 'boolean' ? setup.calm : lessMotionStage();
const calmShow = () => {
  calmBox.parentNode.classList.toggle('off', !calm);
  document.body.classList.toggle('calm', calm);
};
calmShow();
calmBox.addEventListener('change', () => {
  calm = setup.calm = calmBox.checked;
  calmShow();
  keepSet();
  say(calm ? 'Calm: softer hits, slower light.' : 'Calm is off: everything she has.', 2200);
});
const repeatBtn = document.getElementById('repeatBtn');
repeatBtn.addEventListener('click', () => {
  repeat = (repeat + 1) % 3;
  repeatBtn.innerHTML = icon('repeat') + ' ' + ['off', 'all', 'one'][repeat];
  repeatBtn.classList.toggle('on', repeat > 0);
});
playBtn.addEventListener('click', async () => {
  if (!audio.getAttribute('src')) {
    if (queue.length) {
      // where it stood; if that one could not be played, the next that can; if none can, the first is tried again
      const n = queue[qi] && !queue[qi].bad ? qi : nextGood(1, true);
      playIndex(n >= 0 ? n : 0);
      return;
    }
    openSheet('track', true);
    say('Add some songs first.', 2000);
    return;
  }
  await ensureAudio();
  if (audio.paused) {
    // α1.5.2: the queue that waited while the mic or a tab was on is picked up again
    if (mic) micOff();
    if (tabbing) tabOff();
    if (!track) arcReset(true);
    track = true;
    if (audio.error) return void playIndex(qi); // it could not be opened while it waited: said now, and on to the next
    try {
      await audio.play();
    } catch (e) {
      if (e.name !== 'AbortError' && !audio.error) say('The browser would not play it: ' + e.name + '. Press Play again.', 4000);
      return;
    }
    playBtn.innerHTML = icon('pause') + ' Pause';
    showMeter(true);
  } else {
    audio.pause();
    playBtn.innerHTML = icon('play') + ' Play';
  }
});
/* α1.5: Hingez is still being made. Picking him puts up a note that says so plainly, for a few seconds
   (23 Nov: the tag alone is easy to miss) */
let wipTimer = 0;
function wipNote(on) {
  const n = document.getElementById('wipNote');
  clearTimeout(wipTimer);
  n.classList.toggle('show', on);
  if (on) wipTimer = setTimeout(() => n.classList.remove('show'), 5000);
}
// the picked one, lit and named as picked
function shapeMark() {
  document.querySelectorAll('#shapes button:not(.soon)').forEach((o) => {
    o.classList.toggle('on', o.dataset.shape === shape);
    o.setAttribute('aria-pressed', o.dataset.shape === shape);
  });
}
shapeMark();
document.querySelectorAll('#shapes button').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.classList.contains('soon')) {
      say(b.firstChild.nextSibling.textContent.trim() + ' is still asleep. Soon.', 1800);
      return;
    }
    if (ff.on) {
      say('Let the Focused Frequency finish first.', 1600);
      return;
    }
    shape = b.dataset.shape;
    shapeMark();
    trickleEarn(1);
    x.fillStyle = '#000';
    x.fillRect(0, 0, W, H);
    PV.buf.length = 0;
    ex.clearRect(0, 0, ec.width, ec.height);
    const nm = (AV.EMB.find((q) => q.id === shape) || {}).name || shape;
    document.getElementById('legendTitle').textContent = 'index - ' + nm;
    titleLine();
    document.getElementById('legBode').classList.toggle('hide', shape !== 'bode');
    document.getElementById('legTyde').classList.toggle('hide', shape !== 'tyde');
    document.getElementById('legCyn').classList.toggle('hide', shape !== 'cyn');
    document.getElementById('legHinge').classList.toggle('hide', shape !== 'hinge');
    buildLayers();
    wipNote(shape === 'hinge');
    say(
      shape === 'tyde'
        ? "Gali. Get in, it's fine."
        : shape === 'cyn'
          ? 'Wren. Try and keep up.'
          : shape === 'hinge'
            ? 'Hingez. Just about holding it together.'
            : 'Bod-e. Hold the shape.',
      1600,
    );
  }),
);
document.getElementById('stopTrack').addEventListener('click', () => trackOff(false));
document.getElementById('trackBtn').addEventListener('click', () => openSheet('track'));
document.getElementById('closeTrack').addEventListener('click', closeSheets);
const sensEl = document.getElementById('sens'),
  sensV = document.getElementById('sensV');
sensEl.addEventListener('input', () => {
  sens = parseFloat(sensEl.value);
  sensV.textContent = sens.toFixed(1);
  keepSet();
});

micBtn.addEventListener('click', () => {
  mic ? micOff() : micOn();
});
modeBtn.addEventListener('click', () => {
  mood = (mood + 1) % 3;
  chorus = mood === 2;
  modeBtn.textContent = ['Auto', 'Verse', 'Chorus'][mood];
  modeBtn.classList.toggle('on', mood === 0);
  modeBtn.classList.toggle('live', mood === 2);
  say(['Auto: the sound decides.', 'Verse: held low.', 'Chorus: held high.'][mood], 1500);
});
pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Unfreeze' : 'Freeze';
  pauseBtn.classList.toggle('on', paused);
  if (!paused) last = performance.now();
});
const tut = document.getElementById('tut'),
  legend = document.getElementById('legend');
const startNow = () => {
  ensureAudio().catch(() => {}); // α1.5.2: start really wakes the sound now, on the tap itself (his ruling of 7 Dec)
  tut.classList.add('hide');
  paused = false;
  last = performance.now();
  try {
    localStorage.setItem('ayvee.seen', '1');
  } catch {}
};
document.getElementById('start').addEventListener('click', startNow);
document.getElementById('tourGo').addEventListener('click', () => {
  startNow();
  setTimeout(() => startTour(0), 250);
});
try {
  if (localStorage.getItem('ayvee.seen')) {
    tut.classList.add('hide');
    paused = false;
  }
} catch {}
/* α1.5.2 · the cards (the guide, Tell Nate, the ? card, what's new). one open at a time; while one is, nothing behind
   it can be reached, the keyboard starts inside it, and closing gives the keyboard back to where it was. */
const CARDS = ['legend', 'tell', 'helpCard', 'patches'];
const cardUp = () => CARDS.find((id) => !document.getElementById(id).classList.contains('hide')) || '';
let cardFrom = null;
function cardOpen(id, first) {
  if (!cardUp()) cardFrom = document.activeElement;
  msg.style.display = 'none'; // an older message doesn't stand over the card
  for (const o of CARDS) document.getElementById(o).classList.toggle('hide', o !== id);
  for (const o of ['hud', 'hudTab', 'avHome']) document.getElementById(o).inert = true;
  const card = document.getElementById(id).querySelector('.card');
  card.scrollTop = 0;
  (first || card).focus({ preventScroll: true });
}
function cardsClose() {
  for (const o of CARDS) document.getElementById(o).classList.add('hide');
  for (const o of ['hud', 'hudTab', 'avHome']) document.getElementById(o).inert = false;
  if (cardFrom && cardFrom.focus && cardFrom !== document.body) cardFrom.focus({ preventScroll: true });
  cardFrom = null;
  last = performance.now();
}
window.AVCards = { up: cardUp, patches: () => cardOpen('patches') }; // for the home, which lives in its own script
// what's new: this version and the ones before it
function patchesFill() {
  document.getElementById('patchList').innerHTML = AV.PATCHES.map(
    (q, i) =>
      '<details' +
      (i ? '' : ' open') +
      '><summary><b>' +
      q.v +
      '</b> ' +
      q.name +
      '<small>' +
      q.day +
      '</small></summary><ul>' +
      q.what.map((w) => '<li>' + asText(w) + '</li>').join('') +
      '</ul></details>',
  ).join('');
  document.getElementById('patchBtn').textContent = 'What\u2019s new in ' + AV.version;
}
patchesFill();
document.getElementById('patchBtn').addEventListener('click', () => cardOpen('patches'));
document.getElementById('closePatches').addEventListener('click', cardsClose);
function openGuide() {
  closeSheets();
  cardOpen('legend');
  document.getElementById('youLine').textContent =
    'Level ' +
    you.level +
    '. ' +
    Math.floor(you.total) +
    ' Echoes gathered, ' +
    you.songs +
    ' songs finished, ' +
    Math.floor(you.seconds / 60) +
    ' minutes in Utopia, ' +
    you.focusFired +
    ' Focused Frequencies fired. Time earns Echoes, Pelvy catches more from her bursts, a finished song earns more, taps earn a little (capped per session). Pelvy holds them: every hundred is a stack, three at most.';
  document.getElementById('tindex').innerHTML = tourSteps()
    .map((st, i) => '<button type="button" data-tstep="' + i + '"><b>' + (i + 1) + '</b>' + st.h + '</button>')
    .join('');
}
document.getElementById('legendBtn').addEventListener('click', openGuide);
document.getElementById('closeLegend').addEventListener('click', cardsClose);
legend.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tstep]');
  if (b) {
    tourPoint(+b.dataset.tstep);
    return;
  }
  if (e.target.closest('[data-tourgo]')) {
    cardsClose();
    startTour(0);
  }
});

/* ---- sheets: on a phone the panels are sheets over the dock, one at a time;
   on a computer the songs are always there and the rest open beside them ---- */
const isDesk = () => window.matchMedia('(min-width:960px) and (min-aspect-ratio:5/4)').matches;
function closeSheets() {
  ['track', 'layersPanel', 'lab', 'tools', 'meter'].forEach((id) => document.getElementById(id).classList.remove('open'));
}
function openSheet(id, force) {
  const el = document.getElementById(id);
  const was = el.classList.contains('open');
  if (!isDesk()) closeSheets();
  else {
    if (id === 'tools') return;
    if (id === 'layersPanel') document.getElementById('lab').classList.remove('open');
    if (id === 'lab') document.getElementById('layersPanel').classList.remove('open');
  }
  if (!was || force) el.classList.add('open');
  else el.classList.remove('open');
}
// the ears: on a phone the four strings open what it hears; on a computer it is always out
document.getElementById('moreBtn').addEventListener('click', () => {
  if (isDesk()) return;
  openSheet('meter');
});
