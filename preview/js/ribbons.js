/* ======================================================================
   AY-VEE · BOD-E · THE RIBBONS
   every point's last positions, drawn as light, in tiles

   CONTENTS
     · the buckets: colour, depth, width, tile
     · the streaks of her Focus: one filled sliver each
     · the three passes
   ====================================================================== */

/* ribbons, batched: every ribbon goes into a bucket by colour, depth (3) and width (3),
   and each bucket is stroked as one path. about ninety strokes a pass instead of nine
   hundred, so a phone keeps up. three passes as before: a dark contour under the near
   ones, the coloured core (the tail thinner than the head), a faint glow on the nearest. */
/* α1.3.1: the buckets are also split by WHERE on the screen a ribbon is: a grid of tiles about
   160 x 110 px each (12 x 8 on Nate's PC window, 3 x 8 on the phone).
   measured on Nate's GTX 1080: what the card pays for is how much one stroke holds and how wide an
   area it spans. one stroke across her whole body, or in Focus the whole screen: 9 frames a second.
   the same ribbons in 6 x 4 tiles: 55. in 12 x 8: 60. many small strokes are cheap, a few big ones are not.
   nothing about a ribbon changes: same 900, same colours, same widths, same three passes. */
const TILE_W = 160,
  TILE_H = 110,
  TILE_COLS_MAX = 16,
  TILE_ROWS_MAX = 12,
  TILES = TILE_COLS_MAX * TILE_ROWS_MAX;
let TILE_COLS = 12,
  TILE_ROWS = 8;
// RB: every bucket there can be. a bucket: the path of its tails, the path of its heads, how many, summed width
const RB = [];
for (let i = 0; i < COLS.length * 9 * TILES; i++) {
  RB.push({ tail: new Path2D(), head: new Path2D(), n: 0, w: 0 });
}
// how many tiles the window gets (called every frame: the window can change size)
function ribbonGrid() {
  TILE_COLS = clamp(Math.round(W / TILE_W), 1, TILE_COLS_MAX);
  TILE_ROWS = clamp(Math.round(H / TILE_H), 1, TILE_ROWS_MAX);
}
// which screen tile a ribbon belongs to: the one its head is in
function ribbonTile(pts) {
  const head = pts[pts.length - 1];
  const col = clamp(Math.floor((head[0] / W) * TILE_COLS), 0, TILE_COLS - 1);
  const row = clamp(Math.floor((head[1] / H) * TILE_ROWS), 0, TILE_ROWS - 1);
  return row * TILE_COLS + col;
}
// the bucket for a colour, a depth, a width and a tile
function ribbonBucket(ci, db, wb, tile) {
  return RB[(ci * 9 + db * 3 + wb) * TILES + tile];
}
// empties the ribbon buckets and the list of streaks for the next frame
function ribbonReset() {
  ribbonGrid();
  streakN = 0;
  for (const b of RB) {
    if (b.n) {
      b.tail = new Path2D();
      b.head = new Path2D();
      b.n = 0;
      b.w = 0;
    }
  }
}
/* α1.3.1: streaks. at the moment of release nearly all 900 ribbons are long, straight lines flying out
   of her. as round-ended strokes they were the whole drop at that moment (36 frames a second, single
   frames of 85 ms on Nate's card): a long round-ended stroke is the dearest thing the card can be asked
   for. the same ribbon as one filled sliver, thin at the tail and full at the head, is the cheapest (57).
   a ribbon counts as a streak when it is longer than a tile AND straight to within STREAK_BEND px,
   so a ribbon that curves is not straightened.
   the one exception is the blast itself (the first STREAK_BLAST seconds of her Focus): there every long
   ribbon is a streak, curved or not, and flies out as a straight ray. measured on Nate's card: straight
   ones only catches 125 of about 780 and changes nothing (36); all of them: 52 to 56, worst frame 21-28 ms.
   a ribbon that keeps its curve as one filled shape: 39 to 43. so the curve is what costs, for that moment.
   why 1.5 s and not 1: at 1.0 the rays all turned back into curving strokes while still long, and that
   turn was a hitch of its own (frames of 53 to 84 ms at 1.1 s). at 1.5 they have shortened: no frame
   over 30 ms in the first five seconds, measured twice. */
const STREAK_BEND = 1.5,
  STREAK_BLAST = 1.5,
  STREAKS = [];
let streakN = 0;
// true when a ribbon is to be drawn as a streak (see above)
function ribbonIsStreak(pts) {
  const a = pts[0],
    b = pts[pts.length - 1],
    dx = b[0] - a[0],
    dy = b[1] - a[1];
  if (Math.abs(dx) <= W / TILE_COLS && Math.abs(dy) <= H / TILE_ROWS) return false;
  if (bodeFF && ff.t < STREAK_BLAST && !window.__curlyBlast) return true;
  const len = Math.hypot(dx, dy);
  for (let k = 1; k < pts.length - 1; k++) {
    if (Math.abs(dx * (pts[k][1] - a[1]) - dy * (pts[k][0] - a[0])) / len > STREAK_BEND) return false;
  }
  return true;
}
// keeps a streak for the end of the frame (the entries are reused, frame after frame)
function streakKeep(pts, db, ci, w) {
  if (streakN === STREAKS.length) STREAKS.push({});
  const s = STREAKS[streakN++],
    a = pts[0],
    b = pts[pts.length - 1],
    h = pts[Math.max(0, pts.length - 3)];
  s.ax = a[0];
  s.ay = a[1];
  s.bx = b[0];
  s.by = b[1];
  s.hx = h[0];
  s.hy = h[1];
  s.db = db;
  s.ci = ci;
  s.w = w;
}
// one sliver: from (ax, ay), half as wide as ha there, to (bx, by), half as wide as hb there
function sliver(ax, ay, bx2, by2, ha, hb) {
  const dx = bx2 - ax,
    dy = by2 - ay,
    len = Math.hypot(dx, dy) || 1,
    nx = -dy / len,
    ny = dx / len;
  x.beginPath();
  x.moveTo(ax + nx * ha, ay + ny * ha);
  x.lineTo(bx2 + nx * hb, by2 + ny * hb);
  x.lineTo(bx2 - nx * hb, by2 - ny * hb);
  x.lineTo(ax - nx * ha, ay - ny * ha);
  x.closePath();
  x.fill();
}
/* draws the streaks, in the same three passes and the same widths as the stroked ribbons:
   the dark contour (1.75 x the width), the colour (thin tail to full head), the glow on the nearest heads */
function drawStreaks() {
  for (let i = 0; i < streakN; i++) {
    const s = STREAKS[i];
    if (s.db > 1) continue;
    x.fillStyle = DARK_RGB[s.ci];
    x.globalAlpha = DARK_A * (s.db ? 0.5 : 0.9);
    sliver(s.ax, s.ay, s.bx, s.by, (s.w * DARK_W) / 2, (s.w * DARK_W) / 2);
  }
  for (let i = 0; i < streakN; i++) {
    const s = STREAKS[i];
    x.fillStyle = COLS[s.ci];
    x.globalAlpha = [0.95, 0.62, 0.3][s.db];
    sliver(s.ax, s.ay, s.bx, s.by, s.w * 0.275, s.w * 0.5);
  }
  if (GOV.q < 2)
    for (let i = 0; i < streakN; i++) {
      const s = STREAKS[i];
      if (s.db) continue;
      x.fillStyle = COLS[s.ci];
      x.globalAlpha = 0.12;
      sliver(s.hx, s.hy, s.bx, s.by, s.w * 1.5, s.w * 1.5);
    }
}
// puts one ribbon (a list of screen points) into its bucket: by colour, by depth, by width
function ribbon(pts, depth, ci, w) {
  const db = depth < 0.34 ? 0 : depth < 0.67 ? 1 : 2,
    wb = w < 1.3 ? 0 : w < 2.3 ? 1 : 2;
  if (!window.__noStreaks && ribbonIsStreak(pts)) {
    streakKeep(pts, db, ci, w);
    return;
  }
  const b = ribbonBucket(ci, db, wb, ribbonTile(pts));
  const n = pts.length,
    T = b.tail,
    Hd = b.head;
  T.moveTo(pts[0][0], pts[0][1]);
  if (n === 2) T.lineTo(pts[1][0], pts[1][1]);
  else {
    for (let k = 1; k < n - 1; k++) {
      const mx = (pts[k][0] + pts[k + 1][0]) / 2,
        my = (pts[k][1] + pts[k + 1][1]) / 2;
      if (Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]) < 3) T.lineTo(mx, my);
      else T.quadraticCurveTo(pts[k][0], pts[k][1], mx, my);
    }
    T.lineTo(pts[n - 1][0], pts[n - 1][1]);
  } /* α1.3: under 3 px a curve is invisible, a straight join is cheaper */
  const h0 = Math.max(0, n - 3);
  Hd.moveTo(pts[h0][0], pts[h0][1]);
  for (let k = h0 + 1; k < n; k++) Hd.lineTo(pts[k][0], pts[k][1]);
  b.n++;
  b.w += w;
}
const DARK_A = 0.34,
  DARK_W = 1.75;
// the dark of each colour, for the contour under a ribbon
const DARK_RGB = COLS_RGB.map((cc) => 'rgb(' + ((cc[0] * 0.18) | 0) + ',' + ((cc[1] * 0.18) | 0) + ',' + ((cc[2] * 0.18) | 0) + ')');
/* runs `stroke` on every filled bucket of one colour, for depths 0..depths-1.
   the order is what it always was: by depth, then width, then tile. */
function ribbonBuckets(ci, depths, stroke) {
  for (let db = 0; db < depths; db++)
    for (let wb = 0; wb < 3; wb++)
      for (let tile = 0; tile < TILES; tile++) {
        const b = ribbonBucket(ci, db, wb, tile);
        if (b.n) stroke(b, db);
      }
}
// the dark contour under a ribbon (the two nearer depths only)
function ribbonDark(b, db) {
  x.globalAlpha = DARK_A * (db ? 0.5 : 0.9);
  x.lineWidth = (b.w / b.n) * DARK_W;
  x.stroke(b.tail);
}
// the coloured ribbon: a thin tail, a full head
function ribbonCore(b, db) {
  const w = b.w / b.n;
  x.globalAlpha = [0.95, 0.62, 0.3][db];
  x.lineWidth = w * 0.55;
  x.stroke(b.tail);
  x.lineWidth = w;
  x.stroke(b.head);
}
// the glow on the heads of the nearest ribbons
function ribbonGlow(b) {
  x.globalAlpha = 0.12;
  x.lineWidth = (b.w / b.n) * 3.0;
  x.stroke(b.head);
}
// strokes every bucket: the dark contour, the coloured core, the glow on the nearest. then the streaks.
function drawRibbons() {
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.globalCompositeOperation = 'source-over';
  for (let ci = 0; ci < COLS.length; ci++) {
    x.strokeStyle = DARK_RGB[ci];
    ribbonBuckets(ci, 2, ribbonDark);
  } /* α1.3: one dark contour pass instead of two (the widest strokes of the frame) */
  for (let ci = 0; ci < COLS.length; ci++) {
    x.strokeStyle = COLS[ci];
    ribbonBuckets(ci, 3, ribbonCore);
  }
  if (GOV.q < 2)
    for (let ci = 0; ci < COLS.length; ci++) {
      x.strokeStyle = COLS[ci];
      ribbonBuckets(ci, 1, ribbonGlow);
    }
  drawStreaks();
  x.globalAlpha = 1;
  x.lineCap = 'butt';
  x.lineJoin = 'miter';
}
