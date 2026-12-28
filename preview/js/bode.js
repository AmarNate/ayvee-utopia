/* ======================================================================
   AY-VEE · BOD-E · ONE FRAME
   her steps, in the order they are drawn (renderBode)

   CONTENTS
     · the camera, the wipe, the wall lights, the floor, the lamp
     · the frames around her, and the rings
     · one point: home, stretch, step, wall, ribbon, streak, pin
     · the bloom, the grit, the bursts, the vignette
   ====================================================================== */

/* α1.5 · her sustain (Nate's idea, 23 Nov 2026): on a note that rings on after a hit, her shell fades for a
   split second, comes back, and echoes a little. The fade: her body dims for about a tenth of a second.
   The echo: twice, a copy of her (only her: a circle around her, never the room) laid a little wider each
   time, fading out over most of a second. Not in Focus. */
function bodeSustain() {
  if (MO.sus <= 0 || bodeFF) return;
  const rr = R * 1.45;
  if (BODY.fade > 0.001) {
    // she goes see-through: her insides sink into the dark of the room, softly, not all at once
    const a = 0.82 * BODY.fade;
    const g = x.createRadialGradient(bx, by, 0, bx, by, rr);
    g.addColorStop(0, 'rgba(0,0,0,' + a.toFixed(3) + ')');
    g.addColorStop(0.75, 'rgba(0,0,0,' + (a * 0.9).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = g;
    x.fillRect(bx - rr, by - rr, rr * 2, rr * 2);
  }
  if (BODY.ring > 0) {
    /* the snap reverberates through her insides too: her outer shell, copied from her own points (never off
       the screen, so nothing of the room is doubled), three times, each wider and fainter */
    const e = BODY.ring;
    x.globalCompositeOperation = 'lighter';
    for (const [grow, al, late] of [
      [0.12, 0.55, 0],
      [0.24, 0.35, 0.12],
      [0.38, 0.2, 0.24],
    ]) {
      const q = clamp((e - late) / (1 - late), 0, 1);
      if (q <= 0) continue;
      const k = 1 + grow * q;
      x.globalAlpha = al * (1 - q);
      for (let i = 0; i < COLS.length; i++) {
        x.fillStyle = PIN_RGB[i];
        for (const p of P) {
          if (p.hr < 0.6 || p.ci !== i || p.sx === undefined) continue;
          x.fillRect(bx + (p.sx - bx) * k - 0.9, by + (p.sy - by) * k - 0.9, 1.8, 1.8);
        }
      }
    }
    x.globalAlpha = 1;
  }
  x.globalCompositeOperation = 'source-over';
}

// ---- Bod-e, one frame: the steps, in the order they are drawn ----

// shared between her steps, set fresh every frame
let bodeFF, swirl, twin, arms, gritP, lw, gritSpawn;
/* α1.3.1, her Focus:
     roomSwirl   how fast the room turns around where she stood (it follows the bass pulse, like her swirl)
     roomReach   how far out the points go: 1 fills the room, more spills past the edges of the screen
     roomRun     two stacks and up: how far the walls and the floor have let go (0 to 1)
     roomBeat    the bass right now, 0 to 1 (a slow pulse of its own when nothing is playing)
     roomRoll    how far the floor and the wall have run on top of their usual slide */
let roomSwirl = 0,
  roomReach = 1,
  roomRun = 0,
  roomBeat = 0,
  roomRoll = 0;
// shared between the steps of one point (the point being moved and drawn right now)
let nrm, hx, hy, hz, v1, s1, depth, ci;

// Bod-e, one frame, start to end
function renderBode() {
  govStep(realDt);
  bodeBody();
  bodeCamera();
  bodeWipe();
  bodeLightsFlicker();
  bodeWallLights();
  bodeFloorAndWall();
  bodeLamp();
  threadLine();
  bodeDrift();
  bodeCompanions();
  bodeWhiteFrames();
  bodeRings();
  bodeFigureSetup();
  for (const p of P) {
    pointHome(p);
    pointStep(p);
    pointWall(p);
    pointRibbon(p);
    pointStreak(p);
  }
  bodeRibbons();
  bodeSustain();
  bodeBloom();
  bodeGrit();
  bodeIdleBursts();
  bodeBursts();
  bodeVignette();
}

// the camera drifts around her, faster in chorus
function bodeCamera() {
  // camera drift, faster in chorus
  cyaw += dt * lerp(0.12, 0.3, Ii);
  cpitch = 0.18 + 0.14 * Math.sin(t * 0.09);
  yaw = cyaw;
  pitch = cpitch;
}

// wipes part of the last frame away (what is left is the trails), and turns the colours
function bodeWipe() {
  x.globalCompositeOperation = 'source-over';
  /* α1.3: the wipe is set per second, not per frame. at 60 fps it is exactly α1.2's; on a slower
     frame it wipes more per frame, so trails last the same time instead of growing longer */
  /* α1.5.2: her lights land once a picture, so in Calm the wipe keeps real time; at half pace they piled up */
  hostFade = 1 - Math.pow(1 - lerp(0.28, 0.14, Ix / 1.6), realDt * 60);
  x.fillStyle = 'rgba(0,0,0,' + hostFade + ')';
  cshift += dt * (0.4 + highs * 3 + Ii * 1.5);
  x.fillRect(0, 0, W, H);
}

// the wall lights: each one breathes and flickers on its own. at least one is always lit.
function bodeLightsFlicker() {
  // lights
  let maxB = 0,
    maxI = 0;
  const fp = lerp(0.05, 0.11, Ii) + highs * 0.18;
  for (let i = 0; i < lights.length; i++) {
    const L = lights[i];
    let b = 0.5 + 0.5 * Math.sin(t * L.sp * 6 + L.ph) * Math.sin(t * L.sp * 2.3 + L.ph * 0.7);
    if (Math.random() < chance(fp)) L.flick = 0.25 + Math.random() * 0.5;
    else L.flick += (1 - L.flick) * ease(0.12);
    b *= L.flick;
    L.b = b;
    if (b > maxB) {
      maxB = b;
      maxI = i;
    }
  }
  if (maxB < 0.38) lights[maxI].b = 0.38;
  bodeRoomLetsGo();
}
/* α1.3.1, two stacks and up: in the room phase the walls and the floor let go and run with the bass,
   and the wall lights give up their own rhythm and lock to it. works out roomRun, roomBeat, roomRoll. */
function bodeRoomLetsGo() {
  const on = ff.on && ff.shape === 'bode' && ff.level >= 2;
  roomRun = on ? FF.w : 0;
  roomBeat = listening ? clamp(band[0] / 1.4, 0, 1) : 0.5 + 0.5 * Math.sin(t * 3.2);
  roomRoll += dt * roomRun * (0.35 + roomBeat * 1.4);
  if (roomRun <= 0.01) return;
  for (const L of lights) L.b = lerp(L.b, 0.1 + 0.6 * roomBeat, roomRun);
}

// draws the wall lights
// how much brighter the wall lights are in a Focus. on two stacks and up they pump with the bass,
// so the lift is smaller: seven lights at full, all at once, would wash the room out.
function bodeLightLift() {
  if (!(ff.on && ff.shape === 'bode')) return 1;
  return 1 + FF.w * (ff.level >= 2 ? 0.1 : 0.9);
}
/* α1.3.2 (carried from Fable's α1.3.2): the wall lights are small and sit on the walls. each one keeps to its
   own side of the window (the two far ends of its longer side) and slides along that wall, so none ever crosses
   her or the middle. each is a lamp: a small core you can point at, a tight glow, a falloff that ends. */
function bodeWallLights() {
  x.globalCompositeOperation = 'lighter';
  if (LY.lights) {
    const WL = AV.BODE.wallLight,
      wide = W >= H,
      long = wide ? W : H,
      cross = wide ? H : W,
      short = Math.min(W, H);
    for (let i = 0; i < lights.length; i++) {
      const L = lights[i];
      L.ang += L.drift * dt * speed * 0.6;
      // where on its wall: a slow slide, never past 63 degrees off the wall's middle
      const th = 1.1 * Math.sin(L.ang),
        side = i % 2 ? 1 : -1,
        along = side * long * (WL.near + (WL.far - WL.near) * Math.cos(th) * (0.75 + (L.orb - 0.36) * 2.5)),
        across = cross * 0.5 * Math.sin(th);
      const lx = cx + (wide ? along : across),
        ly = cy + (wide ? across : along);
      const size = i % WL.bigEvery === 0 ? WL.big : lerp(WL.small, WL.large, (L.rad - 0.24) / 0.14);
      const rad = short * size * (1 + punch * 0.15) * (1 + (bodeLightLift() - 1) * 0.5);
      const lc = COLS_RGB[(L.ci + Math.floor(cshift * 0.5)) % COLS.length];
      const a = (0.3 + Ii * 0.14 + highs * 0.08) * L.b * bodeLightLift();
      /* α1.4: in Focus the lamps go focused and edged: the light pulls into a tight core with a defined rim */
      const fe = ff.on && ff.shape === 'bode' ? clamp(FF.b + FF.w, 0, 1) : 0;
      const g = x.createRadialGradient(lx, ly, 0, lx, ly, rad);
      g.addColorStop(0, rgba(lc, a));
      g.addColorStop(lerp(0.18, 0.1, fe), rgba(lc, a * lerp(0.55, 0.85, fe)));
      g.addColorStop(lerp(0.5, 0.16, fe), rgba(lc, a * lerp(0.15, 0.05, fe)));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(lx, ly, rad, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = rgba(lc, Math.min(1, a * 2.2));
      x.beginPath();
      x.arc(lx, ly, Math.max(2, rad * (0.06 + fe * 0.03)), 0, Math.PI * 2);
      x.fill();
      if (fe > 0.05) {
        x.strokeStyle = rgba(lc, Math.min(0.9, a * 1.6 * fe));
        x.lineWidth = 1.2;
        x.beginPath();
        x.arc(lx, ly, rad * 0.11, 0, Math.PI * 2);
        x.stroke();
      }
    }
  }
}

// the room: the floor grid sliding toward you, the back wall grid sliding up
function bodeFloorAndWall() {
  x.globalCompositeOperation = 'source-over';
  if (LY.floor) {
    const fy = cy + R * 1.35,
      horiz = cy + R * 0.55;
    const fc = COLS_RGB[Math.floor(cshift * 0.5) % COLS.length];
    const roll = (t * lerp(0.05, 0.14, Ii) + roomRoll) % 1;
    // two stacks and up: how hard the lines pulse with the bass, and how wide the room fans open
    const pulse = 1 + roomRun * roomBeat * 1.5,
      fan = 1 + roomRun * 0.6;
    // floor: the horizontal lines slide toward you, the room is moving under the embodiment
    for (let k = 0; k < 10; k++) {
      const v = (k + roll) / 10;
      const y = horiz + (fy + H * 0.6 - horiz) * v * v;
      const a =
        (0.03 + v * 0.12 * (0.5 + Ii * 0.5)) *
        Math.min(1, v * 6) *
        Math.min(1, (1 - v) * 6 + 0.2) *
        (ff.on && ff.shape === 'bode' ? 1 + FF.w * 1.6 : 1) *
        pulse;
      x.strokeStyle = rgba(fc, a);
      x.lineWidth = 0.8 + v * 1.4;
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(W, y);
      x.stroke();
    }
    for (let k = -6; k <= 6; k++) {
      x.strokeStyle = rgba(fc, 0.05);
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(cx + k * W * 0.06, horiz);
      x.lineTo(cx + k * W * 0.42 * fan, H + H * 0.2);
      x.stroke();
    }
    // back wall: a second grid above the horizon, its lines slide upward. floor down, wall up: the room breathes past you.
    const wc = COLS_RGB[(Math.floor(cshift * 0.5) + 4) % COLS.length];
    const wallTop = horiz - H * 0.62;
    for (let k = 0; k < 8; k++) {
      const v = (k + (1 - roll)) / 8;
      const y = horiz - (horiz - wallTop) * v;
      const a = (0.02 + (1 - v) * 0.07) * Math.min(1, v * 6) * Math.min(1, (1 - v) * 6 + 0.15) * pulse;
      x.strokeStyle = rgba(wc, a);
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(W, y);
      x.stroke();
    }
    for (let k = -6; k <= 6; k++) {
      x.strokeStyle = rgba(wc, 0.035);
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(cx + k * W * 0.06, horiz);
      x.lineTo(cx + k * W * 0.13 * fan, wallTop - H * 0.1);
      x.stroke();
    }
  }
}

// the lamp: her own glow, and its pool on the floor under her
function bodeLamp() {
  x.globalCompositeOperation = 'lighter';
  if (LY.lamp) {
    const bc = COLS_RGB[Math.floor(cshift) % COLS.length];
    /* α1.4: the big glow behind her is gone (her light is an inner one); her middle light and its pool stay */
    const g3 = x.createRadialGradient(cx, cy + R * 1.35, 0, cx, cy + R * 1.35, R * 1.3);
    g3.addColorStop(0, rgba(bc, 0.08 + Ix * 0.08));
    g3.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g3;
    x.save();
    x.scale(1, 0.32);
    x.beginPath();
    x.arc(cx, (cy + R * 1.35) / 0.32, R * 1.4, 0, Math.PI * 2);
    x.fill();
    x.restore();
    /* α1.3.2 (carried from Fable's α1.3.2): her middle light is small and has a core, so it can be found
       through the swirlies */
    const mr = R * (0.16 + punch * 0.04);
    const g4 = x.createRadialGradient(cx, cy, 0, cx, cy, mr);
    g4.addColorStop(0, rgba(bc, 0.55));
    g4.addColorStop(0.2, rgba(bc, 0.28));
    g4.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g4;
    x.beginPath();
    x.arc(cx, cy, mr, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = rgba(bc, 0.95);
    x.beginPath();
    x.arc(cx, cy, Math.max(1.5, R * 0.014), 0, Math.PI * 2);
    x.fill();
  }
}

// she drifts a little around the centre of the stage
function bodeDrift() {
  bx = cx + Math.sin(t * 0.23) * W * 0.05;
  by = cy + Math.cos(t * 0.17) * H * 0.03;
}

function bodeCompanions() {
  // edge: silhouette + two rings
  x.globalCompositeOperation = 'source-over';
  // companions: the same silhouette sampled on a slowly turning axis, barely there, for depth
  if (LY.edge) {
    const companion = (alpha, spin, tShift) => {
      x.beginPath();
      for (let i = 0; i <= 110; i++) {
        const a = (i / 110) * Math.PI * 2 + spin;
        const d = unview(Math.cos(a), Math.sin(a), 0);
        const r = bound3(d[0], d[1], d[2], t + tShift);
        const v = view(d[0] * r, d[1] * r, d[2] * r);
        const s = proj(v[0], v[1], v[2]);
        if (i === 0) x.moveTo(s[0], s[1]);
        else x.lineTo(s[0], s[1]);
      }
      x.closePath();
      x.strokeStyle = 'rgba(10,8,16,' + alpha * 1.5 + ')';
      x.lineWidth = 2.2;
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
      x.lineWidth = 0.85;
      x.stroke();
    };
    companion(lerp(0.05, 0.11, Ii), t * 0.13, 0.75);
    companion(lerp(0.035, 0.075, Ii), -t * 0.085, 1.7);
  }
}

// the white frames. there are two now, crossed, so she reads as a volume and not
// as an outline. neither is pinned to the screen: each one tilts on its own slow
// orbit and reshapes on its own time offset, exactly like the dark companions do,
// only fully lit. the first keeps the original turn rate (t*0.055).
const whiteFrame = (tiltY, tiltX, tShift, aMul) => {
  const cy1 = Math.cos(tiltY),
    sy1 = Math.sin(tiltY),
    cx1 = Math.cos(tiltX),
    sx1 = Math.sin(tiltX);
  x.beginPath();
  for (let i = 0; i <= 140; i++) {
    const a = (i / 140) * Math.PI * 2 + t * 0.055;
    const ex = Math.cos(a),
      ey = Math.sin(a),
      ez = 0;
    // tilt the sampling circle out of the screen plane: about the up axis, then the right axis
    const x1 = ex * cy1 + ez * sy1,
      z1 = -ex * sy1 + ez * cy1;
    const y2 = ey * cx1 - z1 * sx1,
      z2 = ey * sx1 + z1 * cx1;
    const d = unview(x1, y2, z2);
    const r = bound3(d[0], d[1], d[2], t + tShift);
    const v = view(d[0] * r, d[1] * r, d[2] * r);
    const s = proj(v[0], v[1], v[2]);
    if (i === 0) x.moveTo(s[0], s[1]);
    else x.lineTo(s[0], s[1]);
  }
  x.closePath();
  if (LY.edge) {
    const ew = (lerp(1.2, 1.9, Ii) + punch * 1.6 + vox * 0.8 + BODY.flare * 2.4) * aMul;
    let bloomFade = ff.on && ff.shape === 'bode' ? clamp(1 - (FF.b * 1.9 + FF.w * 1.15), 0, 1) : 1;
    // three stacks: the frames do not fade with her body. they stay lit, and leave (see bodeWhiteFrames)
    if (framesLoose() > 0) bloomFade = Math.max(bloomFade, framesLoose() * 0.85);
    x.globalAlpha = bloomFade * BODY.dim * frameA;
    x.strokeStyle = 'rgba(10,8,16,0.75)';
    x.lineWidth = ew * 3.2;
    x.stroke();
    x.strokeStyle = 'rgba(20,18,30,0.6)';
    x.lineWidth = ew * 2.0;
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,' + lerp(0.5, 0.9, Ii) * aMul + ')';
    x.lineWidth = ew;
    x.stroke();
    x.globalAlpha = 1;
  }
};
/* α1.5, her sustain on her body: after the snap back, three echoes of her frames ring outward and fade */
function bodeFrameEchoes() {
  if (BODY.ring <= 0 || (ff.on && ff.shape === 'bode') || !LY.edge) return;
  const keep = R;
  for (const [grow, al, late] of [
    [0.2, 0.9, 0],
    [0.42, 0.6, 0.12],
    [0.66, 0.35, 0.24],
  ]) {
    const q = clamp((BODY.ring - late) / (1 - late), 0, 1);
    if (q <= 0 || q >= 1) continue;
    R = keep * (1 + grow * smooth01(q));
    frameA = al * (1 - q);
    whiteFrame(Math.sin(t * 0.19) * 0.85, Math.sin(t * 0.11) * 0.35, 0, 0.7);
    whiteFrame(Math.PI / 2 + Math.sin(t * 0.14) * 0.75, Math.cos(t * 0.09) * 0.45, 1.15, 0.6);
  }
  frameA = 1;
  R = keep;
}
// draws the two white frames
function bodeWhiteFrames() {
  bodeFrameEchoes();
  // frame one: leans in and out of the screen on a slow orbit
  looseFrame(0, () => whiteFrame(Math.sin(t * 0.19) * 0.85, Math.sin(t * 0.11) * 0.35, 0, 1.0));
  // frame two: crosses the first (a quarter turn off), on its own orbit and its own reshape clock
  looseFrame(Math.PI, () => whiteFrame(Math.PI / 2 + Math.sin(t * 0.14) * 0.75, Math.cos(t * 0.09) * 0.45, 1.15, 0.85));
}
// α1.3.1, three stacks: how far her white frames have unhooked from her (0 = on her, 1 = loose in the room)
function framesLoose() {
  return ff.on && ff.shape === 'bode' && ff.level >= 3 ? FF.w : 0;
}
// draws one white frame. when the frames are loose it is drawn bigger, and away from her, on its own
// orbit around the room (phase sets where on that orbit: the two frames circle opposite each other).
function looseFrame(phase, draw) {
  const loose = framesLoose();
  if (loose <= 0) {
    draw();
    return;
  }
  const keepX = bx,
    keepY = by,
    keepR = R;
  bx += Math.cos(t * 0.45 + phase) * W * 0.26 * loose;
  by += Math.sin(t * 0.6 + phase) * H * 0.18 * loose;
  R *= 1 + loose * 0.35;
  draw();
  bx = keepX;
  by = keepY;
  R = keepR;
}

// one ring around her: a circle of directions (fn gives the direction for an angle), drawn on her edge
function ring(fn, alpha) {
  x.beginPath();
  let first = true;
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      d = fn(a);
    const r = bound3(d[0], d[1], d[2], t);
    const v = view(d[0] * r, d[1] * r, d[2] * r);
    const s = proj(v[0], v[1], v[2]);
    if (first) {
      x.moveTo(s[0], s[1]);
      first = false;
    } else x.lineTo(s[0], s[1]);
  }
  x.closePath();
  x.strokeStyle = 'rgba(10,8,16,' + alpha * 1.6 + ')';
  x.lineWidth = 2.6;
  x.stroke();
  x.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
  x.lineWidth = 0.9;
  x.stroke();
}
// the two faint rings: one around her waist, one turning slowly
function bodeRings() {
  if (LY.edge) {
    ring((a) => [Math.cos(a), 0, Math.sin(a)], lerp(0.16, 0.3, Ii));
    ring((a) => [Math.cos(a) * Math.cos(t * 0.3), Math.sin(a), Math.cos(a) * Math.sin(t * 0.3)], lerp(0.1, 0.2, Ii));
  }
}

// what all 900 points share this frame: the swirl speed, the twin vortex, the arms, the grit, the width
function bodeFigureSetup() {
  // figure - normal blend: overlap can never fuse to white
  x.globalCompositeOperation = 'source-over';
  bodeFF = ff.on && ff.shape === 'bode';
  // the swirl speed is the measured bass pulse: eighths swirl faster than quarters, sixteenths faster still.
  // with no bass pulse to read (a pad, a voice alone) it falls back to the old synth-level swirl, slowed.
  swirl = pulseLive() ? clamp(0.55 * (0.5 + 0.45 / pulsePeriod), 0.45, 1.65) : lerp(1.1, 2.8, clamp(synth * 1.1, 0, 1.6)) * 0.55 * 0.7;
  twin = swirl * 0.6 * clamp(synth, 0, 1.6);
  roomSwirl = bodeFF ? swirl * 0.7 * (1 + (ff.level - 1) * 0.3) : 0;
  roomReach = bodeFF && ff.level >= 2 ? 1 + 0.35 * FF.w : 1;
  arms = 1 + Ii * 2;
  gritP = lerp(0.06, 0.18, clamp(highs + Ii * 0.5, 0, 1.4));
  lw = lerp(1.0, 1.7, Ii);
  gritSpawn = 0;
  bodeReact();
}

/* α1.5 · They Come Alive: what she does with the moments of the song (section 5b).
     soft    her thread is playing: she stops fighting the room, the only time she is at peace in it
     hush    the song stopped: she freezes mid-lunge and holds her breath (her swirl all but stops)
   the brace, the slam, the exhale and the lean are in pointHome, point by point. Not in Focus: Focus is hers. */
let soft = 0;
function bodeReact() {
  soft = bodeFF ? 0 : MO.thread;
  const hold = bodeFF ? 0 : MO.hush;
  swirl *= (1 - hold * 0.92) * (1 - soft * 0.45);
  twin *= 1 - soft * 0.6;
  arms = lerp(arms, 1, soft);
}

// one point: where its home is this frame (in Focus, somewhere in the whole room)
function pointHome(p) {
  const d = Math.hypot(p.px, p.py, p.pz) || 0.001;
  nrm = d / R;
  // every particle has a home in all three dimensions. the swirl advances its azimuth, faster inside;
  // the twin vortex rocks its elevation; the arms and the breath move its radius. nothing pulls it to the equator.
  const churn = 0.55 + 0.95 * Math.sin(t * 0.43 + p.ph * 1.7) + 0.3 * Math.sin(t * 1.1 + p.ph * 0.6);
  p.az += dt * swirl * (1.3 - p.hr * 0.6) * (1 + 0.25 * Math.sin(t * 1.3 + p.ph)) * (bodeFF ? lerp(churn, 0.06, FF.g) : churn);
  const elTarget = p.el0 + 0.35 * twin * Math.sin(t * 0.7 + p.ph) + 0.1 * Math.sin(t * 0.8 + p.ph) * (0.6 + vox * 1.2);
  p.elv += ((clamp(elTarget, -0.98, 0.98) - p.el) * 3 - p.elv) * ease(0.1);
  const elNow = clamp(p.el + p.elv * dt, -0.98, 0.98);
  p.el = elNow;
  const ce = Math.sqrt(1 - elNow * elNow);
  const ux0 = Math.cos(p.az) * ce,
    uy0 = elNow,
    uz0 = Math.sin(p.az) * ce;
  const arm = Math.sin(p.az * 3 + t * arms) * 0.08 * Ii;
  p.lg = Math.max(0, (p.lg || 0) - dt * 1.7);
  /* α1.3.2: she fights harder. on a hit the points near her wall lunge at it far more often than the
     inner ones (they used to lunge 1.8% of the time, any point alike) */
  if (punch > 0.4 && soft < 0.5 && Math.random() < chance(p.hr > 0.6 ? 0.05 : 0.012)) p.lg = 0.7 + Math.random() * 0.55;
  /* α1.5: in her thread she stops fighting: the strain and the lunges fall away */
  const strain = ((0.5 + 0.5 * Math.sin(t * 0.8 + p.ph * 2.1)) * (0.1 + Ii * 0.22) + punch * 0.2 + p.lg * 0.4) * (1 - soft * 0.8);
  const bnd0 = bound3(ux0, uy0, uz0, t);
  let home = bnd0 * clamp(p.hr * (1 + 0.1 * Math.sin(t * 0.9 + p.ph) * (1 + Ii * 0.5)) + arm, 0.08, 0.99) * (1 + strain) + punch * R * 0.3;
  /* α1.1: the home never sits past her own edge. it used to (strain and punch pushed it
       out), so a quarter of the points hit the wall every frame and bounced: the tremble.
       now it eases up to 96% of the edge and stays there. */
  if (!bodeFF || FF.b + FF.w < 0.02) {
    const hk = home / (bnd0 * 0.9);
    if (hk > 0.75) home = bnd0 * 0.9 * (0.75 + 0.25 * Math.tanh((hk - 0.75) / 0.25));
  }
  if (bodeFF) {
    home *= 1 - FF.g * 0.34;
    home *= 1 + FF.b * 2.6;
  }
  ((hx = ux0 * home), (hy = uy0 * home), (hz = uz0 * home));
  if (bodeFF && FF.b > 0.001) pointStretch(uy0);
  /* α1.1 Focus: after the blast she leaves her body and becomes the room. every point
       has a place somewhere in the whole room, floor to ceiling, wall to wall; she drifts
       there, stays, and streams home when it ends. */
  if (bodeFF && FF.w > 0.001) {
    if (p.rid !== ff.id) {
      p.rid = ff.id;
      p.rx = (Math.random() * 2 - 1) * 1.08;
      p.ry = Math.pow(Math.random(), 0.8) * 2 - 1.02;
      p.rz = Math.random() * 1.3 - 0.45;
      /* α1.3.1: the same place, read as a circle around where she stood: how far out (rr), at what angle (ra) */
      const zc = (p.rz - 0.2) / 0.65;
      p.rr = Math.hypot(p.rx / 1.08, zc);
      p.ra = Math.atan2(zc, p.rx / 1.08);
    }
    /* α1.3.1: the room swirls. in α1.3 a point drifted to its place and stayed there, so for sixteen of
       the twenty seconds nothing moved and 900 ribbons shrank to 900 specks. now every point keeps
       circling where she stood, the inner ones faster, with a slow bob, so the ribbons stay ribbons. */
    p.ra += dt * roomSwirl * (1.25 - Math.min(1, p.rr) * 0.6);
    const reach = p.rr * roomReach;
    const rx = Math.cos(p.ra) * reach * 1.08,
      rz = 0.2 + Math.sin(p.ra) * reach * 0.65;
    const bob = 0.1 * Math.sin(t * 0.8 + p.ph * 1.3);
    const k0 = D / (rz + D),
      sw = 0.035 * Math.sin(t * 0.6 + p.ph);
    const vx0 = ((rx + sw) * W * 0.5 + (cx - bx)) / k0,
      vy0 = -((p.ry + sw * 0.6 + bob) * H * 0.5 + (cy - by)) / k0,
      vz0 = rz * R;
    const wv = unview(vx0, vy0, vz0);
    const m = roomBlend(p);
    hx = lerp(hx, wv[0], m);
    hy = lerp(hy, wv[1], m);
    hz = lerp(hz, wv[2], m);
  }
}

/* α1.3.2: while she lets go, her shell stretches along its own lines (taller along her meridians, a little
   wider where the lines bunch at her poles) before the points peel off into the room. uy: how high on her the point is. */
function pointStretch(uy) {
  hy *= 1 + 0.9 * FF.b;
  const wide = 1 + 0.3 * FF.b * Math.abs(uy);
  hx *= wide;
  hz *= wide;
}
// how far a point has left her body for the room: 0 = in her body, 1 = in the room.
// three stacks: at the end she reforms from the outside in (the far points come home first).
/* α1.3.2: she unspools from the inside out (the near points leave first, the far ones follow) and comes
   home from the outside in, on every level. it used to be all at once, except the three-stack reform. */
function roomBlend(p) {
  return smooth01(FF.w * 1.5 - Math.min(1, p.rr) * 0.5);
}
// one point: pulled toward its home, then moved
function pointStep(p) {
  const keepUp = 1 + MO.slam * 3; // α1.5: on the drop her insides go with her body, not after it
  const ax = (hx - p.px) * 4.5 * keepUp,
    ay = (hy - p.py) * 4.5 * keepUp,
    az = (hz - p.pz) * 4.5 * keepUp;
  /* α1.3.1: the pull toward home takes the same time at any frame rate. in α1.3 it was per frame,
     so at 11 frames a second a point took five times as long to get anywhere: the slow floating. */
  const pull = ease(0.08 + MO.slam * 0.3);
  p.vx += (ax - p.vx) * pull;
  p.vy += (ay - p.vy) * pull;
  p.vz += (az - p.vz) * pull;
  p.px += p.vx * dt;
  p.py += p.vy * dt;
  p.pz += p.vz * dt;
  if (bodeFF && FF.g > 0.05) {
    const tr = FF.g * FF.g * R * 0.012;
    p.px += Math.sin(t * 47 + p.ph * 9) * tr;
    p.py += Math.sin(t * 53 + p.ph * 5) * tr;
    p.pz += Math.sin(t * 41 + p.ph * 7) * tr;
  }
}

// one point: her soft wall (and the grit where a point presses against it)
function pointWall(p) {
  const nd = Math.hypot(p.px, p.py, p.pz) || 0.001;
  const ux = p.px / nd,
    uy = p.py / nd,
    uz = p.pz / nd;
  const free = bodeFF && (FF.b > 0.03 || FF.w > 0.03);
  const lim = free ? 1e9 : bound3(ux, uy, uz, t) * (bodeFF ? 1 + FF.b * 0.75 : 1);
  /* α1.1: a soft wall. past 94% of the edge the outward speed is eaten smoothly; a point
       that still gets past is eased back in. no bounce, so no reversal every frame. */
  if (nd > lim * 0.94) {
    const rv = p.vx * ux + p.vy * uy + p.vz * uz;
    if (rv > 0) {
      const o = clamp((nd - lim * 0.94) / (lim * 0.06), 0, 1),
        e = rv * (0.35 + 0.6 * o);
      p.vx -= e * ux;
      p.vy -= e * uy;
      p.vz -= e * uz;
    }
    if (nd > lim) {
      window.__av && window.__av.clamp++;
      const k = 1 - ((nd - lim) / nd) * 0.5;
      p.px *= k;
      p.py *= k;
      p.pz *= k;
    }
  }
  if (nd > lim * 0.975) {
    if (Math.random() < chance(gritP) && grit.length < 90 && gritSpawn < Math.ceil(5 * dt * SEEN_AT - 0.01)) {
      gritSpawn++;
      const v = view(p.px, p.py, p.pz),
        s = proj(v[0], v[1], v[2]);
      const vn = view(ux, uy, uz);
      grit.push({
        x: s[0],
        y: s[1],
        vx: vn[0] * (20 + Math.random() * 40) + (Math.random() - 0.5) * 30,
        vy: -vn[1] * (20 + Math.random() * 40) + (Math.random() - 0.5) * 30,
        l: 1,
        k: s[2],
        ci: p.ci,
      });
    }
  }
}

// one point: onto the screen, and its last positions joined into a ribbon
function pointRibbon(p) {
  v1 = view(p.px, p.py, p.pz);
  s1 = proj(v1[0], v1[1], v1[2]);
  p.sx = s1[0];
  p.sy = s1[1];
  depth = clamp((v1[2] + R) / (2 * R), 0, 1);
  ci = (p.ci + Math.floor(cshift + nrm * 2)) % COLS.length;
  /* α1.1: every point is a ribbon now: its last few positions joined by a smooth
       curve, thin at the tail and full at the head. it used to be one straight stroke. */
  if (!p.tl) p.tl = [];
  const lt = p.tl[p.tl.length - 1];
  if (lt && Math.hypot(lt[0] - s1[0], lt[1] - s1[1]) > R * 1.2) p.tl.length = 0; // a jump (the camera wrapped): start the ribbon again
  /* α1.3: the tail is kept in time, not in frames. at 60 fps it is the same ribbon as α1.2; on a slower
       frame it holds fewer points over the same stretch, so it no longer grows longer (and costlier) exactly
       when the machine is struggling */
  p.tl.push([s1[0], s1[1], clk]);
  const tlen = Math.round(lerp(4, 10, Ix / 1.6) * (bodeFF ? 1 + FF.w * 0.8 : 1));
  /* α1.5.2: the length is seconds only. it used to be capped at tlen points as well, so at 120 a ribbon was
     half as long as at 60. what stands is the length Nate sees on his 120 Hz screen. */
  const tspan = trailSecs(tlen) * GOV_TAIL[GOV.q];
  while (p.tl.length > 2 && clk - p.tl[0][2] > tspan) p.tl.shift();
  if (p.tl.length >= 2) ribbon(p.tl, depth, ci, p.sz * lw * s1[2] * 0.9);
  /* α1.3.2: every point in the near two thirds of her gets a crisp head: a pin of pale light in its own
     colour at the front of its ribbon, so each one reads as a thing that moves, not a smear. kept to a point
   (under 1.5 px), so it reads as a spark and never as a square */
  if (depth > 0.45 && PINS[ci].length < 150) PINS[ci].push(s1[0], s1[1], (0.4 + depth * 0.45) * s1[2] * (1 + p.lg * 0.5));
}

// one point: about one in eight also leaves a long trail
function pointStreak(p) {
  const col = COLS[ci];
  if (p.st && LY.swirl && GOV.q < 3) {
    p.h.push([s1[0], s1[1], clk]);
    const hl = Math.round(lerp(4, 16, Ix / 1.6));
    const hspan = trailSecs(hl) * GOV_TAIL[GOV.q]; // α1.5.2: seconds only, as the ribbon above
    while (p.h.length > 2 && clk - p.h[0][2] > hspan) p.h.shift();
    if (p.h.length > 2 && Math.hypot(p.h[p.h.length - 2][0] - s1[0], p.h[p.h.length - 2][1] - s1[1]) > R * 1.2) p.h = [[s1[0], s1[1], clk]];
    if (p.h.length > 2) {
      const cc = COLS_RGB[ci];
      x.beginPath();
      x.moveTo(p.h[0][0], p.h[0][1]);
      for (let k = 1; k < p.h.length - 1; k++) {
        const q = p.h[k],
          q0 = p.h[k - 1];
        if (Math.abs(q[0] - q0[0]) + Math.abs(q[1] - q0[1]) < 3) x.lineTo((q[0] + p.h[k + 1][0]) / 2, (q[1] + p.h[k + 1][1]) / 2);
        else x.quadraticCurveTo(q[0], q[1], (q[0] + p.h[k + 1][0]) / 2, (q[1] + p.h[k + 1][1]) / 2);
      }
      x.lineTo(p.h[p.h.length - 1][0], p.h[p.h.length - 1][1]);
      x.strokeStyle =
        'rgba(' + ((cc[0] * 0.18) | 0) + ',' + ((cc[1] * 0.18) | 0) + ',' + ((cc[2] * 0.18) | 0) + ',' + lerp(0.35, 0.08, depth) + ')';
      x.lineWidth = p.sz * lw * s1[2] * 2.4;
      x.globalAlpha = 1;
      x.stroke();
      x.strokeStyle = col;
      x.lineWidth = p.sz * lw * s1[2] * 1.3;
      x.globalAlpha = lerp(0.45, 0.12, depth);
      x.stroke();
    }
  }
}

// the pins: the crisp heads, by colour (filled in pointRibbon, drawn and emptied every frame)
const PINS = COLS.map(() => []);
const PIN_RGB = COLS_RGB.map((q) => 'rgb(' + [0, 1, 2].map((i) => Math.round(q[i] + (255 - q[i]) * 0.55)).join(',') + ')');
function drawPins() {
  x.globalCompositeOperation = 'source-over';
  for (let ci = 0; ci < COLS.length; ci++) {
    const a = PINS[ci];
    if (!a.length) continue;
    x.fillStyle = PIN_RGB[ci];
    x.beginPath();
    for (let i = 0; i < a.length; i += 3) {
      const r = a[i + 2];
      x.rect(a[i] - r, a[i + 1] - r, r * 2, r * 2);
    }
    x.fill();
    a.length = 0;
  }
}
// strokes all the ribbons, then empties the buckets
function bodeRibbons() {
  x.globalAlpha = 1;
  if (LY.swirl) {
    drawRibbons();
    drawPins();
  } else for (const a of PINS) a.length = 0;
  ribbonReset();
}

/* α1.3.2: the bloom is her own light, never white. it is drawn onto a stage that is only partly wiped
   each frame, so it piles up: in α1.3.1 that pile ran the middle of the frame to plain white. now each
   frame adds only what the wipe takes away (hostFade), so the glow settles at its set strength and holds
   a readable core instead of washing out. the ring that leaves her is a thin line in her colour. */
function bodeBloom() {
  if (bodeFF && (FF.b > 0.01 || FF.w > 0.01)) {
    const prev = x.globalCompositeOperation;
    x.globalCompositeOperation = 'lighter';
    const bc = COLS_RGB[Math.floor(cshift) % COLS.length];
    const rad = R * (0.45 + FF.b * 1.6 + FF.w * 0.9);
    const gB = x.createRadialGradient(bx, by, 0, bx, by, Math.max(2, rad));
    const core = clamp(FF.b * 0.5 + FF.w * 0.16, 0, 0.32) * hostFade;
    gB.addColorStop(0, rgba(bc, core));
    gB.addColorStop(0.18, rgba(bc, core * 0.45));
    gB.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gB;
    x.beginPath();
    x.arc(bx, by, Math.max(2, rad), 0, Math.PI * 2);
    x.fill();
    if (FF.b > 0.02) {
      const rw = R * (0.6 + (ff.t - 0.5) * 0.9);
      x.strokeStyle = rgba(bc, FF.b * 0.5);
      x.lineWidth = 1 + FF.b * 1.4;
      x.beginPath();
      x.arc(bx, by, Math.max(2, rw), 0, Math.PI * 2);
      x.stroke();
    }
    x.globalCompositeOperation = prev;
  }
}

// the grit: sparks that fly off her edge and fade
function bodeGrit() {
  // grit
  x.globalCompositeOperation = 'lighter';
  if (LY.grit)
    for (let i = grit.length - 1; i >= 0; i--) {
      const g = grit[i];
      g.l -= dt * lerp(2.8, 2.0, Ii);
      if (g.l <= 0) {
        grit.splice(i, 1);
        continue;
      }
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.vx *= fade(0.94);
      g.vy *= fade(0.94);
      const gc = COLS_RGB[(g.ci + Math.floor(cshift)) % COLS.length];
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = 'rgba(' + ((gc[0] * 0.18) | 0) + ',' + ((gc[1] * 0.18) | 0) + ',' + ((gc[2] * 0.18) | 0) + ',' + g.l * 0.5 + ')';
      x.beginPath();
      x.arc(g.x, g.y, (1.6 + g.l * 1.6) * g.k, 0, Math.PI * 2);
      x.fill();
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = rgba(gc, g.l * 0.55);
      x.beginPath();
      x.arc(g.x, g.y, (0.8 + g.l * 1.2) * g.k, 0, Math.PI * 2);
      x.fill();
    }
}

// with nothing playing (or a mood held), she pops a burst on her own now and then
function bodeIdleBursts() {
  if (!listening || mood > 0) {
    nextBurst -= dt;
    if (nextBurst <= 0) {
      const q = P[Math.floor(Math.random() * P.length)];
      burst(q.sx, q.sy, Math.floor(Math.random() * COLS.length));
      nextBurst = lerp(2 + Math.random() * 1.8, 0.55 + Math.random() * 0.5, Ii);
    }
  }
}

// draws the bursts: the rings open, the sparks spin out
function bodeBursts() {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const B = bursts[i];
    B.age += dt;
    if (!LY.bursts) {
      if (B.age > 1.6) bursts.splice(i, 1);
      continue;
    }
    const life = 1 - B.age / 1.6;
    if (life <= 0) {
      bursts.splice(i, 1);
      continue;
    }
    const col = COLS_RGB[B.ci],
      col2 = COLS_RGB[B.ci2];
    const stack = 1 / (1 + Math.max(0, bursts.length - 1) * 0.45);
    x.globalCompositeOperation = 'source-over';
    x.strokeStyle =
      'rgba(' + ((col[0] * 0.18) | 0) + ',' + ((col[1] * 0.18) | 0) + ',' + ((col[2] * 0.18) | 0) + ',' + life * 0.7 * stack + ')';
    x.lineWidth = (2.5 * life + 0.5) * B.scale * 2.6;
    x.beginPath();
    x.arc(B.x, B.y, 10 + B.age * lerp(150, 260, Ii) * B.scale, 0, Math.PI * 2);
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = rgba(col, life * 0.9 * stack);
    x.lineWidth = (2.5 * life + 0.5) * B.scale;
    x.beginPath();
    x.arc(B.x, B.y, 10 + B.age * lerp(150, 260, Ii) * B.scale, 0, Math.PI * 2);
    x.stroke();
    x.strokeStyle = rgba(col2, life * 0.6 * stack);
    x.lineWidth = (1.5 * life + 0.5) * B.scale;
    x.beginPath();
    x.arc(B.x, B.y, 6 + B.age * lerp(90, 170, Ii) * B.scale, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = rgba(col, life * life * 0.45 * stack);
    x.beginPath();
    x.arc(B.x, B.y, (2 + life * 6) * B.scale, 0, Math.PI * 2);
    x.fill();
    for (const s of B.sp) {
      s.r += s.v * 60 * dt;
      s.v *= fade(0.965);
      s.a += s.spin * dt * (0.6 + Ii);
      s.x = B.x + Math.cos(s.a) * s.r;
      s.y = B.y + Math.sin(s.a) * s.r;
      x.fillStyle = rgba(COLS_RGB[s.ci], life * stack * 0.5);
      x.beginPath();
      x.arc(s.x, s.y, 0.7 + life * 1.3, 0, Math.PI * 2);
      x.fill();
    }
  }
}

// the dark around her
function bodeVignette() {
  // shadows around
  x.globalCompositeOperation = 'source-over';
  const vg = x.createRadialGradient(bx, by, R * 1.4, bx, by, Math.max(W, H) * 0.9);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,' + lerp(0.7, 0.5, Ii) * (bodeFF ? 1 - FF.w * 0.85 : 1) + ')');
  x.fillStyle = vg;
  x.fillRect(0, 0, W, H);
}
