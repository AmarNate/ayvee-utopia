/* ======================================================================
   AY-VEE · PELVY · WHAT HE IS MADE OF (α1.7)
   a small lantern of light: six ribs from his cap to his foot, a flame on a wick, three tassels that come after him, and his
   three rings, standing round him like the rings of a gyroscope, each on a tilt of its own. it is one drawing, in the room,
   and every room has its own way of putting a line and a glow there.

   CONTENTS
     · his colours
     · the rooms: where her middle is, how far off you stand, and where a place of his lands
     · the pens: a line and a glow, for Bod-e's card, for Gali's and Wren's, and for the flat ones
     · him: the lantern, the rings, his trail, the Echoes, the motes
     · his light: on her strings, on her water, on the stones, on the floor
     · giving (the flat Focus)
   ====================================================================== */

// ---- his colours ----
/* α1.5 · They Come Alive: Pelvy's colours, as he fills. calm at empty (the lamp), then more and more of
   whoever is on the stage, so diving inside her on Focus reads as coming home (Nate's pick, 23 Nov). */
const PV_HOST = {};
for (const e of AV.EMB) if (e.color) PV_HOST[e.id] = hexRgb(e.color);
/* α1.7: on the way from the lamp's lime to her colour he goes round the colours, the short way. straight across, lime and Hingez's
   violet met in the middle as a pale grey, and he was hardly green at all */
function pelvyCol(fill) {
  const lamp = hueOf([182, 255, 60]),
    hers = hueOf(PV_HOST[shape] || PV_HOST.bode),
    way = ((hers[0] - lamp[0] + 8.5) % 6) - 2.5, // to violet by way of green and blue, never by way of pink
    [h, s, v] = [lamp[0] + way * fill, lerp(lamp[1], hers[1], fill), lerp(lamp[2], hers[2], fill)];
  return [5, 3, 1].map((n) => {
    const k = (n + h + 12) % 6;
    return Math.round(v * (1 - s * clamp(Math.min(k, 4 - k), 0, 1)));
  });
}
// a colour as how far round it is (0 to 6), how deep, and how bright
function hueOf(c) {
  const v = Math.max(...c),
    d = v - Math.min(...c),
    at = d === 0 ? 0 : v === c[0] ? (c[1] - c[2]) / d : v === c[1] ? 2 + (c[2] - c[0]) / d : 4 + (c[0] - c[1]) / d;
  return [(at + 6) % 6, d / (v || 1), v];
}
const PV_SHINE = [143, 214, 255], // the blue round him
  PV_GOLD = [255, 205, 104]; // an Echo
// how full he looks: inside her he is all hers
/* in Gali's water and by Wren's fire he keeps part of his own: all the way to cyan, or to orange, he was lost in them */
const PV_OWN = { tyde: 0.5, cyn: 0.6 };
const pvInk = () => pelvyCol(Math.min(lerp(PV.fill, 1, PV.in), PV_OWN[shape] || 1));
const pvPale = (c, k) => c.map((v) => v + (255 - v) * k);

// ---- the rooms ----
/* each tells him where her middle is (host), how far away you are (eyeAt), how low the floor is, and turns a place of his into a
   place in the window. facing: a place told from where you look, as a place in the room.  flat: nobody in there can hide him.
   flies: whoever lives there never stays put.  body: how wide she is */
const PV_ROOMS = {
  bode: {
    pen: 'bode',
    body: 0.62,
    k: 1, // how many of her lengths one R is
    tell() {
      const J = RIG.at.heart;
      this.k = R / DRAW.px;
      PV.host = J.map((v) => v / this.k);
      PV.eyeAt = DRAW.away / this.k;
      PV.floor = FLOOR_AT / this.k;
    },
    // her eye drifts round her, and close to it that is a lot
    facing(p) {
      const [a, b] = DRAW.m;
      return [p[0] * a + p[2] * b + DRAW.x / this.k, p[1], p[2] * a - p[0] * b];
    },
    low: () => 0.06 + Math.abs(DRAW.m[3]) + 0.25 / DRAW.away, // how steeply you look down at it
    window(p) {
      see(p[0] * this.k, p[1] * this.k, p[2] * this.k);
      return [SEE[0] / CARD.s, SEE[1] / CARD.s];
    },
  },
  tyde: {
    pen: 'pieces',
    body: 0.95,
    tell() {
      const b = GB.node[1],
        c1 = GB.node[2];
      if (ff.on && ff.shape === 'tyde') {
        const q = gbPelvy();
        PV.host = [q.x, q.y, -q.z];
      } else PV.host = [(b.x + c1.x) / 2, (b.y + c1.y) / 2, -(b.z + c1.z) / 2];
      PV.eyeAt = D;
      PV.floor = -1.2;
      eyeIs(GALI_PITCH);
    },
    window: (p) => cardWindow(p),
  },
  cyn: {
    pen: 'pieces',
    body: 0.3,
    flies: true,
    tell() {
      PV.host = [WB.at[0], WB.at[1], -WB.at[2]];
      PV.eyeAt = D;
      PV.floor = -1.05;
      eyeIs(wbPitch);
    },
    window: (p) => cardWindow(p),
  },
  // where nobody stands in the card: a plain room, looked at straight on
  flat: {
    pen: 'flat',
    flat: true,
    body: 0,
    tell() {
      const h = shape === 'cyn' ? cynProj(cyn.x, cyn.y + 0.04, cyn.z) : pelvyHost();
      PV.host = [(h[0] - cx) / R, (cy - h[1]) / R, 0];
      PV.eyeAt = D;
      PV.floor = -1.12;
    },
    low: () => 0.3,
    window(p) {
      const k = D / Math.max(0.3, D - p[2]);
      return [cx + p[0] * R * k, cy - p[1] * R * k];
    },
  },
};
/* whoever stands in the card says so before drawing anything (pelvyIn), and that holds for the whole frame: a program that gets ready
   in the middle of one must not move him to another room halfway */
const pelvyRoom = () => (PV.card === clk && PV_ROOMS[shape]) || PV_ROOMS.flat;
function pelvyIn(d) {
  PV.card = clk;
  if (LY.pelvy) pelvyMove(d);
}
// where a place of his lands, in Gali's and in Wren's room (the same eye as the card's)
function cardWindow(p) {
  const z = -p[2],
    up = p[1] * eyeC + z * eyeS,
    k = D / Math.max(0.3, z * eyeC - p[1] * eyeS + D);
  return [cx + p[0] * R * k, cy - up * R * k];
}

// ---- the pens ----
// what is about to be drawn: a list of places, how bright each is, and how wide (in lines of his). one list, used for every line
const PT = Array.from({ length: 64 }, () => [0, 0, 0, 0, 0]);
let ptN = 0;
function pt(x1, y1, z1, a, w) {
  if (ptN >= PT.length) return;
  const q = PT[ptN++];
  q[0] = x1;
  q[1] = y1;
  q[2] = z1;
  q[3] = a;
  q[4] = w;
}
const PV_PENS = {
  bode: {
    ink: (c) => c.map((v) => Math.pow(v / 255, 2.2)),
    line(c) {
      const k = PV_ROOMS.bode.k,
        one = (R / 85) * CARD.s * 0.5; // her strokes have a soft side of their own
      penUp();
      for (let i = 0; i < ptN; i++) {
        const q = PT[i];
        see(q[0] * k, q[1] * k, q[2] * k);
        penTo(Math.max(0.55, q[4] * one * SEE[2]), q[3] * 1.5 * behindHer(0), c);
      }
    },
    // low: how flat it lies (1 stands up, facing you)
    glow(p, r, c, a, edge, low = 1) {
      const k = PV_ROOMS.bode.k;
      see(p[0] * k, p[1] * k, p[2] * k);
      const wide = r * R * CARD.s * SEE[2];
      glow(SEE[0], SEE[1], wide, wide * low, c, a * 2.2 * behindHer(wide * 0.35), edge);
    },
  },
  // Gali's and Wren's rooms: ribbons and round lights, in the same list as everything else that glows in there
  pieces: {
    flip: false, // the wet floor gives him back, upside down and faint
    ink: (c) => c.map((v) => v / 255),
    at(p) {
      return [p[0], this.flip ? 2 * PV.floor - p[1] : p[1], -p[2]];
    },
    line(c) {
      const faint = this.flip ? 0.2 : 1,
        at = PT.slice(0, ptN).map((q) => this.at(q)),
        // across each piece of the line, as you see it
        across = at.slice(1).map((b, i) => {
          const dx = b[0] - at[i][0],
            dy = (b[1] - at[i][1]) * eyeC + (b[2] - at[i][2]) * eyeS,
            l = Math.hypot(dx, dy) || 1;
          return [-dy / l, dx / l];
        }),
        /* two pieces share their corner, so the line has no seams. not where it turns back on itself (a ring seen from its edge):
           there a shared corner folds over, and showed as a little fork */
        end = (i, k) => {
          const own = across[i],
            by = across[i + k];
          if (!by || own[0] * by[0] + own[1] * by[1] < 0.6) return own;
          const x1 = own[0] + by[0],
            y1 = own[1] + by[1],
            l = Math.hypot(x1, y1);
          return [x1 / l, y1 / l];
        },
        corner = (i, n) => {
          const w = 2 * Math.max(PT[i][4] / 85, (0.55 * (at[i][2] + D)) / (D * R * CARD.s));
          return { p: at[i], w: [n[0] * w, n[1] * w * eyeC, n[1] * w * eyeS], a: Math.min(0.8, PT[i][3] * 0.72) * faint };
        };
      for (let i = 0; i < ptN - 1; i++) pieceRibbon([corner(i, end(i, -1)), corner(i + 1, end(i, 1))], c, 2, 0);
    },
    glow(p, r, c, a, edge) {
      // nothing softens the picture afterwards in here, as on Bod-e: so he says it a little louder himself
      pieceGlow(this.at(p), r, c, Math.min(1, a * 1.9) * (this.flip ? 0.25 : 1), edge);
    },
  },
  flat: {
    ink: (c) => c.map(Math.round),
    line(c) {
      ex.globalCompositeOperation = 'lighter';
      ex.lineCap = 'butt';
      ex.lineJoin = 'round';
      ex.strokeStyle = 'rgb(' + c.join(',') + ')';
      // on a long line three places at a time share one brightness: few strokes, and the eye cannot tell
      const step = ptN > 20 ? 3 : 1;
      for (let i = 0; i < ptN - 1; i += step) {
        const last = Math.min(ptN - 1, i + step),
          mid = PT[Math.min(last, i + 1)],
          k = D / Math.max(0.3, D - mid[2]);
        ex.globalAlpha = clamp(mid[3], 0, 1);
        ex.lineWidth = Math.max(0.7, (mid[4] * k * R) / 85);
        ex.beginPath();
        ex.moveTo(...PV_ROOMS.flat.window(PT[i]));
        for (let j = i + 1; j <= last; j++) ex.lineTo(...PV_ROOMS.flat.window(PT[j]));
        ex.stroke();
      }
    },
    glow(p, r, c, a, edge, low = 1) {
      const [gx, gy] = PV_ROOMS.flat.window(p),
        wide = (r * R * D) / Math.max(0.3, D - p[2]),
        g = ex.createRadialGradient(0, 0, 0, 0, 0, wide),
        s = c.join(',');
      for (const q of [0, 0.25, 0.5, 0.75, 1]) g.addColorStop(q, 'rgba(' + s + ',' + Math.pow(1 - q, 2.4).toFixed(3) + ')');
      ex.globalCompositeOperation = 'lighter';
      ex.globalAlpha = clamp(a * 1.6, 0, 1);
      ex.fillStyle = g;
      ex.save();
      ex.translate(gx, gy);
      ex.scale(1, low);
      ex.beginPath();
      ex.arc(0, 0, wide, 0, Math.PI * 2);
      ex.fill();
      ex.restore();
    },
  },
};
/* Bod-e is made of light and hides nothing by herself, so what stands behind her has to be told: her head, her back, her arms and
   legs as thick as they are, each with how far off it is. worked out once a frame */
const HIDES = { n: 0, at: new Float64Array(7 * 48) };
function hidesNow() {
  const J = RIG.at;
  HIDES.n = 0;
  const limb = (a, b, r) => {
    see(...a);
    const o = HIDES.n++ * 7;
    HIDES.at.set([SEE[0], SEE[1], SEE[3]], o);
    see(...b);
    HIDES.at.set([SEE[0], SEE[1], SEE[3], r * SEE[2] * DRAW.k], o + 3);
  };
  limb(J.neck, J.crown, 0.13);
  for (let i = 0; i < 9; i += 3) limb(J.back[i], J.back[i + 3], 0.17);
  for (const A of J.arm) for (let i = 1; i < A.length; i++) limb(A[i - 1], A[i], 0.055);
  for (const L of J.leg) for (let i = 1; i < L.length; i++) limb(L[i - 1], L[i], 0.1);
}
// how much of the place see() just told is not behind her: 1 all of it. soft: how round the thing at that place is
function behindHer(soft) {
  // inside her she hides nothing of him, and a room hides nobody. both come and go, they never switch
  const much = 0.9 * (1 - PV.in) * (1 - smooth01(DANCE.free * 2));
  let left = 1;
  if (much < 0.01) return left;
  const B = HIDES.at,
    [px, py, , far] = SEE;
  for (let n = 0; n < HIDES.n; n++) {
    const o = n * 7,
      ax = B[o],
      ay = B[o + 1],
      bx1 = B[o + 3] - ax,
      by1 = B[o + 4] - ay,
      q = clamp(((px - ax) * bx1 + (py - ay) * by1) / (bx1 * bx1 + by1 * by1 || 1), 0, 1),
      d = Math.hypot(px - ax - bx1 * q, py - ay - by1 * q),
      r = B[o + 6],
      edge = 3 + soft;
    if (d > r + edge || far < lerp(B[o + 2], B[o + 5], q)) continue;
    left = Math.min(left, 1 - much * smooth01((r + edge - d) / (2 * edge)));
  }
  return left;
}

// ---- him ----
// two directions across the way his top points, turned by a
function pelvyAcross(a) {
  const u = PV.up,
    e = v3.unit(v3.cross(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    f = v3.cross(u, e),
    c1 = Math.cos(a),
    s = Math.sin(a);
  return [v3.add(v3.mul(e, c1), v3.mul(f, s)), v3.sub(v3.mul(f, c1), v3.mul(e, s))];
}
// toward you from where he is: what is on that side of him is bright, and what is on the far side is not
const pelvyFace = (at) => v3.unit([-at[0], 0.1 - at[1], PV.eyeAt - at[2]]);
const PV_BODY = { wide: 6 / 85, tall: 8.6 / 85 };
function pelvyLantern(pen, at, c, a) {
  const [e, f] = pelvyAcross(PV.turn),
    u = PV.up,
    you1 = pelvyFace(at),
    fast = Math.min(0.28, v3.len(PV.v) * 0.045) - 0.22 * PV.hit * Math.cos(PV.hit * 5) - 0.18 * PV.charge,
    tall = PV_BODY.tall * (1 + fast),
    wide = PV_BODY.wide * (1 - fast * 0.5) * (1 + 0.12 * PV.fill),
    bright = 0.55 + 0.35 * PV.fill + 0.5 * PV.hit;
  // a place on him: high (-1 his foot, 1 his cap), and how far round
  const put = (high, round, much, w) => {
    const r = wide * Math.pow(Math.max(0, 1 - high * high), 0.42),
      x1 = Math.cos(round),
      y1 = Math.sin(round),
      out = [e[0] * x1 + f[0] * y1, e[1] * x1 + f[1] * y1, e[2] * x1 + f[2] * y1],
      near = 0.5 + 0.5 * v3.dot(out, you1);
    pt(
      at[0] + out[0] * r + u[0] * tall * high,
      at[1] + out[1] * r + u[1] * tall * high,
      at[2] + out[2] * r + u[2] * tall * high,
      a * much * bright * (0.16 + 0.95 * near * near),
      w,
    );
  };
  for (let i = 0; i < 6; i++) {
    ptN = 0;
    for (let k = 0; k <= 7; k++) put(-0.97 + 0.277 * k, (i * Math.PI) / 3 + 0.25 * Math.sin(k * 0.44), 1, 0.62);
    pen.line(c);
  }
  // his cap and his foot
  for (const [high, w] of [
    [0.86, 1.1],
    [-0.86, 0.9],
  ]) {
    ptN = 0;
    for (let k = 0; k <= 10; k++) put(high, (k / 10) * 2 * Math.PI, 1.25, w);
    pen.line(c);
  }
}
// what hangs from his foot: three threads that come after him
function pelvyTassels(pen, at, c, a) {
  const [e, f] = pelvyAcross(PV.turn * 0.6),
    behind = v3.sub(PV.lag, PV.p),
    l = Math.min(0.24, v3.len(behind)) / (v3.len(behind) || 1);
  for (let i = 0; i < 3; i++) {
    const out = v3.add(v3.mul(e, Math.cos(i * 2.1)), v3.mul(f, Math.sin(i * 2.1)));
    ptN = 0;
    for (let k = 0; k <= 7; k++) {
      const q = k / 7,
        down = -PV_BODY.tall - q * 0.13,
        sway = 0.012 * Math.sin(PV.turn * 2.6 + i * 2 - q * 3) * q;
      pt(
        at[0] + PV.up[0] * down + out[0] * (0.018 + 0.02 * q + sway) + behind[0] * l * q * q,
        at[1] + PV.up[1] * down + out[1] * (0.018 + 0.02 * q + sway) + behind[1] * l * q * q,
        at[2] + PV.up[2] * down + out[2] * (0.018 + 0.02 * q + sway) + behind[2] * l * q * q,
        a * 0.75 * (1 - q) + 0.02,
        0.7 - 0.35 * q,
      );
    }
    pen.line(c);
  }
}
/* his three rings. each is a real ring on a tilt of its own, so it turns edge on, passes behind him and comes round the front. one
   he holds is lit in his colour, with a brighter stretch running round it; one still empty is a thin blue hint of itself. at
   three they rattle: more than he can keep still */
function pelvyRing(pen, at, i, c, cold, a) {
  const T = [0.42, 1.02, 1.45][i],
    way = PV.spun * [0.9, -0.62, 0.45][i] + i * 2.1,
    [e, f] = pelvyAcross(way),
    flat = v3.add(v3.mul(f, Math.cos(T)), v3.mul(PV.up, Math.sin(T))),
    lit = i < PV.held,
    come = PV.ring[i],
    full = PV.fullT > 0 && !pvQuiet() ? 1 : 0,
    rattle = full * 0.035 * Math.sin(clk * 61 + i * 2.1) * Math.min(1, PV.fullT * 40),
    // just won: it opens wide round him and falls in, past its place and back
    open = 1 + 4.2 * Math.pow(1 - come, 3) - 0.35 * Math.sin(Math.PI * smooth01((come - 0.55) / 0.45)) * (1 - come),
    r = ((9.8 + i * 4.7) / 85) * open * (1 + rattle + 0.16 * PV.hit + 0.2 * PV.in * punch - 0.3 * PV.charge),
    you1 = pelvyFace(at),
    runs = PV.spun * 2.4 + i * 2;
  ptN = 0;
  for (let k = 0; k <= 33; k++) {
    const q = (k / 33) * 2 * Math.PI,
      x1 = Math.cos(q) * r,
      y1 = Math.sin(q) * r,
      near =
        0.5 +
        (0.5 * ((e[0] * x1 + flat[0] * y1) * you1[0] + (e[1] * x1 + flat[1] * y1) * you1[1] + (e[2] * x1 + flat[2] * y1) * you1[2])) / r,
      run = Math.pow(0.5 + 0.5 * Math.cos(q - runs), 7),
      much = lit ? (0.3 + 0.55 * near + 0.75 * run) * smooth01(come * 5) : 0.07 + 0.17 * near;
    pt(
      at[0] + e[0] * x1 + flat[0] * y1,
      at[1] + e[1] * x1 + flat[1] * y1,
      at[2] + e[2] * x1 + flat[2] * y1,
      a * much,
      lit ? 1 + 0.5 * near : 0.55,
    );
  }
  pen.line(lit ? c : cold);
}
// his flame: small, with an edge, and never white. round it his colour, and round that a little of the blue
function pelvyFlame(pen, at, ink, a) {
  const b = (0.7 + 0.3 * PV.fill + 0.45 * PV.hit + 0.4 * PV.charge) * (1 + 0.05 * Math.sin(clk * 7)),
    u = PV.up,
    hot = pen.ink(pvPale(ink, 0.22)),
    own = pen.ink(ink);
  pen.glow(at, 20 / 85, own, 0.17 * a * b, 2.4);
  pen.glow(at, 34 / 85, pen.ink(PV_SHINE), 0.05 * a * b, 2.4);
  pen.glow(at, 5 / 85, own, 0.5 * a * b, 1.6);
  ptN = 0;
  for (let k = 0; k <= 8; k++) {
    const q = k / 8,
      h = (-0.45 + 1.05 * q) * PV_BODY.tall,
      w = 2.5 * Math.sin(Math.PI * Math.pow(0.08 + 0.92 * q, 0.62)) + 0.2,
      s = 0.006 * Math.sin(clk * 9 - q * 4) * q;
    pt(at[0] + u[0] * h + s, at[1] + u[1] * h, at[2] + u[2] * h, a * Math.min(1, 0.75 * b), w);
  }
  pen.line(hot);
}
// when he darts: a quarter of a second of where he was, thinning out. slow, he leaves nothing
function pelvyTrail(pen, c, a) {
  const P1 = PV.path,
    fast = clamp((v3.len(PV.v) - 1.1) / 2.6, 0, 1);
  if (P1.length < 3 || lessMotionStage() || fast < 0.02) return;
  ptN = 0;
  for (const q of P1.slice(-PT.length)) {
    const u = 1 - clamp((clk - q.t) / PV_PATH, 0, 1);
    pt(q.p[0], q.p[1], q.p[2], a * 0.6 * fast * u * u, 0.4 + 2.6 * u);
  }
  pen.line(c);
}
// an Echo in the air: a gold point with its own flight behind it. and the ring that opens round him when he has one
function pelvyEchoes(pen, at, a) {
  const gold = pen.ink(PV_GOLD);
  for (const m of PV.chase) {
    const on = clamp(m.life / 0.6, 0, 1) * Math.min(1, (AV.PELVY.echoLife - m.life) * 8);
    ptN = 0;
    for (let k = 0; k <= 6; k++) {
      const q = 1 - k / 6,
        s = 0.02 + q * 0.11;
      pt(m.p[0] - m.v[0] * s, m.p[1] - m.v[1] * s, m.p[2] - m.v[2] * s, 0.75 * on * (1 - q), 0.3 + 1.7 * (1 - q));
    }
    pen.line(gold);
    pen.glow(m.p, 3.4 / 85, gold, 0.95 * on, 1.5);
    pen.glow(m.p, 11 / 85, gold, 0.2 * on, 2.4);
  }
  if (PV.got <= 0) return;
  const [e, f] = pelvyAcross(0),
    r = (8 + 26 * (1 - PV.got * PV.got)) / 85;
  ptN = 0;
  for (let k = 0; k <= 40; k++) {
    const q = (k / 40) * 2 * Math.PI,
      o = v3.add(v3.mul(e, Math.cos(q) * r), v3.mul(f, Math.sin(q) * r));
    pt(at[0] + o[0], at[1] + o[1], at[2] + o[2], 0.8 * a * PV.got * PV.got, 1.1);
  }
  pen.line(gold);
}
function pelvyMotesDraw(pen, ink) {
  const hers = PV_HOST[shape] || PV_HOST.bode;
  for (const m of PV.motes) {
    const q = m.q,
      c = pen.ink([0, 1, 2].map((i) => lerp(hers[i], ink[i], q))),
      a = 0.6 * Math.sin(Math.PI * Math.min(1, q * 1.04));
    ptN = 0;
    for (let k = 0; k <= 3; k++) {
      const s = k / 3,
        p = moteAt(m, clamp(q - 0.09 * (1 - s), 0, 1));
      pt(p[0], p[1], p[2], a * s, 0.15 + 0.85 * Math.sin(Math.PI * Math.pow(s, 2.2)));
    }
    pen.line(c);
  }
}
// all of him, with the pen of the room he is in
function pelvyDraw() {
  const room = pelvyRoom(),
    pen = PV_PENS[room.pen],
    at = pelvyAt(),
    ink = pvInk(),
    c = pen.ink(ink),
    far = clamp(PV.eyeAt / Math.max(0.4, PV.eyeAt - at[2]), 0, 1.5),
    a = PV.seen * clamp(0.3 + 0.7 * far, 0, 1.1); // far off he is dimmer as well as smaller
  if (room.pen === 'bode') hidesNow();
  pelvyMotesDraw(pen, ink);
  if (a > 0.01) {
    pelvyTrail(pen, c, a);
    pelvyLantern(pen, at, c, a);
    pelvyTassels(pen, at, c, a);
    const cold = pen.ink(PV_SHINE);
    for (let i = 0; i < AV.PELVY.maxStacks; i++) pelvyRing(pen, at, i, c, cold, a);
    pelvyFlame(pen, at, ink, a);
  }
  pelvyEchoes(pen, at, a);
  pelvyPool(room, pen, at, c, a);
}

// ---- his light ----
// how much of it there is right now
const pelvyLight = () => (LY.pelvy ? PV.seen * (1 - 0.85 * PV.in) * (0.6 + 0.45 * PV.fill + 0.5 * PV.hit) * (calm ? 0.7 : 1) : 0);
// on the floor under him, where the floor does not work it out by itself
function pelvyPool(room, pen, at, c, a) {
  if (room.pen === 'pieces') return;
  const up = at[1] - PV.floor,
    k = pelvyLight() * a * 0.5 * Math.exp(-up * 1.5);
  if (k < 0.01) return;
  // a round light lying on the floor: wide and low, the way you see a floor from where you stand
  const on = [at[0], PV.floor, at[2]],
    r = 0.2 + 0.4 * up;
  pen.glow(on, r, c, k * 0.5, 2, room.low());
  pen.glow(on, r * 0.45, c, k * 0.5, 1.6, room.low());
}
/* on Bod-e: every string of hers near him takes some of his colour and is a little brighter for it. read by stroke(), for what is
   drawn between counts.room and counts.her */
const GREEN = { on: false, x: 0, y: 0, a: 0, k: 0, c: [0, 0, 0], ink: [0, 0, 0] };
function pelvyOnHer() {
  GREEN.a = pelvyLight();
  GREEN.on = GREEN.a > 0.02;
  if (!GREEN.on) return;
  const k = PV_ROOMS.bode.k,
    at = pelvyAt();
  see(at[0] * k, at[1] * k, at[2] * k);
  GREEN.x = SEE[0];
  GREEN.y = SEE[1];
  // near or behind her, his light is beside her; right at your eye it is not
  const off = at[2] - PV.host[2];
  GREEN.a *= Math.exp(-off * off * 0.55);
  const reach = 0.62 * R * CARD.s * SEE[2];
  GREEN.k = 1 / (reach * reach);
  GREEN.c = PV_PENS.bode.ink(pvInk());
}
// on Gali's water and floor, and on Wren's stones: told to the card
function pelvyTell(u) {
  if (!u.uLantern) return;
  const at = pelvyAt(),
    c = pvInk();
  CARD.gl.uniform4f(u.uLantern, at[0], at[1], -at[2], pelvyLight());
  CARD.gl.uniform3f(u.uLanternInk, c[0] / 255, c[1] / 255, c[2] / 255);
}
/* in Gali's room he is drawn twice: once for the wet floor, and once himself. behind her he goes into the picture of the room
   that she is looked through, so the water bends him; in front of her, over her */
function pelvyInPieces(when, pitch, deep) {
  if (!LY.pelvy) return;
  const behind = PV.in < 0.3 && PV.p[2] < PV.host[2], // once he is in the water he is drawn in it, over her
    pen = PV_PENS.pieces;
  if (when === 'before' && shape === 'tyde') {
    pen.flip = true;
    pelvyDraw();
    pen.flip = false;
  }
  if (when === 'any' || behind === (when === 'before')) pelvyDraw();
  pieceSend(pitch, deep);
}

/* α1.5: the Focused Frequency coming out of him. rings leave him one after another, and every stack spent
   makes it harder: one stack, a clean pulse; two, a stronger wave, faster; three, him blazing, with a
   still beam of light along every ring. On Gali the rings lie flat like ripples on her surface; in
   Hingez they stand tall and thin, the shape of the gap. */
function pelvyGiving(lx, ly, k, now) {
  const lv = ff.level || 1,
    col = pelvyCol(1).join(','),
    every = [0, 1.4, 0.9, 0.6][lv],
    reach = R * [0, 1.6, 2.4, 3.4][lv],
    squash = shape === 'tyde' ? 0.28 : shape === 'hinge' ? 2.4 : 1;
  const end = clamp((ff.dur - ff.t) / 2, 0, 1);
  ex.globalCompositeOperation = 'lighter';
  const n0 = Math.floor(ff.t / every);
  for (let i = 0; i < 6; i++) {
    const q = (ff.t - (n0 - i) * every) / 2.2; // each ring lives 2.2 s
    if (n0 - i < 0 || q < 0 || q > 1) continue;
    const r = 12 * k + q * reach,
      a = (1 - q) * (0.18 + lv * 0.07) * end;
    ex.lineWidth = Math.max(1, (1 + lv) * k * (1 - q * 0.5));
    ex.strokeStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
    ex.beginPath();
    if (squash >= 1) ex.ellipse(lx, ly, r / squash, r, 0, 0, Math.PI * 2);
    else ex.ellipse(lx, ly, r, r * squash, 0, 0, Math.PI * 2);
    ex.stroke();
  }
  // his heart, bigger while he gives: a core in his colour with the blue shine, wider at every stack
  const hr = R * (0.18 + lv * 0.08) * end * (1 + 0.08 * Math.sin(now * 6));
  const g = ex.createRadialGradient(lx, ly, 0, lx, ly, hr);
  g.addColorStop(0, 'rgba(' + col + ',' + (0.3 + lv * 0.08).toFixed(2) + ')');
  g.addColorStop(0.3, 'rgba(143,214,255,' + (0.08 + lv * 0.03).toFixed(2) + ')');
  g.addColorStop(1, 'rgba(143,214,255,0)');
  ex.fillStyle = g;
  ex.beginPath();
  ex.arc(lx, ly, hr, 0, Math.PI * 2);
  ex.fill();
  if (lv >= 3 && shape !== 'cyn') {
    // three: beams out of him, slow-turning, focused (a thin sliver each, never a wash)
    for (let j = 0; j < 6; j++) {
      const a = now * 0.25 + (j * Math.PI) / 3,
        L = reach * 0.8;
      ex.fillStyle = 'rgba(' + col + ',' + (0.12 * end).toFixed(3) + ')';
      ex.beginPath();
      ex.moveTo(lx, ly);
      ex.lineTo(lx + Math.cos(a - 0.006) * L, ly + Math.sin(a - 0.006) * L * (squash < 1 ? squash : 1));
      ex.lineTo(lx + Math.cos(a + 0.006) * L, ly + Math.sin(a + 0.006) * L * (squash < 1 ? squash : 1));
      ex.closePath();
      ex.fill();
    }
  }
  ex.globalCompositeOperation = 'source-over';
}
