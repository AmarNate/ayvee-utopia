/* ======================================================================
   AY-VEE · THE FRAME LOOP
   one frame, start to end, for whoever is on the stage

   CONTENTS
     · frame: the clock, what you earn, the Focus, the intensity
     · threadLine: the seam in the room
     · postFrame: Pelvy, the immersion dark, the clip, the meter
   ====================================================================== */

// one frame, start to end: the clock, what you earn, the Focus, the intensity, then whoever is on the stage
function frame(now) {
  requestAnimationFrame(frame);
  /* α1.3.1: her clock follows real time down to 10 frames a second. α1.3 stopped following under 20,
     so a machine at 11 frames a second played everything, Focus included, at about half speed. */
  dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
  if (now > last) fps += (1000 / Math.max(1, now - last) - fps) * 0.05;
  last = now;
  if (window.__fixedDt) dt = window.__fixedDt;
  /* α1.5.2: while the home is up the studio behind it is not drawn (it ran at full cost under an opaque home) */
  if (paused || (window.AVHome && window.AVHome.isOpen())) return;
  clk += dt;
  listening = isListening();
  stayEarns(dt, listening);
  focusClock(dt);
  realDt = dt;
  if (calm) dt *= CALM.pace; // from here on everything she does takes twice as long; the song, the Echoes and the Focus keep real time
  FF = ffPhases();
  if (calm) FF.b *= CALM.blast;
  frameIntensity();
  if (shape === 'bode') renderBode();
  else if (shape === 'tyde') renderTyde();
  else if (shape === 'cyn') renderCyn();
  else renderHinge();
  postFrame(dt, listening);
}
// the intensity: where the mood or the sound wants it, and how fast it gets there. sets this frame's values.
function frameIntensity() {
  if (mood === 1) targetI = 0;
  else if (mood === 2) targetI = Math.max(targetI, 1);
  else if (!listening) targetI = 0;
  if (calm) targetI = Math.min(targetI, CALM.most);
  I += (targetI - I) * ease(targetI > I ? (calm ? CALM.climb : 0.22) : calm ? 0.03 : 0.06);
  punch += (0 - punch) * ease(0.11);
  vox += (0 - vox) * ease(0.08);
  momentsFade(dt);
  Ii = clamp(I, 0, 1);
  Ix = clamp(I, 0, 1.6);
  synth = listening ? band[1] : Ii;
  highs = (listening ? band[3] : Ii * 0.5) * (calm ? CALM.highs : 1);
  if (calm) MO.slam = 0;
  speed = lerp(1, 2.0, Ix);
  if (shape === 'bode' && !(ff.on && ff.shape === 'bode')) speed *= 1 - MO.hush * 0.9; // α1.5: her held breath
  t += dt * speed;
}

/* α1.5 · the woven line: while his thread plays, one thread of light runs through the room and through her,
   wall to wall, swaying slowly. It is calm at her and swings wider out in the room. A core in her colour
   with the blue shine around it (Frequency Realism: a focused line with a readable core, never a wash). */
const LINE_COL = { bode: '98,245,138', tyde: '42,212,255', hinge: '176,123,255', cyn: '255,138,42' };
function threadLine() {
  const a = MO.thread;
  if (a < 0.01) return;
  let hx0 = cx,
    hy0 = cy;
  if (shape === 'bode') [hx0, hy0] = [bx, by];
  else if (shape === 'cyn') [hx0, hy0] = cynProj(cyn.x, cyn.y + 0.04, cyn.z);
  /* α1.5 (round 3: it sat flat, at the front of the room): the seam runs through the room in depth,
     from far back on the left, through her, to near on the right. Far, it is thin and faint; near, wider.
     On Bod-e it is drawn before her, so her body passes in front of it. Her colour, quieted toward the room
     (not a saturated white), and layered with what crosses it. */
  const n = 72,
    pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      vz = lerp(R * 3.2, -R * 1.3, u),
      k = (D * R) / (vz + D * R);
    const vx = (u - 0.5) * R * 9,
      vy = (Math.sin(u * 5.2 + t * 0.55) * 0.35 + Math.sin(u * 11 - t * 0.9) * 0.08) * R * smooth01(Math.abs(u - 0.5) * 2.4);
    pts.push([hx0 + vx * k, hy0 - vy * k, k]);
  }
  const col = (LINE_COL[shape] || LINE_COL.bode).split(',').map((v) => Math.round(lerp(+v, 150, 0.35)));
  x.lineCap = 'butt';
  for (let i = 1; i <= n; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1, k] = pts[i];
    const near = clamp((k - 0.55) / 0.9, 0, 1); // 0 far back, 1 nearest
    const fog = a * (0.25 + 0.75 * near);
    x.globalCompositeOperation = 'overlay';
    x.lineWidth = 3 + near * 9;
    x.strokeStyle = 'rgba(' + col.join(',') + ',' + (0.4 * fog).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(x0, y0);
    x.lineTo(x1, y1);
    x.stroke();
    x.globalCompositeOperation = 'lighter';
    x.lineWidth = 0.6 + near * 1.2;
    x.strokeStyle = 'rgba(' + col.join(',') + ',' + (0.32 * fog).toFixed(3) + ')';
    x.stroke();
  }
  x.globalCompositeOperation = 'source-over';
}

/* after every embodiment has drawn: the woven line, Pelvy, then the immersion dark, then the idle meter */
function postFrame(dt, listening) {
  if (shape !== 'bode') threadLine(); // on Bod-e it is drawn in the room, before her
  pelvyFrame(dt);
  immersionVignette();
  if (clipCx) clipFrame();
  if (!listening) {
    for (let i = 0; i < 4; i++) {
      band[i] *= fade120(0.9);
      lvl[i] *= fade120(0.9);
    }
    sub *= fade120(0.9);
  }
  for (let i = 0; i < 4; i++) mB[i].style.height = Math.round(clamp(band[i] / 1.6, 0, 1) * 100) + '%';
  hudMotion(dt);
  if ((readTick = (readTick + 1) % 6) === 0) {
    readout();
    meterState(listening);
  }
}
