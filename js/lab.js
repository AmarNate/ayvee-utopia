/* ======================================================================
   AY-VEE · THE LAB
   measuring, not watching

   CONTENTS
     · Record: parts, steps, the saved file
     · Mark
   ====================================================================== */

/* α1.5.2: a record is made of parts. each part is one unbroken stretch of one song: its name, where it starts, and
   its steps. moving the song, or the next song starting, begins a new part; before, everything after a jump back was
   dropped until the song passed the old time again (AV12: 17 steps for 4.5 s of listening). */
function recPart() {
  const st = songTime(),
    p = {
      t0: +st.toFixed(3),
      name: songOn() ? songOn().name : mic ? 'mic' : tabbing ? 'tab' : rec.src,
      low: [],
      synth: [],
      voice: [],
      highs: [],
      onsets: [],
      markers: [],
    };
  if (rec.parts.length && !rec.low.length && !rec.markers.length) rec.parts.pop(); // a stretch with nothing in it
  rec.parts.push(p);
  Object.assign(rec, {
    next: st,
    song: songOn(),
    moved: false,
    low: p.low,
    synth: p.synth,
    voice: p.voice,
    highs: p.highs,
    onsets: p.onsets,
    markers: p.markers,
  });
}
audio.addEventListener('seeking', () => rec && (rec.moved = true));
// while recording: writes the four layers to the record, ten times a second of song time
function recStep() {
  if (!rec) return;
  if (audio.seeking) return void (rec.moved = true); // between two places in the song there is nothing to hear
  const st = songTime();
  if (rec.moved || rec.song !== songOn() || st < rec.next - rec.step * 2) recPart();
  while (st >= rec.next - 1e-6) {
    rec.low.push(+lvl[0].toFixed(3));
    rec.synth.push(+lvl[1].toFixed(3));
    rec.voice.push(+lvl[2].toFixed(3));
    rec.highs.push(+lvl[3].toFixed(3));
    rec.next += rec.step;
  }
}

const recBtn = document.getElementById('recBtn'),
  markBtn = document.getElementById('markBtn');
function recStart() {
  const listening = mic || tabbing || (track && !audio.paused);
  if (!listening) {
    say('Play something first, then Record.', 2200);
    return;
  }
  const src = track && audio.src ? 'track' : mic ? 'mic' : 'tab';
  rec = { step: 0.1, src: src, parts: [] };
  recPart();
  recBtn.textContent = 'Stop rec';
  recBtn.classList.add('live');
  say('Recording what it hears. M drops a mark. Press Record again to save.', 2600);
}
function recStop() {
  if (!rec) return;
  const r = rec;
  r.parts = r.parts.filter((q, i) => !i || q.low.length || q.markers.length);
  const one = r.parts[0],
    sum = (k) => r.parts.reduce((s, q) => s + q[k].length, 0);
  rec = null;
  recBtn.textContent = 'Record';
  recBtn.classList.remove('live');
  const out = {
    app: 'Ay-Vee Utopia ' + AV.version,
    source: r.src,
    name: one.name,
    t0: one.t0,
    step: r.step,
    n: sum('low'),
    // one stretch: written as it always was. more than one: each part has its own name, start and steps
    ...(r.parts.length > 1
      ? {
          parts: r.parts.map((q) => ({
            name: q.name,
            t0: q.t0,
            n: q.low.length,
            low: q.low,
            synth: q.synth,
            voice: q.voice,
            highs: q.highs,
            onsets: q.onsets,
            markers: q.markers,
          })),
        }
      : { low: one.low, synth: one.synth, voice: one.voice, highs: one.highs, onsets: one.onsets, markers: one.markers }),
    pulse:
      pulsePeriod > 0
        ? {
            period: +pulsePeriod.toFixed(3),
            per_min: Math.round(pulsePerMin),
            read: pulseRead,
            bpm: Math.round(pulseBpm),
          }
        : null,
  };
  const blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u;
  a.download =
    'ayvee-hears-' +
    String(one.name)
      .replace(/[^\w.-]+/g, '_')
      .slice(0, 40) +
    '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  say(
    'Saved: ' +
      sum('low') +
      ' steps, ' +
      sum('onsets') +
      ' bass onsets, ' +
      sum('markers') +
      ' marks' +
      (r.parts.length > 1 ? ', in ' + r.parts.length + ' parts' : '') +
      '.',
    3200,
  );
}
function mark() {
  if (!rec) {
    say('Record first, then Mark.', 1800);
    return;
  }
  rec.markers.push(+songTime().toFixed(3));
  say('mark ' + rec.parts.reduce((s, q) => s + q.markers.length, 0) + ' at ' + songTime().toFixed(2) + 's', 900);
}
recBtn.addEventListener('click', () => {
  rec ? recStop() : recStart();
});
markBtn.addEventListener('click', mark);
