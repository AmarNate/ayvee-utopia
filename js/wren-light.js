/* ======================================================================
   AY-VEE · WREN · HIS LIGHT (α1.6)
   what the graphics card draws of him. wren-body.js decides where everything is; how he flies is wren.js, untouched.

   He is the only light in a room of black stone. Nothing in there can be seen until he passes it, and every stone he
   passes throws a real shadow away from him. The shadows are where the depth is: when he moves, they move.

   CONTENTS
     · the stones: six-sided columns, how high each one stands
     · walking a ray from stone to stone (for the eye, and for his light)
     · the room, lit by him; the ember he is
   ====================================================================== */

const WREN_LAMPS = 7;
const WREN_FS_ROOM = `${CARD_EYE}
uniform vec4 uWren;         // where he is; how hot
uniform vec4 uGlow;         // how bright he burns, how dark he has gone, how big he is; the floor light's switch
uniform vec3 uHead;         // which way he is flying
uniform vec4 uKin[${WREN_LAMPS}];       // the little wrens that throw light too: where, how bright
uniform int uKins;
uniform vec4 uLantern;      // Pelvy: where he is, how much light he gives
uniform vec3 uLanternInk;
uniform vec4 uCoal[26];     // the coals between the stones: x, z, how awake, how big
uniform vec3 uFocus;        // a Focus: how much of it, how loud the bass is, the coals' switch
out vec4 o;
const float FLOOR = -1.2, SIZE = 0.5;
const vec2 K0 = vec2(1.0, 0.0), K1 = vec2(0.5, 0.8660254), K2 = vec2(-0.5, 0.8660254);
/* which stone a place belongs to: its middle */
vec2 stone(vec2 p) {
  p /= SIZE;
  vec2 s = vec2(1.0, 1.7320508), a = (floor(p / s) + 0.5) * s, b = floor(p / s + 0.5) * s;
  vec2 da = p - a, db = p - b;
  return (dot(da, da) < dot(db, db) ? a : b) * SIZE;
}
/* how high it stands: low where he flies most, rising to the sides and the back like the seats round a stage, and now and
   then one that stands alone. they bow under him, so he never flies into one */
float high(vec2 c) {
  float n = hash(c * 3.7 + 1.3), wide = noise(c * 0.45 + 5.0);
  float side = smoothstep(1.8, 6.2, abs(c.x)), back = smoothstep(3.0, 8.5, c.y);
  float h = 0.03 + 0.17 * n + (0.35 + 1.5 * wide) * (0.75 * side + 0.95 * back) + step(0.93, n) * (0.35 + 0.8 * wide);
  h *= smoothstep(-2.6, -0.6, c.y) * 0.8 + 0.2;
  vec2 d = c - uWren.xz;
  return FLOOR + min(h, max(0.03, uWren.y - FLOOR - 0.2 + dot(d, d) * 0.55));
}
/* walks a ray through the stones, one after another, and stops at the first it meets. gives back how far; n is the face */
float walk(vec3 ro, vec3 rd, float far, int most, out vec3 n, out vec2 c) {
  float t = 0.0;
  n = vec3(0.0, 1.0, 0.0);
  c = stone(ro.xz);
  if (rd.y < 0.0 && ro.y > 1.6) t = (1.6 - ro.y) / rd.y;
  c = stone(ro.xz + rd.xz * t);
  float d0 = dot(rd.xz, K0), d1 = dot(rd.xz, K1), d2 = dot(rd.xz, K2);
  vec3 side = vec3(0.0);
  for (int i = 0; i < most; i++) {
    float h = high(c), y = ro.y + rd.y * t;
    if (i > 0 && y < h) { n = side; return t; }
    /* out of this stone: the nearest of its six faces ahead */
    vec2 q = c - ro.xz;
    float e = SIZE * 0.5;
    float t0 = (dot(q, K0) + e * sign(d0)) / (abs(d0) < 1e-5 ? 1e-5 : d0), t1 = (dot(q, K1) + e * sign(d1)) / (abs(d1) < 1e-5 ? 1e-5 : d1);
    float t2 = (dot(q, K2) + e * sign(d2)) / (abs(d2) < 1e-5 ? 1e-5 : d2);
    float out_ = min(t0, min(t1, t2));
    if (rd.y < 0.0) {
      float top = (h - ro.y) / rd.y;
      if (top >= t && top <= out_) { n = vec3(0.0, 1.0, 0.0); return top; }
    }
    vec2 k = out_ == t0 ? K0 * sign(d0) : out_ == t1 ? K1 * sign(d1) : K2 * sign(d2);
    side = vec3(-k.x, 0.0, -k.y);
    c += k * SIZE;
    t = out_;
    if (t > far) break;
  }
  return 1e4;
}
/* how near a place on a stone is to one of its edges: that is where light catches */
float rim(vec3 p, vec3 n, vec2 c, float h) {
  vec2 q = p.xz - c;
  float e = SIZE * 0.5, a = e - abs(dot(q, K0)), b = e - abs(dot(q, K1)), g = e - abs(dot(q, K2));
  if (n.y > 0.5) return min(a, min(b, g));
  float two = max(min(a, b), min(max(a, b), g));      // on a side, the middle one of the three is the way to its corner
  return min(two, h - p.y);
}
/* the ember: a chip of black stone with fire in its cracks */
float ember(vec3 p) {
  vec3 f = normalize(uHead), s = normalize(cross(vec3(0.0, 1.0, 0.0), f) + 1e-4), u = cross(f, s);
  vec3 q = vec3(dot(p, s), dot(p, u), dot(p, f)) / uGlow.z;
  q.z *= 0.62;
  float d = 0.0;
  d = max(d, dot(abs(q), normalize(vec3(1.0, 1.1, 0.8))));
  d = max(d, dot(abs(q), normalize(vec3(1.0, -0.2, 0.9))));
  d = max(d, dot(abs(q), normalize(vec3(0.2, 1.0, 1.0))));
  d = max(d, abs(q.x) * 0.98);
  return (d - 0.62) * uGlow.z * 0.8;
}
float cracks(vec3 p) {
  float best = 9.0, next = 9.0;
  for (int i = 0; i < 9; i++) {
    float k = float(i);
    vec3 c = vec3(sin(k * 2.4) * 0.8, cos(k * 3.7) * 0.8, sin(k * 5.1 + 1.0) * 0.8);
    float d = length(p - c);
    if (d < best) { next = best; best = d; } else if (d < next) next = d;
  }
  return next - best;
}
vec3 fire(float h) { return vec3(1.0, 0.2, 0.03) * h + vec3(0.0, 0.34, 0.07) * h * h; }
void main() {
  vec3 ro, rd, n;
  vec2 c;
  eye(ro, rd);
  vec3 col = vec3(0.0);
  float t = walk(ro, rd, 22.0, 64, n, c), depth = 1.0;
  float power = uGlow.x * (1.0 - uGlow.y);
  vec3 lamp = mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.62, 0.28), clamp(uWren.w, 0.0, 1.0));
  if (t < 1e3) {
    vec3 p = ro + rd * t;
    float h = high(c), edge = rim(p, n, c, h), px = t / (uCam.z * uCam.w);
    /* every stone is a little rough, and each a little different */
    float g1 = noise(p.xz * 22.0 + p.y * 17.0 + c), g2 = noise((n.y > 0.5 ? p.xz : p.xy + p.zy) * 27.0 + 9.0) * 0.6 + noise(p.xz * 61.0 - p.y * 44.0) * 0.4;
    vec3 m = normalize(n + (vec3(g1, g2, noise((n.y > 0.5 ? p.zx : p.yx + p.yz) * 25.0 + 3.0)) - 0.5) * 0.12);
    /* its edge is worn round: right at it, the face turns toward the light */
    float worn = smoothstep(0.022, 0.0, edge);
    float body = 0.6 + 0.4 * hash(c * 7.1);
    vec3 to = uWren.xyz - p;
    float l = length(to);
    to /= l;
    vec3 skip;
    vec2 cc;
    float shade = 1.0;
    if (power > 0.01) {
      float s = walk(p + n * 0.004, to, l, 26, skip, cc);
      shade = s < l - 0.02 ? 0.0 : 1.0;
    }
    float near_ = power / (0.12 + l * l * 0.42);
    float face = max(dot(m, to), 0.0), shine = pow(max(dot(reflect(rd, m), to), 0.0), 26.0);
    /* near him the light is gold, farther off it is only embers */
    vec3 tint = mix(lamp, vec3(1.0, 0.17, 0.05), smoothstep(0.8, 4.6, l) * 0.8);
    vec3 lit = tint * near_ * shade * (face * (0.2 + 0.16 * g1) * body + shine * 0.7 + worn * 0.24 * max(dot(normalize(n + to * 0.8), to), 0.0)) * uGlow.w;
    lit += lamp * near_ * 0.009 * (0.6 + 0.4 * n.y);
    for (int i = 0; i < uKins; i++) {
      vec3 k = uKin[i].xyz - p;
      float q = length(k);
      k /= q;
      lit += vec3(1.0, 0.4, 0.12) * uKin[i].w / (0.06 + q * q * 1.6) * (max(dot(m, k), 0.0) * 0.1 + worn * 0.05 + pow(max(dot(reflect(rd, m), k), 0.0), 26.0) * 0.4) * uGlow.w;
    }
    /* Pelvy's lantern, as he passes: small, and only on the stones right by him */
    if (uLantern.w > 0.01) {
      vec3 k = uLantern.xyz - p;
      float q = length(k);
      k /= q;
      lit += uLanternInk * uLantern.w / (0.05 + q * q * 2.2) * (max(dot(m, k), 0.0) * 0.07 + worn * 0.07 * max(dot(normalize(n + k * 0.8), k), 0.0) + pow(max(dot(reflect(rd, m), k), 0.0), 26.0) * 0.22);
    }
    /* a far cold light behind it all, so the tallest stones have an outline even in the dark */
    lit += vec3(0.05, 0.1, 0.24) * (worn * (0.12 + 1.1 * smoothstep(0.5, 6.0, p.z)) + (0.05 + 0.1 * smoothstep(1.0, 7.0, p.z)) * (max(-n.x, 0.0) + 0.35 * n.y) + 0.35 * pow(max(dot(reflect(rd, m), normalize(vec3(-0.5, 0.35, 0.8))), 0.0), 18.0));
    /* the coals sleep in the seams between the stones, and wake where he has been low */
    if (uFocus.z > 0.5) for (int i = 0; i < 26; i++) {
      vec2 d = p.xz - uCoal[i].xy;
      float a = length(d);
      if (a > 1.1) continue;
      float seam = smoothstep(0.022, 0.0, edge + 0.014 * noise(p.xz * 26.0 + p.y * 40.0)) * smoothstep(0.38, 0.72, noise(p.xz * 2.3 + float(i) * 5.0 - uT * 0.25)), awake = uCoal[i].z;
      float beat = 0.75 + 0.25 * sin(uT * 3.0 + float(i) * 1.7);
      lit += fire(0.9) * seam * smoothstep(0.85, 0.1, a) * (0.05 + awake * 1.4 * beat);
      lit += fire(0.6) * exp(-a * 5.0) * awake * 0.22 * beat;
    }
    /* in his Focus the fire under the floor wakes: it runs through the seams in patches, never as a drawn net */
    if (uFocus.x > 0.01) {
      float under = noise(p.xz * 0.9 + vec2(uT * 0.35, -uT * 0.2)) * 0.65 + noise(p.xz * 2.6 - uT * 0.5) * 0.35;
      float awake = smoothstep(0.62, 0.86, under + 0.14 * uFocus.y) * uFocus.x;
      float ragged = smoothstep(0.02, 0.0, edge + 0.014 * noise(p.xz * 26.0 + p.y * 40.0));
      lit += (fire(1.0) * ragged * 1.1 + fire(0.5) * smoothstep(0.2, 0.0, edge) * 0.12) * awake * exp(-max(p.y - FLOOR - 0.05, 0.0) * 5.0);
    }
    col = lit * exp(-max(t - 5.0, 0.0) * 0.1);
    depth = away(p) / FAR;
  }
  /* the air holds a little of his light: the exact sum of it along the ray, up to whatever is behind */
  float far = min(t, 20.0), b = dot(uWren.xyz - ro, rd), off = max(length(ro + rd * b - uWren.xyz), 0.015);
  col += lamp * power * (atan((far - b) / off) + atan(b / off)) / off * 0.0036;
  /* him */
  vec3 w = uWren.xyz - ro;
  float tb = dot(w, rd), miss = dot(w, w) - tb * tb, size = uGlow.z * 1.7;
  if (miss < size * size && tb < t) {
    float s = tb - size, d = 1.0;
    for (int i = 0; i < 26; i++) { d = ember(ro + rd * s - uWren.xyz); if (d < 0.0008) break; s += d; if (s > tb + size) break; }
    if (d < 0.0008) {
      vec3 p = ro + rd * s - uWren.xyz;
      vec2 e = vec2(0.0025, 0.0);
      vec3 q = normalize(vec3(ember(p + e.xyy) - d, ember(p + e.yxy) - d, ember(p + e.yyx) - d));
      vec3 f = normalize(uHead), a = normalize(cross(vec3(0.0, 1.0, 0.0), f) + 1e-4), u = cross(f, a);
      vec3 in_ = vec3(dot(p, a), dot(p, u), dot(p, f)) / uGlow.z;
      float k = cracks(in_ * 1.1), hot = clamp(0.45 + uWren.w * 0.6 + uGlow.x * 0.12, 0.0, 1.3) * (1.0 - uGlow.y);
      float open = smoothstep(0.2 + 0.1 * uWren.w, 0.02, k);
      col = vec3(0.03, 0.016, 0.012) + vec3(0.2, 0.12, 0.1) * pow(max(q.y, 0.0), 3.0) * 0.5;
      col += (fire(1.1) + vec3(0.0, 0.2, 0.12)) * open * hot * 1.5 + fire(0.5) * hot * (0.25 + 0.5 * pow(1.0 - max(-dot(q, rd), 0.0), 2.0));
      depth = away(ro + rd * s) / FAR;
    }
  }
  float halo = max(length(ro + rd * tb - uWren.xyz) - uGlow.z * 0.8, 0.0);
  if (tb < t + 0.05) col += lamp * (exp(-halo * 26.0) * 0.5 + exp(-halo * 7.0) * 0.09) * power;
  col = tame(col * lashes() * nearDark()) + (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  o = vec4(max(col, 0.0), 1.0);
  gl_FragDepth = clamp(depth, 0.0, 1.0);
}`;
