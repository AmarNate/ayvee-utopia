/* ======================================================================
   AY-VEE · THE CARD (α1.6)
   the graphics card, shared by every standing body. each body brings its own light (gali-light, bode-light, wren-light)

   CONTENTS
     · waking it, once, and preparing each body's programs without holding up the page
     · cardStands: may this body be drawn standing right now? until then its flat self is on the stage
     · pictures the card draws into; the size of the stage; the eye
     · the pieces: sparks and ribbons of light, one list, sent to the card in one go
   ====================================================================== */

const CARD = { cv: null, gl: null, ok: false, lost: false, why: '', progs: {}, who: {}, pics: {}, s: 1, near: 1 };

// a body says what it needs: its programs by name, each as [vertex, fragment]
function cardWants(who, programs) {
  CARD.who[who] = Object.keys(programs);
  for (const n in programs) CARD.progs[n] = { src: programs[n], state: 'new' };
}
function cardShader(kind, src) {
  const gl = CARD.gl,
    s = gl.createShader(kind);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}
/* hands a program to the card. the card works it out on its own time; asking whether it is done costs nothing where the
   browser can answer that (KHR_parallel_shader_compile), so the page never waits for it */
function cardStart(pr) {
  const gl = CARD.gl;
  pr.vs = cardShader(gl.VERTEX_SHADER, pr.src[0]);
  pr.fs = cardShader(gl.FRAGMENT_SHADER, pr.src[1]);
  pr.p = gl.createProgram();
  gl.attachShader(pr.p, pr.vs);
  gl.attachShader(pr.p, pr.fs);
  gl.linkProgram(pr.p);
  pr.state = 'working';
}
function cardDone(pr) {
  if (pr.state === 'ready') return true;
  if (pr.state !== 'working') return false;
  const gl = CARD.gl;
  if (CARD.async && !gl.getProgramParameter(pr.p, CARD.async.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(pr.p, gl.LINK_STATUS)) {
    pr.state = 'failed';
    CARD.why = String(gl.getShaderInfoLog(pr.vs) || gl.getShaderInfoLog(pr.fs) || gl.getProgramInfoLog(pr.p));
    return false;
  }
  pr.u = {};
  const n = gl.getProgramParameter(pr.p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(pr.p, i).name;
    pr.u[name.replace('[0]', '')] = gl.getUniformLocation(pr.p, name);
  }
  pr.state = 'ready';
  return true;
}
// may this body be drawn standing? (no card, a lost card, or a program not ready yet: no)
function cardStands(who) {
  if (!CARD.ok || !CARD.who[who]) return false;
  return CARD.who[who].every((n) => cardDone(CARD.progs[n]));
}
function cardWake() {
  try {
    if (!CARD.cv) {
      CARD.cv = document.createElement('canvas');
      CARD.cv.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        CARD.ok = false;
      });
      CARD.cv.addEventListener('webglcontextrestored', cardWake);
    }
    /* only on a real graphics card: a browser that would have to work this out by hand stalls the whole page, so there
       the flat bodies stay. window.__byHand lets the checks draw them anyway */
    const gl = CARD.cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: !window.__byHand,
    });
    if (!gl) return;
    const name = gl.getExtension('WEBGL_debug_renderer_info'),
      card = name ? String(gl.getParameter(name.UNMASKED_RENDERER_WEBGL)) : '';
    if (!window.__byHand && /swiftshader|llvmpipe|software|basic render/i.test(card)) {
      CARD.why = 'no graphics card: ' + card;
      return;
    }
    CARD.gl = gl;
    CARD.soft = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    CARD.async = gl.getExtension('KHR_parallel_shader_compile');
    CARD.vao = gl.createVertexArray();
    CARD.pics = {};
    CARD.pieceBuf = null;
    for (const n in CARD.progs) cardStart(CARD.progs[n]);
    CARD.ok = true;
  } catch (e) {
    CARD.why = String(e);
    CARD.ok = false;
  }
}

// a picture the card can draw into and read back from. made once, and again when its size changes
function cardPicture(name, w, h, soft, mips) {
  const had = CARD.pics[name],
    gl = CARD.gl;
  if (had && had.w === w && had.h === h) return had;
  if (had) {
    gl.deleteTexture(had.tex);
    gl.deleteFramebuffer(had.fb);
  }
  const tex = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (soft && CARD.soft) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindTexture(gl.TEXTURE_2D, null); // a picture that is still bound cannot be drawn into
  return (CARD.pics[name] = { tex: tex, fb: fb, w: w, h: h });
}
// the guard's notch, and what it does to how fine the card draws
const cardNotch = () => (window.__noGuard ? 0 : GOV.q),
  CARD_FINE = [1, 0.82, 0.68, 0.55];
function cardSize() {
  const s = DPR * CARD_FINE[cardNotch()],
    w = Math.max(16, Math.round(W * s)),
    h = Math.max(16, Math.round(H * s));
  if (CARD.cv.width !== w) CARD.cv.width = w;
  if (CARD.cv.height !== h) CARD.cv.height = h;
  CARD.s = w / W;
}
// starts a frame: the right size, nothing of the last frame still bound
function cardBegin() {
  cardSize();
  const gl = CARD.gl;
  gl.bindVertexArray(CARD.vao);
  for (let i = 0; i < 3; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
}
// into a picture (or, with none, onto the stage)
function cardInto(pic) {
  const gl = CARD.gl;
  gl.bindFramebuffer(gl.FRAMEBUFFER, pic ? pic.fb : null);
  gl.viewport(0, 0, pic ? pic.w : CARD.cv.width, pic ? pic.h : CARD.cv.height);
}
function cardRead(unit, pic) {
  const gl = CARD.gl;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, pic.tex);
}
function cardFill(u, pic, pitch) {
  const gl = CARD.gl,
    w = pic ? pic.w : CARD.cv.width,
    h = pic ? pic.h : CARD.cv.height,
    k = w / W;
  gl.uniform2f(u.uRes, w, h);
  gl.uniform4f(u.uCam, cx * k, h - cy * k, R * k * CARD.near, D);
  gl.uniform2f(u.uPitch, Math.cos(pitch), Math.sin(pitch));
}
function cardShow() {
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  x.drawImage(CARD.cv, 0, 0, W, H);
}

/* the eye, for the code here: the same one the card uses. toWorld turns a place in front of the eye (right, up, away) into the
   room; atScreen finds the place in the room that sits at a point of the window, k times as big as at her middle */
let eyeC = 1,
  eyeS = 0;
function eyeIs(pitch) {
  eyeC = Math.cos(pitch);
  eyeS = Math.sin(pitch);
}
const toWorld = (a, b, c2) => [a, b * eyeC - c2 * eyeS, b * eyeS + c2 * eyeC];
const atScreen = (sx, sy, k) => toWorld((sx - cx) / (R * k), (cy - sy) / (R * k), D / k - D);

const CARD_VS_QUAD = `#version 300 es
void main() {
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0);
}`;
// what every body's light starts from: the eye, the tame top of brightness, a little noise
const CARD_EYE = `#version 300 es
precision highp float;
precision highp int;
uniform float uT;
uniform vec2 uRes;          // the picture, in its own pixels
uniform vec4 uCam;          // where her middle is (in pixels), how many pixels R is, how far the eye stands
uniform vec2 uPitch;        // the eye looks a little down: cos, sin
const float FAR = 24.0;     // the end of what is measured in depth
/* nothing here goes white: the strongest channel bends under 0.92 and the colour stays */
vec3 tame(vec3 c) {
  float m = max(max(c.r, c.g), c.b);
  if (m > 0.6) c *= (0.6 + 0.32 * (1.0 - exp(-(m - 0.6) / 0.32))) / m;
  float low = min(min(c.r, c.g), c.b);
  return max(c - max(0.0, low - 0.74), 0.0);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 toWorld(vec3 v) { return vec3(v.x, v.y * uPitch.x - v.z * uPitch.y, v.y * uPitch.y + v.z * uPitch.x); }
float away(vec3 w) { return -w.y * uPitch.y + w.z * uPitch.x + uCam.w; }
void eye(out vec3 ro, out vec3 rd) {
  ro = toWorld(vec3(0.0, 0.0, -uCam.w));
  rd = normalize(toWorld(vec3((gl_FragCoord.xy - uCam.xy) / uCam.z, uCam.w)));
}
/* the floor nearest the eye is the darkest: the song's own words and buttons lie over it, and have to be read */
float nearDark() { return 1.0 - 0.78 * smoothstep(0.27, 0.07, gl_FragCoord.y / uRes.y); }
/* the edges of sight are always a little darker */
float lashes() {
  vec2 v = (gl_FragCoord.xy / uRes - vec2(0.5, 0.52)) * vec2(1.0, 0.86);
  return 1.0 - 0.75 * smoothstep(0.26, 0.62, length(v));
}
`;

/* ---- the pieces: sparks (a point of light, pulled long by its speed) and ribbons (flame, or a thread) ----
   one list of corners a frame: place, where in the piece, colour and strength, kind and seed */
const PIECE = { n: 0, at: new Float32Array(10 * 40000) };
function pieceCorner(p, u, v, c, a, kind, seed) {
  if (PIECE.n >= 40000) return;
  const o = PIECE.n++ * 10,
    b = PIECE.at;
  b[o] = p[0];
  b[o + 1] = p[1];
  b[o + 2] = p[2];
  b[o + 3] = u;
  b[o + 4] = v;
  b[o + 5] = c[0];
  b[o + 6] = c[1];
  b[o + 7] = c[2];
  b[o + 8] = a;
  b[o + 9] = kind + seed;
}
// a spark at p, r big, pulled along v (how far it flew just now); c its colour 0..1, a its strength
function pieceSpark(p, r, v, c, a) {
  if (a <= 0.004 || r <= 0) return;
  // along the flight as the eye sees it, and across
  const vx = v[0],
    vy = v[1] * eyeC + v[2] * eyeS,
    l = Math.hypot(vx, vy),
    ax = l > 1e-6 ? vx / l : 1,
    ay = l > 1e-6 ? vy / l : 0,
    long = r * 3 + l;
  const corner = (s, q) => {
    const e = ax * long * s - ay * r * 3 * q,
      f = ay * long * s + ax * r * 3 * q;
    return [p[0] + e, p[1] + f * eyeC, p[2] + f * eyeS];
  };
  const q = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [s, k] of q) pieceCorner(corner(s, k), s, k, c, a, 0, 0);
}
// a round light at p, r wide, all of it in its own colour. edge: how fast it falls away from its middle
function pieceGlow(p, r, c, a, edge) {
  if (a <= 0.004 || r <= 0) return;
  for (const [s, k] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    pieceCorner([p[0] + s * r, p[1] + k * r * eyeC, p[2] + k * r * eyeS], s, k, c, a, 3, clamp(edge / 8, 0, 0.99));
}
/* a ribbon through the points of pts, from its tail to its head. each point: place, half its width as a vector, strength.
   kind 1: flame.  kind 2: a thread with a bright middle */
function pieceRibbon(pts, c, kind, seed) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      ua = (i - 1) / (pts.length - 1),
      ub = i / (pts.length - 1);
    const side = (q, s) => [q.p[0] + q.w[0] * s, q.p[1] + q.w[1] * s, q.p[2] + q.w[2] * s];
    const A = side(a, -1),
      B = side(a, 1),
      C = side(b, -1),
      E = side(b, 1);
    pieceCorner(A, ua, -1, c, a.a, kind, seed);
    pieceCorner(B, ua, 1, c, a.a, kind, seed);
    pieceCorner(C, ub, -1, c, b.a, kind, seed);
    pieceCorner(B, ua, 1, c, a.a, kind, seed);
    pieceCorner(E, ub, 1, c, b.a, kind, seed);
    pieceCorner(C, ub, -1, c, b.a, kind, seed);
  }
}
const PIECE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec2 aIn;
layout(location = 2) in vec4 aInk;
layout(location = 3) in float aKind;
uniform vec2 uRes;
uniform vec4 uCam;
uniform vec2 uPitch;
out vec2 vIn;
out vec4 vInk;
flat out float vKind;
void main() {
  vec3 e = vec3(aAt.x, aAt.y * uPitch.x + aAt.z * uPitch.y, -aAt.y * uPitch.y + aAt.z * uPitch.x);
  float w = e.z + uCam.w;
  vec2 px = uCam.xy * w + e.xy * uCam.z * uCam.w;
  gl_Position = vec4(px / uRes * 2.0 - vec2(w), (w / 24.0 * 2.0 - 1.0) * w, w);
  vIn = aIn;
  vInk = aInk;
  vKind = aKind;
}`;
const PIECE_FS = `#version 300 es
precision highp float;
in vec2 vIn;
in vec4 vInk;
flat in float vKind;
uniform float uT;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
/* how hot: from a dark red edge through orange to pale gold, never white */
vec3 heat(float h) {
  return vec3(0.95, 0.0, 0.0) * smoothstep(0.0, 0.35, h) + vec3(0.0, 0.42, 0.0) * smoothstep(0.12, 0.62, h) + vec3(0.0, 0.42, 0.34) * smoothstep(0.55, 1.15, h);
}
void main() {
  float kind = floor(vKind), seed = fract(vKind) * 91.0;
  vec3 c;
  if (kind < 0.5) {
    /* a spark: a core with an edge, and a little light round it */
    float r = length(vIn);
    float core = smoothstep(0.4, 0.26, r), round_ = pow(max(0.0, 1.0 - r), 2.6);
    c = mix(vInk.rgb, vec3(1.0, 0.96, 0.86), 0.45 * core) * (core * 0.95 + round_ * 0.36);
  } else if (kind < 1.5) {
    /* flame: it is eaten from its tail and its edges, and what is left burns hottest in the middle */
    float u = vIn.x, v = vIn.y;
    float n = noise(vec2(u * 7.0 - uT * 5.5 + seed, v * 1.6 + seed)) * 0.62 + noise(vec2(u * 17.0 - uT * 9.0, v * 3.4 - seed)) * 0.38;
    float body = (1.0 - v * v) * (0.25 + 0.95 * u) - (1.0 - u) * 0.52 * n - 0.34 * n * abs(v);
    float in_ = smoothstep(0.02, 0.1, body);
    c = heat(clamp(body * 1.25 + u * 0.28 - 0.08, 0.0, 1.2)) * in_ + vec3(0.32, 0.05, 0.0) * smoothstep(-0.25, 0.12, body) * 0.35;
    c *= mix(vec3(1.0), vInk.rgb, 0.35);
  } else if (kind > 2.5) {
    c = vInk.rgb * pow(max(0.0, 1.0 - length(vIn)), fract(vKind) * 8.0);
  } else {
    float v = abs(vIn.y);
    c = vInk.rgb * (smoothstep(0.34, 0.16, v) * 0.9 + pow(1.0 - v, 3.0) * 0.3);
  }
  o = vec4(c * vInk.a, 0.0);
}`;
// sends the list to the card, light on light. deep: hidden by what stands before it (the body's own depth is used)
function pieceSend(pitch, deep) {
  const gl = CARD.gl,
    { p, u } = CARD.progs.pieces;
  if (PIECE.n) {
    if (!CARD.pieceBuf) {
      CARD.pieceBuf = gl.createBuffer();
      CARD.pieceVao = gl.createVertexArray();
      gl.bindVertexArray(CARD.pieceVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, CARD.pieceBuf);
      gl.bufferData(gl.ARRAY_BUFFER, PIECE.at.byteLength, gl.DYNAMIC_DRAW);
      for (const [at, n, from] of [
        [0, 3, 0],
        [1, 2, 3],
        [2, 4, 5],
        [3, 1, 9],
      ]) {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, n, gl.FLOAT, false, 40, from * 4);
      }
    }
    gl.bindVertexArray(CARD.pieceVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, CARD.pieceBuf);
    gl.bufferData(gl.ARRAY_BUFFER, PIECE.at.byteLength, gl.DYNAMIC_DRAW); // a fresh one, so the card never waits for the last frame's
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, PIECE.at, 0, PIECE.n * 10);
    gl.useProgram(p);
    cardFill(u, null, pitch);
    gl.uniform1f(u.uT, clk % 600);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    if (deep) gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, PIECE.n);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(CARD.vao);
  }
  PIECE.n = 0;
}
