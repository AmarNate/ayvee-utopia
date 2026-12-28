/* ======================================================================
   AY-VEE · THE GUARD
   watches the frame rate and steps the quality down, or back up, one notch at a time
   ====================================================================== */

/* α1.3: the guard (statute Art. 13.5). only when this device runs under its budget (50 fps on a computer,
   28 on the phone) for 1.5 s does Bod-e step down one notch, and she steps back up once frames are fast
   again for 3 s. what steps down, in order: 1 tails 30% shorter, 2 + the glow pass on the nearest ribbons,
   3 + the long trails on the streak points. the 900 points are never touched.
   */
/* α1.5.2: the first step used to flatten the glass panes, and there have been none since α1.4: a slow machine
   waited three and a half seconds for help that did nothing (AV19). every step lightens the picture now. */
const GOV = { q: 0, low: 0, high: 0, hold: 0 },
  GOV_TAIL = [1, 0.7, 0.7, 0.55],
  GOV_NAME = ['full', 'tails shorter', 'tails shorter, no glow', 'tails shorter, no glow, no streak trails'];
// the guard: watches the frame rate and steps her quality down or back up, one notch at a time
function govStep(dt) {
  if (window.__noGuard) {
    GOV.q = 0;
    return;
  }
  const bud = isDesk() ? 50 : 28;
  GOV.hold -= dt;
  if (fps < bud) {
    GOV.low += dt;
    GOV.high = 0;
  } else if (fps > bud + 8) {
    GOV.high += dt;
    GOV.low = 0;
  } else {
    GOV.low = 0;
    GOV.high = 0;
  }
  if (GOV.low > 1.5 && GOV.hold <= 0 && GOV.q < 3) {
    GOV.q++;
    GOV.low = 0;
    GOV.hold = 2;
  }
  if (GOV.high > 3 && GOV.hold <= 0 && GOV.q > 0) {
    GOV.q--;
    GOV.high = 0;
    GOV.hold = 2;
  }
}
