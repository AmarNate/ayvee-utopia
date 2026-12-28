/* ======================================================================
   AY-VEE · BOD-E · HER LIGHT (α1.6 sketch)
   what the graphics card draws of her. bode-body.js decides how she moves.

   A body woven out of satin bands, standing on a point, with a light locked inside her. The light only gets out where the
   weave lets it: as beams in the air, and as her own pattern thrown over the floor and the walls.

   CONTENTS
     · her shape: the outline, the weave (two families of bands, over and under each other), where the light gets out
     · THE BEAMS: a picture at half the size, light in the air between the eye and whatever is behind it
     · HER, and the room she lights
   ====================================================================== */

const BODE_SHAPE = `${CARD_EYE}
const float FLOOR = -1.2, WALL = 4.2;
const float LOW = -1.18, TOP = 1.16;
const float BANDS = 8.0;
uniform vec4 uPose;         // where her middle is (x, y), how big she is, how tall
uniform vec4 uForm;         // how wide, how far her crown stands open, how far she leans, the turn of her hips
uniform vec4 uWeave;        // how far she has turned, how tightly she is wound, how wide a band is, how deep the weave
uniform vec4 uPush;         // the light pressing out: how hard, where; the ripple; how loose her threads hang
uniform vec4 uCore;         // her light: how strong, how much air it lights, a ring running out (how far, how strong)
uniform vec3 uInk;          // the light's own colour
uniform vec3 uBand[16];     // the bands' colours: eight of one family, eight of the other
uniform float uRoom;        // a Focus: 0 a body, 1 the room
/* her outline: how far the weave stands from her middle line, at a height. hips, a waist, shoulders, a point below */
float outline(float y) {
  float t = clamp((y - LOW) / (TOP - LOW), 0.0, 1.0);
  float r = 0.5 * pow(sin(3.14159 * pow(t, 0.84)), 0.9);
  r -= 0.2 * exp(-(y - 0.02) * (y - 0.02) * 15.0);
  r += 0.05 * exp(-(y + 0.42) * (y + 0.42) * 18.0) + 0.045 * exp(-(y - 0.5) * (y - 0.5) * 26.0);
  r += uForm.y * 0.46 * smoothstep(0.25, 1.1, y);
  r = mix(r, 0.5 + 0.06 * sin(y * 5.0), uRoom);      // a Focus: she stands round whoever is watching, on every side
  return max(r * uForm.x, 0.006);
}
/* the line she stands along: a dancer's, hips to one side and shoulders to the other */
vec2 lean(float y) {
  float t = clamp((y - LOW) / (TOP - LOW), 0.0, 1.0);
  return vec2(uForm.z * t + uForm.w * sin(t * 6.0) * 0.5 * (1.0 - 0.3 * t), 0.1 * uForm.w * sin(t * 4.0 + 1.0));
}
vec3 intoHer(vec3 p) {
  vec3 q = (p - vec3(uPose.xy, 0.0)) / uPose.z;
  q.y /= uPose.w;
  q.xz -= lean(clamp(q.y, LOW, TOP));
  return q;
}
/* the light presses against her from inside, and she gives where it does */
float pressed(float a, float y) {
  float bump = sin(a * 2.0 + uPush.y) * sin(y * 4.3 - uPush.y * 0.7) + 0.5 * sin(a * 3.0 - uPush.y * 1.3 + y * 2.0);
  return uPush.x * 0.12 * bump + uPush.z * 0.02 * sin(y * 9.0 - uT * 3.0 + a);
}
struct Hit { float d; float id; vec2 at; };
/* the nearest band. two families climb her in opposite turns; where they cross, one goes over and the other under */
Hit weave(vec3 q) {
  float y = clamp(q.y, LOW, TOP), r = length(q.xz), a = atan(q.z, q.x + 1e-5);
  float rho = outline(y);
  rho += pressed(a, y) * min(1.0, rho * 4.0);
  float turn = (a + uWeave.x) * BANDS / 6.2831853, wind = uWeave.y;
  float s = turn + y * wind, t = turn - y * wind;
  float fi = floor(s + 0.5), fj = floor(t + 0.5), f = s - fi, g = t - fj;
  float steep = sqrt(pow(BANDS / (6.2831853 * rho), 2.0) + wind * wind);
  float deep = uWeave.w * min(1.0, rho * 3.5), thick = 0.011 * min(1.0, 0.25 + rho * 3.0);
  float overA = (mod(fi, 2.0) * 2.0 - 1.0) * cos(3.14159 * t), overB = -(mod(fj, 2.0) * 2.0 - 1.0) * cos(3.14159 * s);
  float half_ = uWeave.z * 0.5 / steep, slack = uPush.w * 0.05 * sin(y * 7.0 + uT * 1.4);
  /* a band is a little hollow across, like a ribbon pulled tight over an edge */
  vec2 A = vec2(f / steep, r - rho - deep * overA - slack * sin(fi * 2.4)), B = vec2(g / steep, r - rho - deep * overB - slack * cos(fj * 1.9));
  A.y -= 0.35 * (half_ * half_ - A.x * A.x) * step(abs(A.x), half_);
  B.y -= 0.35 * (half_ * half_ - B.x * B.x) * step(abs(B.x), half_);
  vec2 ka = abs(A) - vec2(half_, thick), kb = abs(B) - vec2(half_, thick);
  float da = length(max(ka, 0.0)) + min(max(ka.x, ka.y), 0.0) - thick * 0.6, db = length(max(kb, 0.0)) + min(max(kb.x, kb.y), 0.0) - thick * 0.6;
  float past = q.y - y;
  Hit h;
  if (da < db) { h.d = da; h.id = mod(fi, BANDS); h.at = vec2(A.x / half_, 1.0); }
  else { h.d = db; h.id = BANDS + mod(fj, BANDS); h.at = vec2(B.x / half_, -1.0); }
  if (past != 0.0) h.d = length(vec2(max(h.d, 0.0), past));
  return h;
}
float map(vec3 p) { return weave(intoHer(p)).d * uPose.z * min(1.0, uPose.w); }
/* how much of her light reaches a place outside her: follow it back to her middle and see whether a band stood in its way */
float leak(vec3 q, out float who) {
  float r = max(length(q.xz), 1e-3), y = q.y * 0.4;
  for (int i = 0; i < 4; i++) y = q.y * min(1.0, outline(clamp(y, LOW, TOP)) / r);
  who = 0.0;
  float under = smoothstep(LOW * 0.92, LOW * 0.55, y);
  if (y > TOP * 0.93) return uForm.y * smoothstep(0.0, 0.3, uForm.y);
  float a = atan(q.z, q.x), turn = (a + uWeave.x) * BANDS / 6.2831853, s = turn + y * uWeave.y, t = turn - y * uWeave.y;
  float f = abs(s - floor(s + 0.5)), g = abs(t - floor(t + 0.5)), w = uWeave.z * 0.5;
  who = mod(floor(s + 1.0), BANDS);
  float soft = 0.022 + 0.03 * smoothstep(0.5, 5.0, length(q));
  return smoothstep(w - soft, w + soft, f) * smoothstep(w - soft, w + soft, g) * under;
}
vec3 stained(float who) { return mix(uInk, uBand[int(who)] * 1.5, 0.62); }
/* her light at a place in the room, as it lands there */
vec3 thrown(vec3 p) {
  vec3 q = intoHer(vec3(p.x, p.y, p.z));
  q.xz = (p.xz - uPose.x * vec2(1.0, 0.0)) / uPose.z - lean(0.0);
  float who, l = leak(q, who), d = length(q);
  float ring = 1.0 + uCore.w * 5.0 * exp(-pow((d - uCore.z) * 5.0, 2.0));
  return stained(who) * l * ring / (0.35 + d * d * 0.4);
}
`;

const BODE_FS_BEAMS = `${BODE_SHAPE}
out vec4 o;
void main() {
  vec3 ro, rd;
  eye(ro, rd);
  float end = 11.0;
  if (rd.y < -0.001) end = min(end, (FLOOR - ro.y) / rd.y);
  /* first where she is, so no light is counted behind a band */
  float t = max(max(0.2, 2.7 * smoothstep(0.03, 0.4, uRoom)), uCam.w - 2.6 * uPose.z), hit = end;
  for (int i = 0; i < 44; i++) {
    float d = map(ro + rd * t);
    if (d < 0.006 * t) { hit = t; break; }
    t += max(d * 0.7, 0.012);
    if (t > end) break;
  }
  float from = max(0.3, uCam.w - 2.9 - uRoom * 3.0), to = min(hit, uCam.w + 3.2 + uRoom * 3.0);
  vec3 sum = vec3(0.0);
  const float N = 30.0;
  float step_ = max(to - from, 0.0) / N, off = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (float i = 0.0; i < N; i++) {
    vec3 p = ro + rd * (from + (i + off) * step_), q = intoHer(p);
    float d = length(q * vec3(1.0, 0.8, 1.0));
    float r = length(q.xz), in_ = smoothstep(0.02, -0.02, r - outline(clamp(q.y, LOW, TOP))) * step(LOW, q.y) * step(q.y, TOP);
    float who = 0.0, l = in_ > 0.5 ? 1.0 : leak(q, who);
    float ring = 1.0 + uCore.w * 7.0 * exp(-pow((d - uCore.z) * 6.0, 2.0));
    sum += (in_ > 0.5 ? uInk * mix(0.55, 0.05, uRoom) : stained(who)) * l * ring * exp(-d * 0.95) / (0.12 + d * d);
  }
  o = vec4(sum * step_ * uCore.y * 0.42, 1.0);
}`;

const BODE_FS_HER = `${BODE_SHAPE}
uniform sampler2D uBeams;
uniform vec3 uShow;         // the bands, their lit edges, her light on the room: the Layers switches
uniform vec4 uPelvy;        // he is in her middle: how much of him there is, how hard he gives
uniform vec3 uPelvyInk;
out vec4 o;
vec3 slope(vec3 p, float e) {
  vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}
vec3 middle() { return vec3(uPose.xy, 0.0) + vec3(lean(0.0), 0.0).xzy * uPose.z * vec3(1.0, 0.0, 1.0); }
/* satin: the light runs across the threads, so it shines in one long line and not in a spot */
float satin(vec3 t, vec3 l, vec3 v, float k) {
  float c = dot(t, normalize(l + v));
  return pow(max(1.0 - c * c, 0.0), k);
}
vec3 band(vec3 p, vec3 rd, float px) {
  Hit h = weave(intoHer(p));
  vec3 n = slope(p, max(0.0025 * uPose.z, px)), c = middle(), v = -rd;
  vec3 ink = uBand[int(h.id)];
  /* which way the band runs here */
  vec3 q = intoHer(p);
  float r = max(length(q.xz), 0.05);
  vec3 round_ = vec3(-q.z, 0.0, q.x) / r, grad = round_ * BANDS / (6.2831853 * r) + vec3(0.0, uWeave.y * h.at.y, 0.0);
  vec3 along = normalize(cross(n, grad));
  /* silk is made of threads: they lean the light a hair, side by side */
  float thread = sin(h.at.x * 34.0) * 0.5 + sin(h.at.x * 71.0 + h.id) * 0.3 + sin(h.at.x * 190.0 + 2.0 * sin(q.y * 9.0)) * 0.55 * uRoom;
  float fine = smoothstep(0.02, 0.004, px / uPose.z);
  n = normalize(n + normalize(grad) * thread * mix(0.13, 0.22, uRoom) * fine);
  vec3 to = c - p;
  float d2 = dot(to, to) / (uPose.z * uPose.z), l = length(to);
  to /= l;
  float inner = max(dot(n, to), 0.0), power = uCore.x / (0.12 + d2 * 1.6) * mix(1.0, 0.24 * exp(-d2 * 2.1), min(1.0, uRoom * 3.0));
  /* a ring of light running out of her middle passes over every band */
  power *= 1.0 + uCore.w * 3.2 * exp(-pow((sqrt(d2) - uCore.z) * 11.0, 2.0));
  /* a high cool lamp behind her left shoulder gives her an outside */
  vec3 key = normalize(vec3(-0.55, 0.85, -0.35)), rim = normalize(vec3(0.8, 0.25, 0.75));
  float shade = clamp(map(p + n * 0.05 * uPose.z) / (0.05 * uPose.z), 0.0, 1.0);
  shade *= 0.45 + 0.55 * clamp(map(p + n * 0.16 * uPose.z) / (0.16 * uPose.z), 0.0, 1.0);
  vec3 lit = ink * (0.03 + 0.2 * max(dot(n, key), 0.0)) * shade;
  lit += mix(ink, vec3(0.8, 0.95, 1.0), 0.35) * satin(along, key, v, 42.0) * 0.36 * max(dot(n, key) + 0.35, 0.0) * shade;
  lit += ink * satin(along, rim, v, 16.0) * 0.2 * max(dot(n, rim) + 0.2, 0.0) * shade;
  /* her own light: full on the inside of a band, and a little of it through the silk */
  lit += (uInk * 0.35 + ink * 0.9) * inner * power * 1.05;
  lit += (uInk * 0.3 + ink) * satin(along, to, v, 30.0) * inner * power * mix(0.5, 1.5, uRoom);
  lit += ink * ink * power * 0.2 * (1.0 - 0.5 * abs(thread));
  /* and it catches the very edge of every band */
  float edge = smoothstep(0.86, 0.99, abs(h.at.x));
  lit += mix(uInk, ink, 0.4) * edge * power * 0.5 * uShow.y;
  return lit * (1.0 - 0.75 * uPush.w);
}
void main() {
  vec3 ro, rd;
  eye(ro, rd);
  vec3 c = vec3(0.0025, 0.004, 0.008);
  float depth = 1.0, t, end = 14.0;
  /* the room: a floor and a far wall. they are only there where her light lands */
  float tf = rd.y < -0.001 ? (FLOOR - ro.y) / rd.y : 1e3, tw = (WALL - ro.z) / max(rd.z, 0.01);
  float tr = min(tf, tw);
  if (tr < 40.0) {
    vec3 p = ro + rd * tr;
    bool ground = tf < tw;
    vec3 l = normalize(middle() - p);
    float face = ground ? max(l.y, 0.0) : max(-l.z, 0.0);
    float grain = 0.85 + 0.15 * noise(p.xz * 60.0 + p.y * 60.0);
    vec3 light = thrown(p) * uCore.x * uShow.z * grain * (1.0 - uRoom);
    c += light * (ground ? 1.15 * (0.25 + 0.75 * face) : 1.5 * face);
    if (ground) {
      /* a polished floor: a long soft streak of her under her own foot, and the shadow where she touches it */
      vec2 f = p.xz - vec2(uPose.x, 0.0);
      float foot = length(f);
      c += uInk * exp(-abs(f.x) * 9.0) * exp(-max(-f.y, 0.0) * 1.1) * step(f.y, 0.1) * 0.05 * uCore.x * uShow.z * (1.0 - uRoom);
      c *= mix(smoothstep(0.02, 0.6, foot), 1.0, uRoom);
    }
    depth = (tr * dot(rd, toWorld(vec3(0.0, 0.0, 1.0)))) / FAR;
    end = min(end, uRoom > 0.4 ? 14.0 : tr);
  }
  /* her */
  float best = 1e3, at = 0.0, d = 1.0, px = 1.0 / (uCam.z * uCam.w), wall = 1.0;
  /* as she opens round the eye, whatever is right in front of it steps aside: you go in between her bands, never into one */
  float aside = 2.7 * smoothstep(0.03, 0.4, uRoom);
  t = max(max(0.12, aside), uCam.w - 2.4 * uPose.z);
  /* a ray that passes wide of her never asks */
  vec3 mid = vec3(uPose.xy, 0.0) - ro;
  float along = dot(mid, rd), reach = 1.42 * uPose.z * max(1.0, uPose.w);
  bool meets = uRoom > 0.01 || dot(mid, mid) - along * along < reach * reach;
  if (uShow.x > 0.5 && meets) for (int i = 0; i < 96; i++) {
    d = map(ro + rd * t);
    if (d / t < best) { best = d / t; at = t; }
    if (d < 0.0009 * t || t > end) break;
    t += d * 0.62;
  }
  float cover = uShow.x < 0.5 || !meets || t > end && best > px * 1.4 ? 0.0 : d < 0.0009 * t ? 1.0 : clamp(1.0 - best / (px * 1.4), 0.0, 1.0);
  float seen = d < 0.0009 * t ? t : at;
  if (cover > 0.0) {
    vec3 p = ro + rd * seen;
    vec3 b = band(p, rd, px * seen) * mix(1.0, smoothstep(12.0, 5.0, seen), uRoom);
    cover *= smoothstep(aside - 0.01, aside + 0.9 * smoothstep(0.0, 0.1, uRoom), seen);
    c = mix(c, b, cover * (1.0 - 0.8 * uPush.w));
    if (cover > 0.5) depth = (seen * dot(rd, toWorld(vec3(0.0, 0.0, 1.0)))) / FAR;
  }
  /* the light itself, wherever no band stands before it */
  vec3 m = middle() - ro;
  float tm = dot(m, rd), off = length(m - rd * tm) / uPose.z;
  if (seen > tm || cover < 1.0) {
    float in_ = seen > tm ? 1.0 : 1.0 - cover;
    float big = mix(1.0, 0.22, uRoom);
    c += (mix(uInk, vec3(0.93, 1.0, 0.86), 0.5) * smoothstep(0.075 * big, 0.052 * big, off) * 1.2 + uInk * exp(-off / big * 11.0) * 0.8) * in_ * uCore.x * mix(1.0, 0.7, uRoom);
    if (uPelvy.w > 0.001) {
      float size = mix(1.0, 0.16, uRoom);
      c += uPelvyInk * exp(-off / size * 6.0) * 0.6 * in_ * uPelvy.w;
      for (int i = 0; i < 3; i++) {
        float a = uT * (0.5 + 0.17 * float(i)) + float(i) * 2.1;
        vec3 n = normalize(vec3(sin(a) * 0.8, 1.0, cos(a) * 0.8));
        float dn = dot(rd, n), tt = dot(m, n) / (abs(dn) < 0.02 ? 0.02 : dn);
        if (tt < 0.0 || tt > seen + (cover < 0.5 ? 1e3 : 0.0)) continue;
        float e = (length(rd * tt - m) / uPose.z / size - (0.2 + 0.1 * float(i)) * (1.0 + 0.08 * sin(uT * 6.0)));
        c += uPelvyInk * (exp(-e * e * 7000.0) * 0.9 + exp(-abs(e) * 45.0) * 0.14) * uPelvy.w;
      }
    }
  }
  /* the air: nine looks close together, so the grain the picture was made with never shows */
  vec2 e = 2.0 / uRes, uv = gl_FragCoord.xy / uRes;
  vec3 air = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) air += texture(uBeams, uv + vec2(i, j) * e).rgb;
  c += air / 9.0 * mix(1.0, 0.1, uRoom);
  c = tame(c * mix(lashes(), 1.0, uRoom * 0.7) * nearDark()) + (hash(gl_FragCoord.xy + uT) - 0.5) / 255.0;
  o = vec4(max(c, 0.0), 1.0);
  gl_FragDepth = clamp(depth, 0.0, 1.0);
}`;
