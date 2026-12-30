/* ======================================================================
   AY-VEE · BOD-E · HER LIGHT (α1.6 sketch)
   what the graphics card draws of her. bode-body.js decides how she moves.

   She is light, and her body is her holding it in. Currents of light rise through her middle and come down along her
   edge; her rims are the hold. Where she loses it, the rim frays and fades, the light goes out through there, and it
   lands on the room. Nothing else holds her: she hangs in the room, turned any way. In a Focus nothing is held: the same
   currents open until they go round the whole room.

   CONTENTS
     · her shape: the line through her, her outline, where the light presses, where she has lost hold
     · THE LINES: currents, rims and roots, each worked out by the card from a number (no list is sent)
     · the light she throws: through what she has lost hold of, onto the room
     · THE AIR: a picture at half the size
     · HER: the room, her skin, and everything put together
   ====================================================================== */

const BODE_LINES = { veil: 80, current: 840, open: 2300, rim: 26, root: 84, hair: 150 };

const BODE_SELF = `
const float FLOOR = -1.2, SPAN = 2.62, LEN = 2.1, PI = 3.14159265;
const int LOST = 6;
uniform vec4 uPose;         // where a Focus roots her (x), how long, how wide, how tight she holds herself
uniform vec3 uPlace;        // where she is in the room
uniform mat3 uFrame;        // how she is turned: her own three directions
uniform vec4 uSpine[9];     // the line through her, end to end (x, z), how far she is twisted there, how full she is there
uniform vec4 uPour;         // the light the voice draws out of her: which way (as she feels it), how much
uniform vec3 uLate;         // the same way, a moment ago
uniform vec4 uFace;         // how two-sided and three-sided she is round herself, and which way that faces
uniform float uWire;        // a machine is holding the note: her lines go straight, step square, and rub against themselves
float turn_ = 0.0;          // how far she is twisted at the height last asked for
float full_ = 1.0;          // and how full she is there
uniform vec4 uPush;         // the light pressing: how hard, where it wanders; which way it is thrown (x, z)
uniform vec4 uAt[LOST];     // a place where she loses hold: which way (x, z), how high, how wide
uniform vec4 uGo[LOST];     // how far the hold is gone there, how far the light gets out, how it closes again, its colour
uniform vec4 uHold;         // the hold itself: how much of it there is, how tight, how far everything bursts, how bright she is
uniform vec4 uRoom;         // a Focus: how far she has opened, how many stacks, a wave running out (how far, how strong)
uniform vec3 uInk;
uniform vec3 uPal[10];      // her colours, in the order of the rainbow
vec3 pal(float v) {
  v = mod(v, 10.0);
  int i = int(v), j = i == 9 ? 0 : i + 1;
  return mix(uPal[i], uPal[j], smoothstep(0.1, 0.9, v - float(i)));
}
vec2 spine(float t) {
  float f = clamp(t, 0.0, 1.0) * 8.0;
  int i = min(int(f), 7);
  float u = f - float(i), v = 1.0 - u;
  vec4 a = uSpine[max(i - 1, 0)], b = uSpine[i], c = uSpine[i + 1], d = uSpine[min(i + 2, 8)];
  vec4 l = (a * v * v * v + b * (3.0 * u * u * u - 6.0 * u * u + 4.0) + c * (3.0 * v * v * v - 6.0 * v * v + 4.0) + d * u * u * u) / 6.0;
  turn_ = l.z;
  full_ = l.w;
  return l.xy;
}
float span() { return mix(LEN, SPAN, uRoom.x) * uPose.y; }
// a place in the room, as she has it; and one of hers, in the room
vec3 local(vec3 p) { return (p - uPlace) * uFrame; }
vec3 inRoom(vec3 p) { return uPlace + uFrame * p; }
float bell(float t) { return sin(PI * clamp(t, 0.0, 1.0)); }
/* her outline at a height (0 one end of her, 1 the other): round at both ends, as full as she is there. a Focus stands her on
   the floor: hips, a waist, a chest, a crown */
float outline(float t) {
  t = clamp(t, 0.0, 1.0);
  float loose = 0.76 * pow(max(4.0 * t * (1.0 - t), 0.0), 0.9) * full_ * uPose.z * (1.0 - 0.1 * min(uHold.y, 1.2));
  if (uRoom.x <= 0.0) return max(loose, 0.004);
  float shut = sqrt(max(1.0 - pow(t, 5.0), 0.0));
  float egg = 0.64 * smoothstep(-0.12, 0.5, t) * (1.0 - 0.2 * smoothstep(0.5, 1.0, t)) * shut;
  float fig = 0.2 + 0.36 * exp(-pow((t - 0.34) / 0.15, 2.0)) + 0.28 * exp(-pow((t - 0.74) / 0.15, 2.0));
  fig *= smoothstep(-0.06, 0.16, t) * shut;
  return max(mix(loose, mix(egg, fig, uPose.w) * uPose.z + 0.1 * exp(-t * 26.0), uRoom.x), 0.004);
}
/* how near a place on her is to where she has lost hold */
float near(int i, vec2 dir, float t) {
  float up = (t - uAt[i].z) * span();
  return exp(-(2.0 * (1.0 - dot(dir, uAt[i].xy)) * 0.2 + up * up) / (uAt[i].w * uAt[i].w));
}
// how much of the voice's light goes out just here
float poured(vec2 dir, float t) {
  vec3 n = normalize(vec3(dir * 0.68, (t - 0.5) * LEN).xzy);
  return min(uPour.w, 1.2) * smoothstep(0.35, 0.98, dot(n, uPour.xyz));
}
// how far her edge stands from her line, in a direction
float edgeAt(vec2 dir, float t) {
  float two = 2.0 * dir.x * dir.y, twin = dir.x * dir.x - dir.y * dir.y, b = bell(t);
  float three = dir.x * (twin * 2.0 - 1.0);
  /* two-sided here, three-sided there, and that goes round her: from no side does she look the same twice */
  float c2 = cos(2.0 * (uFace.z + turn_)), s2 = sin(2.0 * (uFace.z + turn_)), c3 = cos(3.0 * uFace.w), s3 = sin(3.0 * uFace.w);
  float third = dir.y * (4.0 * dir.x * dir.x - 1.0);
  float body = 1.0 + ((0.1 + uFace.x) * (twin * c2 + two * s2) + uFace.y * (three * c3 + third * s3) * sin(t * 5.0 + 0.6)) * b * (1.0 - uRoom.x);
  float o = outline(t) * body * (1.0 + b * (0.12 * three * sin(uPush.y * 0.6 + t * 4.0) + 0.1 * (twin * sin(uPush.y * 0.37) + dir.x * sin(uPush.y * 0.53 + t * 5.0)) + uPush.x * 0.15 * (two * cos(uPush.y) + twin * sin(uPush.y)) * sin(t * 8.0 - uPush.y * 0.8) + 0.9 * dot(uPush.zw, dir)));
  o += 0.16 * poured(dir, t);
  for (int i = 0; i < LOST; i++) o += min(uGo[i].y, 0.55) * 0.38 * near(i, dir, t) * min(1.0, o * 6.0);
  return max(o, 0.004);
}
// how much of her edge she still holds there: 1 all of it, 0 gone
float held(vec2 dir, float t) {
  /* it is work, so it is never even: it tightens here and thins there, and that wanders over her */
  float give = 0.5 + 0.5 * sin(dir.x * 2.3 + t * 6.5 - uPush.y * 1.1) * sin(dir.y * 2.6 - t * 4.1 + uPush.y * 0.7);
  float h = uHold.x * mix(1.0, 0.12, smoothstep(mix(0.3, 0.42, uRoom.x), mix(0.78, 0.9, uRoom.x), give) * (1.0 - 0.75 * min(uHold.y, 1.0)));
  h *= 1.0 - 0.72 * min(poured(dir, t), 1.0);
  for (int i = 0; i < LOST; i++) h *= 1.0 - uGo[i].x * smoothstep(0.12, 0.72, near(i, dir, t));
  return h;
}
vec3 heart() {
  float t = mix(0.5, 0.62, uRoom.x);
  return inRoom(vec3(spine(t) + uPush.zw * 0.35, (t - 0.5) * span()).xzy);
}
`;

const BODE_VS_LINES = `#version 300 es
precision highp float;
precision highp int;
uniform float uT;
uniform vec2 uRes;
uniform vec4 uCam;
uniform vec2 uPitch;
uniform vec4 uFlow;         // how far the currents have run, how far they have turned, how long they are, 1: seen in the floor
uniform int uKind;          // 0 currents, 1 rims, 2 roots (a Focus), 3 veils: currents as wide as cloth, 4 her loose ends
uniform float uSeg;
uniform vec4 uRim;          // how bright, the echo ringing off them (how far), 1: loose in the room, the pull through her roots
uniform float uShift;       // how far her colours have wandered
uniform vec3 uHair[77];     // seven strands, eleven knots each
${BODE_SELF}
out vec2 vIn;
out vec4 vInk;
flat out int vKind;
float roll(int n, int k) {
  uint h = uint(n) * 747796405u + uint(k) * 2891336453u + 277803737u;
  h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  h = (h >> 22u) ^ h;
  return float(h & 0xffffffu) / 16777215.0;
}
vec3 stand(vec2 at, float t) { return inRoom(vec3(at.x, (t - 0.5) * span(), at.y)); }
int id;
bool cloth;                 // as wide as cloth: the veils, and some of her loose ends
float seen, tone;
/* one current. it rises through her middle, turns over at the top and comes down along her edge: round and round (psi).
   opened, the same way round goes through the whole room */
vec3 current(float psi) {
  float a = roll(id, 1), b = roll(id, 2), c = roll(id, 3), d = roll(id, 4), e = roll(id, 5);
  float up = sin(psi), out_ = 0.5 - 0.5 * cos(psi);
  /* they run in streams, side by side like hair, with dark between one stream and the next */
  float many = 12.0, w0 = fract(a * many) * 2.0 - 1.0;
  int k = 900 + int(a * many);
  float sb = roll(k, 1), sc = roll(k, 2), sd = roll(k, 3), se = roll(k, 4);
  /* held by a machine they climb straight up and go across in square steps, the way the note does */
  float st = psi * 3.2, wound = mix(psi, (floor(st) + smoothstep(0.4, 0.6, fract(st))) / 3.2, uKind == 3 ? 0.0 : uWire);
  float phi = 2.0 * PI * (floor(a * many) + 0.5 + 0.52 * w0 * abs(w0)) / many + uFlow.y * (0.55 + 0.6 * sb) + wound * (0.8 + 1.0 * sc + 0.1 * (b - 0.5)) + 0.25 * (1.0 - uWire) * sin(psi * 2.0 + uT * 0.7 + 6.0 * sd + 0.5 * d);
  float mid = mix(0.34, 0.66, mix(sc, c, 0.25)), half_ = min(mid, 1.0 - mid) * mix(0.6, 0.985, sqrt(mix(sd, d, 0.35)));
  float t = clamp(mid + half_ * up, 0.0, 1.0), far = smoothstep(0.03, 0.42, out_);
  spine(t);
  vec2 dir = vec2(cos(phi + turn_), sin(phi + turn_));
  float edge = edgeAt(dir, t), r = edge * mix(0.14 + 0.24 * b, mix(0.42, 0.97, pow(mix(se, e, 0.3), 0.6)), far);
  /* where the hold is gone the light goes out through it, and is hauled back in */
  float lost = 0.0;
  for (int i = 0; i < LOST; i++) {
    float n = near(i, dir, t);
    lost += uGo[i].x * n;
    r += uGo[i].y * pow(n, 1.35) * far * (0.15 + 1.35 * b * b);
    t += uGo[i].y * n * n * far * 0.1 * (c - 0.3);
  }
  r += uHold.z * (0.15 + 1.1 * b) * (0.35 + 0.65 * far);
  t += uHold.z * (t - 0.5) * 0.35 * b;
  vec2 line = spine(t);
  float gone = poured(dir, clamp(t, 0.0, 1.0)) * far;
  vec3 own = vec3(line.x + dir.x * r, (t - 0.5) * span(), line.y + dir.y * r);
  /* the voice draws it out: the further out, the more it still lies the way she was going a moment ago */
  float out2 = gone * (0.06 + 1.15 * b * b);
  own += normalize(mix(uPour.xyz, uLate, min(out2 * 0.8, 0.75)) + 1e-4) * out2;
  lost += gone * 0.8;
  vec3 p = inRoom(own);
  p.y = max(p.y, FLOOR + 0.01);
  seen = mix(0.3, 1.0, far) * (1.0 + 1.5 * min(lost, 1.0));
  tone = (k & 3) < 1 ? 0.8 * sin(phi + t * 4.0) + 0.2 - uShift : float(k & 3) * 2.5 + 0.9 * sin(phi) + t * 1.8 + b * 0.7;
  float open = smoothstep(0.0, 1.0, uRoom.x * 1.7 - e * 0.7);
  if (open > 0.0) {
    /* opened: out of the root, over, round whoever is watching, and back into the root */
    float L = mix(0.7, 5.4 + uRoom.y * 0.7, pow(b, 1.25)) * (1.0 + 0.12 * uPush.x * sin(psi)), H = 0.75 + L * 0.42;
    float turned = 2.0 * PI * a + uFlow.y * (0.3 + 0.35 * c) * (uRoom.y > 2.5 && c > 0.62 ? -1.0 : 1.0) + psi * 0.55;
    vec2 w = vec2(cos(turned), sin(turned));
    float rr = 0.05 + 0.1 * c + L * out_, y = FLOOR + 0.55 + H * 0.62 + H * up + 0.12 * sin(uT * 0.8 + a * 9.0 + psi * 2.0);
    y = FLOOR + 0.02 + 0.1 * d + log(1.0 + exp((y - FLOOR) * 5.0)) / 5.0;
    vec3 q = vec3(uPose.x * (1.0 - open) + w.x * rr, y, w.y * rr);
    p = mix(p, q, open);
    float wave = exp(-pow((rr - uRoom.z * 6.0) * 1.3, 2.0));
    seen = mix(seen, mix(0.5, 1.25, smoothstep(0.0, 0.25, out_)) + uRoom.w * wave * 3.2, open);
    tone = mix(tone, a < 0.33 ? 0.8 * sin(turned + psi) - uShift : turned * 0.8 + psi * 0.35 + b * 2.0, open);
  }
  return p;
}
/* her rims: two frames, each on its own slow turn, and three that go round her, hip, waist and chest. each is four threads:
   held, they lie as one line; where she loses it they come apart and fade */
vec3 rim(float s) {
  bool echo = id >= 20;
  int n = echo ? (id - 20) % 2 : id / 4;
  float f = echo ? 0.0 : float(id % 4) - 1.5, a = s * 2.0 * PI, t;
  vec2 dir;
  if (n < 2) {
    float ty = n == 0 ? sin(uT * 0.19) * 0.85 : 1.5708 + sin(uT * 0.14) * 0.75, tx = n == 0 ? sin(uT * 0.11) * 0.3 : cos(uT * 0.09) * 0.36;
    vec3 e = vec3(cos(a) * cos(ty), sin(a), -cos(a) * sin(ty));
    e = vec3(e.x, e.y * cos(tx) - e.z * sin(tx), e.y * sin(tx) + e.z * cos(tx));
    t = 0.5 + mix(0.475, 0.496, uRoom.x) * e.y;
    dir = normalize(e.xz + 1e-4);
  } else {
    float k = float(n - 2);
    /* she has her arms round herself: they cross her on the slant, one over the other */
    t = (n == 2 ? 0.44 : n == 3 ? 0.56 : 0.7) + (n == 3 ? -0.2 : n == 2 ? 0.17 : 0.09) * cos(a - 0.5 * sin(uT * 0.21 + k) + 0.15 * k);
    dir = vec2(cos(a), sin(a));
  }
  spine(t);
  dir = vec2(dir.x * cos(turn_) - dir.y * sin(turn_), dir.x * sin(turn_) + dir.y * cos(turn_));
  float h = held(dir, t), edge = edgeAt(dir, t), gone = 1.0 - h;
  float wild = sin(a * 7.0 + uT * 3.1 + f * 2.7) + 0.6 * sin(a * 13.0 - uT * 4.3 + f * 5.1);
  /* the second frame never quite fits her: it hangs round her, looser, in a shape of its own */
  float off = n == 1 ? (0.09 + 0.055 * sin(3.0 * a + uT * 0.43) + 0.03 * sin(5.0 * a - uT * 0.31)) * (1.0 - 0.8 * min(uHold.y, 1.0)) * (1.0 - uRoom.x) : 0.0;
  float r = edge * (1.02 + 0.02 * uHold.y + off) + f * (0.0028 + 0.0016 * uWire) * (1.0 - uRoom.x) + gone * f * (0.035 + 0.045 * wild) * (1.0 - uRoom.x) + uHold.z * 0.5;
  t = clamp(t + gone * f * 0.012 * wild, 0.0, 1.0);
  /* the rub: a ripple so close that the rim reads as one straight line, until you are near enough to see it shiver on itself */
  float rub = uWire * (1.0 - uRoom.x) * 0.0027 * sin(a * 140.0 + f * 2.2 + uT * 165.0), bead = uWire * (1.0 - uRoom.x) * sin(a * 140.0 + f * 2.2 + uT * 165.0 + 1.57);
  r += rub;
  t = clamp(t + rub * 0.4 * cos(f), 0.0, 1.0);
  /* and it is not one line but a string of small sharp beads */
  seen = uRim.x * h * h * (0.6 + 0.4 * h) * (n < 2 ? 1.0 : 0.55) * (1.0 + 0.95 * bead + 0.35 * uWire);
  /* where it closes again, it closes burning */
  for (int i = 0; i < LOST; i++) seen += uGo[i].z * near(i, dir, t) * 1.8 * uRim.x;
  float grow = 1.0;
  if (echo) {
    float late = float((id - 20) / 2) * 0.12, q = clamp((uRim.y - late) / (1.0 - late), 0.0, 1.0);
    grow = 1.0 + (0.3 + 0.25 * float((id - 20) / 2)) * smoothstep(0.0, 1.0, q) * 1.6;
    seen = q > 0.0 ? 1.5 * (1.0 - q) * (1.0 - q) * (1.0 - 0.28 * float((id - 20) / 2)) : 0.0;
  }
  float loose = smoothstep(0.0, 1.0, uRoom.x * 1.25);
  grow *= 1.0 + loose * (1.6 + 1.1 * float(n));
  seen *= mix(1.0, uRim.z * 0.5, smoothstep(0.1, 0.75, uRoom.x));
  vec3 p = stand(spine(t) + dir * r * grow, 0.5 + (t - 0.5) * (1.0 + (grow - 1.0) * 0.8));
  p.y = max(p.y, FLOOR + 0.01);
  tone = f;
  return p;
}
/* her loose ends. each lies between two of the seven that lead, and wanders off on its own the further out it is */
vec3 knot(int g, int i) { return uHair[(g % 7) * 11 + clamp(i, 0, 10)]; }
vec3 strand(int g, float f) {
  int i = min(int(f), 9);
  float u = f - float(i), v = 1.0 - u;
  return (knot(g, i - 1) * v * v * v + knot(g, i) * (3.0 * u * u * u - 6.0 * u * u + 4.0) + knot(g, i + 1) * (3.0 * v * v * v - 6.0 * v * v + 4.0) + knot(g, i + 2) * u * u * u) / 6.0;
}
vec3 hair(float s) {
  float a = roll(id, 11), b = roll(id, 12), c = roll(id, 13), f = s * mix(5.0, 10.0, sqrt(b)), w = a * 7.0;
  int g = int(w);
  vec3 p = mix(strand(g, f), strand(g + 1, f), fract(w));
  /* they come off her edge all along her, lie against her and only then trail: a veil more than a tail */
  float u = mix(0.12, 0.82, c), ang = 2.0 * PI * a, along = smoothstep(0.0, 0.42, s);
  vec2 dir = vec2(cos(ang), sin(ang)), line = spine(u);
  p = mix(stand(line + dir * edgeAt(dir, u) * 1.03, u), p, along);
  vec3 off = vec3(sin(s * 4.0 + c * 40.0 + uT * 0.6), sin(s * 3.4 + a * 60.0 - uT * 0.5), sin(s * 4.6 + b * 50.0 + uT * 0.4));
  p += off * (0.02 + 0.24 * s) * (0.3 + c);
  float run = fract(c + uRim.w * (0.6 + 0.5 * b));
  seen = smoothstep(0.0, 0.5, s) * pow(1.0 - s, 0.8) * (0.26 + 1.1 * exp(-pow((s - run) * 7.0, 2.0)) * min(uHold.w, 1.6)) * (1.0 - smoothstep(0.0, 0.5, uRoom.x));
  tone = 0.8 * sin(a * 12.0) + s * 2.6 + b * 1.5 - uShift * 0.6;
  p.y = max(p.y, FLOOR + 0.008);
  return p;
}
/* and in a Focus her roots, over the floor. what she pulls against the floor runs through them */
vec3 root(float s) {
  float a = roll(id, 11), b = roll(id, 12), c = roll(id, 13), L = mix(0.4, 2.5, b * b) * (1.0 + uRoom.x * 0.9);
  float phi = 2.0 * PI * a + (0.5 * sin(s * 5.0 + c * 20.0) + 0.3 * sin(s * 11.0 + a * 40.0)) * s;
  float r = 0.03 + L * s, t = 0.13 * exp(-s * 26.0) * (0.4 + c);
  vec2 lean_ = spine(t);
  float run = fract(c + uRim.w * (0.6 + 0.5 * b));
  r *= smoothstep(0.0, 0.6, uRoom.x);
  seen = smoothstep(0.0, 0.5, uRoom.x) * pow(1.0 - s, 1.6) * (0.34 + 2.4 * exp(-pow((s - run) * 7.0, 2.0)) * min(uHold.w, 1.6));
  tone = a * 5.0 + s * 2.0;
  return vec3(uPose.x + lean_.x + cos(phi) * r, FLOOR + 0.006 + t * SPAN, lean_.y + sin(phi) * r);
}
vec3 at(float s) {
  if (uKind == 1) return rim(s);
  if (uKind == 2) return root(max(s, 0.0));
  if (uKind == 4) return hair(max(s, 0.0));
  float a = roll(id, 6), b = roll(id, 7), len = uFlow.z * (0.45 + 0.9 * b);
  return current(2.0 * PI * a + uFlow.x * (0.55 + 0.9 * roll(id, 8)) - len * (1.0 - s));
}
vec3 eyed(vec3 p) {
  if (uFlow.w > 0.5) p.y = 2.0 * FLOOR - p.y;
  return vec3(p.x, p.y * uPitch.x + p.z * uPitch.y, -p.y * uPitch.y + p.z * uPitch.x + uCam.w);
}
void main() {
  id = gl_InstanceID + (uKind == 3 ? 5000 : 0);
  cloth = uKind == 3 || (uKind == 4 && id < 34);
  float s = float(gl_VertexID >> 1) / uSeg, side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec3 Q = eyed(at(s + 0.6 / uSeg)), P = eyed(at(s));
  // near and far on her are measured from her own middle, wherever that is
  float mid_ = mix(eyed(heart()).z, uCam.w, uRoom.x);
  vIn = vec2(side, s * 3.0 + float(id) * 7.3);
  vKind = cloth ? 3 : uKind;
  if (P.z < 0.22 || Q.z < 0.22) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vInk = vec4(0.0); return; }
  float k = uCam.z * uCam.w;
  vec2 a = P.xy / P.z * k, b = Q.xy / Q.z * k, way = b - a;
  way = length(way) > 1e-4 ? normalize(way) : vec2(1.0, 0.0);
  /* a line is as wide as it is, but never thinner than the picture can show: then it is fainter instead */
  float fat = uKind == 0 ? 0.0078 * (0.2 + 0.9 * pow(roll(id, 9), 5.0)) * (0.25 + 0.75 * sin(PI * pow(s, 1.7) * 0.86)) : uKind == 1 ? 0.0042 : 0.005 * (1.0 - 0.7 * s);
  float w = fat * 2.6 * k / P.z, least = 1.7 * uRes.y / 901.0, thin = min(1.0, w / least);
  w = clamp(w, least, mix(12.0, 5.0, uRoom.x) * uRes.y / 901.0);
  if (cloth) {
    /* cloth turns as it goes: wide, then on its edge, then wide */
    w = (0.03 + 0.07 * roll(id, 9)) * (0.12 + abs(sin(s * 4.0 + uT * 0.4 + float(id) * 2.0))) * mix(1.0, 4.5, uRoom.x) * sin(PI * s) * k / P.z;
    thin = 1.0;
  }
  vec2 px = uCam.xy + a + vec2(-way.y, way.x) * w * side;
  gl_Position = vec4(px / uRes * 2.0 - 1.0, 0.0, 1.0);
  vec3 ink = uKind == 1 ? mix(vec3(0.8, 0.98, 0.9), uInk, 0.22) : pal(tone + uShift);
  /* and its threads part into the colours of a screen, a hair from each other */
  if (uKind == 1 && id < 20) ink = mix(ink, tone < -1.0 ? vec3(1.0, 0.25, 0.45) : tone < 0.0 ? vec3(0.3, 1.0, 0.5) : tone < 1.0 ? vec3(0.3, 0.6, 1.0) : ink, 0.75 * uWire * (1.0 - uRoom.x));
  float bright = seen * thin;
  if (cloth) bright *= sin(PI * s) * uHold.w * (uKind == 4 ? 0.62 : 0.3) * mix(1.0, 1.7, uRoom.x) * mix(1.15, 0.5, smoothstep(-0.45, 0.45, (P.z - mid_) * (1.0 - uRoom.x))) * smoothstep(0.3, 1.4, P.z);
  else if (uKind == 0) {
    bright *= smoothstep(0.0, 0.55, s) * (1.0 + 1.6 * smoothstep(0.93, 0.98, s)) * smoothstep(1.0, 0.985, s);
    ink = mix(ink, vec3(0.92, 0.97, 0.9), 0.4 * smoothstep(0.92, 1.0, s));
    /* what is behind her middle is further away in the light, too */
    bright *= mix(mix(1.15, 0.42, smoothstep(-0.45, 0.45, P.z - mid_)), 1.9 / (1.0 + 0.05 * P.z * P.z), uRoom.x) * uHold.w * 0.62;
    bright *= smoothstep(0.22, mix(0.9, 2.2, uRoom.x), P.z);
    /* opened, there is more of her to see: the rest comes in as she goes */
    if (id >= ${BODE_LINES.current}) bright *= smoothstep(0.0, 0.4, uRoom.x);
  } else if (uKind == 1) bright *= mix(1.1, 0.5, smoothstep(-0.5, 0.5, P.z - mid_)) * (id >= 20 ? 1.0 : 0.42) * smoothstep(0.22, 0.9, P.z);
  else bright *= 0.5;
  vInk = vec4(ink * bright, 1.0);
}`;
const BODE_FS_LINES = `#version 300 es
precision highp float;
precision highp int;
in vec2 vIn;
in vec4 vInk;
flat in int vKind;
out vec4 o;
float hash(float p) { return fract(sin(p * 127.1) * 43758.5453); }
float noise(float p) { float i = floor(p), f = p - i; return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
void main() {
  float v = min(abs(vIn.x), 1.0);
  if (vKind == 3) {
    /* cloth of light: one clean edge, fading to the other, drawn in fine folds */
    float u = clamp(vIn.x * 0.5 + 0.5, 0.0, 1.0), fold = noise(u * 9.0 + vIn.y * 0.6) * 0.6 + noise(u * 31.0 - vIn.y) * 0.4;
    float c = smoothstep(0.0, 0.05, u) * pow(1.0 - u, 1.4) * (0.3 + 1.3 * fold * fold) + 0.5 * smoothstep(0.0, 0.02, u) * smoothstep(0.07, 0.02, u);
    o = vec4(vInk.rgb * c, 0.0);
    return;
  }
  o = vec4(vInk.rgb * (smoothstep(0.52, 0.2, v) * 0.92 + pow(1.0 - v, 2.5) * 0.22), 0.0);
}`;

/* the light she throws. what she holds only glows; what gets out through a place she has lost goes in a straight cone with
   an edge, streaked by the threads it came through */
const BODE_THROW = `
vec3 cones(vec3 p, vec3 from, float streaks) {
  vec3 l = p - from, sum = vec3(0.0);
  float d = length(l);
  l /= d;
  for (int i = 0; i < LOST; i++) {
    if (uGo[i].x < 0.004) continue;
    vec3 way = uFrame * normalize(vec3(uAt[i].x, (uAt[i].z - mix(0.5, 0.62, uRoom.x)) * SPAN * 1.5, uAt[i].y));
    float c = dot(l, way), wide = 0.93 - 0.22 * uGo[i].x * uAt[i].w;
    float cone = smoothstep(wide, wide + 0.05, c);
    if (cone <= 0.0) continue;
    vec3 side = normalize(cross(way, uFrame[1] + 0.01)), up = cross(side, way);
    vec2 q = vec2(dot(l, side), dot(l, up)) / c;
    float line = noise(vec2(atan(q.y, q.x) * 5.0 + uGo[i].w * 7.0, uT * 0.9 + uGo[i].w)) * 0.65 + noise(vec2(atan(q.y, q.x) * 15.0, uT * 1.7)) * 0.35;
    sum += mix(uInk, pal(uGo[i].w * 10.0), 0.88) * cone * uGo[i].x * mix(1.0, 0.25 + 1.5 * line * line, streaks);
  }
  return sum;
}
`;

const BODE_FS_AIR = `${CARD_EYE}${BODE_SELF}${BODE_THROW}
uniform vec4 uLight;        // the light inside, the air, the room, her skin: the Layers switches and how strong
out vec4 o;
void main() {
  vec3 ro, rd, from = heart(), sum = vec3(0.0);
  eye(ro, rd);
  float end = rd.y < -0.001 ? min(9.0, (FLOOR - ro.y) / rd.y) : 9.0, begin = 1.1;
  const float N = 26.0;
  float step_ = max(end - begin, 0.0) / N, off = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (float i = 0.0; i < N; i++) {
    vec3 p = ro + rd * (begin + (i + off) * step_), l = p - from;
    float d2 = dot(l, l);
    sum += cones(p, from, 0.8) * exp(-d2 * 0.14) / (0.3 + d2) * 0.75;
  }
  sum *= step_;
  /* her own glow lies close to her line, and ends */
  float tm = dot(from - ro, rd);
  vec3 p = local(ro + rd * tm);
  float t = p.y / span() + 0.5, r = length(p.xz - spine(t));
  float past = max(max(-t, t - 1.0), 0.0) * 5.0;
  sum += (uInk * 0.17 * exp(-(r * r * 11.0 + past * past)) + mix(uInk, uPal[9], 0.6) * 0.05 * exp(-(r * r * 2.6 + past * past * 0.3))) * (1.0 - uRoom.x);
  o = vec4(sum * uLight.y * uHold.w * (1.0 - 0.8 * uRoom.x), 1.0);
}`;

const BODE_FS_HER = `${CARD_EYE}${BODE_SELF}${BODE_THROW}
uniform sampler2D uLines;
uniform sampler2D uGlass;   // the same lines, seen in the floor
uniform sampler2D uAir;
uniform vec4 uLight;
uniform vec4 uPelvy;
uniform vec3 uPelvyInk;
out vec4 o;
const float SIDE = 3.5, BACK = 3.7, HIGH = 3.6;
float map(vec3 p) {
  p = local(p);
  float t = p.y / span() + 0.5, u = clamp(t, 0.0, 1.0);
  vec2 q = p.xz - spine(u);
  float r = length(q), e = edgeAt(q / max(r, 1e-4), u), d = r - e;
  /* toward her ends her edge runs in steeply: there the way to it is shorter than straight across */
  float steep = e * 0.9 * (1.0 - 2.0 * u) / max(u * (1.0 - u), 0.004) / span();
  d /= sqrt(1.0 + steep * steep);
  return t == u ? d * 0.6 : length(vec2(max(d, 0.0), (t - u) * span())) * 0.6;
}
vec3 slope(vec3 p) {
  vec2 k = vec2(1.0, -1.0) * 0.004;
  return normalize(k.xyy * map(p + k.xyy) + k.yyx * map(p + k.yyx) + k.yxy * map(p + k.yxy) + k.xxx * map(p + k.xxx));
}
/* her skin: it is nothing but the hold. thin, bright only where it turns away from the eye, and gone where she has lost it */
vec3 skin(vec3 p, vec3 rd, bool front, float most) {
  vec3 n = slope(p);
  p = local(p);
  float t = clamp(p.y / span() + 0.5, 0.0, 1.0);
  vec2 q = p.xz - spine(t), dir = normalize(q + 1e-5);
  float f = min(1.0 - abs(dot(n, rd)), most), h = held(dir, t);
  vec3 film = mix(vec3(0.55, 0.98, 0.72), pal(f * 1.6 + t * 1.8 + dir.x * 1.2 + uT * 0.05 + 7.6), 0.42);
  vec3 c = film * (pow(f, 2.6) * 0.16 + pow(f, 9.0) * 0.75 * (1.0 + 0.5 * uHold.y)) * h;
  /* pulled tight, it creases */
  float crease = pow(0.5 + 0.5 * sin(t * 46.0 + dir.x * 5.0 + 3.0 * sin(dir.y * 3.0 + t * 7.0)), 14.0);
  c += film * crease * (0.05 + 0.3 * uHold.y) * h * (0.35 + f) * bell(t);
  if (front) for (int i = 0; i < LOST; i++) {
    if (uGo[i].x < 0.01 && uGo[i].z < 0.01) continue;
    /* the lips of it: a thin burning line round what she has lost, and the skin strained toward it */
    float e = near(i, dir, t), lip = exp(-pow((e + 0.06 * sin(t * 60.0 + dir.x * 23.0) - 0.4) * uAt[i].w / 0.0062, 2.0)) * (1.0 - smoothstep(0.02, 0.2, uHold.z));
    vec2 w = vec2((dir.x * uAt[i].y - dir.y * uAt[i].x) * 0.45, (t - uAt[i].z) * span());
    float pull = pow(0.5 + 0.5 * sin(atan(w.y, w.x) * 13.0 + uGo[i].w * 40.0 + 2.0 * sin(length(w) * 20.0)), 10.0);
    vec3 hot = mix(pal(uGo[i].w * 10.0), vec3(0.86, 0.98, 0.9), 0.45);
    c += hot * (lip * 0.85 * uGo[i].x + pull * smoothstep(0.02, 0.16, e) * smoothstep(0.62, 0.3, e) * 0.5 * uGo[i].x);
    c += hot * uGo[i].z * smoothstep(0.1, 0.8, e) * (0.12 + 0.8 * pow(f, 2.0));
  }
  return c * (front ? 1.0 : 0.4);
}
/* the room: a floor, walls, a ceiling, cut into squares. all of it is black until her light lands there */
vec3 room(vec3 ro, vec3 rd, vec3 from) {
  float tf = (rd.y < 0.0 ? FLOOR - ro.y : HIGH - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y);
  float ts = (sign(rd.x) * SIDE - ro.x) / (abs(rd.x) < 1e-4 ? 1e-4 * sign(rd.x + 1e-9) : rd.x), tb = (BACK - ro.z) / max(rd.z, 1e-3);
  float t = min(tf, min(ts, tb));
  vec3 p = ro + rd * t, n = t == tf ? vec3(0.0, -sign(rd.y), 0.0) : t == ts ? vec3(-sign(rd.x), 0.0, 0.0) : vec3(0.0, 0.0, -1.0);
  vec2 g = t == tf ? p.xz : t == ts ? p.zy : p.xy;
  bool ground = t == tf && rd.y < 0.0;
  vec3 l = from - p;
  float d2 = dot(l, l);
  l /= sqrt(d2);
  /* the cut between two squares: dark in the cut, and its far lip takes the light */
  vec2 cell = abs(fract(g / 0.62) - 0.5) * 0.62;
  float px = t / (uCam.z * uCam.w), cut = min(cell.x, cell.y), wide = 0.008 + px * 0.6;
  float groove = 1.0 - smoothstep(wide * 0.5, wide * 1.2, cut), lip = smoothstep(wide * 3.4, wide * 1.4, cut) * (1.0 - groove);
  float grain = 0.72 + 0.28 * noise(g * 34.0) + 0.16 * (hash(floor(g / 0.62)) - 0.5);
  float face = max(dot(n, l), 0.0);
  float ring = 1.0 + uRoom.w * uRoom.x * 1.6 * exp(-pow((sqrt(d2) - uRoom.z * 6.0) * 1.3, 2.0));
  vec3 light = uInk * mix(0.24, 0.5, uRoom.x) / (0.5 + d2 * 0.5) * ring;
  light += pal(atan(p.x, p.z) * 1.6 + uT * 0.12) * 0.55 * uRoom.x / (0.8 + d2 * 0.16) * ring;
  light += cones(p, from, 1.0) * 2.8 / (0.9 + d2 * 0.42);
  vec3 c = light * (0.25 + 0.75 * face) * grain * (1.0 - 0.75 * groove + 0.7 * lip) * uHold.w * uLight.z;
  if (ground) {
    /* polished: she hangs over herself */
    vec2 uv = gl_FragCoord.xy / uRes;
    float away_ = max(p.z + 1.4, 0.0), rough = 0.0016 + 0.0035 * smoothstep(0.0, 1.0, abs(uv.y - (uCam.y + uCam.z * FLOOR) / uRes.y) * 4.0);
    vec3 seen = vec3(0.0);
    for (int i = -2; i <= 2; i++) seen += texture(uGlass, uv + vec2(float(i) * 0.4, float(i)) * rough * (0.8 + 0.4 * hash(floor(g / 0.62)))).rgb * (i == 0 ? 0.3 : i * i == 1 ? 0.22 : 0.13);
    c += seen * 0.42 * (1.0 - 0.7 * groove) * uLight.z;
  }
  /* two stacks and up: the walls let go */
  if (!ground) c *= 1.0 - smoothstep(1.4, 2.0, uRoom.y) * uRoom.x * 0.85;
  return c;
}
void main() {
  vec3 ro, rd, from = heart();
  eye(ro, rd);
  vec3 c = vec3(0.0018, 0.003, 0.005) + room(ro, rd, from);
  float px = 1.0 / (uCam.z * uCam.w), keep = 1.0 - smoothstep(0.0, 0.3, uRoom.x);
  vec3 mid = uPlace - ro;
  float along = dot(mid, rd), wide = length(mid - rd * along);
  if (uLight.w > 0.0 && keep > 0.0 && wide < 0.5 * span() + 0.6) {
    float t = max(along - 1.75, 0.3), end = along + 1.75, d = 1.0, best = 1e3, at = t;
    for (int i = 0; i < 80; i++) {
      d = map(ro + rd * t);
      if (d / t < best) { best = d / t; at = t; }
      if (d < 0.0008 * t || t > end) break;
      t += max(d * 0.85, 0.002);
    }
    bool hit = d < 0.0008 * t;
    float cover = hit ? 1.0 : clamp(1.0 - best / (px * 1.5), 0.0, 1.0);
    if (cover > 0.0) {
      vec3 s = skin(ro + rd * (hit ? t : at), rd, true, hit ? 0.97 : 0.6);
      if (hit) {
        float u = t + 0.03;
        for (int i = 0; i < 40; i++) {
          d = -map(ro + rd * u);
          if (d < 0.0012) break;
          u += max(d, 0.008);
        }
        if (u - t > 0.045) s += skin(ro + rd * u, rd, false, 0.9);
      }
      c += s * cover * keep * uLight.w * min(uHold.w, 1.3);
    }
  }
  /* the light itself: a small round heart with an edge */
  vec3 m = from - ro;
  float tm = dot(m, rd), off = length(m - rd * tm), big = mix(1.0, 0.8, uRoom.x) * (0.85 + 0.15 * uHold.w);
  c += (mix(uInk, vec3(0.93, 1.0, 0.88), 0.6) * smoothstep(0.052 * big, 0.036 * big, off) + uInk * (exp(-off / big * 15.0) * 0.75 + exp(-off / big * 5.0) * 0.1)) * uLight.x;
  if (uPelvy.w > 0.001) for (int i = 0; i < 3; i++) {
    float a = uT * (0.5 + 0.17 * float(i)) + float(i) * 2.1;
    vec3 n = normalize(vec3(sin(a) * 0.8, 1.0, cos(a) * 0.8));
    float dn = dot(rd, n), tt = dot(m, n) / (abs(dn) < 0.02 ? 0.02 : dn);
    if (tt < 0.0) continue;
    float e = length(rd * tt - m) - (0.12 + 0.06 * float(i)) * (1.0 + 0.08 * sin(uT * 6.0));
    c += uPelvyInk * (exp(-e * e * 26000.0) * 0.9 + exp(-abs(e) * 60.0) * 0.14) * uPelvy.w;
  }
  vec2 e = 2.0 / uRes, uv = gl_FragCoord.xy / uRes;
  vec3 air = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) air += texture(uAir, uv + vec2(i, j) * e).rgb;
  c += air / 9.0 + texture(uLines, uv).rgb;
  c = tame(c * mix(lashes(), 1.0, uRoom.x * 0.45) * nearDark()) + (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  o = vec4(max(c, 0.0), 1.0);
}`;
