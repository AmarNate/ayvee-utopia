/* ======================================================================
   AY-VEE · GALI · HER LIGHT (α1.6)
   what the graphics card draws of her. gali-body.js decides how she moves; this only decides how light meets her.

   One body of water, one focused light over her. Everything is in R (the radius the whole stage is measured in),
   y up, z away from whoever is watching. Three pictures, each laid on the one before:
     1. the light's own map: thousands of rays from the lamp, bent through her, landing on the floor
     2. the room: the floor with that light on it, the rings round her foot, the sea-flowers in the dark
     3. her: the light that comes off her surface, and the room seen through her, bent

   CONTENTS
     · shared: the quad, the tame top of brightness, her shape (body, drops), its slope
     · FLOOR LIGHT: the rays
     · THE ROOM
     · HER
   ====================================================================== */

const GALI_DROPS = 34, // drops of her that can be loose at once
  GALI_FISH = 9,
  GALI_BUBS = 16,
  GALI_RINGS = 8;

const GALI_VS_QUAD = `#version 300 es
void main() {
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0);
}`;

// what every picture shares: her shape, asked for at a point (below zero is inside her)
const GALI_SHAPE = `#version 300 es
precision highp float;
precision highp int;
const float FLOOR = -1.2;
uniform float uT;
uniform vec4 uNode[8];      // from her foot, up her back, over her crest, to the tip of her curl: where, and how big
uniform float uMelt;        // how softly they run into each other
uniform float uSquash;      // 1 standing, less: pressed flat on the floor
uniform vec4 uSkin;         // ripple size, the shiver of a laugh, the rings Pelvy sends through her, how deep her streams run
uniform float uTwist;       // how tightly the streams wind round her
uniform vec4 uDrop[${GALI_DROPS}];
uniform vec4 uFly[${GALI_DROPS}];      // which way each is flying, and how far that pulls it long
uniform int uDrops;
uniform vec3 uLamp;         // the way its light travels
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float body(vec3 p) {
  vec3 q = vec3(p.x, FLOOR + (p.y - FLOOR) / uSquash, p.z);
  float d = length(q - uNode[0].xyz) - uNode[0].w;
  for (int i = 1; i < 8; i++) d = melt(d, length(q - uNode[i].xyz) - uNode[i].w, uMelt * (i > 4 ? 0.32 : 1.0));
  d *= min(1.0, uSquash * 1.15);
  if (d < 0.3) {
    float r = sin(q.x * 4.1 + uT * 1.7 + 1.3 * sin(q.y * 2.3 - uT)) * sin(q.y * 3.7 - uT * 1.9) + 0.6 * sin(q.z * 5.3 + q.y * 2.1 + uT * 2.3);
    d -= uSkin.x * (r + 0.32 * sin(q.x * 11.0 + q.y * 7.0 - uT * 4.2) * sin(q.z * 9.0 - q.y * 12.0 + uT * 3.4));
    /* her streams: the water climbs round her in long turns. that is what keeps her standing */
    float up = clamp((q.y - uNode[1].y) / max(uNode[3].y - uNode[1].y, 0.05), -0.7, 1.0);
    vec2 mid = mix(uNode[1].xz, uNode[3].xz, max(up, 0.0)), a = q.xz - mid;
    float turn = atan(a.y, a.x + 1e-4), wide = length(a);
    float s = sin(turn * 3.0 + q.y * uTwist - uT * 1.5 + 0.5 * sin(turn + uT * 0.4)), z = sin(turn * 2.0 - q.y * 2.2 + uT * 0.8);
    d -= uSkin.w * (0.75 * s + 0.35 * s * abs(s) + 0.6 * z) * smoothstep(0.06, 0.3, wide) * smoothstep(1.0, 0.45, up);
    d -= uSkin.y * sin(q.y * 21.0 - uT * 31.0) * 0.5;
    d -= uSkin.z * sin(length(q - uNode[1].xyz) * 13.0 - uT * 7.5) * 0.5;
  }
  return d;
}
/* she rests on the floor, never in it: the edge where they meet is drawn round, the way water holds its own rim */
float rest(float d, vec3 p) { return -melt(-d, p.y - FLOOR, 0.07); }
`;

/* ---- 1. the light's map ----
   a sheet of rays leaves the lamp. each is bent going into her and again coming out, and lands somewhere on the floor.
   where the sheet is squeezed together the light is stronger, where it is pulled apart it is weaker: nothing here is painted. */
const GALI_VS_RAYS = `${GALI_SHAPE}
uniform int uSide;          // rays along one side of the sheet
uniform float uReach;       // half the floor the map covers
uniform float uBend;        // how much this colour is bent
out vec2 vWas;
out vec2 vNow;
out float vThrough;
vec3 slopeB(vec3 p) {
  vec2 e = vec2(0.012, 0.0);
  float d = body(p);
  return normalize(vec3(body(p + e.xyy) - d, body(p + e.yxy) - d, body(p + e.yyx) - d));
}
void main() {
  int q = gl_VertexID / 6, k = gl_VertexID % 6;
  ivec2 at = ivec2(q % uSide, q / uSide) + ivec2(k == 1 || k == 3 || k == 4 ? 1 : 0, k == 2 || k == 4 || k == 5 ? 1 : 0);
  vec2 land = (vec2(at) / float(uSide) * 2.0 - 1.0) * uReach * 0.96;
  vec3 rd = uLamp, end = vec3(land.x, FLOOR, land.y), ro = end - rd * (3.6 / -rd.y);
  vThrough = 0.0;
  float t = 0.0, d = 1.0;
  for (int i = 0; i < 32; i++) {
    d = body(ro + rd * t);
    if (d < 0.004 || t > 4.6) break;
    t += d * 0.85;
  }
  vec3 p = ro + rd * t;
  if (d < 0.02 && p.y > FLOOR + 0.01) {
    vec3 dir = refract(rd, slopeB(p), 1.0 / uBend);
    float s = 0.05;
    for (int i = 0; i < 22; i++) {
      float in_ = -body(p + dir * s);
      if (in_ < 0.004) break;
      s += max(in_, 0.012);
    }
    vThrough = s;
    p += dir * s;
    if (p.y > FLOOR + 0.02) {
      vec3 out_ = refract(dir, -slopeB(p), uBend);
      if (dot(out_, out_) < 0.1) out_ = dir;
      dir = out_;
    }
    dir.y = min(dir.y, -0.12);
    end = p + dir * max(0.0, (FLOOR - p.y) / dir.y);
  }
  vWas = land;
  vNow = end.xz;
  gl_Position = vec4(end.xz / uReach, 0.0, 1.0);
}`;
const GALI_FS_RAYS = `#version 300 es
precision highp float;
in vec2 vWas;
in vec2 vNow;
in float vThrough;
uniform vec3 uKeep;         // the colour this pass carries
uniform float uTop;
out vec4 o;
void main() {
  vec2 a = dFdx(vWas), b = dFdy(vWas), c = dFdx(vNow), d = dFdy(vNow);
  float was = abs(a.x * b.y - a.y * b.x), now = max(abs(c.x * d.y - c.y * d.x), 1e-9);
  float much = min(was / now, 9.0);
  vec3 drunk = exp(-vThrough * vec3(0.95, 0.16, 0.07));
  o = vec4(uKeep * drunk * much / uTop, 1.0);
}`;

/* ---- 2. and 3. what the room and she share ---- */
const GALI_SEEN = `${GALI_SHAPE}
uniform vec2 uRes;          // the picture, in its own pixels
uniform vec4 uCam;          // where her middle is (in pixels), how many pixels R is, how far the eye stands
uniform vec2 uPitch;        // the eye looks a little down: cos, sin
uniform sampler2D uRays;
uniform float uReach, uTop;
uniform vec4 uOn;           // her light, the sea-flowers, the fish, the glints: the Layers switches
uniform vec4 uFlower[7];    // x, y, size, turn
uniform vec4 uTint[7];      // its colour, how open it is
uniform float uGlow;        // how much light there is at all
uniform float uDim;
uniform vec4 uLantern;      // Pelvy, while he is out in the room: where he is, how much light he gives
uniform vec3 uLanternInk;
out vec4 o;
const vec3 AQUA = vec3(0.165, 0.83, 1.0);
/* nothing here goes white: the strongest channel bends under 0.92 and the colour stays */
vec3 tame(vec3 c) {
  float m = max(max(c.r, c.g), c.b);
  if (m > 0.6) c *= (0.6 + 0.32 * (1.0 - exp(-(m - 0.6) / 0.32))) / m;
  float low = min(min(c.r, c.g), c.b);
  return c - max(0.0, low - 0.74);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 toWorld(vec3 v) { return vec3(v.x, v.y * uPitch.x - v.z * uPitch.y, v.y * uPitch.y + v.z * uPitch.x); }
vec3 toEye(vec3 v) { return vec3(v.x, v.y * uPitch.x + v.z * uPitch.y, -v.y * uPitch.y + v.z * uPitch.x); }
vec2 onScreen(vec3 w) {
  vec3 e = toEye(w);
  return (uCam.xy + e.xy * uCam.z * uCam.w / max(e.z + uCam.w, 0.05)) / uRes;
}
/* the light on the floor at a place: five looks close together, because a lamp is never a point */
vec3 fallen(vec2 at) {
  vec2 uv = at / uReach * 0.5 + 0.5;
  float e = 0.0036;
  vec3 c = textureLod(uRays, uv, 1.3).rgb * 2.0;
  c += textureLod(uRays, uv + vec2(e, e * 0.4), 1.3).rgb + textureLod(uRays, uv + vec2(-e * 0.4, e), 1.3).rgb;
  c += textureLod(uRays, uv - vec2(e, e * 0.4), 1.3).rgb + textureLod(uRays, uv - vec2(-e * 0.4, e), 1.3).rgb;
  c *= uTop / 6.0;
  return mix(vec3(dot(c, vec3(0.3, 0.45, 0.25))), c, 0.4);      // a hint of the spectrum, not a rainbow
}
void eye(out vec3 ro, out vec3 rd) {
  ro = toWorld(vec3(0.0, 0.0, -uCam.w));
  rd = normalize(toWorld(vec3((gl_FragCoord.xy - uCam.xy) / uCam.z, uCam.w)));
}
/* the net of light that water throws on whatever is behind it */
float net(vec2 p, float t) {
  p = mod(p, 6.2831853) - 250.0;
  vec2 i = p;
  float c = 1.0;
  for (int n = 1; n <= 4; n++) {
    float s = t * (1.0 - 3.2 / float(n));
    i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + s) / 0.005), p.y / (cos(i.y + s) / 0.005)));
  }
  c = 1.17 - pow(c / 4.0, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.5);
}
`;

const GALI_FS_ROOM = `${GALI_SEEN}
uniform vec4 uRing[${GALI_RINGS}];     // where, how old, how strong
uniform vec4 uPelvy;        // where he is, how much of him there is
uniform vec3 uPelvyInk;
/* a sea-flower: thin petals lying over each other, each with a lit edge, round a small lamp, far back in the dark */
vec3 flower(vec2 p, vec4 f, vec4 c) {
  vec2 d = p - f.xy;
  float r = length(d) / f.z;
  if (r > 3.0) return vec3(0.0);
  float a = atan(d.y, d.x) + f.w, light = 0.0;
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 7.0 : 5.0, step_ = 6.2831853 / n, b = mod(a * (k == 0 ? 1.0 : -1.0) + 0.4 * float(k), step_) - step_ * 0.5;
    float len = (k == 0 ? 1.0 : 0.62) * (0.72 + 0.28 * c.w), x = r / len;
    float w = 0.36 * sin(clamp(x, 0.0, 1.0) * 3.14159) * (1.15 - 0.4 * x) * len * (k == 0 ? 1.0 : 1.2);
    float off = abs(r * sin(b)) , in_ = smoothstep(w, w - 0.03, off) * step(x, 1.0);
    light += in_ * (0.05 + 0.34 * smoothstep(w * 0.45, w, off) + 0.22 * x * x) * (k == 0 ? 0.8 : 0.6);
  }
  light += smoothstep(0.1, 0.06, r) * 0.95 + exp(-r * 5.0) * 0.4 + exp(-r * 1.9) * 0.07 * smoothstep(3.0, 1.5, r);
  return c.rgb * light;
}
void main() {
  vec3 ro, rd;
  eye(ro, rd);
  vec3 c = vec3(0.0);
  float far = 0.0;
  if (rd.y < -0.001) {
    float t = (FLOOR - ro.y) / rd.y;
    vec3 p = ro + rd * t;
    float r = length(p.xz);
    far = smoothstep(7.0, 2.0, p.z);
    /* the rings that hits and drops send over the wet floor: they lean the surface, so the light on it moves */
    vec2 lean = vec2(0.0);
    float crest = 0.0;
    for (int i = 0; i < ${GALI_RINGS}; i++) {
      vec4 g = uRing[i];
      if (g.w <= 0.003) continue;
      vec2 d = p.xz - g.xy;
      float l = length(d) + 1e-4, x = l - 0.1 - g.z * 1.25;
      float w = exp(-x * x * 160.0) * g.w * exp(-g.z * 1.3);
      lean += d / l * w * sin(x * 42.0);
      crest += w;
    }
    vec3 ray = fallen(p.xz + lean * 0.12);
    /* the lamp is focused: a round light on the floor, wholly defined by its edge, and dark right outside it */
    float edge = 1.0 - smoothstep(uReach * 0.79 - 0.035, uReach * 0.79 + 0.02, r);
    vec3 lit = ray * edge;
    for (int i = 0; i < uDrops; i++) {
      vec4 w = uDrop[i];
      float up = w.y - FLOOR, off = length(p.xz - w.xz - uLamp.xz * up / -uLamp.y) / w.w;
      if (off > 1.6) continue;
      float soft = 0.05 + 0.35 * up;
      lit *= 1.0 - 0.62 * smoothstep(1.0 + soft, 1.0 - soft, off) * exp(-up * 0.7);
      float hot = max(0.22, abs(up - w.w * 2.4) * 0.5 / w.w * 0.4);
      lit += edge * exp(-off * off / (hot * hot)) * min(1.6, 0.16 / (hot * hot)) * exp(-up * 0.5);
    }
    float grain = 0.86 + 0.14 * hash(floor(p.xz * 240.0));
    c += lit * vec3(0.04, 0.14, 0.215) * (1.18 - 0.24 * r) * grain * uOn.x;
    c += max(lit - 1.35, 0.0) * vec3(0.1, 0.34, 0.42) * uOn.x;
    c += AQUA * exp(-pow((r - uReach * 0.79) * 26.0, 2.0)) * 0.05 * uOn.x;
    c += AQUA * crest * (0.1 + 0.32 * edge);
    c += vec3(0.004, 0.012, 0.02) * far;
    /* his light on the floor: under him while he is out in the room, and round her foot once he is inside her */
    vec3 pl = uLantern.xyz - p;
    float pq = dot(pl, pl);
    c += uLanternInk * uLantern.w * 0.05 / (0.05 + pq * 1.3) * pl.y / sqrt(pq) * (0.55 + 0.45 * min(dot(lit, vec3(0.4)), 2.0)) * grain;
    float pr = length(p.xz - uPelvy.xz);
    c += uPelvyInk * uPelvy.w * (0.16 * exp(-pr * 1.6) + 0.12 * exp(-pow(sin(pr * 5.5 - uT * 5.0) * 2.6, 2.0)) * exp(-pr * 1.1));
  } else c += vec3(0.0025, 0.008, 0.017);
  /* the sea-flowers hang on a far wall that is not there. the floor is wet: it gives them back, softer */
  float z = 2.6, t = (z - ro.z) / max(rd.z, 0.05);
  vec3 w = ro + rd * t;
  float wet = 1.0;
  if (w.y < FLOOR) { w.y = 2.0 * FLOOR - w.y + 0.03 * sin(w.y * 38.0 + uT * 1.3); wet = 0.16; }
  if (uOn.y > 0.0) for (int i = 0; i < 7; i++) c += flower(w.xy, uFlower[i], uTint[i]) * 0.95 * wet * uOn.y;
  /* the edges of sight are always a little darker */
  vec2 v = (gl_FragCoord.xy / uRes - vec2(0.5, 0.52)) * vec2(1.0, 0.86);
  c *= 1.0 - 0.75 * smoothstep(0.26, 0.62, length(v));
  c = tame(c * uDim) + (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  o = vec4(max(c, 0.0), 1.0);
}`;

const GALI_FS_HER = `${GALI_SEEN}
uniform sampler2D uRoom;
uniform vec4 uFish[${GALI_FISH}];      // where, half its length
uniform vec4 uHead[${GALI_FISH}];      // which way it swims, how its tail is bent
uniform vec4 uBub[${GALI_BUBS}];
uniform vec4 uPelvy;
uniform vec3 uPelvyInk;
uniform vec4 uBound;                   // a ball that holds all of her body: rays outside it never ask
uniform vec2 uFizz;                    // the highs on her skin; how hard the song is right now
uniform int uSteps;
vec4 near_[8];
vec4 fly_[8];
int nears = 0;
bool some = true;                      // can this ray meet her body at all
float map(vec3 p) {
  float d = some ? body(p) : 1e3;
  for (int i = 0; i < nears; i++) {
    vec3 q = p - near_[i].xyz;
    float a = dot(q, fly_[i].xyz), k = fly_[i].w;
    /* long the way it flies, and thinner at the back, like a drop that was just thrown */
    q += fly_[i].xyz * a * (1.0 / k - 1.0);
    float r = near_[i].w * (1.0 + 0.16 * (k - 1.0) * clamp(a / near_[i].w, -1.5, 1.0));
    d = melt(d, (length(q) - r) * 0.9, 0.13);
  }
  return rest(d, p);
}
vec3 slope(vec3 p, float e) {
  vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}
/* what a surface mirrors: the lamp (small, with an edge), a long cool strip of it, the flowers, the lit floor */
vec3 mirror(vec3 p, vec3 r) {
  vec3 c = vec3(0.01, 0.035, 0.06) * (0.6 + 0.4 * r.y);
  float l = dot(r, -uLamp);
  c += vec3(0.55, 0.93, 1.0) * (smoothstep(0.972, 0.982, l) * 2.6 + pow(max(l, 0.0), 26.0) * 0.32) * uOn.x;
  float strip = smoothstep(0.075, 0.045, abs(r.x * 0.86 + r.z * 0.32 - 0.62)) * smoothstep(-0.25, 0.1, r.y) * smoothstep(0.95, 0.55, r.y);
  c += AQUA * strip * 0.62;
  float low = smoothstep(0.05, 0.03, abs(r.x * 0.9 + r.z * 0.28 + 0.7)) * smoothstep(-0.1, 0.15, r.y) * smoothstep(0.8, 0.4, r.y);
  c += vec3(0.42, 0.36, 1.0) * low * 0.5;
  if (r.y < -0.02) {
    vec3 f = p + r * min((FLOOR - p.y) / r.y, 6.0);
    float in_ = 1.0 - smoothstep(uReach * 0.76, uReach * 0.8, length(f.xz));
    c += min(fallen(f.xz), 3.0) * vec3(0.05, 0.17, 0.24) * in_ * uOn.x;
  } else if (uOn.y > 0.0) {
    for (int i = 0; i < 7; i++) {
      vec3 to = normalize(vec3(uFlower[i].xy, i % 2 == 0 ? 2.6 : -2.2) - p);
      c += uTint[i].rgb * smoothstep(0.975, 0.99, dot(r, to)) * 0.5 * uOn.y;
    }
  }
  return c;
}
/* the room seen through her: where the bent ray ends up, looked up in the room's own picture */
vec3 beyond(vec3 p, vec3 d) {
  float t = 9.0;
  if (d.y < -0.01) t = min(t, (FLOOR - p.y) / d.y);
  if (d.z > 0.02) t = min(t, (2.6 - p.z) / d.z);
  vec2 uv = onScreen(p + d * min(t, 7.0));
  vec2 in_ = smoothstep(vec2(-0.12), vec2(0.03), uv) * smoothstep(vec2(1.12), vec2(0.97), uv);
  return texture(uRoom, clamp(uv, 0.002, 0.998)).rgb * in_.x * in_.y;
}
/* who is in the water, along the piece of the ray that is inside her */
vec3 within(vec3 p, vec3 d, float far) {
  vec3 c = vec3(0.0);
  if (uOn.z > 0.0) for (int i = 0; i < ${GALI_FISH}; i++) {
    float a = uFish[i].w;
    if (a <= 0.002) continue;
    vec3 h = uHead[i].xyz, w = uFish[i].xyz - p;
    float dh = dot(d, h), k = 1.0 - dh * dh, s = clamp((dh * dot(w, d) - dot(w, h)) / max(k, 0.02), -a, a);
    vec3 at = uFish[i].xyz + h * s + vec3(-h.z, 0.0, h.x) * uHead[i].w * a * pow(max(-s / a, 0.0), 2.0);
    float t = dot(at - p, d);
    if (t < 0.0 || t > far) continue;
    float x = s / a, off = length(p + d * t - at) / a;
    float fat = x > -0.62 ? 0.27 * sqrt(max(0.0, 1.0 - x * x)) * smoothstep(-0.9, 0.3, x) + 0.055 : 0.07 + 0.55 * (-0.62 - x);
    float in_ = smoothstep(fat, fat * 0.7, off), rim = in_ * smoothstep(fat * 0.35, fat * 0.95, off);
    c += mix(vec3(0.3, 1.0, 0.62), vec3(1.0, 0.72, 0.28), fract(float(i) * 0.37)) * (in_ * 0.42 + rim * 0.8 + exp(-off * 6.0) * 0.12) * exp(-t * 0.35);
  }
  for (int i = 0; i < ${GALI_BUBS}; i++) {
    float r = uBub[i].w;
    if (r <= 0.001) continue;
    vec3 w = uBub[i].xyz - p;
    float t = dot(w, d);
    if (t < 0.0 || t > far) continue;
    float off = length(w - d * t) / r;
    c += vec3(0.5, 0.95, 1.0) * (smoothstep(0.62, 0.9, off) * smoothstep(1.06, 0.96, off) * 0.75 + smoothstep(0.24, 0.1, length((w - d * t).xy / r - vec2(0.3, -0.4))) * 0.9);
  }
  if (uPelvy.w > 0.001) {
    vec3 w = uPelvy.xyz - p;
    float t = clamp(dot(w, d), 0.0, far), off = length(w - d * t);
    c += (uPelvyInk * exp(-off * 6.0) * 0.55 + uPelvyInk * exp(-off * 2.2) * 0.2) * uPelvy.w;      // his light in the water; he himself is drawn in it
  }
  return c;
}
/* the light on her skin and through her, where a ray meets her */
vec3 her(vec3 p, vec3 rd, float px) {
  vec3 n = slope(p, max(0.004, px));
  if (uFizz.x > 0.01) {
    /* the highs run over her skin as very small waves */
    vec3 g = p * 23.0 + 1.7 * sin(p.yzx * 9.0 + uT * 2.0);
    n = normalize(n + vec3(sin(g.y + uT * 9.0) * cos(g.z), sin(g.z - uT * 8.0) * cos(g.x), sin(g.x + uT * 7.0) * cos(g.y)) * 0.028 * uFizz.x);
  }
  float face = clamp(-dot(n, rd), 0.0, 1.0), sheen = 0.025 + 0.975 * pow(1.0 - face, 4.6);
  vec3 back = mirror(p, reflect(rd, n));
  /* in, across her, and out the other side */
  vec3 d = refract(rd, n, 1.0 / 1.3), q = p;
  float s = 0.03;
  for (int i = 0; i < 26; i++) {
    float in_ = -map(p + d * s);
    if (in_ < 0.004 && i > 1) break;
    s += max(in_, 0.016);
  }
  for (int i = 0; i < 3; i++) s -= map(p + d * s);      // back onto her skin exactly, or the far edge is a staircase
  q = p + d * s;
  vec3 m = -slope(q, 0.006), out_ = refract(d, m, 1.3);
  vec3 seen;
  if (dot(out_, out_) < 0.1) {
    vec3 r = reflect(d, m);
    seen = mirror(q, normalize(mix(r, d, 0.3))) * 0.8;
  } else {
    /* each colour is bent a hair differently, so an edge seen through her carries a thin spectrum */
    vec3 wide = refract(d, m, 1.325), slim = refract(d, m, 1.278);
    seen = beyond(q, out_);
    if (dot(wide, wide) > 0.1) seen.b = beyond(q, wide).b;
    if (dot(slim, slim) > 0.1) seen.r = beyond(q, slim).r;
    seen *= 1.5;
  }
  vec3 drink = exp(-s * vec3(1.35, 0.3, 0.15));
  /* the lamp's light, caught by the wall of her that is farthest from it */
  float lee = max(dot(-m, uLamp), 0.0);
  float web = net(q.xz * 1.9 + q.y * vec2(1.1, -0.8) + 7.0, uT * 0.5 + 23.0);
  float deep = 1.0 - exp(-s * 1.25);
  vec3 inside = mix(AQUA, vec3(0.35, 0.95, 0.9), lee) * web * (0.3 + 0.7 * lee) * (0.35 + 0.65 * deep) * uGlow * uOn.x;
  float low = smoothstep(0.5, -1.15, q.y);
  inside += mix(vec3(0.07, 0.07, 0.42), vec3(0.0, 0.34, 0.52), low) * deep * (0.07 + 0.16 * low * low + 0.07 * lee) * uGlow;
  /* where she stands, the floor under her is lit by what came through her */
  if (q.y < FLOOR + 0.03) seen = fallen(q.xz) * vec3(0.03, 0.12, 0.17) * uOn.x;
  /* the lamp shines down into her: strongest just under her crest, and it thins out on the way down */
  float sky = clamp(dot(n, -uLamp) * 0.5 + 0.5, 0.0, 1.0);
  inside += mix(vec3(0.1, 0.12, 0.5), vec3(0.03, 0.4, 0.56), sky) * (1.0 - low) * (0.05 + 0.2 * sky * sky) * (1.0 - exp(-s * 2.2)) * uGlow;
  vec3 c = (seen + inside) * drink + within(p, d, s);
  /* her edge: light that ran along inside her skin */
  c = mix(c, back, sheen) + back * 0.085;
  c += AQUA * pow(1.0 - face, 3.2) * (0.2 + 0.32 * uFizz.y) * uGlow;
  if (uLantern.w > 0.01) {
    /* Pelvy beside her: his small light on her skin, and, from behind, through her */
    vec3 l = uLantern.xyz - p;
    float q2 = dot(l, l), by = uLantern.w / (0.1 + q2 * 1.5);
    l /= sqrt(q2);
    float through = pow(max(dot(rd, l), 0.0), 3.0) * exp(-s * 0.9);
    c += uLanternInk * by * (pow(max(dot(reflect(rd, n), l), 0.0), 70.0) * 0.9 + max(dot(n, l), 0.0) * (0.03 + 0.1 * pow(1.0 - face, 2.0)) + 0.07 * through);
  }
  c += vec3(0.62, 0.95, 1.0) * smoothstep(0.976, 0.986, dot(reflect(rd, n), -uLamp)) * 0.8 * uOn.x;
  if (uOn.w > 0.0 && uFizz.x > 0.01) {
    vec3 g = p * 15.0, id = floor(g);
    float h = hash(id.xy + id.z * 3.1), tw = max(0.0, sin(uT * (5.0 + h * 9.0) + h * 40.0));
    c += vec3(0.6, 1.0, 0.95) * step(1.0 - 0.2 * uFizz.x, h) * (smoothstep(0.17, 0.1, length(fract(g) - 0.5)) + 0.25 * smoothstep(0.5, 0.1, length(fract(g) - 0.5))) * tw * uOn.w;
  }
  return c;
}
void main() {
  vec3 ro, rd;
  eye(ro, rd);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 under = texture(uRoom, uv);
  o = under;
  vec3 b = uBound.xyz - ro;
  float tb = dot(b, rd), miss = dot(b, b) - tb * tb;
  some = miss < uBound.w * uBound.w;
  float from = some ? tb - sqrt(uBound.w * uBound.w - miss) : 1e3;
  for (int i = 0; i < uDrops && nears < 8; i++) {
    vec3 w = uDrop[i].xyz - ro;
    float t = dot(w, rd), r = uDrop[i].w * uFly[i].w + 0.1;
    if (t > 0.0 && uDrop[i].w > 0.004 && dot(w, w) - t * t < r * r) {
      fly_[nears] = uFly[i];
      near_[nears++] = uDrop[i];
      from = min(from, t - r - 0.1);
    }
  }
  if (!some && nears == 0) return;
  float t = max(from, 0.25), d = 1.0, best = 1e3, at = t, px = 1.0 / (uCam.z * uCam.w);
  for (int i = 0; i < uSteps; i++) {
    d = map(ro + rd * t);
    if (d / t < best) { best = d / t; at = t; }
    if (d < 0.0012 || t > 6.5) break;
    t += d * 0.92;
  }
  /* a ray that only just passes her still carries part of her, so her edge is clean and not a staircase */
  float cover = d < 0.0012 ? 1.0 : clamp(1.0 - best / (px * 1.4), 0.0, 1.0);
  if (cover <= 0.0) return;
  vec3 p = ro + rd * (d < 0.0012 ? t : at);
  if (p.y < FLOOR + 0.002) return;
  vec3 c = tame(her(p, rd, px * t) * uDim) + (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  o = vec4(mix(under.rgb, max(c, 0.0), cover), 1.0);
}`;
