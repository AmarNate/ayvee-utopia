/* ======================================================================
   AY-VEE · HELP
   the ? next to a control
   ====================================================================== */

/* ---- ? next to a control ---- */
const HELP = {
  sens: 'Every layer (bass, synths, voice, highs) is read against its own quiet floor, so a soft verse still moves things. Sensitivity is how far above that floor a layer has to rise to count. Low: only the loud parts. High: even a whisper under the chorus registers.',
  lab: 'The Lab is for measuring, not for watching. Record writes the four layers ten times a second, every bass hit and your marks (M) to a small file, no audio in it. "numbers" shows what it hears as numbers.',
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-help]');
  if (!b) return;
  document.getElementById('helpText').textContent = HELP[b.dataset.help] || '';
  cardOpen('helpCard');
});
document.getElementById('helpClose').addEventListener('click', cardsClose);
