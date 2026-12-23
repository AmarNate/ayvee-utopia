/* ======================================================================
   AY-VEE · THE STUDIO
   how the HUD is drawn and how it moves (α1.4 the Eclipse, α1.5a the studio)

   CONTENTS
     · the 1920 x 1080 stage, fitted to the window
     · the veils: their curve, tilt, height and shade
     · one frame of the HUD (hudMotion)
     · the disc and its crescent
     · the queue's hands; the clip's length
     · the holograms: born from what called them
     · the phone's own controls; songs dropped on the window
   ====================================================================== */

const HUDV = { acute: 0, bass: 0, syn: 0, vox: 0, high: 0, dash: 0, tick: 0, blades: [] };
const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const NS = 'http://www.w3.org/2000/svg';
// the computer: one 1920 x 1080 stage, scaled into the window and centred (statute, article 8)
function hudFit() {
  const r = document.documentElement.style;
  if (isDesk()) {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    r.setProperty('--hk', k.toFixed(4));
    r.setProperty('--hx', Math.round((innerWidth - 1920 * k) / 2) + 'px');
    r.setProperty('--hy', Math.round((innerHeight - 1080 * k) / 2) + 'px');
    // α1.5a · the studio: how far the window runs past the stage on each side, in stage pixels.
    // the veils are bolted to the window's own corners with these (DESIGN.md §1), the stage stays centred
    r.setProperty('--ax', ((innerWidth - 1920 * k) / 2 / k).toFixed(1) + 'px');
    r.setProperty('--ay', ((innerHeight - 1080 * k) / 2 / k).toFixed(1) + 'px');
  }
  queueArc();
  hudMotion(0, true);
}
/* α1.5a · the Circuit: a control that is used lights up (warm) and cools back to unlit after eight seconds;
   a press inside a veil sends a spark down that veil's edge */
const warmTimers = new WeakMap();
document.getElementById('hud').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('#hud button, #hud .filebtn');
  if (!b) return;
  b.classList.add('warm');
  clearTimeout(warmTimers.get(b));
  warmTimers.set(
    b,
    setTimeout(() => b.classList.remove('warm'), 8000),
  );
  const bl = b.closest('.blade');
  const B = bl && HUDV.blades.find((q) => q.el === bl);
  if (B) B.boost = 1;
});
// each blade gets its veil: a fill, the lit edge, a pulse that runs the edge, two pins at its points
document.querySelectorAll('#hud .blade').forEach((el) => {
  const sv = document.createElementNS(NS, 'svg');
  sv.setAttribute('class', 'vsvg');
  sv.setAttribute('aria-hidden', 'true');
  sv.innerHTML =
    '<path class="fill"/><path class="edge"/><path class="vpulse"/><path class="vcurrent"/><circle class="pinglow" r="7" opacity=".15"/><circle class="pin" r="2.4"/><circle class="pinglow" r="7" opacity=".15"/><circle class="pin" r="2.4"/>';
  el.prepend(sv);
  /* α1.5a · the studio: the shade (the veil built from shadow) is its own layer, so the current repainting the edge
     never makes the browser blur the shade again (measured: 8% of the frame at 1904x901 when they shared one) */
  const sh = document.createElementNS(NS, 'svg');
  sh.setAttribute('class', 'vsvg vshade');
  sh.setAttribute('aria-hidden', 'true');
  sh.innerHTML = '<path class="shade"/>';
  el.prepend(sh);
  HUDV.blades.push({ el, sv, sh, shade: sh.firstChild, p: sv.querySelectorAll('path'), c: sv.querySelectorAll('circle') });
});
/* the shape of one blade. w, h its box; b how far the curve bows (the bass); a how acute it has gone (release).
   returns the fill path, the curved edge and its two points. */
/* α1.5a · the Veil system (DESIGN.md §5): on the computer the curve is fitted around the blade's content.
   k sets how far the curve reaches toward the open corner (0 a shallow sweep, 1 all the way into the corner).
   bladeFit finds the smallest k that keeps the curve 24 clear of everything in the blade; the bass bows it
   further out (never in), and release pulls it all the way into the corner (acute). */
const VEIL_GAP = 21; // the breath between a curve and what it holds (DESIGN.md: the ladder 5 8 13 21 34)
/* α1.5a (round 2: it lives the way it did): k = 0 is α1.4's own curve, untouched; above 0 the curve
   gives way toward the open corner only as far as it must to clear what it holds */
/* α1.5a round 4 (back to the original crescent, a little bigger, tilted): the curve is α1.4's
   crescent (k = 0), and lean tilts it. Both horns stay pinned where they are; the belly slides along the line
   between them, toward the end where the veil's stack sits, so the crescent leans and the room lands where
   the stack needs it. lean is a share of the distance between the horns (+ toward the first horn). */
function veilCurve(kind, w, h, k, lean = 0) {
  const L = (p, q) => p + (q - p) * k;
  let P = null;
  if (kind === 'tl' || kind === 'l')
    P = [
      [w, 0],
      [L(w * 0.86, w), L(h * 0.38, h * 0.85)],
      [L(w * 0.62, w * 0.85), L(h * 0.86, h)],
      [0, h],
    ];
  if (kind === 'tr' || kind === 'r')
    P = [
      [0, 0],
      [L(w * 0.14, 0), L(h * 0.38, h * 0.85)],
      [L(w * 0.38, w * 0.15), L(h * 0.86, h)],
      [w, h],
    ];
  if (kind === 'br')
    P = [
      [0, h],
      [L(w * 0.2, 0), L(h * 0.5, h * 0.15)],
      [L(w * 0.5, w * 0.15), L(h * 0.06, 0)],
      [w, 0],
    ];
  if (!P || !lean) return P;
  const dx = P[0][0] - P[3][0],
    dy = P[0][1] - P[3][1];
  for (const c of [P[1], P[2]]) {
    c[0] += dx * lean;
    c[1] += dy * lean;
  }
  return P;
}
const bez = (P, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]);
};
// everything inside a blade, each as a box in the blade's own (unscaled) pixels
function bladeContent(el) {
  const k = +getComputedStyle(document.documentElement).getPropertyValue('--hk') || 1;
  const r0 = el.getBoundingClientRect();
  let box = null;
  // everything that is read or pressed, but not the free things (they float in the room, outside the veil)
  const kids = el.querySelectorAll('button, input, label, p, span, em, small, b, svg.rune, .strings b');
  for (const c of kids) {
    if (c.closest('.vsvg') || c.closest('.free') || c.closest('#wipNote') || c.offsetParent === null) continue;
    // a control is its own box; words are their ink (a label's box runs the veil's full width, its letters don't)
    const ink = !/^(BUTTON|INPUT|svg)$/.test(c.tagName) && !c.closest('button');
    let r = c.getBoundingClientRect();
    if (ink) {
      const rg = document.createRange();
      rg.selectNodeContents(c);
      r = rg.getBoundingClientRect();
    }
    if (r.width < 1 || r.height < 1) continue;
    // every thing on its own (one box around all of them would force the curve into a corner they don't fill)
    (box = box || []).push([(r.left - r0.left) / k, (r.top - r0.top) / k, (r.right - r0.left) / k, (r.bottom - r0.top) / k]);
  }
  return box;
}
// how close a curve comes to a box (negative: it goes through it)
function veilClear(P, box) {
  let d = 1e9;
  for (let i = 0; i <= 48; i++) {
    const [x, y] = bez(P, i / 48);
    const dx = Math.max(box[0] - x, 0, x - box[2]),
      dy = Math.max(box[1] - y, 0, y - box[3]);
    d = Math.min(d, dx || dy ? Math.hypot(dx, dy) : -1);
  }
  return d;
}
/* the tilt: the lean (from -0.3 to 0.3) that gives the veil's stack the most room from its curve.
   The crescent itself never changes shape; if the best lean still leaves something under 21, the veil check fails
   and the veil is sized up in the stylesheet, never bent into a corner. */
const LEANS = [-0.3, -0.25, -0.2, -0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3];
// the best tilt for a veil of this size: the lean that leaves its stack the most room, and that room
function bestLean(kind, w, h, boxes) {
  let best = 0,
    room = -1e9;
  for (const lean of LEANS) {
    const P = veilCurve(kind, w, h, 0, lean);
    const r = Math.min(...boxes.map((b) => veilClear(P, b)));
    if (r > room + 0.5) {
      room = r;
      best = lean;
    }
  }
  return [best, room];
}
/* a veil marked data-fit="h" is as tall as its tilted crescent needs to hold its stack 21 clear, no taller
   (the empty bottom of the embodiments veil took room from the stage).
   Worked out once per stack: the answer is kept until something in the stack moves. */
function fitHeight(B, kind, w, boxes) {
  const key = w + '|' + boxes.map((b) => b.map(Math.round).join(',')).join(';');
  if (B.fitKey === key) return B.fitH;
  const low = Math.max(...boxes.map((b) => b[3])) + 8;
  let h = low;
  while (h < 1000 && bestLean(kind, w, h, boxes)[1] < VEIL_GAP) h += 8;
  B.fitKey = key;
  B.fitH = h;
  B.el.style.setProperty('--fitH', h + 'px');
  document.getElementById('hud').style.setProperty('--fitH-' + B.el.id, h + 'px'); // the veil below hangs off this one
  return h;
}
function leanFit(B, kind, w, h) {
  const boxes = bladeContent(B.el);
  if (!boxes) return 0;
  if (B.el.dataset.fit === 'h') h = fitHeight(B, kind, w, boxes);
  const [best, room] = bestLean(kind, w, h, boxes);
  B.room = room;
  B.el.dataset.lean = best; // read by the veil check
  B.el.dataset.room = Math.round(room);
  return best;
}
function bladeShapeFitted(kind, w, h, k, lean) {
  const P = veilCurve(kind, w, h, k, lean);
  if (!P) return null;
  const c = P[1] + ' ' + P[2];
  const curve = 'M' + P[0] + ' C' + c + ' ' + P[3];
  // the fill closes along the two straight sides of the blade (the stage's edges)
  const close =
    kind === 'br'
      ? ' L' + w + ' ' + h + ' Z'
      : kind === 'bl'
        ? ' L0 ' + h + ' Z'
        : kind === 'tl' || kind === 'l'
          ? ' L0 0 Z'
          : ' L' + w + ' 0 Z';
  return { fill: curve + close, edge: curve, p1: P[0], p2: P[3] };
}
/* α1.5a · the studio: a veil is built from shadow. its shade is the dark side of the curve, carried on past the
   window's own edges (by SHADE_OUT) so the blur never lightens it where it meets the window; the edge and the
   pins are the only light. the shade follows the veil's rest shape, not every bow of the bass, so it is
   redrawn only when that shape changes (a blurred path is dear to redraw every frame). */
const SHADE_OUT = 90;
function veilShade(kind, w, h, k, lean) {
  const P = veilCurve(kind, w, h, k, lean);
  if (!P) return null;
  const M = SHADE_OUT;
  const curve = 'M' + P[0] + ' C' + P[1] + ' ' + P[2] + ' ' + P[3];
  if (kind === 'tl' || kind === 'l') return curve + ' L' + -M + ' ' + h + ' L' + -M + ' ' + -M + ' L' + w + ' ' + -M + ' Z';
  if (kind === 'tr' || kind === 'r') return curve + ' L' + (w + M) + ' ' + h + ' L' + (w + M) + ' ' + -M + ' L0 ' + -M + ' Z';
  if (kind === 'br') return curve + ' L' + (w + M) + ' 0 L' + (w + M) + ' ' + (h + M) + ' L0 ' + (h + M) + ' Z';
  return null;
}
function bladeShape(kind, w, h, b, a, sway) {
  const L = (p, q, k) => p + (q - p) * k;
  if (kind === 'v4') {
    // a veil pinned at its four corners, the sides pulled in
    const k = b * 0.6 + a * Math.min(w, h) * 0.14;
    const d =
      'M0 0 Q' +
      w / 2 +
      ' ' +
      k +
      ' ' +
      w +
      ' 0 Q' +
      (w - k) +
      ' ' +
      h / 2 +
      ' ' +
      w +
      ' ' +
      h +
      ' Q' +
      w / 2 +
      ' ' +
      (h - k) +
      ' 0 ' +
      h +
      ' Q' +
      k +
      ' ' +
      h / 2 +
      ' 0 0Z';
    return { fill: d, edge: d, p1: [0, 0], p2: [w, h] };
  }
  let E;
  if (kind === 'tl' || kind === 'l') {
    // straight along the screen's edges, the curve from the top right point down to the bottom left point
    const c1 = [L(w * 0.86 + b * 0.6 + sway, w * 0.42, a), L(h * 0.38, h * 0.1, a)],
      c2 = [L(w * 0.62 + b + sway, w * 0.12, a), L(h * 0.86, h * 0.42, a)];
    E = { s: [w, 0], c1, c2, e: [0, h] };
    return {
      fill: 'M0 0 L' + w + ' 0 C' + c1 + ' ' + c2 + ' 0 ' + h + 'Z',
      edge: 'M' + E.s + ' C' + c1 + ' ' + c2 + ' ' + E.e,
      p1: E.s,
      p2: E.e,
    };
  }
  if (kind === 'tr' || kind === 'r') {
    const c1 = [L(w * 0.14 - b * 0.6 - sway, w * 0.58, a), L(h * 0.38, h * 0.1, a)],
      c2 = [L(w * 0.38 - b - sway, w * 0.88, a), L(h * 0.86, h * 0.42, a)];
    return {
      fill: 'M' + w + ' 0 L0 0 C' + c1 + ' ' + c2 + ' ' + w + ' ' + h + 'Z',
      edge: 'M0 0 C' + c1 + ' ' + c2 + ' ' + w + ' ' + h,
      p1: [0, 0],
      p2: [w, h],
    };
  }
  if (kind === 'br') {
    const c1 = [L(w * 0.2 - b * 0.5, w * 0.62, a), L(h * 0.5 - b * 0.4 - sway * 0.3, h * 0.92, a)],
      c2 = [L(w * 0.5, w * 0.92, a), L(h * 0.06 - b * 0.3, h * 0.55, a)];
    return {
      fill: 'M' + w + ' ' + h + ' L0 ' + h + ' C' + c1 + ' ' + c2 + ' ' + w + ' 0Z',
      edge: 'M0 ' + h + ' C' + c1 + ' ' + c2 + ' ' + w + ' 0',
      p1: [0, h],
      p2: [w, 0],
    };
  }
  return null;
}
// which shape a blade wears where it is now (the phone turns the side blades into pinned veils)
function bladeKind(el) {
  const k = el.dataset.blade;
  // the queue is free: it floats beside the disc, no veil.
  // α1.5a · the studio: Layers and the Lab are holograms on the computer, so they get no veil either
  if (isDesk()) return k === 'q' || el.id === 'lab' || el.id === 'layersPanel' ? null : k;
  if (el.id === 'title') return 'tl';
  if (el.id === 'meter') return el.classList.contains('open') ? 'v4' : 'tr';
  return 'v4';
}
/* every frame (every other on a full frame budget): the curves bow with the bass, sway with the synths,
   a pulse runs the edges with the voice, the pins glint with the highs; on release everything goes acute */
function hudMotion(dt, force) {
  const still = lessMotion.matches;
  const k = Math.min(1, dt * 10);
  HUDV.bass += ((still ? 0 : clamp(band[0] / 1.6, 0, 1)) - HUDV.bass) * k;
  HUDV.syn += ((still ? 0 : clamp(band[1] / 1.6, 0, 1)) - HUDV.syn) * k * 0.4;
  HUDV.vox += ((still ? 0 : clamp(band[2] / 1.6, 0, 1)) - HUDV.vox) * k;
  HUDV.high += ((still ? 0 : clamp(band[3] / 1.6, 0, 1)) - HUDV.high) * k;
  const want = ff.on ? 1 : 0;
  HUDV.acute += (want - HUDV.acute) * Math.min(1, dt * (want ? 5 : 1.2));
  document.body.classList.toggle('release', !!ff.on);
  // α1.5.2: a hidden HUD is not drawn (the disc at no size wrote an error for every frame, AV26)
  if (document.body.classList.contains('hud-off')) return;
  if (!force && (HUDV.tick = (HUDV.tick + 1) % 2)) return;
  HUDV.dash -= dt * 2 * (60 + HUDV.vox * 260);
  const now = performance.now() / 1000;
  const sway = Math.sin(now * 0.6) * HUDV.syn * 8;
  for (const B of HUDV.blades) {
    const kind = bladeKind(B.el);
    if (!kind || B.el.offsetParent === null) {
      B.sv.style.display = 'none';
      B.sh.style.display = 'none';
      continue;
    }
    B.sv.style.display = '';
    B.sh.style.display = '';
    const w = B.el.offsetWidth,
      h = B.el.offsetHeight;
    let sh;
    if (isDesk() && kind !== 'v4') {
      // α1.5a round 4: the crescent, tilted toward its stack (re-measured when its size changes, or every couple of seconds)
      // α1.5a: and at once when the picked embodiment changes (his plate is wider: Hingez's poked through for 2 s)
      const picked = document.body.dataset.shape;
      if (force || B.w !== w || B.h !== h || B.picked !== picked || !B.fitT || now - B.fitT > 2) {
        B.picked = picked;
        B.lean = leanFit(B, kind, w, h);
        B.w = w;
        B.h = h;
        B.fitT = now;
      }
      const k = Math.min(1, HUDV.bass * 0.06 + Math.max(0, sway) * 0.003); // the bass bows it out, never in
      sh = bladeShapeFitted(kind, w, h, k + (1 - k) * HUDV.acute, B.lean);
    } else sh = bladeShape(kind, w, h, 10 + HUDV.bass * 22, HUDV.acute, sway);
    if (!sh) continue;
    if (isDesk() && kind !== 'v4') {
      const ak = Math.round(HUDV.acute * 20) / 20;
      const key = w + '|' + h + '|' + B.lean + '|' + ak;
      if (B.shadeKey !== key) {
        B.shadeKey = key;
        B.shade.setAttribute('d', veilShade(kind, w, h, ak, B.lean) || sh.fill);
      }
      B.p[0].removeAttribute('d');
    } else {
      B.p[0].setAttribute('d', sh.fill);
      B.shadeKey = '';
      B.shade.removeAttribute('d');
    }
    B.p[1].setAttribute('d', sh.edge);
    B.p[2].setAttribute('d', sh.edge);
    B.p[2].style.strokeDashoffset = HUDV.dash.toFixed(1);
    /* α1.5a · the Circuit: a current runs the veil's edge all the time; a press sends a spark down it (boost) */
    B.boost = Math.max(0, (B.boost || 0) - dt * 1.6);
    B.cur = (B.cur || Math.random() * 400) - dt * 2 * (60 + HUDV.bass * 120 + B.boost * 900);
    B.p[3].setAttribute('d', sh.edge);
    B.p[3].style.strokeDashoffset = B.cur.toFixed(1);
    B.p[3].style.opacity = still ? 0 : (0.35 + HUDV.high * 0.4 + B.boost * 0.6).toFixed(2);
    B.p[2].style.opacity = still ? 0 : (0.12 + HUDV.vox * 0.88).toFixed(2);
    const pts = [sh.p1, sh.p1, sh.p2, sh.p2];
    B.c.forEach((c, i) => {
      c.setAttribute('cx', pts[i][0]);
      c.setAttribute('cy', pts[i][1]);
      if (i % 2 === 0) c.setAttribute('opacity', (0.1 + HUDV.high * 0.5).toFixed(2));
    });
  }
  // the ears: four strings, each bowed by its band
  document.querySelectorAll('#moreBtn b path').forEach((p, i) => {
    const v = clamp(band[i] / 1.6, 0, 1);
    p.setAttribute('d', 'M4 2 Q ' + (4 + 34 * v * (1 - HUDV.acute * 0.7)) + ' 32 4 62');
  });
  discDraw();
}
// the disc: a dark circle rising from the bottom, eclipsed by a crescent of light; the crescent's arc is the seek
function discGeom() {
  const el = document.getElementById('transport');
  const w = el.offsetWidth,
    h = el.offsetHeight;
  const R = w / 2 - 6;
  return { el, w, h, R, cx: w / 2, cy: isDesk() ? h + 6 : R + 14 };
}
function discDraw() {
  const G = discGeom();
  const sv = G.el.querySelector('.discsvg');
  if (!sv || G.R <= 10) return;
  const R = G.R * (1 + HUDV.bass * 0.012);
  const f = audio.duration ? clamp(audio.currentTime / audio.duration, 0, 1) : 0;
  const ang = Math.PI * (1 - f);
  const hx = G.cx + R * Math.cos(ang),
    hy = G.cy - R * Math.sin(ang);
  const arc = (r, a1) =>
    'M' +
    (G.cx - r) +
    ' ' +
    G.cy +
    ' A ' +
    r +
    ' ' +
    r +
    ' 0 0 1 ' +
    (G.cx + r * Math.cos(a1)).toFixed(1) +
    ' ' +
    (G.cy - r * Math.sin(a1)).toFixed(1);
  const q = sv.children;
  q[0].setAttribute('cx', G.cx);
  q[0].setAttribute('cy', G.cy);
  q[0].setAttribute('r', G.R + 2);
  const ri = R - 10;
  q[1].setAttribute(
    'd',
    'M' +
      (G.cx - ri) +
      ' ' +
      G.cy +
      ' A ' +
      ri +
      ' ' +
      ri +
      ' 0 0 1 ' +
      (G.cx + ri) +
      ' ' +
      G.cy +
      ' A ' +
      ri * (1.3 + HUDV.acute * 0.6) +
      ' ' +
      ri * (1.3 + HUDV.acute * 0.6) +
      ' 0 0 0 ' +
      (G.cx - ri) +
      ' ' +
      G.cy +
      'Z',
  );
  q[2].setAttribute('d', arc(R, 0.0001));
  q[3].setAttribute('d', f > 0.001 ? arc(R, ang) : 'M0 0');
  q[4].setAttribute('cx', hx.toFixed(1));
  q[4].setAttribute('cy', hy.toFixed(1));
  const t = document.getElementById('nowTime');
  const txt = fmtClock(audio.currentTime || 0) + ' / ' + fmtClock(audio.duration || 0);
  if (t.textContent !== txt) t.textContent = txt;
}
function fmtClock(s) {
  if (!isFinite(s)) s = 0;
  const m = Math.floor(s / 60),
    r = Math.floor(s - m * 60);
  return m + ':' + (r < 10 ? '0' : '') + r;
}
// where on the song a tap on the disc means: its angle around the disc's middle, left end = start
function discFraction(px, py) {
  const G = discGeom();
  const r = G.el.getBoundingClientRect();
  const k = r.width / G.w;
  const dx = px - (r.left + G.cx * k),
    dy = r.top + G.cy * k - py;
  const a = Math.atan2(Math.max(0, dy), dx);
  return clamp(1 - a / Math.PI, 0, 1);
}
// the queue's hands: tap a row to play it, x to drop it, the grip to drag it somewhere else
const qEl = document.getElementById('queue');
let qDrag = null;
qEl.addEventListener('click', (e) => {
  const row = e.target.closest('.qrow');
  if (!row || qDrag) return;
  const i = +row.dataset.qi;
  if (e.target.closest('.qx')) {
    queueDrop(i);
    return;
  }
  if (e.target.closest('.qg')) return;
  if (i === qi && audio.getAttribute('src')) playBtn.click();
  else playIndex(i);
});
/* α1.5.2: the queue by keyboard: Enter or Space on a song plays it, on its x drops it; the arrows walk the songs,
   and on a grip they carry the song along */
qEl.addEventListener('keydown', (e) => {
  const row = e.target.closest('.qrow');
  if (!row) return;
  const i = +row.dataset.qi,
    part = e.target.classList[0],
    step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (step) {
    e.preventDefault();
    const to = i + step;
    if (to < 0 || to >= queue.length) return;
    if (part === 'qg') {
      const nm = cleanName(queue[i].name).t;
      queueMove(i, to);
      say(nm + ' is number ' + (to + 1) + ' now.', 1400);
    }
    queueFocus(to, part);
  } else if ((e.key === 'Enter' || e.key === ' ') && part !== 'qg') {
    e.preventDefault();
    e.stopPropagation();
    e.target.click();
  }
});
qEl.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('.qg');
  if (!g) return;
  e.preventDefault();
  const row = g.closest('.qrow');
  qDrag = { from: +row.dataset.qi, to: +row.dataset.qi, row };
  row.classList.add('dragging');
  g.setPointerCapture(e.pointerId);
});
qEl.addEventListener('pointermove', (e) => {
  if (!qDrag) return;
  let to = qDrag.from;
  qEl.querySelectorAll('.qrow').forEach((r) => {
    r.classList.remove('dropAbove');
    const rr = r.getBoundingClientRect();
    if (e.clientY >= rr.top && e.clientY < rr.bottom) to = +r.dataset.qi;
  });
  qDrag.to = to;
  const tr = qEl.querySelector('.qrow[data-qi="' + to + '"]');
  if (tr && to !== qDrag.from) tr.classList.add('dropAbove');
});
const qEnd = () => {
  if (!qDrag) return;
  const d = qDrag;
  d.row.classList.remove('dragging');
  setTimeout(() => (qDrag = null), 0);
  queueMove(d.from, d.to);
};
qEl.addEventListener('pointerup', qEnd);
qEl.addEventListener('pointercancel', qEnd);
qEl.addEventListener('scroll', queueArc, { passive: true });
document.getElementById('linkBtn').addEventListener('click', () => {
  const t = document.getElementById('track');
  t.classList.toggle('linking');
  if (t.classList.contains('linking')) document.getElementById('url').focus();
});
document.getElementById('immerseP').addEventListener('click', () => immerse(!immersed));
// Clip's length: one, two or three minutes, remembered in this browser
let clipLen = 1;
try {
  clipLen = clamp(+localStorage.getItem('ayvee.cliplen') || 1, 1, 3);
} catch {}
function clipLenShow() {
  document.querySelectorAll('#tools .clen button').forEach((b) => b.classList.toggle('on', +b.dataset.len === clipLen));
}
document.querySelectorAll('#tools .clen button').forEach((b) =>
  b.addEventListener('click', () => {
    clipLen = +b.dataset.len;
    try {
      localStorage.setItem('ayvee.cliplen', String(clipLen));
    } catch {}
    clipLenShow();
    say('Clip length: ' + clipLen + (clipLen === 1 ? ' minute.' : ' minutes.'), 1400);
  }),
);
clipLenShow();
window.addEventListener('resize', hudFit);
hudFit();
// what was remembered goes back onto the sliders, through the sliders themselves
for (const [id, v] of [
  ['vol', setup.vol],
  ['sens', setup.sens],
]) {
  const el = document.getElementById(id);
  if (!Number.isFinite(v) || v < +el.min || v > +el.max || v === +el.value) continue;
  el.value = v;
  el.dispatchEvent(new Event('input'));
}
/* for the function check only: a read-only look at what the check cannot see from outside (Pelvy's catches,
   where on the disc a part of the song is). nothing here changes anything. */
window.AVpeek = {
  caught: () => you.caught || 0,
  echo: () => you.echo,
  chase: () => PV.chase.length,
  pelvyAt: () => [PV.lx, PV.ly],
  disc: (f) => {
    const G = discGeom(),
      r = G.el.getBoundingClientRect(),
      k = r.width / G.w,
      a = Math.PI * (1 - f);
    return [r.left + (G.cx + G.R * Math.cos(a)) * k, r.top + (G.cy - G.R * Math.sin(a)) * k];
  },
};

document.getElementById('layersBtn').addEventListener('click', () => openSheet('layersPanel'));
document.getElementById('labBtn').addEventListener('click', () => openSheet('lab'));
document.getElementById('closeLayers').addEventListener('click', () => document.getElementById('layersPanel').classList.remove('open'));
document.getElementById('closeLab').addEventListener('click', () => document.getElementById('lab').classList.remove('open'));
/* α1.5a · the studio: what spawns is a hologram. On the computer, Layers, the Lab and the Hingez note are born out
   of the thing that called them (the animation grows from its centre) and, when they close, are pulled back into
   it: the panel shuts at once (every close path, keys included, sees it shut), and an after-image plays the way
   back for 0.4 s with nothing to press on it. */
const holoBorn = (el, src) => {
  const box = el.querySelector('.in') || el;
  const a = box.getBoundingClientRect(),
    b = src.getBoundingClientRect();
  const k = +getComputedStyle(document.documentElement).getPropertyValue('--hk') || 1;
  box.style.setProperty('--ox', ((b.left + b.width / 2 - a.left) / k).toFixed(0) + 'px');
  box.style.setProperty('--oy', ((b.top + b.height / 2 - a.top) / k).toFixed(0) + 'px');
};
const holoTimers = new WeakMap();
function holoWatch(id, srcId, cls) {
  const el = document.getElementById(id);
  const src = () => (typeof srcId === 'string' ? document.getElementById(srcId) : srcId());
  let was = el.classList.contains(cls);
  new MutationObserver(() => {
    const now = el.classList.contains(cls);
    if (now === was) return;
    was = now;
    if (!isDesk()) return;
    if (now) {
      el.classList.remove('holo-out');
      holoBorn(el, src());
    } else if (cls === 'open' && !lessMotion.matches) {
      el.classList.add('holo-out');
      clearTimeout(holoTimers.get(el));
      holoTimers.set(
        el,
        setTimeout(() => el.classList.remove('holo-out'), 400),
      );
    }
  }).observe(el, { attributes: true, attributeFilter: ['class'] });
}
holoWatch('layersPanel', 'layersBtn', 'open');
holoWatch('lab', 'labBtn', 'open');
holoWatch('wipNote', () => document.querySelector('#shapes [data-shape="hinge"]'), 'show');
c.addEventListener(
  'pointerdown',
  () => {
    if (!isDesk()) closeSheets();
  },
  true,
);
const numBtn = document.getElementById('numBtn');
numBtn.addEventListener('click', () => {
  const off = readEl.classList.toggle('hide');
  numBtn.textContent = 'numbers: ' + (off ? 'off' : 'on');
  numBtn.classList.toggle('on', !off);
  readout();
});
// one volume, two sliders (the bar on a computer, the More sheet on a phone)
const volP = document.getElementById('volP'),
  volPV = document.getElementById('volPV');
volP.addEventListener('input', () => {
  volEl.value = volP.value;
  volEl.dispatchEvent(new Event('input'));
  volPV.textContent = volP.value + '%';
});
volEl.addEventListener('input', () => {
  volP.value = volEl.value;
  volPV.textContent = volEl.value + '%';
  sliderFill(volP);
});
document.getElementById('repeatP').addEventListener('click', () => {
  repeatBtn.click();
  document.getElementById('repeatP').innerHTML = repeatBtn.innerHTML.replace('off', 'repeat off');
  document.getElementById('repeatP').classList.toggle('on', repeat > 0);
});
// reading a tab needs desktop Chrome: on anything else the button is not offered
if (!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) || /iPhone|iPad|Android/i.test(navigator.userAgent))
  tabBtn.classList.add('hide');
// the small seek in the bar
const miniFill = document.getElementById('miniFill');
audio.addEventListener('timeupdate', () => {
  if (audio.duration) miniFill.style.width = (audio.currentTime / audio.duration) * 100 + '%';
});
document.getElementById('miniSeek').addEventListener('click', (e) => {
  if (!audio.duration) return;
  audio.currentTime = discFraction(e.clientX, e.clientY) * audio.duration;
});
// α1.5.2: the crescent is a slider for the keyboard and a screen reader too: arrows five seconds, Home and End the ends
const seekEl = document.getElementById('miniSeek');
seekEl.addEventListener('keydown', (e) => {
  const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
  if (!audio.duration || (!by && e.key !== 'Home' && e.key !== 'End')) return;
  e.preventDefault();
  audio.currentTime =
    e.key === 'Home' ? 0 : e.key === 'End' ? Math.max(0, audio.duration - 1) : clamp(audio.currentTime + by, 0, audio.duration - 0.2);
  seekSays();
});
function seekSays() {
  const d = isFinite(audio.duration) ? audio.duration : 0;
  seekEl.setAttribute('aria-valuemax', Math.round(d));
  seekEl.setAttribute('aria-valuenow', Math.round(audio.currentTime || 0));
  seekEl.setAttribute('aria-valuetext', fmtClock(audio.currentTime || 0) + ' of ' + fmtClock(d));
}
for (const ev of ['timeupdate', 'durationchange', 'emptied']) audio.addEventListener(ev, seekSays);
// drop songs anywhere on a computer
document.addEventListener('dragover', (e) => {
  if (e.dataTransfer && [...(e.dataTransfer.items || [])].some((q) => q.kind === 'file')) {
    e.preventDefault();
    document.body.classList.add('drop');
  }
});
document.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) document.body.classList.remove('drop');
});
document.addEventListener('drop', (e) => {
  document.body.classList.remove('drop');
  const all = (e.dataTransfer && e.dataTransfer.files) || [];
  /* α1.5.2: a dropped file always stays here. a picture used to be opened by the browser, in a new tab, and Ay-Vee
     said nothing (AV16) */
  if (all.length) e.preventDefault();
  const fs = [...all].filter((f) => /^audio\//.test(f.type) || /\.(mp3|m4a|wav|flac|ogg|aac)$/i.test(f.name));
  if (!fs.length) {
    if (all.length) say('That is not a song. Ay-Vee takes audio files: mp3, m4a, wav, flac, ogg.', 3600);
    return;
  }
  // α1.5.2: songs dropped on the home are a start (AV21: they used to play behind it)
  if (window.AVHome && window.AVHome.isOpen()) window.AVHome.start();
  const wasEmpty = !queue.length,
    left = all.length - fs.length;
  for (const f of fs) queue.push(songRow(f));
  renderQueue();
  if (wasEmpty) playIndex(0);
  if (!wasEmpty || left)
    say(
      (wasEmpty ? '' : fs.length + ' added to the queue.') + (left ? ' ' + left + (left === 1 ? ' was' : ' were') + ' not a song.' : ''),
      left ? 3200 : 1800,
    );
});
