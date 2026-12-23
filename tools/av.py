"""What the Python checks share: serves the build (and the probe copy of it) and opens Chrome on it.
   AVBUILD_DIR checks another folder than the repo itself. The probe is made fresh each time (see probe())."""
import http.server, threading, functools, os, sys, json, subprocess, time, re, urllib.parse, wave, struct, math, contextlib, shutil
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
COPY = os.path.abspath(os.environ.get('AVBUILD_DIR', os.path.join(HERE, '..')))
SONGS = os.environ.get('AVSONGS', os.path.join(HERE, 'songs')); EV = os.path.join(HERE, 'out')
os.makedirs(EV + '/files', exist_ok=True)
IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
def song(n): return SONGS + '/' + n
# the probe: the build with one line added where it starts that lets a check read what is inside (positions, lengths, counts).
# nothing else in it is changed, and it is never shipped.
INSIDE = '''window.__AVX={P,PV,HZ,cyn,tyde,TH,GOV,onsets,band,get hostFade(){return hostFade},get I(){return I},get pulse(){return [pulsePeriod,pulsePerMin,pulseRead]},
 get immersed(){return immersed},get MO(){return MO},get clk(){return clk},get queue(){return queue},setCharges:(n)=>{you.charges=n;echoUI()}};
'''
def probe(src=None, name='probe'):
    src = src or COPY + '/index.html'; here = os.path.dirname(os.path.abspath(src)); to = f'{EV}/{name}'
    shutil.rmtree(to, ignore_errors=True); os.makedirs(to)
    if os.path.isdir(here + '/js'):  # in files (since α1.5.2a): the line goes into the last one, start.js
        for d in ('js', 'css'): shutil.copytree(f'{here}/{d}', f'{to}/{d}')
        shutil.copy(src, to + '/index.html'); f, end = to + '/js/start.js', 'requestAnimationFrame(frame);\n'
    else:  # one file (α1.5.2 and before)
        f, end = to + '/index.html', '  requestAnimationFrame(frame);\n  earsStart();\n})();'
    t = open(src if f.endswith('.html') else f, encoding='utf-8').read()
    assert t.count(end) == 1, 'the end of the script moved: fix probe()'
    open(f, 'w', encoding='utf-8').write(t.replace(end, INSIDE + end))
class H(http.server.SimpleHTTPRequestHandler):
    root = COPY
    def translate_path(self, p):
        p = urllib.parse.unquote(p.split('?')[0]).lstrip('/')
        m = re.match(r'(probe|old)/(.*)', p)
        if m: return EV + '/' + m[1] + '/' + (m[2] or 'index.html')
        s = SONGS + '/' + p
        return s if p and os.path.isfile(s) else COPY + '/' + (p or 'index.html')
    def do_GET(self):
        if 'slow' in self.path.partition('?')[2]: time.sleep(3)  # a slow link
        super().do_GET()
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (ConnectionResetError, BrokenPipeError): pass
class S(http.server.ThreadingHTTPServer):
    allow_reuse_address = True; daemon_threads = True
    def handle_error(self, *a): pass
@contextlib.contextmanager
def rig(port=int(os.environ.get('AVPORT', 8101)), args=()):
    probe()
    srv = S(('127.0.0.1', port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', *args])
        try: yield b, f'http://127.0.0.1:{port}/'
        finally:
            with contextlib.suppress(Exception): b.close()
            srv.shutdown(); srv.server_close()
WRAP = """window.__t={audios:[],gains:[],ctx:0};{const A=window.Audio;window.Audio=function(...a){const e=new A(...a);window.__t.audios.push(e);return e;};
const G=BaseAudioContext.prototype.createGain;BaseAudioContext.prototype.createGain=function(){const g=G.call(this);window.__t.gains.push(g);return g;};
const C=window.AudioContext;window.AudioContext=class extends C{constructor(...a){super(...a);window.__t.ctx++;window.__t.last=this;}};}"""
# a clock the test turns by hand: every frame, every listen of the ears and performance.now follow it
CLOCK = """window.__T=1000;performance.now=()=>window.__T;window.__raf=[];window.requestAnimationFrame=(f)=>{window.__raf.push(f);return window.__raf.length;};window.cancelAnimationFrame=()=>{};
window.__ears=[];{const SI=window.setInterval;window.setInterval=(f,ms,...a)=>ms===12?(window.__ears.push(f),1):SI(f,ms,...a);}
{let s=1234567;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}
window.__period=0.5;window.__loud=1;window.__earStep=12;window.__nextEar=0;
window.__sig=(hz)=>{const t=window.__T/1000,b=t%window.__period,L=window.__loud;if(hz<150)return L*(235*Math.exp(-5*b)+10);if(hz<650)return L*(120+60*Math.sin(t*2.1));if(hz<3200)return L*(95+70*Math.sin(t*3.3));if(hz<11000)return L*(50+45*Math.sin(t*9.7));return 4;};
AnalyserNode.prototype.getByteFrequencyData=function(a){const hz=this.context.sampleRate/this.fftSize;for(let i=0;i<a.length;i++)a[i]=Math.max(0,Math.min(255,window.__sig(i*hz)));};
AnalyserNode.prototype.getFloatFrequencyData=function(a){const hz=this.context.sampleRate/this.fftSize;for(let i=0;i<a.length;i++)a[i]=window.__sig(i*hz)/2.55-110;};
window.__run=(secs,fps,each)=>{const n=Math.round(secs*fps);for(let i=0;i<n;i++){const to=window.__T+1000/fps;while(window.__nextEar<=to){if(window.__nextEar>window.__T)window.__T=window.__nextEar;window.__ears.forEach(f=>f());window.__nextEar=window.__T+window.__earStep;}window.__T=to;const q=window.__raf;window.__raf=[];q.forEach(f=>f(window.__T));if(each)each(i);}};"""
def page(b, url, where='pc', size=None, dpr=None, first=False, home=False, keep=None, init='', clock=False, reduced=False, ua=None, wrap=True, perms=True, query=''):
    ph = where == 'phone'
    w, h = size or ((402, 874) if ph else (1904, 901))
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr or (3 if ph else 1), is_mobile=ph, has_touch=ph, accept_downloads=True, reduced_motion='reduce' if reduced else 'no-preference', **({'user_agent': ua or IPHONE} if ph or ua else {}))
    if perms and url.startswith('http'): c.grant_permissions(['microphone', 'clipboard-read', 'clipboard-write'])
    g = c.new_page(); g.errs = []; g.logs = []; g.reqs = []; g.files = []
    g.on('pageerror', lambda e: g.errs.append(str(e))); g.on('console', lambda m: g.logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    g.on('request', lambda r: g.reqs.append(r.url)); g.on('download', lambda d: g.files.append(d))
    ks = '' if first else "localStorage.setItem('ayvee.seen','1');"
    for k, v in (keep or {}).items(): ks += f'localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v, str) else json.dumps(v))});'
    g.add_init_script("if(!sessionStorage.getItem('__s')){sessionStorage.setItem('__s','1');" + ks + '}')
    if wrap: g.add_init_script(WRAP)
    if clock: g.add_init_script(CLOCK)
    if init: g.add_init_script(init)
    g.goto(url + query); g.wait_for_timeout(350)
    if not first and not home:
        g.evaluate("document.getElementById('avStart').click()"); g.wait_for_timeout(500)
    return g
def pick(g, *names): g.set_input_files('#file', [song(n) for n in names])
def bub(g): return g.evaluate("(()=>{const m=document.getElementById('msg');return m.style.display==='none'||getComputedStyle(m).display==='none'?'':m.textContent})()")
def audio(g): return g.evaluate("(()=>{const a=__t.audios[0];return {paused:a.paused,at:+a.currentTime.toFixed(2),src:!!a.getAttribute('src'),dur:a.duration||0}})()")
def names(g): return g.evaluate("[...document.querySelectorAll('#queue .qrow')].map(r=>r.title)")
def cur(g): return g.evaluate("(document.querySelector('#queue .qrow.cur')||{}).title||''")
def grab(g, i=0, wait=15, name=None):
    end = time.time() + wait
    while len(g.files) <= i and time.time() < end: g.wait_for_timeout(100)
    if len(g.files) <= i: return None
    d = g.files[i]; to = EV + '/files/' + (name or d.suggested_filename); d.save_as(to); return to
def media(f):
    j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True).stdout)
    o = {'size_mb': round(os.path.getsize(f) / 1e6, 2), 'dur': float(j['format'].get('duration', 0))}
    for s in j['streams']:
        t = s['codec_type']; o[t] = s['codec_name']; o[t + '_s'] = round(float(s.get('duration', 0) or 0), 2); o[t + '_start'] = round(float(s.get('start_time', 0) or 0), 3)
        if t == 'video': o['wh'] = f"{s['width']}x{s['height']}"; o['frames'] = int(s['nb_read_packets'])
    return o
def pcm(f, rate=8000):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', str(rate), '-f', 's16le', '-'], capture_output=True).stdout
    return struct.unpack('<%dh' % (len(r) // 2), r)
def hits(f, rate=8000, th=0.35):
    """when each beep starts, in seconds of the file's own sound track"""
    a = pcm(f, rate); out = []; last = -1
    if not a: return out
    pk = max(map(abs, a)) or 1; w = rate // 200
    for i in range(0, len(a) - w, w):
        if max(map(abs, a[i:i + w])) > th * pk and pk > 600:
            t = i / rate
            if t - last > 0.2: out.append(round(t, 3))
            last = t
    return out
def gaps(h): return [round(b - a, 3) for a, b in zip(h, h[1:])]
def frame_times(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout
    return sorted(float(x.strip(',')) for x in r.split() if x.strip(','))
def verdict(ok, **vals):
    print(('REPRODUCED ' if ok else 'NOT REPRODUCED ') + json.dumps(vals, ensure_ascii=False, default=str)); return ok
