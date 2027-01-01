/* ======================================================================
   AY-VEE · BOD-E · ON THE SCREEN (α1.6 sketch)
   what bode-rig, bode-dance, bode-light and bode-around decide, drawn by the graphics card. everything is light on light: short
   strokes with a bright core and a soft side, and round glows. close to you it is big and soft, far off small and dim.

   CONTENTS
     · the programs the card needs
     · the eye: where it stands, and where a place in the room lands on the screen
     · strokes and glows: two lists, sent in one go each
     · the room: the floor, the far lights, the rays
     · the circles and the hoops
     · her: her two lines, her hair, her sparks, her heart
     · the thread
     · Pelvy, when he is inside her
     · putting it together: her afterglow, her echo, the bloom, the cuts, the white and the black
     · one frame (bodeFrame)
   ====================================================================== */

const DRAW_VS = `#version 300 es
out vec2 uv;
void main() {
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  uv = q;
  gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0);
}`;
// one short piece of a line of light: a bright core, and a soft side
const DRAW_VS_STROKE = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
layout(location = 1) in vec4 b;
layout(location = 2) in vec3 ink;
uniform vec2 uRes;
out vec3 vInk;
out float vSide;
out float vWide;
out float vHow;
out float vAlong;
out float vLong;
void main() {
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1) * 2.0 - 1.0);
  vec2 d = b.xy - a.xy;
  vLong = length(d);
  d /= max(vLong, 0.001);
  // half a pixel longer at both ends, and there it fades: two pieces that meet add up to one line, with no bead and no gap
  vAlong = mix(-0.5, vLong + 0.5, q.x);
  float w = mix(a.z, b.z, q.x), e = w * 2.4 + 1.2;
  vec2 p = a.xy + d * vAlong + vec2(-d.y, d.x) * q.y * e;
  vSide = q.y * e;
  vWide = w;
  vHow = mix(a.w, b.w, q.x);
  vInk = ink;
  gl_Position = vec4(p / uRes * 2.0 - 1.0, 0.0, 1.0);
  gl_Position.y *= -1.0;
}`;
const DRAW_FS_STROKE = `#version 300 es
precision highp float;
in vec3 vInk;
in float vSide;
in float vWide;
in float vHow;
in float vAlong;
in float vLong;
out vec4 o;
void main() {
  float w = max(vWide, 0.55), ends = clamp(vAlong + 0.5, 0.0, 1.0) - clamp(vAlong - vLong + 0.5, 0.0, 1.0);
  o = vec4(vInk * vHow * ends * exp(-vSide * vSide / (w * w)) * min(1.0, vWide / 0.55), 1.0);
}`;
const DRAW_VS_GLOW = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
layout(location = 1) in vec4 b;
uniform vec2 uRes;
out vec2 vAt;
out vec4 vInk;
void main() {
  vAt = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vInk = b;
  gl_Position = vec4((a.xy + vAt * a.zw) / uRes * 2.0 - 1.0, 0.0, 1.0);
  gl_Position.y *= -1.0;
}`;
const DRAW_FS_GLOW = `#version 300 es
precision highp float;
in vec2 vAt;
in vec4 vInk;
out vec4 o;
void main() {
  float r = length(vAt);
  if (r > 1.0) discard;
  o = vec4(vInk.rgb * pow(1.0 - r, vInk.a), 1.0);
}`;
const DRAW_FS_SOFT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uPic;
uniform vec2 uStep;
out vec4 o;
void main() {
  vec3 s = vec3(0.0);
  float w = 0.0;
  for (int i = -4; i <= 4; i++) {
    float k = exp(-float(i * i) / 7.0);
    s += texture(uPic, uv + uStep * float(i)).rgb * k;
    w += k;
  }
  o = vec4(s / w, 1.0);
}`;
const DRAW_FS_ADD = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uPic;
uniform sampler2D uMore;
uniform float uKeep;
uniform float uTwo;
out vec4 o;
void main() {
  o = vec4(texture(uPic, uv).rgb * uKeep + (uTwo > 0.0 ? texture(uMore, uv).rgb * uTwo : vec3(0.0)), 1.0);
}`;
// her echo: how she was a moment ago, three times, each a little further out from her heart
const DRAW_FS_ECHO = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uA, uB, uC;
uniform vec2 uHeart;
uniform float uHow;
uniform vec3 uInk;
out vec4 o;
void main() {
  vec2 d = uv - uHeart;
  vec3 c = texture(uA, uHeart + d / (1.0 + 0.07 * uHow)).rgb * 0.62
    + texture(uB, uHeart + d / (1.0 + 0.16 * uHow)).rgb * 0.42
    + texture(uC, uHeart + d / (1.0 + 0.28 * uHow)).rgb * 0.28;
  float m = max(c.r, max(c.g, c.b));
  o = vec4(mix(c, uInk * m * 1.4, 0.35) * uHow, 1.0);
}`;
const DRAW_FS_ALL = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uRoom, uGlow, uSoft1, uSoft2, uSoft3, uThread;
uniform vec2 uRes, uHeart;
uniform vec3 uInk;
uniform float uHaze;        // 1: she is the room, and light lies in the air. near 0: she is herself, and every line is a line
uniform vec4 uOut;          // how far the cuts are, the white, the black, and a little noise's own number
out vec4 o;
float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }
/* soft light goes round what is bright. while she is herself it stays close to it and never lies in the gaps between her
   strings: ten colours spread over each other are a grey film, and a film takes the colour out of everything under it */
vec3 look(vec2 p) {
  vec3 near = texture(uSoft1, p).rgb;
  float m = max(near.r, max(near.g, near.b));
  return texture(uRoom, p).rgb + texture(uGlow, p).rgb * 0.4 + near * mix(0.3 * smoothstep(0.05, 0.42, m), 0.3, uHaze)
    + (texture(uSoft2, p).rgb * 0.22 + texture(uSoft3, p).rgb * 0.2) * uHaze;
}
/* the knife: cuts right across her, every strip slides the same way out on both sides, and her light comes through */
vec3 cuts(vec2 p, float cut) {
  float side = p.x < uHeart.x ? -1.0 : 1.0, away = (p.x - uHeart.x) * side;
  float a = floor(p.y * 9.0 + 0.3), f = fract(p.y * 9.0 + 0.3);
  float strip = a * 3.0 + step(h(a) * 0.5 + 0.2, f) + step(h(a + 9.0) * 0.3 + 0.66, f);
  float s = pow(cut, 0.8) * (0.006 + 0.085 * pow(h(strip + 3.0), 1.7)), q = 0.003 * cut;
  p.x = uHeart.x + side * abs(away - s);
  return vec3(look(p + vec2(q, 0.0)).r, look(p).g, look(p - vec2(q, 0.0)).b);
}
void main() {
  vec3 c = uOut.x > 0.0 ? cuts(uv, uOut.x) : look(uv);
  float r = length((uv - uHeart) * vec2(uRes.x / uRes.y, 1.0)), white = uOut.y, black = uOut.z;
  /* blinded: white runs out from her heart and takes everything; her colours hold on at the far edges last */
  float front = white * 2.1, in_ = smoothstep(front, front - 0.85, r) * smoothstep(0.0, 0.25, white);
  c = c * (1.0 + white * 3.0) + mix(uInk, vec3(1.0), smoothstep(0.1, 0.9, front - r)) * in_ * 3.4;
  /* and then the eye is black, and what is brightest comes back first: her heart */
  float crush = black * (0.2 + 1.3 * smoothstep(0.0, 1.1, r)) * 1.1, m = max(c.r, max(c.g, c.b)) + 1e-5;
  c *= mix(1.0, smoothstep(crush * 0.35, crush * 1.9 + 0.02, m), min(1.0, black * 6.0)) * (1.0 - black * smoothstep(0.55, 1.0, black) * 0.96);
  /* the thread goes on after the cuts, through the white and through the black */
  vec3 th = texture(uThread, uv).rgb;
  float tm = max(th.r, max(th.g, th.b)), hard = max(min(1.0, white * 3.0), step(0.0001, uOut.x));
  c = c * (1.0 - 0.5 * min(1.0, tm)) * (1.0 - 0.97 * hard * smoothstep(0.015, 0.22, tm)) + th * (1.0 + 0.25 * hard);
  /* the strongest channel bends at the top and the colour stays: nothing goes white by piling up */
  m = max(c.r, max(c.g, c.b)) + 1e-5;
  if (m > 0.6) c *= (0.6 + (1.0 - exp(-(m - 0.6) / 0.62)) * 0.39) / m;
  vec2 v = (uv - 0.5) * vec2(1.0, 0.92);
  c *= 1.0 - smoothstep(0.34, 0.74, length(v)) * 0.78 * (1.0 - white);
  /* the song's own words and buttons lie over the bottom, and have to be read */
  c *= 1.0 - 0.62 * smoothstep(0.24, 0.05, uv.y) * (1.0 - white);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2)) + (h(dot(gl_FragCoord.xy, vec2(1.0, 57.3)) + uOut.w) - 0.5) / 200.0;
  o = vec4(c, 1.0);
}`;
cardWants('bode', {
  dStroke: [DRAW_VS_STROKE, DRAW_FS_STROKE],
  dGlow: [DRAW_VS_GLOW, DRAW_FS_GLOW],
  dSoft: [DRAW_VS, DRAW_FS_SOFT],
  dAdd: [DRAW_VS, DRAW_FS_ADD],
  dEcho: [DRAW_VS, DRAW_FS_ECHO],
  dAll: [DRAW_VS, DRAW_FS_ALL],
});

/* ---- the eye ----
   it stands somewhere in the room and looks at her: it drifts round her, comes closer, and a kick nudges it */
const DRAW = {
  px: 200, // how many pixels of the window one of her lengths is, where she stands
  mid: 0, // how far down the window her middle is
  clear: null, // the part of the window nothing lies over, from and to
  lookAt: 0,
  u: 1, // how thick a line is, in the card's own pixels
  k: 200, // px, in the card's own pixels
  mx: 0,
  my: 0,
  x: 0,
  away: 5,
  heartFar: 5, // how far her heart is from the eye
  near: 0,
  m: [1, 0, 1, 0, 1, 0],
  now: 0, // real seconds, for what keeps its own time here
  seen: 0, // when she was last drawn, on the studio's clock
  kept: [], // her last pictures, for the echo
  keptAt: 0,
  vao: null,
};
/* she stands in the part of the window that nothing lies over: her feet on top of the song's own controls, her raised hands under
   the top. when the controls slide away or he immerses himself, she grows into the room */
const STAND_UNDER = ['title', 'meter'],
  STAND_OVER = ['transport', 'rail'];
function standClear() {
  const clear = [0, H];
  if (immersed || clipCx) return clear; // a clip has no controls in it: she stands in the whole picture
  const inTheWay = (id) => {
    const el = document.getElementById(id),
      r = el && !el.classList.contains('slid') ? el.getBoundingClientRect() : null;
    return r && r.height && r.left < W * 0.56 && r.right > W * 0.44 ? r : null;
  };
  for (const id of STAND_UNDER) {
    const r = inTheWay(id);
    if (r && r.bottom < H * 0.4) clear[0] = Math.max(clear[0], r.bottom);
  }
  for (const id of STAND_OVER) {
    const r = inTheWay(id);
    if (r && r.top > H * 0.5) clear[1] = Math.min(clear[1], r.top);
  }
  return clear;
}
function standIn(d) {
  DRAW.lookAt -= d;
  if (!DRAW.clear || DRAW.lookAt <= 0) {
    DRAW.clear = standClear(); // four times a second is plenty, and asking the page costs
    DRAW.lookAt = 0.25;
  }
  const [top, low] = DRAW.clear,
    tall = Math.min((low - top) / (isDesk() ? 3.3 : 2.75), W * 0.52, H * 0.272),
    mid = (top + low) / 2 + tall * 0.02, // her hands reach further up than her feet reach down
    k = DRAW.mid && d < 0.5 ? 1 - Math.exp(-d / 0.4) : 1;
  DRAW.px += (tall - DRAW.px) * k;
  DRAW.mid += (mid - DRAW.mid) * k;
}
function eyeSet(d) {
  const free = DANCE.free,
    C = DANCE.carry,
    t1 = LT.t,
    J = RIG.at,
    yaw1 = 0.42 * Math.sin(t1 * 0.21) + free * 0.35 * Math.sin(t1 * 0.33 + 1),
    tip = 0.07 + 0.09 * Math.sin(t1 * 0.17 + 1) + free * 0.16 * Math.sin(t1 * 0.27),
    lean = free * 0.12 * Math.sin(t1 * 0.4),
    near = -0.7 * (C.tunnel || 0) + 0.5 * (C.round || 0) + 0.35 * (C.over || 0) + 0.6 * (C.wings || 0) - 0.3 * (C.in || 0);
  DRAW.x += (J.heart[0] * 0.55 * (1 - free) - DRAW.x) * (1 - Math.exp(-d * 1.6));
  DRAW.near += (near - DRAW.near) * (1 - Math.exp(-d * 1.8));
  DRAW.away = 5 - 0.25 * Math.sin(t1 * 0.13) - 0.13 * FEEL.punch * (calm ? 0.3 : 1) + DRAW.near * free;
  DRAW.m = [Math.cos(yaw1), Math.sin(yaw1), Math.cos(tip), Math.sin(tip), Math.cos(lean), Math.sin(lean)];
  LT.eye = [DRAW.m[0], 0, -DRAW.m[1]];
  standIn(d);
  const tall = DRAW.px;
  DRAW.k = tall * CARD.s;
  DRAW.u = DRAW.k / 274;
  DRAW.mx = CARD.cv.width / 2;
  DRAW.my = DRAW.mid * CARD.s;
}
// where a place in the room lands: x and y in the card's pixels, how big things are there, how far from the eye. the answer is in SEE
const SEE = new Float64Array(4);
function see(x1, y1, z1) {
  const [a, b, c, d, e, f] = DRAW.m,
    x0 = x1 - DRAW.x,
    y0 = y1 + 0.05,
    x2 = x0 * a - z1 * b,
    z2 = x0 * b + z1 * a,
    y2 = y0 * c - z2 * d,
    far = DRAW.away - (y0 * d + z2 * c),
    k = 5 / Math.max(0.35, far);
  SEE[0] = DRAW.mx + (x2 * e - y2 * f) * k * DRAW.k;
  SEE[1] = DRAW.my - (x2 * f + y2 * e) * k * DRAW.k;
  SEE[2] = k;
  SEE[3] = far;
}
const seen = (p) => {
  see(p[0], p[1], p[2]);
  return [SEE[0], SEE[1], SEE[2], SEE[3]];
};

/* ---- strokes and glows ---- */
const STROKES = { most: 70000, n: 0, at: null },
  GLOWS = { n: 0, at: new Float32Array(8 * 200) };
STROKES.at = new Float32Array(STROKES.most * 11);
function stroke(x0, y0, w0, a0, x1, y1, w1, a1, c) {
  if (STROKES.n >= STROKES.most || (a0 < 0.0015 && a1 < 0.0015)) return;
  const o = STROKES.n++ * 11,
    b = STROKES.at;
  b[o] = x0;
  b[o + 1] = y0;
  b[o + 2] = w0;
  b[o + 3] = a0;
  b[o + 4] = x1;
  b[o + 5] = y1;
  b[o + 6] = w1;
  b[o + 7] = a1;
  b[o + 8] = c[0];
  b[o + 9] = c[1];
  b[o + 10] = c[2];
}
/* a pen: the place see() just told, joined to the one before it. her lines and circles are thousands of places a frame, so
   nothing here makes a new thing for each of them: that would have to be cleaned up, and the cleaning shows */
const PEN = { on: false, x: 0, y: 0, w: 0, a: 0 };
const penUp = () => (PEN.on = false);
function penTo(w, a, c) {
  if (SEE[3] < 0.5) return penUp(); // past your eye
  if (PEN.on) stroke(PEN.x, PEN.y, PEN.w, PEN.a, SEE[0], SEE[1], w, a, c);
  PEN.on = true;
  PEN.x = SEE[0];
  PEN.y = SEE[1];
  PEN.w = w;
  PEN.a = a;
}
const MIXED = [0, 0, 0];
function mixed(a, b, k) {
  for (let m = 0; m < 3; m++) MIXED[m] = a[m] + (b[m] - a[m]) * k;
  return MIXED;
}
function glow(x1, y1, rx, ry, c, a, edge) {
  if (GLOWS.n >= 200) return;
  GLOWS.at.set([x1, y1, rx, ry, c[0] * a, c[1] * a, c[2] * a, edge], GLOWS.n++ * 8);
}
function drawLists() {
  const gl = CARD.gl,
    list = (bytes, parts, step) => {
      const vao = gl.createVertexArray(),
        b = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
      parts.forEach(([n, from], i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, step, from);
        gl.vertexAttribDivisor(i, 1);
      });
      return { vao, b };
    };
  DRAW.strokes = list(
    STROKES.at.byteLength,
    [
      [4, 0],
      [4, 16],
      [3, 32],
    ],
    44,
  );
  DRAW.glows = list(
    GLOWS.at.byteLength,
    [
      [4, 0],
      [4, 16],
    ],
    32,
  );
  DRAW.vao = CARD.vao; // a card that was lost and came back has a new one: then these are made again
  DRAW.kept = [];
}
// light on light into a picture: the whole of a list, or a part of it (from, to)
function sendList(name, prog, data, step, pic, from, to) {
  if (to <= from) return;
  const gl = CARD.gl,
    { p, u } = CARD.progs[prog],
    L = DRAW[name];
  cardInto(pic);
  gl.useProgram(p);
  gl.uniform2f(u.uRes, CARD.cv.width, CARD.cv.height);
  gl.bindVertexArray(L.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, L.b);
  gl.bufferData(gl.ARRAY_BUFFER, (to - from) * step * 4, gl.DYNAMIC_DRAW); // a fresh one, so the card never waits for the last frame's
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, from * step, (to - from) * step);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(CARD.vao);
}

/* ---- the room ---- */
const FLOOR_AT = -1.56;
function drawRoom(ink) {
  const u = DRAW.u,
    h1 = RIG.at.heart,
    [hx, hy] = seen(h1),
    k = DRAW.k;
  if (LY.floor) drawFloor(ink, h1, u);
  if (LY.lights) {
    for (const l of LAMPS) {
      const [lx, ly, near] = seen(l.at),
        c = INK[l.ci],
        r = 40 * u * l.r * near * (1 + l.hit);
      glow(lx, ly, r, r, c, l.on * 0.75 + l.hit * 0.9, 2.6);
      glow(lx, ly, 4.6 * u * near, 4.6 * u * near, v3.mix(c, [1, 1, 1], 0.45), 1.1 * l.on + l.hit, 1);
      if (l.hit > 0.02) glow(lx, ly, 330 * u * (0.8 + 0.5 * l.r), 250 * u, c, l.hit * 0.045, 2.4);
    }
  }
  // she lights the room
  const light = (0.008 + 0.01 * FEEL.voice + 0.032 * FEEL.flash + 0.012 * BD.room) * (1 - 0.4 * DANCE.calm) * lerp(0.22, 1, haze());
  glow(hx, hy, k * (1.7 + 0.5 * FEEL.voice + BD.room * 0.8), k * (1.5 + BD.room * 0.5), ink, light, 1.9);
  if (LY.lights) for (const q of RAYS) if (q.max) drawRay(q, h1, u);
}
function drawFloor(ink, h1, u) {
  const lit = (0.05 + 0.34 * FEEL.flash + 0.1 * FEEL.voice) * (1 - 0.75 * DANCE.free) * DANCE.alive,
    far = (x1, z1) => lit * Math.exp(-((x1 - h1[0]) ** 2 + (z1 - h1[2]) ** 2) * 0.32),
    piece = (x0, z0, x1, z1, k) => {
      penUp();
      see(x0, FLOOR_AT, z0);
      penTo(0.9 * u * SEE[2], far(x0, z0) * k, ink);
      see(x1, FLOOR_AT, z1);
      penTo(0.9 * u * SEE[2], far(x1, z1) * k, ink);
    };
  for (let k = -6; k <= 6; k++) {
    for (let m = -4; m < 4; m++) {
      piece(m, k * 0.62, m + 1, k * 0.62, 0.62);
      if (Math.abs(k) < 6) piece(k * 0.62, m * 0.95, k * 0.62, (m + 1) * 0.95, 0.3);
    }
  }
}
function drawRay(q, h1, u) {
  const e = Math.sin(Math.PI * clamp(q.life / q.max, 0, 1)),
    long = (0.1 + 0.2 * q.d) * (0.8 + 0.5 * BD.room),
    how = e * (0.13 + 0.3 * BD.room) * q.dim,
    [dx, dy, dz] = q.dir;
  penUp();
  for (let k = 0; k < 3; k++) {
    const d = q.d + (long * k) / 2;
    see(h1[0] + dx * d, h1[1] + dy * d, h1[2] + dz * d);
    penTo((k === 1 ? 1.1 : 0.55) * u * SEE[2], k === 0 ? 0 : k === 1 ? how : how * 0.15, INK[q.ci]);
  }
}

/* ---- the circles ----
   two halves that belong together: pressed in, they come to a point (not yet); apart, there is a little dent (maybe). three
   of them stay for as long as she is the room, and lean like a gyroscope */
function drawCircle(g, ink) {
  const free = DANCE.free,
    O = DANCE.out,
    home = O.home < 0 ? 0 : ramp01(O.home, 0, 2),
    beat = g.stay === 1 ? FEEL.punch : g.stay === 2 ? FEEL.bass : FEEL.voice;
  let r, a, w;
  if (g.stay) {
    r = [0.62, 1.12, 1.72][g.stay - 1] * (1 - Math.exp(-g.age / 0.22)) * (1 + [0.2, 0.13, 0.12][g.stay - 1] * beat);
    a = [0.95, 0.62, 0.36][g.stay - 1] * (0.55 + 0.85 * beat) * (1 - home) * smooth01(g.age / 0.12);
    w = [1.7, 1.5, 1.3][g.stay - 1];
  } else {
    const q = g.age / 2;
    r = g.scale * (0.3 + 1.75 * (1 - Math.exp(-g.age * 1.5)));
    a = g.a * Math.pow(1 - q, 1.7) * smooth01(g.age / 0.07) * 0.85;
    w = lerp(2.2, 1, q);
  }
  const c = g.stay ? v3.mix(INK[6], ink, 0.18) : v3.mix(INK[6], INK[g.ci], 0.45),
    apart = (lerp(RIG.at.open, 0.12 + 0.95 * FEEL.voice, free) - 0.42) * 0.46 * r,
    t1 = LT.t,
    lean = g.stay ? fr3.turn(0.55 * free * Math.sin(t1 * 0.42 + g.stay * 1.9), 0.42 * free * Math.sin(t1 * 0.35 + g.stay * 2.6), 0) : null,
    mid = g.stay ? RIG.at.heart : g.at,
    from = Math.acos(clamp(-apart / r, -0.95, 0.95));
  see(mid[0], mid[1], mid[2]);
  const [mx, my, mk] = SEE;
  for (const s of [-1, 1]) {
    penUp();
    for (let k = 0; k <= 56; k++) {
      const th = -from + (2 * from * k) / 56,
        px = s * (apart + r * Math.cos(th)),
        py = r * Math.sin(th);
      if (lean) {
        const [X, Y] = lean;
        see(mid[0] + X[0] * px + Y[0] * py, mid[1] + X[1] * px + Y[1] * py, mid[2] + X[2] * px + Y[2] * py);
      } else {
        SEE[0] = mx + px * mk * DRAW.k;
        SEE[1] = my - py * mk * DRAW.k;
      }
      const near = lean ? clamp(Math.pow(SEE[2], 2.2), 0.35, 2) : 1;
      penTo(w * DRAW.u * Math.sqrt(near), a * near, c);
    }
  }
}
// a quiet thing from the back of the song: a thin hoop that slips off her at its own height, and lies the way her bone lies there
function drawHoop(q) {
  const J = RIG.at,
    free = DANCE.free,
    grown = 1 - Math.exp(-q.age * 5.5),
    a = q.a * smooth01(q.age / 0.05) * Math.pow(1 - q.age / 0.75, 1.6) * 0.95,
    high = q.band === 3,
    n = [8, 6, 2][q.band] || 0;
  let mid = high ? J.head : onTable(TB.back, [0.96, 0.66, 0.24][q.band]),
    up = high ? J.atHead[1] : v3.unit(v3.sub(J.back[n], J.back[n + 1]));
  if (free > 0.01) {
    up = v3.unit(v3.mix(up, [0.25 * Math.sin(q.ph), 1, 0.25 * Math.cos(q.ph)], free));
    mid = v3.mix(mid, v3.add(J.heart, [0, [-1.15, -0.5, 0.5, 1.15][q.band], 0]), free);
  }
  const r = lerp([0.3, 0.16, 0.24, 0.14][q.band] + 0.34 * grown, 0.12 + 1.1 * grown, free),
    e1 = v3.unit(v3.cross(up, Math.abs(up[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    e2 = v3.cross(up, e1),
    ink = v3.mix(INK[q.ci], [1, 1, 1], 0.12);
  penUp();
  for (let k = 0; k <= 40; k++) {
    const th = (k / 40) * 2 * Math.PI,
      cs = Math.cos(th) * r,
      sn = Math.sin(th) * r,
      deep = e1[2] * cs + e2[2] * sn,
      front = clamp(0.5 + (deep / r) * 0.5, 0.18, 1);
    see(mid[0] + e1[0] * cs + e2[0] * sn, mid[1] + e1[1] * cs + e2[1] * sn, mid[2] + deep);
    penTo(1.5 * DRAW.u * SEE[2], a * front * (0.55 + 0.45 * Math.sin(th * 2 + q.ph)), ink);
  }
}

/* ---- her ----
   while she is herself, louder is sharper: her lines get brighter and finer, and nothing of her lies in the air. what trails is
   her hands and her hair, thin and soon gone. the haze is for when she lets go */
const haze = () => (DANCE.out.on && DANCE.out.home < 0 ? 1 : smooth01(DANCE.free));
const loudNow = () => Math.min(1, 0.3 * FEEL.voice + 0.35 * FEEL.bass + 0.65 * FEEL.punch + 0.35 * FEEL.clap);
// how bright a place on her two lines is: the note she hears is a light on them, and every sound runs along them
const LINE_X = new Float64Array(LINE_AT),
  LINE_Y = new Float64Array(LINE_AT),
  LINE_LIT = new Float64Array(LINE_AT),
  LINE_BY = new Int8Array(LINE_AT); // which sound lights it, by its colour. -1: the note, in her heart's
const lineBump = (v, wide) => Math.exp((-v * v) / (wide * wide));
function lineLight(k, p, tone) {
  const H1 = RIG.at.heart,
    y1 = p[1] - H1[1],
    d = farOff(p[0] - H1[0], y1, p[2] - H1[2]),
    low = FEEL.low[0] * lineBump(y1 + 0.72, 0.16) + FEEL.low[1] * lineBump(y1 + 0.2, 0.13) + FEEL.low[2] * lineBump(y1 - 0.32, 0.12);
  LINE_LIT[k] = 0.9 * FEEL.voice * lineBump(y1 - tone, 0.2) + 0.55 * low;
  LINE_BY[k] = -1;
  for (const u of LT.pulses) {
    const g = (d - u.age * u.sp) / 0.13;
    if (g < -2 || g > 2) continue;
    const q = u.a * 0.75 * Math.exp(-g * g - u.age);
    LINE_LIT[k] += q;
    if (u.ci >= 0 && q > 0.2) LINE_BY[k] = u.ci;
  }
}
// the colour between two knots: one runs into the other, it never changes at a border
const LINE_INK = new Float64Array(LINE_AT * 3);
function lineInk(j, f) {
  for (let m = 0; m < 3; m++) MIXED[m] = LINE_INK[j * 3 + m] * (1 - f) + LINE_INK[j * 3 + 3 + m] * f;
  return MIXED;
}
// where an easy curve through four numbers is, between the middle two
const between = (a, b, c, d, f) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
function drawSideLine(K, how, ink, heartInk, tone) {
  const last = LINE_AT - 1,
    n = last * 3;
  for (let k = 0; k < LINE_AT; k++) {
    see(K[k][0], K[k][1], K[k][2]);
    LINE_X[k] = SEE[0];
    LINE_Y[k] = SEE[1];
    lineLight(k, K[k], tone);
    LINE_INK.set(mixed(ink, LINE_BY[k] < 0 ? heartInk : INK[LINE_BY[k]], clamp(LINE_LIT[k] * how.more, 0, 1)), k * 3);
  }
  penUp();
  for (let k = 0; k <= n; k++) {
    const u = k / n,
      j = Math.min(last - 1, Math.floor(k / 3)),
      f = k / 3 - j,
      a0 = Math.max(0, j - 1),
      d0 = Math.min(last, j + 2),
      near = Math.min(last, Math.round(k / 3)),
      l = LINE_LIT[near] * how.more,
      e = smooth01(u * 3) * Math.min(1, (1 - u) * 5 + 0.05);
    SEE[0] = between(LINE_X[a0], LINE_X[j], LINE_X[j + 1], LINE_X[d0], f);
    SEE[1] = between(LINE_Y[a0], LINE_Y[j], LINE_Y[j + 1], LINE_Y[d0], f);
    SEE[3] = 5;
    penTo((0.72 + 0.5 * Math.sin(Math.PI * u)) * how.thin * DRAW.u, how.a * e + l * 0.8 * e, lineInk(j, f));
  }
}
// an easy curve through places in the room
function curveThrough(pts, f0) {
  const j = Math.min(pts.length - 2, Math.floor(f0)),
    a = pts[Math.max(0, j - 1)],
    b = pts[j],
    c = pts[j + 1],
    d = pts[Math.min(pts.length - 1, j + 2)];
  return [0, 1, 2].map((m) => between(a[m], b[m], c[m], d[m], f0 - j));
}
function drawLines(ink, black) {
  const bodily = Math.pow(1 - DANCE.free, 1.6);
  if (bodily < 0.01) return;
  const loud = loudNow(),
    // the brighter, the more colour: they never go pale
    own = v3.mix(v3.mix([1, 0.8, 0.92], INK[6], 0.4), ink, 0.35 + 0.5 * loud),
    how = {
      a: (0.5 + 2 * loud) * (1 - 0.15 * DANCE.calm) * (1 - black * 0.9) * bodily,
      more: bodily,
      thin: 1.05 - 0.25 * loud,
    },
    tone = lerp(-1, 0.62, FEEL.tone);
  // each is a line with a soft side to it, and a fine bright one down its middle
  for (const L of sideLine) {
    const K = L.at.map((q) => q.v);
    drawSideLine(K, { ...how, a: how.a * 0.3, more: how.more * 0.3, thin: 2.5 }, own, ink, tone);
    drawSideLine(K, how, own, ink, tone);
  }
}
/* a hard bass: how she stands right then leaves her, three times, as one clean line each, and goes out into the room. never a
   soft copy of her: that was the fog */
function drawEchoLine(K, side, out, w, a, c) {
  const H1 = RIG.at.heart,
    last = K.length - 1;
  for (let k = 0; k <= last; k++) {
    const q = K[k],
      go = 1 + 0.2 * out;
    see(
      H1[0] + (q[0] - H1[0]) * go + LT.eye[0] * side * 0.24 * out,
      H1[1] + (q[1] - H1[1]) * go,
      H1[2] + (q[2] - H1[2]) * go + LT.eye[2] * side * 0.24 * out,
    );
    LINE_X[k] = SEE[0];
    LINE_Y[k] = SEE[1];
  }
  penUp();
  for (let k = 0; k <= last * 3; k++) {
    const u = k / (last * 3),
      j = Math.min(last - 1, Math.floor(k / 3)),
      f = k / 3 - j,
      a0 = Math.max(0, j - 1),
      d0 = Math.min(last, j + 2);
    SEE[0] = between(LINE_X[a0], LINE_X[j], LINE_X[j + 1], LINE_X[d0], f);
    SEE[1] = between(LINE_Y[a0], LINE_Y[j], LINE_Y[j + 1], LINE_Y[d0], f);
    SEE[3] = 5;
    penTo(w, a * Math.min(1, u * 6, (1 - u) * 6), c);
  }
}
function drawEchoes() {
  const bodily = Math.pow(1 - DANCE.free, 2);
  if (bodily < 0.01) return;
  for (const q of LT.echoes) {
    for (let n = 0; n < 3; n++) {
      const t1 = q.age - n * 0.085;
      if (t1 <= 0 || t1 > ECHO_LONG) continue;
      const u = t1 / ECHO_LONG,
        out = 1.5 * (1 - Math.exp(-t1 * 3.6)),
        a = q.a * [1, 0.72, 0.5][n] * smooth01(t1 / 0.03) * Math.pow(1 - u, 1.5) * bodily,
        w = lerp(1.15, 0.7, u) * DRAW.u;
      q.lines.forEach((K, i) => drawEchoLine(K, i % 2 ? 1 : -1, out, w, a, INK[q.ci]));
    }
  }
}
function drawHair(ink, black) {
  const bodily = Math.pow(1 - DANCE.free, 4); // it is the last of her to come back
  if (bodily < 0.01) return;
  const a =
    (0.16 + 0.22 * FEEL.voice + 0.2 * FEEL.punch + 0.16 * FEEL.hat + 0.3 * FEEL.low[3] + 0.2 * DANCE.line) *
    bodily *
    (1 - black * 0.9) *
    (1 - 0.3 * DANCE.calm);
  for (const q of HAIR) {
    const c = v3.mix(INK[q.ci], ink, 0.45);
    penUp();
    for (let k = 0; k < HAIR_KNOTS; k++) {
      const u = k / (HAIR_KNOTS - 1);
      see(q.at[k * 3], q.at[k * 3 + 1], q.at[k * 3 + 2]);
      penTo((1.15 - 0.7 * u) * DRAW.u, a * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.3))) * (1 - u * 0.6), c);
    }
  }
}
// how bright a spark is: near her heart more, and with what she hears right now
function sparkBright(i, d, fm) {
  const kind = SP.kind[i],
    thin = kind === SP_KIND.leg || (kind === SP_KIND.flow && !SP.armed[i]) ? 1 - 0.72 * clamp(SP.u[i], 0, 1) : 1,
    own = kind === SP_KIND.skirt ? 0.3 * FEEL.bass : kind === SP_KIND.arm ? 0.16 : kind === SP_KIND.head ? 0.22 : 0,
    onHer =
      (0.32 + 0.12 * Math.exp(-d * 1.8) + 0.12 * FEEL.voice + 0.2 * FEEL.punch + own * 0.8) *
      thin *
      (0.03 + 0.97 * smooth01((d - 0.07) / 0.26)) *
      (1 - 0.25 * DANCE.calm),
    inRoom = (0.24 + 0.3 * FEEL.voice + 0.26 * FEEL.bass + 0.55 * FEEL.punch) * (1.15 - 0.45 * Math.min(1, SP.far[i]));
  let a = lerp(onHer, inRoom, fm) * (kind === SP_KIND.free ? fm : 1) + SP.lit[i] * lerp(0.42, 0.9, fm);
  if (SP.off[i] > 0) a *= SP.off[i];
  a *= SP.born[i] * (1 - 0.25 * DANCE.gather);
  if (d < 0.3) a *= 0.25 + 0.75 * smooth01(d / 0.3);
  // what is behind her is darker and what is before her brighter: that is what makes her round
  const before = DRAW.heartFar - SEE[3],
    deep = before < 0 ? Math.max(0.14, 1 + before * 2.4) : 1 + Math.min(0.35, before * 1.1);
  return a * lerp(deep, 1, fm);
}
const spInk = [0, 0, 0];
function sparkInk(i, fm, ink) {
  const own = INK[(SP.ci[i] + Math.floor(LT.t * 0.35 + SP.ph[i])) % 10],
    hers = SP.kind[i] === SP_KIND.flow ? 0.5 * (1 - clamp(SP.u[i], 0, 1)) : 0.16,
    lit = SP.lit[i] > 0.1 && SP.litBy[i] > -3 ? clamp(SP.lit[i], 0, 1) : 0,
    by = SP.litBy[i] < 0 ? ink : INK[SP.litBy[i]];
  for (let m = 0; m < 3; m++) {
    const c = own[m] + (ink[m] - own[m]) * hers;
    spInk[m] = c + (by[m] - c) * lit;
  }
}
/* the string behind a spark. on her body it is the way the spark went on her, never the way she went: so however hard she moves,
   every string stays short and by itself. toward her hands that lets go, and the string is left in the air */
const stringStays = (i) => {
  const kind = SP.kind[i];
  return kind === SP_KIND.arm || (kind === SP_KIND.flow && SP.armed[i]) ? 1 - ramp01(SP.u[i], 0.4, 0.75) : 1;
};
const onHands = (i) => SP.kind[i] !== SP_KIND.free && stringStays(i) < 0.5;
function drawSpark(i, dyn, ink) {
  const fm = SP.room[i],
    h1 = RIG.at.heart,
    many = Math.min(SP.held[i], Math.round((SP.kind[i] === SP_KIND.flow ? 10 : 8) * (1 + 1.6 * fm)));
  if (many < 1) return;
  see(SP.x[i], SP.y[i], SP.z[i]);
  if (SEE[3] < 0.55) return; // past your eye
  const d = farOff(SP.x[i] - h1[0], SP.y[i] - h1[1], SP.z[i] - h1[2]),
    far = SEE[3] - DRAW.away,
    // close ones are big and soft, far ones small and dim
    soft = far < 0 ? Math.min(3.4, far * far * 0.42) : Math.min(1.1, far * 0.13),
    a = ((sparkBright(i, d, fm) * dyn) / (1 + soft * 0.95)) * (far > 0 ? 1 / (1 + far * 0.24) : 1);
  if (a < 0.004) return;
  sparkInk(i, fm, ink);
  const w = SP.size[i] * (1 + SP.lit[i] * 0.5) * DRAW.u * 1.1 * (1 + soft),
    step = fm > 0.5 ? 2 : 1,
    stays = (1 - fm) * stringStays(i),
    A = heldBy(i) * 3;
  let px = SEE[0],
    py = SEE[1],
    pw = w * 0.2 * SEE[2],
    pa = a * (1 - Math.min(1, soft * 1.6));
  for (let k = 0; k < many; k += step) {
    const o = (i * TRAIL + ((LT.slot - k + TRAIL) % TRAIL)) * 3,
      u = 1 - (k + 1) / (many + 1),
      e = a * u * u * (1 - Math.min(1, soft * 1.6) * smooth01((u - 0.55) / 0.45));
    const was = ((LT.slot - k + TRAIL) % TRAIL) * HELD_BY * 3 + A;
    see(
      SP.trail[o] + (HELD_NOW[A] - HELD[was]) * stays,
      SP.trail[o + 1] + (HELD_NOW[A + 1] - HELD[was + 1]) * stays,
      SP.trail[o + 2] + (HELD_NOW[A + 2] - HELD[was + 2]) * stays,
    );
    if (SEE[3] < 0.5) return;
    // its tip is fine, like its end: nothing of her is cut off square
    const wide = w * (0.35 + 0.65 * u) * Math.min(1, 0.2 + (0.34 * k) / step) * SEE[2];
    stroke(SEE[0], SEE[1], wide, e, px, py, pw, pa, spInk);
    pw = wide;
    px = SEE[0];
    py = SEE[1];
    pa = e;
  }
}
// hands: only the ones on her hands, or only all the others
function drawSparks(ink, hands) {
  const hit = Math.max(FEEL.punch, 0.75 * FEEL.clap, 0.8 * FEEL.bass, 0.55 * FEEL.voice),
    // the room is as bright as what she hears, right now. on her body that is for her lines to say
    dyn =
      (lerp(0.5 + 0.9 * hit, 1, 0.45 * DANCE.calm) * DANCE.free + (0.85 + 0.5 * hit) * (1 - DANCE.free)) *
      (0.35 + 0.65 * DANCE.alive) *
      (calm ? 0.75 : 1),
    at = sparksNow();
  for (let n = 0; n < at.length; n += 2) {
    for (let i = at[n]; i < at[n + 1]; i++) if (SP.here[i] && onHands(i) === hands) drawSpark(i, dyn, ink);
  }
}
// her heart: the smallest and the clearest thing there is
function drawHeart(ink) {
  const [x1, y1, k] = seen(RIG.at.heart),
    g = DANCE.gather,
    b = (1 + 0.5 * heart.hit + 0.25 * FEEL.voice) * (0.45 + 0.55 * DANCE.alive) * (calm ? 0.75 : 1),
    air = haze(),
    // on her a hit makes the heart itself brighter; the light round it stays inside her chest. in the room it may flood
    wide = DRAW.k * lerp(0.26, 0.42 * (1 + 0.35 * heart.hit), air) * (1 - 0.3 * g) * k,
    mid = 30 * DRAW.u * lerp(0.9, 1 + 0.5 * heart.hit, air) * k,
    round = lerp(0.8, b, air);
  glow(x1, y1, wide, wide, ink, (0.2 + 0.9 * g) * round, 3);
  glow(x1, y1, mid, mid, ink, 3 * round, 2.2);
  glow(x1, y1, 9 * DRAW.u * k, 9 * DRAW.u * k, v3.mix(ink, [1, 1, 1], 0.55), 14 * b, 0.8);
}

/* ---- the thread ----
   along her back, through her head and out of her; when she is the room, right across it. a string that is bowed: two soft
   edges that swell between its still places, and one bright line */
// on her it goes up through her head and a little way out of it, lifting as it thins
function threadOut(y1) {
  const J = RIG.at,
    u = clamp((y1 - 0.3) / Math.max(0.01, seam.long - 0.3), 0, 1),
    out = v3.add(J.crown, v3.mul(v3.unit(v3.add(J.atHead[1], [0, 1.1, 0])), 0.16));
  return curveThrough([J.neck, J.skull, J.crown, out], u * 3);
}
function seamPlace(s) {
  const J = RIG.at,
    y1 = s * seam.long,
    at = 3 - y1 / 0.1,
    bodily = at < 0 ? threadOut(y1) : at > 9 ? v3.add(J.back[9], [0, y1 + 0.6, 0]) : onTable(TB.back, at / 9),
    t1 = LT.t,
    room = [
      J.heart[0] + 0.3 * Math.sin(s * 2.1 + t1 * 0.4) * s * s,
      J.heart[1] + y1,
      J.heart[2] + 1.1 * Math.sin(s * 1.5 - t1 * 0.33) * s * s,
    ];
  return v3.mix(bodily, room, smooth01(DANCE.free));
}
function drawSeam() {
  if (seam.a < 0.004) return;
  const N = 84,
    P1 = [];
  for (let k = 0; k <= N; k++) {
    const s = (k / N) * 2 - 1,
      d = Math.abs(s) * seam.long;
    let pluck = 0;
    for (const a of seam.plucks) {
      const g = (d - a * 2.6) / 0.16;
      if (g > -3 && g < 3) pluck += Math.exp(-g * g - a * 1.3);
    }
    P1.push({
      p: seamPlace(s),
      swell: 0.016 * Math.sin(Math.PI * seam.nodes * (s + 1)) * (0.5 + seam.a),
      pluck,
      end: 1 - Math.pow(Math.abs(s), 3),
    });
  }
  const mag = v3.mix(INK[6], [1, 0.16, 0.86], 0.6),
    hot = v3.mix(mag, [1, 0.85, 1], 0.5),
    bright = Math.pow(seam.a, 0.6);
  for (const [side, wide, how, c] of [
    [1, 1, 0.34, mag],
    [-1, 1, 0.34, mag],
    [0, 13, 0.05, mag],
    [0, 4, 0.13, mag],
    [0, 1.25, 1.15, hot],
  ]) {
    penUp();
    for (const q of P1) {
      const shake = q.swell * 0.35 * Math.sin(LT.t * 41) + q.pluck * 0.035 * Math.sin(LT.t * 30),
        off = side ? side * (q.swell * 1.6 + q.pluck * 0.05) : shake;
      see(q.p[0] + LT.eye[0] * off, q.p[1], q.p[2] + LT.eye[2] * off);
      penTo(wide * DRAW.u * Math.sqrt(SEE[2]) * (1 + q.pluck), how * q.end * bright * (1 + 1.6 * q.pluck), c);
    }
  }
}

/* ---- Pelvy, inside her ----
   in a Focus he dives into her heart and stays, and she lets go through him: his lantern, and his three rings round it */
function drawPelvy() {
  BD.pelvy = ff.on && ff.shape === 'bode' && LY.pelvy ? smooth01((ff.t - 0.5) / 0.4) * smooth01((ff.dur - ff.t) / 1.5) : 0;
  if (BD.pelvy < 0.01) return;
  const c = pelvyCol(1).map((v) => Math.pow(v / 255, 2.2)),
    [x1, y1, k] = seen(RIG.at.heart),
    a = BD.pelvy * (0.7 + 0.5 * FEEL.punch);
  glow(x1, y1, 62 * DRAW.u * k, 62 * DRAW.u * k, c, 0.8 * a, 2.4);
  for (let i = 0; i < 3; i++) {
    const held = i < (ff.level || 1),
      r = (19 + i * 9) * DRAW.u * k * (1 + 0.2 * FEEL.punch),
      tilt = LT.t * (0.9 + i * 0.3) + i * 2.1;
    penUp();
    for (let m = 0; m <= 32; m++) {
      const th = (m / 32) * 2 * Math.PI,
        ex1 = Math.cos(th) * r,
        ey1 = Math.sin(th) * r * 0.34;
      SEE[0] = x1 + ex1 * Math.cos(tilt) - ey1 * Math.sin(tilt);
      SEE[1] = y1 + ex1 * Math.sin(tilt) + ey1 * Math.cos(tilt);
      SEE[3] = 5;
      penTo(1.2 * DRAW.u, (held ? 1.1 : 0.16) * a, c);
    }
  }
}

/* ---- putting it together ---- */
function fillWith(prog, into, pics, tell) {
  const gl = CARD.gl,
    { p, u } = CARD.progs[prog];
  cardInto(into);
  gl.useProgram(p);
  pics.forEach(([name, pic], i) => {
    cardRead(i, pic);
    gl.uniform1i(u[name], i);
  });
  tell(gl, u);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function wiped(name, w, h1, back) {
  const gl = CARD.gl,
    pic = cardPicture(name, w, h1, true);
  cardInto(pic);
  gl.clearColor(...(back || [0, 0, 0]), 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return pic;
}
/* her echo: she keeps a small picture of herself forty times a second, for half a second. how she was .12, .27 and .45 ago
   comes out from behind her, more on every hit */
const ECHO_EVERY = 1 / 40,
  ECHO_KEEP = 20;
function echoKeep(her) {
  if (DRAW.now - DRAW.keptAt < ECHO_EVERY && DRAW.kept.length) return;
  DRAW.keptAt = DRAW.now;
  const slot = DRAW.kept.length < ECHO_KEEP ? DRAW.kept.length : DRAW.kept.reduce((m, q, i, all) => (q.t < all[m].t ? i : m), 0),
    w = Math.ceil(CARD.cv.width / 3),
    h1 = Math.ceil(CARD.cv.height / 3),
    pic = cardPicture('bodeWas' + slot, w, h1, true);
  fillWith('dAdd', pic, [['uPic', her]], (gl, u) => {
    gl.uniform1f(u.uKeep, 1);
    gl.uniform1f(u.uTwo, 0);
  });
  DRAW.kept[slot] = { pic, t: DRAW.now };
}
const echoWas = (secs) => DRAW.kept.reduce((m, q) => (Math.abs(DRAW.now - secs - q.t) < Math.abs(DRAW.now - secs - m.t) ? q : m)).pic;
function drawEcho(room, ink, at, outs) {
  const how =
    Math.min(1.6, FEEL.echo * 0.8 + FEEL.rung * 1.25 * (1 - DANCE.free * 0.6)) *
    (1 - DANCE.gather) *
    (1 - outs.white) *
    (1 - outs.black) *
    smooth01(DANCE.free);
  if (how < 0.02 || cardNotch() > 2) return;
  const gl = CARD.gl;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  fillWith(
    'dEcho',
    room,
    [
      ['uA', echoWas(0.12)],
      ['uB', echoWas(0.27)],
      ['uC', echoWas(0.45)],
    ],
    (g, u) => {
      g.uniform2f(u.uHeart, at[0], at[1]);
      g.uniform1f(u.uHow, how);
      g.uniform3fv(u.uInk, ink);
    },
  );
  gl.disable(gl.BLEND);
}
// a soft picture of a picture, three times smaller and softer
function bloom(room) {
  const out = [];
  let from = room;
  for (const k of [4, 10, 26]) {
    const w = Math.max(2, Math.floor(CARD.cv.width / k)),
      h1 = Math.max(2, Math.floor(CARD.cv.height / k)),
      a = cardPicture('bodeSoftA' + k, w, h1, true),
      b = cardPicture('bodeSoftB' + k, w, h1, true),
      src = from;
    fillWith('dSoft', a, [['uPic', src]], (gl, u) => gl.uniform2f(u.uStep, 1 / w, 0));
    fillWith('dSoft', b, [['uPic', a]], (gl, u) => gl.uniform2f(u.uStep, 0, 1 / h1));
    out.push(b);
    from = b;
  }
  return out;
}
// the cuts, the white and the black of a letting go: a placed Blind, never with calm light on
function outsNow() {
  const O = DANCE.out,
    hump = (v, a, b, c, d) => ramp01(v, a, b) * (1 - ramp01(v, c, d));
  if (!O.on || !O.white || calm) return { cut: 0, white: 0, black: 0 };
  return { cut: Math.max(0, 1 - O.t / 0.36), white: hump(O.t, 0.1, 0.27, 0.33, 0.6), black: hump(O.t, 0.34, 0.6, 0.66, 1.75) };
}
// how bright what she leaves behind is, next to herself, however many pictures a second there are
const AFTERGLOW = 6.5;
function drawAll(ink, outs, counts, d) {
  const gl = CARD.gl,
    w = CARD.cv.width,
    h1 = CARD.cv.height,
    room = wiped('bodeRoom', w, h1, [0.0004, 0.0003, 0.0009]),
    her = wiped('bodeHer', w, h1),
    thread = wiped('bodeThread', w, h1),
    S1 = STROKES.at;
  sendList('glows', 'dGlow', GLOWS.at, 8, room, 0, GLOWS.n);
  sendList('strokes', 'dStroke', S1, 11, room, 0, counts.room);
  sendList('strokes', 'dStroke', S1, 11, her, counts.room, counts.her);
  sendList('strokes', 'dStroke', S1, 11, thread, counts.her, STROKES.n);
  const half = (n) => cardPicture('bodeGlow' + n, Math.ceil(w / 2), Math.ceil(h1 / 2), true),
    was = half(DRAW.flip ? 1 : 0),
    now = half(DRAW.flip ? 0 : 1);
  DRAW.flip = !DRAW.flip;
  /* what stays in the air a moment: her hands and her hair while she is herself, thin and soon gone; all of her when she is
     the room */
  const tail = wiped('bodeTail', Math.ceil(w / 2), Math.ceil(h1 / 2)),
    free = smooth01(DANCE.free),
    long = lerp(0.045, 0.1, free),
    much = 1 - Math.exp(-d / long);
  sendList('strokes', 'dStroke', S1, 11, tail, counts.tail, counts.her);
  const both = [
    ['uPic', was],
    ['uMore', tail],
  ];
  fillWith('dAdd', now, both, (g, u) => {
    g.uniform1f(u.uKeep, Math.exp(-d / long));
    g.uniform1f(u.uTwo, much * 1.7 * (1 - free));
  });
  if (free > 0) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    fillWith('dAdd', now, [['uPic', her]], (g, u) => {
      g.uniform1f(u.uKeep, much * AFTERGLOW * free);
      g.uniform1f(u.uTwo, 0);
    });
    gl.disable(gl.BLEND);
  }
  if (cardNotch() < 3) echoKeep(her);
  see(...RIG.at.heart);
  const at = [SEE[0] / w, 1 - SEE[1] / h1];
  drawEcho(room, ink, at, outs);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  fillWith('dAdd', room, [['uPic', her]], (g, u) => {
    g.uniform1f(u.uKeep, 1);
    g.uniform1f(u.uTwo, 0);
  });
  gl.disable(gl.BLEND);
  const [s1, s2, s3] = bloom(room),
    pics = { uRoom: room, uGlow: now, uSoft1: s1, uSoft2: s2, uSoft3: s3, uThread: thread };
  fillWith('dAll', null, Object.entries(pics), (g, u) => {
    g.uniform2f(u.uRes, w, h1);
    g.uniform2f(u.uHeart, at[0], at[1]);
    g.uniform3fv(u.uInk, ink);
    g.uniform1f(u.uHaze, haze());
    g.uniform4f(u.uOut, outs.cut, outs.white, outs.black, (LT.t * 61) % 97);
  });
}

/* ---- one frame ---- */
// everything she is moves on by d seconds, in steps no longer than an eightieth of one
function bodeMoves(d) {
  bdTake();
  const n = Math.max(1, Math.ceil(d / 0.0125 - 0.01)),
    h = d / n;
  if (h <= 0) return;
  for (let i = 0; i < n; i++) {
    danceStep(h);
    rigStep(DANCE, h);
    lightStep(h);
  }
}
function bodeFrame() {
  if (!cardStands('bode')) return renderBode();
  govStep(realDt);
  bodeBody();
  beClock(realDt);
  hostFade = 1;
  cshift += dt * (0.4 + highs * 1.2 + Ii * 0.6);
  bursts.length = grit.length = 0; // the flat self's own: nothing here draws them
  bodeFF = ff.on && ff.shape === 'bode';
  if (clk - DRAW.seen > 0.5) bdForget();
  DRAW.seen = clk;
  if (!RIG.at) rigStep(DANCE, 1 / 60);
  bodeMoves(dt);
  DRAW.now += realDt;
  cardBegin();
  eyeSet(dt);
  if (DRAW.vao !== CARD.vao) drawLists();
  heldNow();
  see(...RIG.at.heart);
  DRAW.heartFar = SEE[3];
  const want = INK[heart.ci],
    outs = outsNow();
  heart.ink = heart.ink ? v3.mix(heart.ink, want, 1 - Math.exp(-dt * 10.5)) : want.slice();
  const ink = heart.ink,
    counts = {};
  STROKES.n = GLOWS.n = 0;
  drawRoom(ink);
  if (LY.bursts) for (const g of LT.rings) drawCircle(g, ink);
  drawPelvy();
  if (LY.lamp) drawHeart(ink);
  counts.room = STROKES.n;
  if (LY.bursts) drawEchoes();
  if (LY.edge) drawLines(ink, outs.black);
  if (LY.grit) for (const q of LT.hoops) drawHoop(q);
  if (LY.swirl) drawSparks(ink, false);
  counts.tail = STROKES.n; // from here on: what may trail
  if (LY.swirl) {
    drawHair(ink, outs.black);
    drawSparks(ink, true);
  }
  counts.her = STROKES.n;
  drawSeam();
  drawAll(ink, outs, counts, dt);
  // where her heart is on the screen, for whoever comes to her (Pelvy)
  see(...RIG.at.heart);
  bx = SEE[0] / CARD.s;
  by = SEE[1] / CARD.s;
  cardShow();
}
