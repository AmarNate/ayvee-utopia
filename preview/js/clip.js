/* ======================================================================
   AY-VEE · CLIP
   a video of the stage, with the song if one is playing

   CONTENTS
     · the picture: one frame into 1920 x 1080
     · the sound: which, and how it is read
     · the recorder: the graphics card's, or the browser's old one
     · starting, stopping, saving
   ====================================================================== */

/* ---- clip: a video of the stage, with the song if one is playing ---- */
/* α1.3.2 (22 Nov 2026): Clip, made strong. In α1.3.1 it copied the stage at the window's size into a
   browser recorder at 30 frames a second and 8 million bits a second, so 900 moving points broke into
   blocks ("splotchy") and a reel needed rescuing in an editor. Now:
     - every clip is 1920×1080 (always the standard size: easy to rescale anywhere); the
       stage is laid in to fill it, cropped evenly if the window is not 16:9, with Pelvy on top
     - up to 60 frames a second, 30 million bits a second
     - the video is made by the graphics card's own H.264 encoder (WebCodecs, hardware first) and the sound
       as AAC, put together into an MP4 by mp4-muxer (js/vendor/mp4-muxer.js)
     - where the browser cannot do that, the old recorder takes over, at the same size and strength
   The bubble says what was made. The sound rule is the same: a Tab clip carries the tab's sound, a song
   clip the song, a Mic clip stays silent. */
const CLIP = { w: 1920, h: 1080, fps: 60, bits: 30e6, max: 60000 };
let clipCopy = null; // the clip's own copy of a shared tab's sound: let go when the clip ends (AV7: it kept the tab shared)
let clipRec = null, // the old recorder, when it is the one recording
  clipEnc = null, // the encoder session, when the graphics card is recording
  clipStarting = false,
  clipStopAsked = false,
  clipDest = null,
  clipChunks = [],
  clipT = 0,
  clipCv = null,
  clipCx = null;
// lays this frame of the stage (and Pelvy over it) into the clip's 1920×1080, filled and centred
function clipFrame() {
  const k = Math.max(CLIP.w / W, CLIP.h / H),
    dw = W * k,
    dh = H * k,
    dx = (CLIP.w - dw) / 2,
    dy = (CLIP.h - dh) / 2;
  clipCx.globalCompositeOperation = 'copy';
  clipCx.drawImage(c, dx, dy, dw, dh);
  clipCx.globalCompositeOperation = 'lighter';
  clipCx.drawImage(ec, dx, dy, dw, dh);
  clipCx.globalCompositeOperation = 'source-over';
  if (calm) {
    // the page turns Calm's light down over the canvas (body.calm in the styles); the clip gets the same
    clipCx.fillStyle = 'rgba(0,0,0,0.4)';
    clipCx.fillRect(0, 0, CLIP.w, CLIP.h);
  }
  if (clipEnc) clipEnc.frame();
}
// the sound for a clip: the tab's, or the song's; none for the microphone
function clipAudioTrack() {
  if (tabbing && tabStream && tabStream.getAudioTracks().length) return (clipCopy = tabStream.getAudioTracks()[0].clone());
  if (actx && gain && !mic) {
    try {
      if (!clipDest) {
        clipDest = actx.createMediaStreamDestination();
        gain.connect(clipDest);
      }
      return clipDest.stream.getAudioTracks()[0] || null;
    } catch {}
  }
  return null;
}
/* the clip's sound: the first piece of it is read before anything is set up, so the encoder is asked for exactly
   the rate and channels that will arrive. AAC first (what every player and editor reads); where the browser has
   no AAC maker, Opus in the MP4. if neither takes this sound as it comes, it gives null and the old recorder
   records the clip instead, so a clip with a song never comes out silent. */
async function clipPickSound(track) {
  let acfg = null,
    reader = null,
    first = null;
  if (!window.AudioEncoder || !window.MediaStreamTrackProcessor) return null;
  // α1.5c: a deep queue (about ten seconds of pieces), so a long frame no longer makes the browser drop sound
  reader = new MediaStreamTrackProcessor({ track: track, maxBufferSize: 1000 }).readable.getReader();
  const r = await Promise.race([reader.read(), new Promise((ok) => setTimeout(() => ok(null), 1500))]);
  if (!r || r.done) {
    try {
      reader.cancel();
    } catch {}
    return null;
  }
  first = r.value;
  for (const cand of [
    { codec: 'mp4a.40.2', mux: 'aac', name: 'AAC sound' },
    { codec: 'opus', mux: 'opus', name: 'Opus sound (some players play it mute)' },
  ]) {
    const cfg = { codec: cand.codec, sampleRate: first.sampleRate, numberOfChannels: first.numberOfChannels, bitrate: 192000 };
    try {
      if ((await AudioEncoder.isConfigSupported(cfg)).supported) {
        acfg = Object.assign(cfg, { mux: cand.mux, name: cand.name });
        break;
      }
    } catch {}
  }
  if (!acfg) {
    first.close();
    try {
      reader.cancel();
    } catch {}
    return null;
  }
  return { acfg: acfg, reader: reader, first: first };
}
// the clip's sound encoder: AAC (or Opus) from the song or the tab, restamped onto the picture's clock
function clipSound(S, acfg, reader, first, muxer) {
  // the sound arrives with its own clock: it is restamped onto the picture's, from the moment it starts
  let firstIn = null,
    lastEnd = null;
  const startAt = performance.now() - S.t0;
  /* α1.5c: if a piece still goes missing, the hole is filled with silence of the same length, so the song never runs
     ahead of the picture (a short quiet gap instead of a scratch and a jump) */
  const fill = (v) => {
    // a hole is whole pieces gone: the gap is counted in pieces, so the clock's few milliseconds of jitter fill nothing
    const piece = (v.numberOfFrames / v.sampleRate) * 1e6,
      missing = lastEnd === null ? 0 : Math.round((v.timestamp - lastEnd) / piece);
    if (missing >= 1) {
      const frames = Math.min(missing * v.numberOfFrames, v.sampleRate * 5);
      const hush = new AudioData({
        format: 'f32-planar',
        sampleRate: v.sampleRate,
        numberOfFrames: frames,
        numberOfChannels: v.numberOfChannels,
        timestamp: Math.round(lastEnd),
        data: new Float32Array(frames * v.numberOfChannels),
      });
      if (S.aenc.state === 'configured' && !S.stopping) S.aenc.encode(hush);
      hush.close();
    }
    lastEnd = v.timestamp + (v.numberOfFrames / v.sampleRate) * 1e6;
  };
  S.aenc = new AudioEncoder({
    output: (chunk, meta) => {
      if (firstIn === null) firstIn = chunk.timestamp;
      const buf = new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      const ts = Math.round(startAt * 1000 + (chunk.timestamp - firstIn));
      muxer.addAudioChunk(new EncodedAudioChunk({ type: chunk.type, timestamp: ts, duration: chunk.duration, data: buf }), meta);
    },
    error: (e) => (S.err = e),
  });
  S.aenc.configure({ codec: acfg.codec, sampleRate: acfg.sampleRate, numberOfChannels: acfg.numberOfChannels, bitrate: acfg.bitrate });
  S.reader = reader;
  fill(first);
  S.aenc.encode(first);
  first.close();
  (async () => {
    for (;;) {
      let r;
      try {
        r = await S.reader.read();
      } catch {
        break;
      }
      if (r.done) break;
      fill(r.value);
      if (S.aenc.state === 'configured' && !S.stopping) S.aenc.encode(r.value);
      r.value.close();
    }
  })();
}
/* asks the browser once, a few seconds after the page opens, whether it can make the clip's H.264 (on the
   graphics card first). a clip then starts at once instead of waiting for the answer. gives the hardware
   setting that worked, or null when neither did. */
let clipEncoderAsk = null;
function clipEncoderReady() {
  if (clipEncoderAsk) return clipEncoderAsk;
  clipEncoderAsk = (async () => {
    if (!window.VideoEncoder) return null;
    const base = {
      codec: 'avc1.64002A',
      width: CLIP.w,
      height: CLIP.h,
      bitrate: CLIP.bits,
      framerate: CLIP.fps,
      latencyMode: 'quality',
      avc: { format: 'avc' },
    };
    for (const hw of ['prefer-hardware', 'no-preference']) {
      try {
        if ((await VideoEncoder.isConfigSupported(Object.assign({ hardwareAcceleration: hw }, base))).supported) return hw;
      } catch {}
    }
    return null;
  })();
  return clipEncoderAsk;
}
setTimeout(clipEncoderReady, 3000);
/* α1.5a (reported: scratches, and the sound running ahead, most at the beginning): the clip's
   sound was read on the page's own thread, the one that draws her. When a frame ran long (the clip starting, a hit,
   a Focus), the browser dropped the sound that piled up meanwhile and the encoder glued the rest together: a click
   at every seam, and the song running ahead of the picture (measured on the test machine: 243 holes in a 10 s clip,
   the sound 4.6 s long against 9.9 s of picture). The sound is now read on the audio thread (an AudioWorklet), which
   drops nothing, and every piece is stamped by its own sample count, so the sound is always as long as the song. */
const CLIP_TAP =
  "registerProcessor('clip-tap', class extends AudioWorkletProcessor {" +
  'process(ins) { const i = ins[0], l = i && i.length ? i[0].slice(0) : new Float32Array(128);' + // nothing playing is silence, and silence takes time
  'this.port.postMessage([l, i && i[1] ? i[1].slice(0) : l.slice(0)]); return true; } });';
const CLIP_PIECE = 1024; // frames per piece handed to the encoder
let clipTapModule = null;
// the clip's sound, read where it is made: the tab's, or the song's (null for the mic, or where the browser can't)
async function clipTap() {
  const src = tabbing && tabSrc ? tabSrc : actx && gain && !mic ? gain : null;
  if (!src || !actx.audioWorklet || !window.AudioEncoder || !window.AudioData) return null;
  /* α1.5c (found with a probe opened from the file on disk: "worklet module refused ... blob:null"): a page opened from disk
     has no origin of its own, so it refuses its own blob: address. The worker goes in as a data: address, which a page
     from disk and a page on the site both take; the blob: address stays as the second try. */
  if (!clipTapModule) {
    const data = 'data:text/javascript;charset=utf-8,' + encodeURIComponent(CLIP_TAP);
    const blob = () => URL.createObjectURL(new Blob([CLIP_TAP], { type: 'text/javascript' }));
    clipTapModule = actx.audioWorklet
      .addModule(data)
      .catch(() => actx.audioWorklet.addModule(blob()))
      .then(
        () => true,
        () => false,
      );
  }
  if (!(await clipTapModule)) return null;
  for (const cand of [
    { codec: 'mp4a.40.2', mux: 'aac', name: 'AAC sound' },
    { codec: 'opus', mux: 'opus', name: 'Opus sound (some players play it mute)' },
  ]) {
    const cfg = { codec: cand.codec, sampleRate: actx.sampleRate, numberOfChannels: 2, bitrate: 192000 };
    try {
      if ((await AudioEncoder.isConfigSupported(cfg)).supported) {
        const node = new AudioWorkletNode(actx, 'clip-tap', { channelCount: 2, channelCountMode: 'explicit' });
        const hush = actx.createGain();
        hush.gain.value = 0; // the tap has to be pulled by the speakers to run; it gives them silence
        return { acfg: Object.assign(cfg, { mux: cand.mux, name: cand.name }), node, hush, src };
      }
    } catch {}
  }
  return null;
}
// the tapped sound into the encoder: pieces of CLIP_PIECE frames, each stamped by how many frames came before it
function clipTapSound(S, tap, muxer) {
  const rate = tap.acfg.sampleRate,
    startAt = (performance.now() - S.t0) * 1000;
  const held = [];
  let frames = 0,
    n = 0;
  S.aenc = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: (e) => (S.err = e) });
  S.aenc.configure({ codec: tap.acfg.codec, sampleRate: rate, numberOfChannels: 2, bitrate: tap.acfg.bitrate });
  const send = (all) => {
    while (n >= CLIP_PIECE || (all && n > 0)) {
      const len = Math.min(n, CLIP_PIECE),
        data = new Float32Array(len * 2);
      let got = 0;
      while (got < len) {
        const [L, R] = held[0],
          take = Math.min(L.length, len - got);
        data.set(L.subarray(0, take), got);
        data.set(R.subarray(0, take), len + got);
        if (take === L.length) held.shift();
        else held[0] = [L.subarray(take), R.subarray(take)];
        got += take;
      }
      n -= len;
      const timestamp = Math.round(startAt + (frames * 1e6) / rate);
      const piece = new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: len, numberOfChannels: 2, timestamp, data });
      if (S.aenc.state === 'configured') S.aenc.encode(piece);
      piece.close();
      frames += len;
    }
  };
  tap.node.port.onmessage = (e) => {
    if (S.stopping) return;
    held.push(e.data);
    n += e.data[0].length;
    send(false);
  };
  tap.src.connect(tap.node);
  tap.node.connect(tap.hush);
  tap.hush.connect(actx.destination);
  S.untap = () => {
    tap.node.port.onmessage = null;
    try {
      tap.src.disconnect(tap.node);
      tap.node.disconnect();
      tap.hush.disconnect();
    } catch {}
    send(true);
  };
}
// the graphics card's way: H.264 + AAC into an MP4. gives null when the browser cannot, so the old way runs.
async function clipCodecs(track) {
  if (!window.VideoEncoder || !window.VideoFrame || !window.Mp4Muxer) return null;
  const vcfg = {
    codec: 'avc1.64002A',
    width: CLIP.w,
    height: CLIP.h,
    bitrate: CLIP.bits,
    framerate: CLIP.fps,
    hardwareAcceleration: 'prefer-hardware',
    latencyMode: 'quality',
    avc: { format: 'avc' },
  };
  const hw = await clipEncoderReady();
  if (hw === null) return null;
  vcfg.hardwareAcceleration = hw;
  let acfg = null,
    reader = null,
    first = null,
    tap = null;
  if (track) {
    tap = await clipTap();
    if (tap) acfg = tap.acfg;
    else {
      const got = await clipPickSound(track);
      if (!got) return null;
      ({ acfg, reader, first } = got);
    }
  }
  const muxer = new Mp4Muxer.Muxer({
    target: new Mp4Muxer.ArrayBufferTarget(),
    video: { codec: 'avc', width: CLIP.w, height: CLIP.h, frameRate: CLIP.fps },
    audio: acfg ? { codec: acfg.mux, sampleRate: acfg.sampleRate, numberOfChannels: acfg.numberOfChannels } : undefined,
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });
  const S = {
    muxer: muxer,
    t0: performance.now(),
    last: -1e9,
    n: 0,
    err: null,
    hw: vcfg.hardwareAcceleration,
    sound: acfg ? acfg.name : '',
  };
  S.venc = new VideoEncoder({
    output: (chunk, meta) => {
      // some builds of Chrome leave the colour space out; the MP4 needs one, so the standard HD one is named
      if (meta && meta.decoderConfig && !meta.decoderConfig.colorSpace)
        meta.decoderConfig.colorSpace = { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false };
      muxer.addVideoChunk(chunk, meta, chunk.timestamp, chunk.duration == null ? Math.round(1e6 / CLIP.fps) : chunk.duration);
    },
    error: (e) => (S.err = e),
  });
  S.venc.configure(vcfg);
  /* one picture into the encoder per slot of a fixed 60-a-second grid; skipped while the card is still busy.
     α1.5d (reported: a clip lags now and then): the old rule took a picture when 14.7 ms had passed since the last one,
     checked once per screen refresh. On his 144 Hz screen (a refresh every 6.9 ms) two refreshes came too early and
     the third too late, so it recorded about 48 a second and every 4th or 5th slot of the 60 came out empty (his
     22hrs clip: 1382 skipped frames in 170 s). Now each refresh is placed on its nearest slot of the grid, and a slot
     already filled waits: every slot is filled on any screen faster than 60 Hz, and every picture is stamped on the grid. */
  S.slot = 0;
  S.frame = () => {
    const now = performance.now(),
      k = Math.round(((now - S.t0) * CLIP.fps) / 1000);
    if (k < S.slot || S.venc.state !== 'configured' || S.venc.encodeQueueSize > 4) return;
    S.slot = k + 1;
    const f = new VideoFrame(clipCv, { timestamp: Math.round((k * 1e6) / CLIP.fps), duration: Math.round(1e6 / CLIP.fps) });
    S.venc.encode(f, { keyFrame: S.n++ % (CLIP.fps * 2) === 0 });
    f.close();
  };
  if (tap) clipTapSound(S, tap, muxer);
  else if (acfg) clipSound(S, acfg, reader, first, muxer);
  S.finish = () => clipFinish(S);
  return S;
}
// stops, empties both encoders and gives the finished MP4
async function clipFinish(S) {
  /* α1.5.2: the last picture is laid in once more where the clip stops, so a clip stopped while frozen holds it to
     the end (AV23: 2.8 s of picture under 5.8 s of sound) */
  const end = Math.round(((performance.now() - S.t0) * CLIP.fps) / 1000);
  if (S.n && end > S.slot && S.venc.state === 'configured') {
    const f = new VideoFrame(clipCv, { timestamp: Math.round((end * 1e6) / CLIP.fps), duration: Math.round(1e6 / CLIP.fps) });
    S.venc.encode(f, { keyFrame: false });
    f.close();
  }
  if (S.untap) S.untap();
  S.stopping = true;
  try {
    if (S.reader) await S.reader.cancel();
  } catch {}
  await S.venc.flush();
  if (S.aenc && S.aenc.state === 'configured') await S.aenc.flush();
  S.venc.close();
  if (S.aenc && S.aenc.state !== 'closed') S.aenc.close();
  S.muxer.finalize();
  return new Blob([S.muxer.target.buffer], { type: 'video/mp4' });
}
// Clip on or off: starts recording the stage (with the song), or stops and saves
async function clipToggle() {
  // pressed again while the encoder is still being set up: it stops as soon as it has started
  if (clipStarting) {
    clipStopAsked = true;
    return;
  }
  if (clipEnc) {
    clipStopCodecs();
    return;
  }
  if (clipRec) {
    clipRec.stop();
    return;
  }
  /* α1.3.1b (15 Nov 2026): a frozen stage draws nothing, so a clip of it would save an empty file */
  if (paused) {
    say('The stage is frozen, so a clip would come out empty. Unfreeze first.', 3000);
    return;
  }
  if (!window.VideoEncoder && !(c.captureStream && window.MediaRecorder)) {
    say('This browser cannot record the stage.', 2600);
    return;
  }
  /* α1.5.2: the sound engine is woken for every clip but the mic's, so a song that is put on halfway is in the clip too
     (a clip started before any song came out silent, and said so only when it was saved) */
  if (!mic) ensureAudio().catch(() => {});
  clipCv = document.createElement('canvas');
  clipCv.width = CLIP.w;
  clipCv.height = CLIP.h;
  clipCx = clipCv.getContext('2d');
  clipFrame();
  // the plate and the button answer at once; the encoder is set up behind them (it can take a moment)
  clipLive(true);
  say(
    'Recording the stage (up to ' +
      (clipLen === 1 ? 'a minute' : clipLen + ' minutes') +
      '). C or Stop clip to finish.' +
      (mic ? ' The mic is not in it: this one is silent.' : ''),
    mic ? 4200 : 2600,
  );
  closeSheets();
  const track = clipAudioTrack();
  clipStarting = true;
  clipStopAsked = false;
  let S = null;
  try {
    S = await clipCodecs(track);
  } catch {
    S = null;
  }
  clipStarting = false;
  if (S) clipEnc = S;
  else if (!clipStartRecorder(track)) {
    clipReset();
    return;
  }
  clipT = setTimeout(() => {
    if (clipEnc) clipStopCodecs();
    else if (clipRec) clipRec.stop();
  }, CLIP.max * clipLen);
  if (clipStopAsked) clipToggle();
}
// the red clip plate and the Clip button: recording (on) or resting (off)
function clipLive(on) {
  document.body.classList.toggle('clipping', on);
  const cb = document.getElementById('clipBtn');
  cb.classList.toggle('live', on);
  cb.innerHTML = on ? '<i class="rec-dot"></i> Stop clip' : '<i class="rec-dot"></i> Clip';
}
// the old way, for a browser without the encoder: the recorder, at the same size and strength
function clipStartRecorder(track) {
  if (!clipCv.captureStream || !window.MediaRecorder) {
    say('This browser cannot record the stage.', 2600);
    return false;
  }
  const tracks = [...clipCv.captureStream(CLIP.fps).getVideoTracks()];
  if (track) tracks.push(track);
  const types = [
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a',
    'video/mp4;codecs=avc1',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  const ty = types.find((q) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(q)) || '';
  try {
    clipRec = new MediaRecorder(new MediaStream(tracks), ty ? { mimeType: ty, videoBitsPerSecond: CLIP.bits } : {});
  } catch (e) {
    say('Could not start the clip: ' + e.message, 3000);
    return false;
  }
  clipChunks = [];
  clipRec.ondataavailable = (ev) => {
    if (ev.data && ev.data.size) clipChunks.push(ev.data);
  };
  /* α1.3.1 fix (8 Oct 2026): onstop is set first, the recording starts after it */
  clipRec.onstop = () => {
    const tp = clipRec.mimeType || ty || 'video/webm';
    const sound = /mp4a/.test(tp) ? 'AAC sound' : /opus/.test(tp) ? 'Opus sound' : 'sound';
    clipSaved(
      new Blob(clipChunks, { type: tp }),
      /mp4/.test(tp) ? 'mp4' : 'webm',
      (/mp4/.test(tp) ? 'MP4' : 'WebM') + ', ' + (track ? sound : 'no sound'),
    );
  };
  clipRec.start(500);
  return true;
}
// the graphics card's clip: stop, finish the file, save it
async function clipStopCodecs() {
  const S = clipEnc;
  clipEnc = null;
  clipStarting = true;
  let blob = null;
  try {
    blob = await S.finish();
  } catch (e) {
    say('The clip could not be finished: ' + e.message, 3200);
  }
  clipStarting = false;
  if (blob) clipSaved(blob, 'mp4', 'MP4, ' + (S.sound || 'no sound') + (S.hw === 'prefer-hardware' ? ', made on the graphics card' : ''));
  else clipReset();
}
// the clip has stopped: saves the video file and puts the button back
function clipSaved(blob, ext, what) {
  const nm = (songOn() ? songOn().name.replace(/\.[^.]+$/, '') : 'ayvee').replace(/[^\w.-]+/g, '_').slice(0, 40);
  const u = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = u;
  a.download = 'ayvee-' + shape + '-' + nm + '.' + ext;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 8000);
  clipReset();
  say('Clip saved: ' + what + ', 1920×1080.', 3000);
}
// the button and the plate back to resting
function clipReset() {
  if (clipCopy) clipCopy.stop();
  clipCopy = null;
  clipRec = null;
  clipCv = null;
  clipCx = null;
  clearTimeout(clipT);
  clipLive(false);
}
/* α1.3.1 fix (8 Oct 2026): the Clip button had nothing listening to it; only the C key started a clip */
document.getElementById('clipBtn').addEventListener('click', clipToggle);
