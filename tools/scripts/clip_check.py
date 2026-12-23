"""Clip, tested from the saved file: length, sound as long as picture, evenly spaced hits, picture on its 60-a-second grid."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
C = {}
def t(f): C[f.__name__] = f; return f
def facts(f, tag):
    m = media(f); h = hits(f); ft = frame_times(f); d = gaps(ft); m['beeps'] = len(h); m['first_beep'] = h[0] if h else None; gp = gaps(h)
    m['beep_gaps_min_max'] = [min(gp), max(gp)] if gp else None; m['longest_picture_hold_s'] = round(max(d), 3) if d else None
    grid = [abs(x * 60 - round(x * 60)) for x in ft]; m['pictures_off_the_grid'] = sum(1 for x in grid if x > 0.06); print('  ', tag, json.dumps(m)); return m
def clip(g, name, secs, during=None, stop=True):
    n = len(g.files); g.keyboard.press('c'); s = time.time()
    if during: during()
    while time.time() - s < secs: g.wait_for_timeout(100)
    if stop: g.keyboard.press('c')
    f = grab(g, n, 40, name); return f, time.time() - s
CH3 = {'ayvee.utopia': {'echo': 0, 'total': 0, 'level': 1, 'charges': 3}}
def simple(b, url, name, size=(1904, 901), secs=10):
    g = page(b, url, size=size, keep=CH3); pick(g, 'beeps.wav'); g.wait_for_timeout(1200)
    f, ran = clip(g, name, secs, lambda: (g.wait_for_timeout(secs * 400), g.keyboard.press('s'))); s = bub(g); m = facts(f, name); m['said'] = s; m['errs'] = g.errs; g.context.close(); return m
@t
def http():
    """10 s clip with a 3-stack Focus in it, from the site."""
    with rig() as (b, u): m = simple(b, u, 'clip_http.mp4'); return verdict(not ok(m, 10), **m)
@t
def file():
    """The same, the build opened from disk (file://), as he opens it."""
    with rig() as (b, u): m = simple(b, 'file://' + COPY + '/index.html', 'clip_file.mp4'); return verdict(not ok(m, 10), **m)
def ok(m, secs): return bool(m['wh'] == '1920x1080' and abs(m['dur'] - secs) < 1.2 and abs(m['audio_s'] - m['video_s']) < 0.35 and m['beep_gaps_min_max'] and m['beep_gaps_min_max'][0] > 0.485 and m['beep_gaps_min_max'][1] < 0.515)
@t
def paused_then_play():
    """Clip pressed while the song is paused, Play three seconds later: do the sound and the picture agree on when it starts?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'beeps.wav'); g.wait_for_timeout(900); g.click('#playTrack'); g.wait_for_timeout(600); T = {}
        def d(): g.wait_for_timeout(3000); T['play'] = g.evaluate("(performance.now())"); g.keyboard.press('Space')
        g.evaluate("window.__c0=0;{const o=VideoEncoder.prototype.encode;VideoEncoder.prototype.encode=function(f,x){if(!window.__c0)window.__c0=performance.now()-f.timestamp/1000;return o.call(this,f,x)}};0")
        f, ran = clip(g, 'clip_paused.mp4', 8, d); m = facts(f, 'paused'); want = (T['play'] - g.evaluate('__c0')) / 1000
        m['sound_should_start_near'] = round(want, 2); m['off_by_s'] = round((m['first_beep'] or 0) - want, 2)
        return verdict(abs(m['off_by_s']) > 0.7 or abs(m['audio_s'] - m['video_s']) > 0.6, **m)
@t
def before_any_song():
    """Clip pressed on a fresh page, then a song is added three seconds in: is the song in the clip, and at its own time?"""
    with rig() as (b, u):
        g = page(b, u); T = {}
        g.evaluate("window.__c0=0;{const o=VideoEncoder.prototype.encode;VideoEncoder.prototype.encode=function(f,x){if(!window.__c0)window.__c0=performance.now()-f.timestamp/1000;return o.call(this,f,x)}};0")
        def d(): g.wait_for_timeout(3000); T['p'] = g.evaluate('performance.now()'); pick(g, 'beeps.wav')
        f, ran = clip(g, 'clip_before.mp4', 8, d); s = bub(g); m = facts(f, 'before'); m['said'] = s; want = (T['p'] - g.evaluate('__c0')) / 1000
        m['song_added_at'] = round(want, 2); m['off_by_s'] = round((m['first_beep'] or 0) - want, 2)
        return verdict('audio' not in m or abs(m['off_by_s']) > 0.7, **m)
@t
def no_song_at_all():
    """A clip with nothing playing from start to end: a file that opens, with a silent sound track."""
    with rig() as (b, u):
        g = page(b, u); f, ran = clip(g, 'clip_silent.mp4', 4); m = media(f) if f else {}; return verdict(not f or abs(m.get('dur', 0) - 4) > 1.2, said=bub(g), errs=g.errs, **m)
@t
def after_mic():
    """The mic was used and put off, no song: clip, then a song is added three seconds in."""
    with rig() as (b, u):
        g = page(b, u); g.click('#mic'); g.wait_for_timeout(900); g.click('#mic'); g.wait_for_timeout(400); T = {}
        g.evaluate("window.__c0=0;{const o=VideoEncoder.prototype.encode;VideoEncoder.prototype.encode=function(f,x){if(!window.__c0)window.__c0=performance.now()-f.timestamp/1000;return o.call(this,f,x)}};0")
        def d(): g.wait_for_timeout(3000); T['p'] = g.evaluate('performance.now()'); pick(g, 'beeps.wav')
        f, ran = clip(g, 'clip_after_mic.mp4', 8, d); m = facts(f, 'after mic'); want = (T['p'] - g.evaluate('__c0')) / 1000; m['song_added_at'] = round(want, 2); m['off_by_s'] = round((m['first_beep'] or 0) - want, 2)
        return verdict('audio' in m and (abs(m['off_by_s']) > 0.7 or m['video_s'] - m['audio_s'] > 0.7), **m)
@t
def song_changes():
    """The song changes to one at another sample rate in the middle of a clip."""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'beeps.wav', 'beeps44.wav'); g.wait_for_timeout(900)
        f, ran = clip(g, 'clip_two_songs.mp4', 8, lambda: (g.wait_for_timeout(3000), g.click('#nextBtn'))); m = facts(f, 'two songs'); m['errs'] = g.errs
        return verdict(abs(m['audio_s'] - m['video_s']) > 0.6, **m)
@t
def freeze_mid():
    """Freeze pressed during a clip, Unfreeze two seconds later."""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'beeps.wav'); g.wait_for_timeout(900)
        f, ran = clip(g, 'clip_freeze.mp4', 8, lambda: (g.wait_for_timeout(2500), g.click('#pause'), g.wait_for_timeout(2000), g.click('#pause'))); m = facts(f, 'freeze')
        h = page(b, u); pick(h, 'beeps.wav'); h.wait_for_timeout(900); f, ran = clip(h, 'clip_freeze_stop.mp4', 6, lambda: (h.wait_for_timeout(2500), h.click('#pause'))); k = facts(f, 'frozen at the end')
        return verdict(abs(k['audio_s'] - k['video_s']) > 1, unfrozen=m, stopped_while_frozen=k)
@t
def old_recorder():
    """A browser without the video encoder: the old recorder takes over."""
    with rig() as (b, u):
        g = page(b, u, init='delete window.VideoEncoder;'); pick(g, 'beeps.wav'); g.wait_for_timeout(900); f, ran = clip(g, 'clip_old.bin', 7); s = bub(g); n = g.files[0].suggested_filename; m = facts(f, 'old recorder'); 
        h = page(b, u, init='delete window.VideoEncoder;delete window.MediaRecorder;'); h.keyboard.press('c'); h.wait_for_timeout(500)
        return verdict(not (m.get('audio') and m['frames'] > 5), said=s, file=n, neither_says=bub(h), errs=g.errs + h.errs, **m)
@t
def button_twice():
    """C pressed twice at once, resize in the middle, embodiment changed in the middle."""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'beeps.wav'); g.wait_for_timeout(900); g.evaluate("(()=>{for(let i=0;i<2;i++)window.dispatchEvent(new KeyboardEvent('keydown',{key:'c'}))})()"); f = grab(g, 0, 8, 'clip_double.mp4'); o = {'says': bub(g), 'double_press': media(f) if f else 'no file', 'button': g.inner_text('#clipBtn').strip()}
        g.wait_for_timeout(500)
        f, ran = clip(g, 'clip_resize.mp4', 6, lambda: (g.wait_for_timeout(1500), g.set_viewport_size({'width': 1200, 'height': 900}), g.wait_for_timeout(1500), g.click('#shapes [data-shape=cyn]'))); o['resized'] = facts(f, 'resized'); o['name'] = g.files[-1].suggested_filename; o['errs'] = g.errs
        return verdict(o['button'] != 'Clip' or bool(g.errs), **o)
@t
def tab_sound():
    """A clip with (a stand-in for) a shared tab: its sound is in it, once, evenly."""
    from found_check import FAKE_TAB
    beep = FAKE_TAB.replace("o.frequency.value=110;", "o.frequency.value=1000;const B=C.createBuffer(1,C.sampleRate/2,C.sampleRate),bd=B.getChannelData(0);for(let i=0;i<C.sampleRate*.03;i++)bd[i]=.9*Math.sin(2*Math.PI*1000*i/C.sampleRate);const q=C.createBufferSource();q.buffer=B;q.loop=true;q.start();").replace("o.connect(g);", "q.connect(g);")
    with rig() as (b, u):
        g = page(b, u, init=beep); g.click('#tab'); g.wait_for_timeout(1200); f, ran = clip(g, 'clip_tab.mp4', 7); s = bub(g); m = facts(f, 'tab'); m['said'] = s; return verdict(not ok(m, 7), **m)
@t
def in_step():
    """Picture against sound inside the saved clip: a white corner is painted at the very moment the song beeps; both are read back from the file."""
    with rig() as (b, u):
        o = {}
        for run in range(3):
            g = page(b, u, size=(1200, 700), init="""{const V=window.VideoFrame;window.VideoFrame=class extends V{constructor(src,o){if(src instanceof HTMLCanvasElement){const a=__t.audios[0],on=(a.currentTime%2)<0.1;const x=src.getContext('2d');x.save();x.globalCompositeOperation='source-over';x.fillStyle=on?'#fff':'#000';x.fillRect(0,0,120,120);x.restore();}super(src,o)}}}""")
            pick(g, 'beep2s.wav'); g.wait_for_timeout(900 + run * 350); f, ran = clip(g, f'clip_step{run}.mp4', 8.5)
            r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'crop=100:100:0:0,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True).stdout
            tm = [float(x) for x in re.findall(r'pts_time:([\d.]+)', r)]; y = [float(x) for x in re.findall(r'YAVG=([\d.]+)', r)]; on = [tm[i] for i in range(1, len(y)) if y[i] > 120 and y[i - 1] <= 120]; bp = hits(f)
            pairs = [x for x in (round(min((v - h for v in on), key=abs), 3) for h in bp if on) if abs(x) < 0.9]; m = media(f); step = m['video_s'] / m['frames']
            o[f'run {run + 1}'] = {'picture_minus_sound_s': pairs, 'a_frame_here_lasts_s': round(step, 3), 'white_at': [round(x, 2) for x in on], 'beep_at': bp}; print('  ', o[f'run {run + 1}'], flush=True); g.context.close()
        al = [p for v in o.values() for p in v['picture_minus_sound_s']]; mid = sorted(al)[len(al) // 2] if al else None
        return verdict(mid is not None and abs(mid) > 0.2, middle_value_s=mid, **o)
if __name__ == '__main__':
    for n in sys.argv[1:] or list(C):
        s = time.time(); print('##', n, '·', C[n].__doc__)
        try: C[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:600])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
