/* ======================================================================
   AY-VEE · CANVAS AND CAMERA
   the two canvases and how a point in the room lands on the screen

   CONTENTS
     · the canvases and their size
     · colours
     · small maths; steps that take the same time at any frame rate
     · the camera: turn, turn back, project
   ====================================================================== */

// the stage (#c) and Pelvy's own layer over it (#echo). x and ex are the pens that draw on them.
const c = document.getElementById('c');
const x = c.getContext('2d');
const ec = document.getElementById('echo');
const ex = ec.getContext('2d');

// W, H: the window in CSS pixels. DPR: device pixels per CSS pixel (2 at most).
// R: the radius everything is measured in. cx, cy: the centre of the stage.
let W, H, DPR, R, cx, cy;

// fits both canvases to the window and clears the stage. runs at the start and on every resize.
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  c.width = W * DPR;
  c.height = H * DPR;
  x.setTransform(DPR, 0, 0, DPR, 0, 0);
  R = Math.min(W, H) * 0.26;
  cx = W / 2;
  cy = H * 0.47;
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  /* α1.3.2: Pelvy's layer at full size (it was half), so his light and the reflection stay sharp */
  ec.width = Math.max(2, Math.round(W));
  ec.height = Math.max(2, Math.round(H));
}
window.addEventListener('resize', resize);
resize();

// ---- colours ----
const COLS = ['#3cff6e', '#ff3b3b', '#ff8a1f', '#b45cff', '#ffd23f', '#19e6ff', '#ff2fd6', '#c6ff2e', '#ff5e8a', '#4d7bff'];
let cshift = 0;
// '#62f58a' as three numbers
function hexRgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
const COLS_RGB = COLS.map(hexRgb);

// ---- small maths ----
// a colour [r,g,b] and an opacity, written the way the canvas wants it
function rgba(col, a) {
  return 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')';
}
// the value k of the way from a to b (k = 0 gives a, k = 1 gives b)
function lerp(a, b, k) {
  return a + (b - a) * k;
}
// v, kept between a and b
function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
// α1.3.1: a drawn icon by name (the shapes live once, in the #ink block at the top of the page)
function icon(name) {
  return '<svg class="ic ic-' + name + '" aria-hidden="true"><use href="#i-' + name + '" /></svg>';
}
/* α1.3.1: three small helpers so that motion takes the same TIME at any frame rate.
   α1.3 moved things "a little of the way, every frame", which is twice as fast on a 120 Hz screen
   and half as fast at 30 frames a second. each helper takes the number as it was meant at 60 frames
   a second and gives the matching number for this frame's real length (dt). */
// a step toward something: k of the way there per frame at 60
function ease(k) {
  return 1 - Math.pow(1 - k, dt * 60);
}
// a chance: p per frame at 60
function chance(p) {
  return 1 - Math.pow(1 - p, dt * 60);
}
// a fade: multiplied by m per frame at 60
function fade(m) {
  return Math.pow(m, dt * 60);
}
/* α1.5.2: the same three for what never got them in α1.3.1 (Wren, Gali, Hingez, Bod-e's ribbons). Those numbers
   were still "a little every frame", and Nate judged them on his own screen, 120 frames a second. So here the
   number given is the one meant at 120, not at 60: his screen shows exactly what it showed before, and every
   other screen now shows the same thing in the same time. (AV3 of the health check: Wren's trail was 1.0 s at
   60 and 0.5 s at 120, her three-stack Focus threw twice the sparks.) */
const SEEN_AT = 120;
// a step toward something: k of the way there per frame at 120
function ease120(k) {
  return 1 - Math.pow(1 - k, dt * SEEN_AT);
}
// a fade: multiplied by m per frame at 120
function fade120(m) {
  return Math.pow(m, dt * SEEN_AT);
}
// how many happen in this frame, for something that happens with chance p per frame at 120
function howMany(p) {
  /* below 40 frames a second a frame makes no more than at 40: otherwise a slow frame made more sparks, and more
     sparks made the next frame slower still (Wren's Focus, three times the work on the test machine) */
  const n = clamp(p, 0, 1) * Math.min(dt, 1 / 40) * SEEN_AT,
    whole = Math.floor(n + 1e-9);
  return whole + (Math.random() < n - whole ? 1 : 0);
}
// how long a trail of n points was at 120 frames a second (half a frame of slack, so a screen's own jitter cuts nothing)
function trailSecs(n) {
  return (n - 0.5) / SEEN_AT;
}
/* the wipe for Wren, Gali and Hingez: k of the last frame goes per frame at 120. what is laid on additively (light
   on light) piles up against that wipe, so where a slower screen wipes more per frame, that light has to be laid on
   as much stronger or it would sit darker there: lit(a) is the opacity a, set right for this frame. at 120 it is a. */
let litBy = 1;
function wipe120(k) {
  hostFade = ease120(k);
  litBy = k > 0 ? hostFade / k : 1;
  x.fillStyle = 'rgba(0,0,0,' + hostFade + ')';
  x.fillRect(0, 0, W, H);
}
function lit(a) {
  return Math.min(1, a * litBy);
}

// camera
let yaw = 0,
  pitch = 0.22;
const D = 3.1;
let cyaw = 0,
  cpitch = 0.22;

// turns a point of the body into the camera's view (yaw around the up axis, then pitch)
function view(px, py, pz) {
  const cyw = Math.cos(yaw),
    syw = Math.sin(yaw),
    cpt = Math.cos(pitch),
    spt = Math.sin(pitch);
  const x1 = px * cyw - pz * syw,
    z1 = px * syw + pz * cyw;
  const y2 = py * cpt - z1 * spt,
    z2 = py * spt + z1 * cpt;
  return [x1, y2, z2];
}
// the reverse of view: from the camera's view back into the body's own space
function unview(vx, vy, vz) {
  const cyw = Math.cos(-yaw),
    syw = Math.sin(-yaw),
    cpt = Math.cos(-pitch),
    spt = Math.sin(-pitch);
  const y1 = vy * cpt - vz * spt,
    z1 = vy * spt + vz * cpt;
  const x2 = vx * cyw - z1 * syw,
    z2 = vx * syw + z1 * cyw;
  return [x2, y1, z2];
}
// bx, by: where Bod-e's centre sits on screen this frame (she drifts a little)
let bx = 0,
  by = 0;
// puts a point of the camera's view on the screen: [x, y, how big things are at that depth]
function proj(vx, vy, vz) {
  const k = (D * R) / (vz + D * R);
  return [bx + vx * k, by - vy * k, k];
}
