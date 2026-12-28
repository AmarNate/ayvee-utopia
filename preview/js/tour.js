/* ======================================================================
   AY-VEE · THE TOUR
   the steps, the card and the light around what it talks about; the guide's index points with it
   ====================================================================== */

/* ---- the tour ---- */
const TOUR = [
  {
    sel: '#rail',
    h: 'The embodiments',
    t: 'Each one hears the same song differently. Pick one. The dark sockets are still asleep.',
  },
  {
    sel: '#track',
    desk: true,
    h: 'Your songs',
    t: 'Add one song or a whole folder, or drop them on the window. Every song is a row: tap it to play it, the x drops it, the grip drags it to a new place.',
  },
  {
    sel: '#trackBtn',
    desk: false,
    h: 'Your songs',
    t: 'The queue opens from the disc. Every song is a row: tap it to play it, the x drops it, the grip drags it.',
  },
  {
    sel: '#transport',
    h: 'Play',
    t: 'The disc is the song. Its crescent of light is where you are: tap anywhere along it to jump. Back, play, next; repeat and volume sit beside it (in the queue on a phone).',
  },
  {
    sel: '#pelvy',
    h: 'Pelvy',
    t: 'The small light at the embodiment\u2019s side. Echoes drift into him, and under her he gives back what she just did, a beat late, on dark water. Staying earns Echoes; every hundred is a stack, one ring each; he holds three.',
  },
  {
    sel: '#focusBtn',
    h: 'Focus',
    t: 'When Pelvy holds a stack, press it on the chorus (or F). He lets go and the embodiment comes undone for twenty seconds.',
  },
  {
    sel: '#mode',
    desk: true,
    h: 'The mood',
    t: 'Auto lets the sound decide. Tap it to hold Verse or Chorus. Sensitivity, beside it, decides how quiet a layer can be and still count. Mic listens to the room; Tab reads another browser tab.',
  },
  {
    sel: '#moreBtn',
    desk: false,
    h: 'Ears',
    t: 'The four strings are what it hears. Tap them for the mood, Sensitivity, the mic, Freeze and the Lab.',
  },
  {
    sel: '#layersBtn',
    h: 'Layers',
    t: 'Switch parts of the picture off and on. Each embodiment has its own.',
  },
  {
    sel: '#clipBtn',
    desk: true,
    h: 'Clip',
    t: 'Records the stage as a video with the song (or C). 1x, 2x or 3x is how long: one, two or three minutes.',
  },
  {
    sel: '#tellBtn',
    desk: true,
    h: 'Tell Nate',
    t: 'Found something odd, broken or brilliant? It packs the version, your device and what was playing.',
  },
  {
    sel: '#immerseBtn',
    desk: true,
    h: 'Your hands',
    t: 'Space plays, F is Focus, S spends every stack Pelvy holds, I immerses, H hides everything, D is layers, C is a clip, Esc closes. The small arrow on any plate slides it to the edge; the tab it leaves slides it back.',
  },
  {
    sel: '#legendBtn',
    h: 'This ? brings it back',
    t: 'The tour lives here as an index, next to what every part of the picture means. Have fun.',
  },
];
const tourSteps = () => TOUR.filter((st) => st.desk == null || st.desk === isDesk());
const tour = { on: false, i: 0, list: null, spot: null, card: null };
function tourEl(st) {
  const el = document.querySelector(st.sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2 ? el : null;
}
function startTour(at) {
  if (tour.on) endTour(false);
  closeSheets();
  hud(true);
  if (slid.length) {
    slid.length = 0;
    try {
      localStorage.setItem('ayvee.slid', '[]');
    } catch {}
    slideApply();
  }
  tour.on = true;
  tour.list = tourSteps();
  tour.i = at || 0;
  tour.spot = document.createElement('div');
  tour.spot.className = 'tour-spot';
  tour.card = document.createElement('div');
  tour.card.className = 'tour-card plate cr';
  document.body.appendChild(tour.spot);
  document.body.appendChild(tour.card);
  tourShow(1);
  window.addEventListener('resize', tourPlace);
}
function endTour(done) {
  if (!tour.on) return;
  tour.on = false;
  tour.spot.remove();
  tour.card.remove();
  window.removeEventListener('resize', tourPlace);
  if (done) say('The tour lives under ? now.', 2200);
}
function tourShow(dir) {
  const L = tour.list;
  let g = 0;
  while (!tourEl(L[tour.i]) && g++ < L.length) {
    tour.i += dir < 0 ? -1 : 1;
    if (tour.i < 0 || tour.i >= L.length) {
      endTour(true);
      return;
    }
  }
  const st = L[tour.i];
  tour.card.innerHTML =
    '<div class="ts">' +
    (tour.i + 1) +
    ' of ' +
    L.length +
    '</div><div class="th">' +
    st.h +
    '</div><p>' +
    st.t +
    '</p><div class="tb">' +
    (tour.i ? '<button data-tour="back">back</button>' : '') +
    '<button data-tour="next" class="on">' +
    (tour.i === L.length - 1 ? 'done' : 'next') +
    '</button><button data-tour="skip" style="margin-left:auto">skip</button></div>';
  tourPlace();
}
function tourPlace() {
  if (!tour.on) return;
  const el = tourEl(tour.list[tour.i]);
  if (!el) return;
  const r = el.getBoundingClientRect(),
    p2 = 6;
  Object.assign(tour.spot.style, {
    top: r.top - p2 + 'px',
    left: r.left - p2 + 'px',
    width: r.width + 2 * p2 + 'px',
    height: r.height + 2 * p2 + 'px',
  });
  const cw = tour.card.offsetWidth || 340,
    ch = tour.card.offsetHeight || 170;
  let top = r.bottom + 14,
    left = r.left + r.width / 2 - cw / 2;
  if (top + ch > innerHeight - 10) top = r.top - ch - 14;
  if (top < 10) {
    top = Math.max(10, Math.min(innerHeight - ch - 10, r.top + r.height / 2 - ch / 2));
    left = r.right + 14;
    if (left + cw > innerWidth - 10) left = r.left - cw - 14;
  }
  left = Math.max(10, Math.min(innerWidth - cw - 10, left));
  Object.assign(tour.card.style, { top: top + 'px', left: left + 'px' });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tour]');
  if (!b || !tour.on) return;
  const a = b.dataset.tour;
  if (a === 'next') {
    if (tour.i >= tour.list.length - 1) endTour(true);
    else {
      tour.i++;
      tourShow(1);
    }
  } else if (a === 'back') {
    if (tour.i > 0) {
      tour.i--;
      tourShow(-1);
    }
  } else endTour(false);
});
function tourPoint(i) {
  const st = tourSteps()[i];
  if (!st) return;
  cardsClose();
  const el = tourEl(st);
  if (!el) {
    say('That one is on the computer.', 2000);
    return;
  }
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
  setTimeout(() => el.classList.remove('pulse'), 2600);
  say(st.h + ': ' + st.t.split('. ')[0] + '.', 3000);
}
