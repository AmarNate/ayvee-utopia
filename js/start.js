/* ======================================================================
   AY-VEE · START
   wake everything, in order; the last file but the home
   ====================================================================== */

// wake everything, in order. the order of the first three matters: each one draws random numbers,
// and drawing them in this order is what makes every start the same shape it always was.
wrenCoalsInit();
lightsInit();
pointsInit();
echoUI();
if (god) {
  you.charges = AV.PELVY.maxStacks;
  echoUI();
}
/* a quiet switch for testing, in no tour and no guide: while the Lab's numbers are on, a click on
   Pelvy's first, second or third pip sets him to that many stacks. it is not saved. */
document.querySelectorAll('#pips s').forEach((pip, i) => {
  pip.addEventListener('click', () => {
    if (readEl.classList.contains('hide')) return;
    you.charges = i + 1;
    echoUI();
    say('Pelvy holds ' + (i + 1) + '.', 1200);
  });
});
requestAnimationFrame(frame);
earsStart();
