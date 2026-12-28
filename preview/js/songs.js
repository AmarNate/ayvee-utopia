/* ======================================================================
   AY-VEE · AUDIO WIRING
   where the sound comes from

   CONTENTS
     · the mic, and a shared tab
     · one song: loading it, its name
     · the queue: its rows, dropping, moving, playing, what comes next
     · the player's own events
   ====================================================================== */

// audio wiring
const micBtn = document.getElementById('mic'),
  modeBtn = document.getElementById('mode'),
  pauseBtn = document.getElementById('pause');
let micStream = null,
  micSrc = null;
let tabStream = null,
  tabSrc = null;
// makes the audio context, the analyser and the volume, the first time sound is needed
async function ensureAudio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = actx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.25;
    freq = new Uint8Array(analyser.frequencyBinCount);
    threadEar();
    gain = actx.createGain();
    gain.gain.value = parseInt(document.getElementById('vol').value) / 100;
    gain.connect(actx.destination);
  }
  if (actx.state === 'suspended') await actx.resume();
}
function showMeter(on) {
  if (on) readout();
}
/* α1.5.2: a press while the browser is still answering the last one is ignored. two quick presses opened two
   microphones and only the second was ever closed again (AV6). the same for Tab. */
let asking = false;
function stillAsking() {
  if (asking) say('The browser is still asking. Answer its question first.', 3000);
  return asking;
}
async function micOn() {
  if (stillAsking()) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    say('The mic is not available here. Add songs instead.', 5000);
    return;
  }
  asking = true;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    await ensureAudio();
    const kept = trackRest();
    if (tabbing) tabOff();
    micSrc = actx.createMediaStreamSource(micStream);
    micSrc.connect(analyser);
    arcReset(false);
    mic = true;
    micBtn.textContent = 'Mic on';
    micBtn.classList.add('live');
    showMeter(true);
    say(kept ? 'Listening. Play it loud. Your queue waits: Play picks it up again.' : 'Listening. Play it loud.', kept ? 3400 : 2200);
  } catch (err) {
    if (micStream && !mic) {
      micStream.getTracks().forEach((tr) => tr.stop());
      micStream = null;
    }
    say(
      'Mic blocked: ' + (err && err.name === 'NotAllowedError' ? 'permission denied.' : 'not available here.') + ' Add songs instead.',
      5000,
    );
  }
  asking = false;
}
function micOff() {
  mic = false;
  micBtn.textContent = 'Mic off';
  micBtn.classList.remove('live');
  if (!tabbing) showMeter(false);
  if (micSrc) {
    try {
      micSrc.disconnect();
    } catch {}
    micSrc = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((tr) => tr.stop());
    micStream = null;
  }
  targetI = chorus ? 1 : 0;
}

const tabBtn = document.getElementById('tab');
async function tabOn() {
  if (stillAsking()) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    say('Reading another tab needs Chrome on a computer. Add songs or use Mic here.', 5000);
    return;
  }
  asking = true;
  try {
    tabStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    const at = tabStream.getAudioTracks();
    if (!at.length) {
      tabStream.getTracks().forEach((tr) => tr.stop());
      tabStream = null;
      asking = false;
      say('No sound came through. Pick a TAB, then tick "Also share tab audio".', 6500);
      return;
    }
    tabStream.getVideoTracks().forEach((tr) => tr.stop());
    await ensureAudio();
    if (mic) micOff();
    trackRest();
    tabSrc = actx.createMediaStreamSource(tabStream);
    tabSrc.connect(analyser);
    arcReset(false);
    tabbing = true;
    tabBtn.textContent = 'Tab on';
    tabBtn.classList.add('live');
    showMeter(true);
    at[0].addEventListener('ended', () => {
      if (!tabbing) return;
      tabOff();
      say('That tab stopped sharing, so there is nothing to hear.', 3200);
    });
    say('Reading that tab. Load a playlist and leave it running - it never stops.', 3800);
  } catch (err) {
    say(err && err.name === 'NotAllowedError' ? 'Tab share cancelled.' : 'Could not read that tab.', 3500);
    if (tabStream && !tabbing) {
      tabStream.getTracks().forEach((tr) => tr.stop());
      tabStream = null;
    }
  }
  asking = false;
}
function tabOff() {
  tabbing = false;
  if (clipCopy) clipCopy.stop(); // the copy a clip was reading, too, or the browser goes on saying the tab is shared
  clipCopy = null;
  tabBtn.textContent = 'Tab off';
  tabBtn.classList.remove('live');
  if (tabSrc) {
    try {
      tabSrc.disconnect();
    } catch {}
    tabSrc = null;
  }
  if (tabStream) {
    tabStream.getTracks().forEach((tr) => tr.stop());
    tabStream = null;
  }
  if (!mic && !(track && !audio.paused)) showMeter(false);
  targetI = chorus ? 1 : 0;
}
tabBtn.addEventListener('click', () => {
  tabbing ? tabOff() : tabOn();
});

const nowEl = document.getElementById('now'),
  playBtn = document.getElementById('playTrack');
/* α1.4: the status line under the queue was a debug readout shown to everyone; it is gone (Tell Nate still packs the same facts) */
/* α1.5.2: item is the queue's own row (a file, or a link). every load has a number, so an answer that comes late,
   for a song that has already been passed over, says nothing (AV11: Next pressed twice reported a refusal while
   the right song played). play false: the song is put on and waits. */
let loadNo = 0,
  loadPlays = true;
async function trackLoad(src, item, play = true) {
  const no = ++loadNo,
    name = item.name;
  threadHold(false); // α1.5.2: a held Thread ends with the song it was held in (AV20)
  await ensureAudio();
  if (no !== loadNo) return;
  if (play && mic) micOff();
  if (play && tabbing) tabOff();
  if (!trackSrc) {
    /* α1.1: the song goes to the speakers and to the ear side by side. it used to go
       song > ear > speakers, so once a song had played, the mic or a shared tab was
       sent to the speakers too: a doubled tab, or the room fed back into itself. */
    try {
      trackSrc = actx.createMediaElementSource(audio);
      trackSrc.connect(analyser);
      trackSrc.connect(gain);
    } catch (e) {
      say('Could not wire the analyser: ' + e.message, 5000);
    }
  }
  if (objUrl && objUrl !== src) {
    URL.revokeObjectURL(objUrl);
    objUrl = null;
  }
  if (/^https?:/i.test(src)) audio.crossOrigin = 'anonymous';
  else audio.removeAttribute('crossorigin');
  if (play) arcReset(true);
  audio.src = src;
  loadPlays = play;
  /* α1.5.2: a name is only ever text. it was written into this line as page code, so a song whose file name held
     code ran it (AV5) */
  nowEl.textContent = 'Loaded: ' + name;
  track = !(mic || tabbing);
  item.bad = false;
  nowName(name);
  renderQueue(); // before the wait: while a slow link loads, every row already does what it says
  if (!play) {
    playBtn.innerHTML = icon('play') + ' Play';
    return;
  }
  try {
    await audio.play();
    if (no !== loadNo) return;
    playBtn.innerHTML = icon('pause') + ' Pause';
    showMeter(true);
  } catch (e) {
    if (no !== loadNo || e.name === 'AbortError') return;
    /* α1.3.1 fix (9 Oct 2026): a link that is not a song is refused too, and this line used to land on top
       of "Could not play that link...". when the song itself failed, that line is the one that stays. */
    if (!audio.error) say('Loaded but playback was refused: ' + e.name + '. Press Play.', 4000);
  }
}
/* α1.4: a file name becomes a song name: no extension, no underscores, "Artist - Title" split, and the words
   uploads tack on (Official Audio, Visualizer, 128k) left off. what the file is called is not touched. */
function cleanName(n) {
  let t = String(n || '')
    .replace(/\.[a-z0-9]{2,4}$/i, '')
    .replace(/_/g, ' ');
  t = t.replace(/\(?\b(official\s+(audio|video|visualizer|lyric video|music video)|lyrics?|visualizer|\d{2,3}k)\b\)?/gi, ' ');
  t = t
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s-]+$/, '');
  const m = t.match(/^(.+?)\s+-\s+(.+)$/);
  return m ? { t: m[2].trim(), a: m[1].trim() } : { t: t || String(n || ''), a: '' };
}
// the name of what is playing: in the disc, and at the top of the queue on a phone
function nowName(name) {
  const nm = queue[qi] && queue[qi].name === name ? cleanName(name) : /^(Nothing|Live)/.test(name) ? { t: name, a: '' } : cleanName(name);
  document.getElementById('nowBar').textContent = nm.t;
  document.getElementById('nowBar').title = name;
  document.getElementById('nowBy').textContent = nm.a;
  document.getElementById('toolsNow').textContent = nm.t;
  document.getElementById('toolsNow').title = name;
}
/* α1.4: every song in the queue is a row: tap it to play it, x drops it, the grip drags it to a new place.
   the whole queue is there and scrolls. on a computer it curves away from the disc in an acute arc. */
const asText = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
function renderQueue() {
  const q = document.getElementById('queue');
  const held = q.contains(document.activeElement) ? document.activeElement : null; // the keyboard's place in the list
  const at = held && held.closest('.qrow') ? [+held.closest('.qrow').dataset.qi, held.classList[0]] : null;
  if (queue.length) q.setAttribute('role', 'list');
  else q.removeAttribute('role');
  if (!queue.length) {
    q.innerHTML = '<p class="qempty">Queue empty</p>';
    return;
  }
  q.innerHTML = queue
    .map((f, i) => {
      const nm = cleanName(f.name);
      /* α1.5.2: the song, its grip and its x are each reached with Tab and named for a screen reader (AV9). a row
         that could not be played says so. */
      const t = asText(nm.t),
        key = ' role="button" tabindex="0" ';
      return (
        '<div class="qrow' +
        (i === qi ? ' cur' : '') +
        (f.bad ? ' bad' : '') +
        '" data-qi="' +
        i +
        '" role="listitem" title="' +
        asText(f.name) +
        '">' +
        '<span class="qg"' +
        key +
        'aria-label="Move ' +
        t +
        ': arrow up or down">&#8942;&#8942;</span><span class="qn">' +
        (i + 1) +
        '</span>' +
        '<span class="qt"' +
        key +
        (i === qi ? 'aria-current="true"' : '') +
        '>' +
        t +
        (nm.a ? '<small>' + asText(nm.a) + '</small>' : '') +
        (f.bad ? '<small>could not be played</small>' : '') +
        '</span>' +
        '<span class="qx"' +
        key +
        'aria-label="Remove ' +
        t +
        ' from the queue">&#215;</span></div>'
      );
    })
    .join('');
  queueArc();
  const cur = q.querySelector('.qrow.cur');
  if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  if (at) queueFocus(at[0], at[1], true);
}
// puts the keyboard on a part of a row (qt the song, qg its grip, qx its x); still: the list stays where it is
function queueFocus(i, part, still) {
  const el = document.querySelector('.qrow[data-qi="' + clamp(i, 0, queue.length - 1) + '"] .' + part);
  if (el) el.focus({ preventScroll: !!still });
}
// the acute arc: each row slides right the further it is from the disc
function queueArc() {
  const q = document.getElementById('queue');
  if (!isDesk()) {
    q.querySelectorAll('.qrow').forEach((r) => (r.style.paddingLeft = ''));
    return;
  }
  const qr = q.getBoundingClientRect();
  q.querySelectorAll('.qrow').forEach((r) => {
    const rr = r.getBoundingClientRect();
    const d = clamp((qr.bottom - (rr.top + rr.height / 2)) / Math.max(1, qr.height), 0, 1);
    r.style.paddingLeft = Math.round(8 + (1 - d) * (1 - d) * 96) + 'px';
  });
}
// drops one song from the queue; the one playing keeps playing unless it was the one dropped
function queueDrop(i) {
  if (i < 0 || i >= queue.length) return;
  const was = i === qi,
    resting = audio.paused || !track;
  queue.splice(i, 1);
  if (!queue.length) {
    trackOff(false);
    return;
  }
  if (i < qi) qi--;
  if (was) {
    qi = Math.min(i, queue.length - 1);
    playIndex(qi, !resting); // α1.5.2: what was paused stays paused (AV17)
    return;
  }
  renderQueue();
}
// moves a song from one place in the queue to another; what is playing stays playing
function queueMove(from, to) {
  if (from === to || from < 0 || to < 0 || from >= queue.length || to >= queue.length) return;
  const playing = queue[qi];
  const [f] = queue.splice(from, 1);
  queue.splice(to, 0, f);
  qi = queue.indexOf(playing);
  renderQueue();
}
/* α1.5.2: what is in the queue: { name, file } for a song from the computer, { name, url } for a link. a link used to
   play beside the queue and was taken for the song the queue stood on (AV15); now it has its own row. */
const songRow = (file) => ({ name: file.name, file });
function playIndex(i, play = true) {
  if (!queue.length) return;
  qi = (i + queue.length) % queue.length;
  const it = queue[qi];
  if (objUrl) {
    URL.revokeObjectURL(objUrl);
    objUrl = null;
  }
  if (it.file) objUrl = URL.createObjectURL(it.file);
  trackLoad(it.file ? objUrl : it.url, it, play);
}
// the next row that can be played, dir 1 forward or -1 back, from where it stands (-1: there is none)
function nextGood(dir, round) {
  for (let k = 1; k <= queue.length; k++) {
    const i = qi + dir * k;
    if (!round && (i < 0 || i >= queue.length)) return -1;
    const j = (i + queue.length * 2) % queue.length;
    if (!queue[j].bad) return j;
  }
  return -1;
}
/* α1.5.2: the mic or a tab takes over: the song rests and the queue stays. it used to be emptied, without a word.
   returns true when there was a song to rest. */
function trackRest() {
  threadHold(false); // a Thread being held belongs to the song that was on
  loadNo++;
  audio.pause();
  playBtn.innerHTML = icon('play') + ' Play';
  if (track) nowEl.textContent = 'Resting: ' + queue[qi].name;
  track = false;
  return queue.length > 0;
}
function trackOff(silent) {
  threadHold(false);
  loadNo++;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  queue.length = 0;
  qi = -1;
  renderQueue();
  nowName('Nothing playing');
  track = false;
  playBtn.innerHTML = icon('play') + ' Play';
  nowEl.textContent = 'Nothing loaded';
  if (!mic) showMeter(false);
  targetI = chorus ? 1 : 0;
  if (!silent) say('Track unloaded.', 1600);
}
document.getElementById('file').addEventListener('change', (e) => {
  const fs = Array.from(e.target.files || []);
  if (!fs.length) return;
  const wasEmpty = !queue.length;
  for (const f of fs) queue.push(songRow(f));
  renderQueue();
  if (wasEmpty) playIndex(0);
  else say(fs.length + ' added to queue.', 1800);
  e.target.value = '';
});
document.getElementById('nextBtn').addEventListener('click', () => {
  const n = nextGood(1, true);
  if (n >= 0) playIndex(n);
});
document.getElementById('prevBtn').addEventListener('click', () => {
  if (!queue.length) return;
  if (audio.currentTime > 4) {
    audio.currentTime = 0;
  } else {
    const n = nextGood(-1, true);
    if (n >= 0) playIndex(n);
  }
});
const volEl = document.getElementById('vol'),
  volV = document.getElementById('volV');
volEl.addEventListener('input', () => {
  volV.textContent = volEl.value + '%';
  if (gain) gain.gain.value = parseInt(volEl.value) / 100;
  keepSet();
});
document.getElementById('loadUrl').addEventListener('click', () => {
  const u = document.getElementById('url').value.trim();
  if (!u) return;
  let name = u.split(/[?#]/)[0].split('/').pop() || u;
  try {
    name = decodeURIComponent(name);
  } catch {}
  // its own row, right after the song that is on, and it plays at once
  queue.splice(qi + 1, 0, { name, url: u });
  playIndex(qi + 1);
});
audio.addEventListener('error', () => {
  if (!track) {
    // it waits behind the mic or a tab: marked, and Play goes on to the next good one
    if (queue[qi]) queue[qi].bad = true;
    renderQueue();
    return;
  }
  /* α1.5.2: one song that cannot be played no longer stops the queue (AV4): its row is marked, the bubble names it,
     and the next one plays. a file and a link have their own words. */
  const it = queue[qi] || { name: '' },
    link = !!it.url;
  it.bad = true;
  const next = nextGood(1, repeat === 1);
  say(
    (link
      ? 'Could not play that link. It needs a direct link to an audio file; streaming and share pages do not work.'
      : 'Could not play "' + cleanName(it.name).t + '". The file is damaged, or it is not a song.') +
      (next >= 0 ? ' On to the next one.' : ''),
    6000,
  );
  if (next >= 0) {
    playIndex(next, loadPlays);
    return;
  }
  {
    track = false;
    loadNo++;
    audio.removeAttribute('src');
    /* α1.3.1 fix (9 Oct 2026): nothing is loaded, so nothing says "Loaded"; and Play keeps its drawn icon */
    playBtn.innerHTML = icon('play') + ' Play';
    nowEl.textContent = 'Nothing loaded';
    nowName('Nothing playing');
    renderQueue();
  }
});
audio.addEventListener('timeupdate', () => {});
audio.addEventListener('ended', () => {
  you.songs++;
  earn(8, 'song');
  if (repeat === 2) {
    audio.currentTime = 0;
    audio.play();
    return;
  }
  const n = nextGood(1, repeat === 1);
  if (n >= 0) {
    playIndex(n);
    return;
  }
  playBtn.innerHTML = icon('play') + ' Play';
});
