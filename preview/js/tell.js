/* ======================================================================
   AY-VEE · TELL NATE
   the report
   ====================================================================== */

/* ---- Tell Nate ---- */
function report(what) {
  return (
    'AY-VEE UTOPIA · report\n' +
    new Date().toString() +
    '\nversion ' +
    AV.version +
    '\ndevice: ' +
    navigator.userAgent +
    '\nwindow ' +
    innerWidth +
    '×' +
    innerHeight +
    ' @' +
    (window.devicePixelRatio || 1) +
    'x\n' +
    'embodiment ' +
    shape +
    ' · source ' +
    (mic ? 'mic' : tabbing ? 'tab' : track ? 'song' : 'none') +
    (songOn() ? ' (' + songOn().name + ')' : '') +
    ' · frame ' +
    Math.round(fps) +
    ' fps · sensitivity ' +
    sens.toFixed(1) +
    ' · level ' +
    you.level +
    ' · Pelvy ' +
    you.charges +
    '/3\n\nWHAT HAPPENED\n' +
    (what || '(nothing written)') +
    '\n'
  );
}
document.getElementById('tellBtn').addEventListener('click', () => {
  closeSheets();
  cardOpen('tell', isDesk() ? document.getElementById('tellWhat') : null); // on a phone the keyboard waits to be asked
});
document.getElementById('tell').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tell]');
  if (!b) return;
  const txt = report(document.getElementById('tellWhat').value);
  if (b.dataset.tell === 'send') {
    // a mail link carries about two thousand characters safely, so a very long note is cut there, and says so
    const body = txt.length > 1800 ? txt.slice(0, 1800) + '\n(cut here: the rest did not fit in the mail)' : txt;
    location.href =
      'mailto:' + AV.TELL + '?subject=' + encodeURIComponent('Ay-Vee ' + AV.version + ': report') + '&body=' + encodeURIComponent(body);
  } else if (b.dataset.tell === 'copy') {
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
      .then(() =>
        say(AV.TELL ? 'Report copied. Paste it in a mail to ' + AV.TELL + '.' : 'Report copied. Paste it to Nate.', AV.TELL ? 4500 : 2200),
      )
      .catch(() => saveTxt(txt));
  } else if (b.dataset.tell === 'share') {
    if (navigator.share) navigator.share({ title: 'Ay-Vee report', text: txt }).catch(() => {});
    else saveTxt(txt);
  } else if (b.dataset.tell === 'save') saveTxt(txt);
  else cardsClose();
});
if (AV.TELL) {
  document.getElementById('tellSend').classList.remove('hide');
  document.querySelector('[data-tell="copy"]').classList.remove('on');
  const to = document.getElementById('tellTo');
  to.classList.remove('hide');
  to.textContent = 'It goes to ' + AV.TELL + '.';
}
function saveTxt(txt) {
  const u = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })),
    a = document.createElement('a');
  a.href = u;
  a.download = 'ayvee-report.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  say('Report saved.', 1600);
}
