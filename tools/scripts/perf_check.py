"""Frames on the test machine (no graphics card): by embodiment, by state, by layer; and memory over a long run. Ratios matter here, not the numbers."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
P = {}
def t(f): P[f.__name__] = f; return f
CH3 = {'ayvee.utopia': {'echo': 0, 'total': 0, 'level': 1, 'charges': 3}}
WR = "{const o=window.requestAnimationFrame.bind(window);window.__fr=[];window.requestAnimationFrame=(f)=>o((n)=>{const a=performance.now();f(n);if(f.name==='frame')window.__fr.push([a,performance.now()-a])});}"
def meas(g, secs):
    return g.evaluate("""async(s)=>{__fr.length=0;await new Promise(r=>setTimeout(r,s*1000));const a=__fr.slice();let w=0;for(let i=1;i<a.length;i++)w=Math.max(w,a[i][0]-a[i-1][0]);const js=a.reduce((x,y)=>x+y[1],0)/a.length;return {fps:+((a.length-1)/((a[a.length-1][0]-a[0][0])/1000)).toFixed(1),worst_ms:Math.round(w),script_ms:+js.toFixed(1)}}""", secs)
def opn(b, u, shape, size=(1904, 901), guard=False, song_='bass.wav', chorus=True):
    g = page(b, u, size=size, keep=CH3, init=WR + ('' if guard else 'window.__noGuard=true;'))
    if shape != 'bode': g.evaluate(f"document.querySelector('#shapes [data-shape={shape}]').click()")
    if song_:
        pick(g, song_)
        if chorus: g.evaluate("(()=>{mode.click();mode.click()})()")
    g.wait_for_timeout(1800); return g
@t
def by_state():
    """Quiet, loud, and Focus with one, two and three stacks (first 1.5 s apart), each embodiment, 1904x901, guard off."""
    with rig() as (b, u):
        o = {}
        for sh in os.environ.get('SHAPES', 'bode,tyde,hinge,cyn').split(','):
            r = {}; g = opn(b, u, sh, song_=None); r['quiet'] = meas(g, 3); g.context.close()
            g = opn(b, u, sh); r['loud'] = meas(g, 4); g.context.close()
            for lv in (1, 3):
                g = opn(b, u, sh); g.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'%s'}))" % ('f' if lv == 1 else 's')); r[f'Focus{lv} first 1.5s'] = meas(g, 1.5); g.wait_for_timeout(1500); r[f'Focus{lv} the room'] = meas(g, 3); g.context.close()
            o[sh] = r; print('  ', sh, json.dumps(r), flush=True)
        return verdict(False, **o)
@t
def by_layer():
    """The loud state with one layer off at a time."""
    with rig() as (b, u):
        for sh in ('bode', 'tyde', 'hinge', 'cyn'):
            g = opn(b, u, sh); g.evaluate("layersBtn.click()"); g.wait_for_timeout(700); ks = g.evaluate("[...document.querySelectorAll('#layerList input')].map(i=>i.dataset.ly)"); g.evaluate("closeLayers.click()"); g.wait_for_timeout(600); base = meas(g, 2.5); r = {'all on': base}
            for k in ks:
                g.evaluate(f"document.querySelector('input[data-ly={k}]').click()"); g.wait_for_timeout(500); r['without ' + k] = meas(g, 2); g.evaluate(f"document.querySelector('input[data-ly={k}]').click()"); g.wait_for_timeout(200)
            g.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'h'}))"); g.wait_for_timeout(500); r['without the HUD'] = meas(g, 2)
            print('  ', sh, json.dumps(r), flush=True); g.context.close()
@t
def songs():
    """Loud, very quiet, wide swings, silence, one channel, clipping, 8 kHz: what it hears of each, and zero errors."""
    with rig() as (b, u):
        o = {}
        for s in ('bass.wav', 'quiet.wav', 'swings.wav', 'silence.wav', 'left.wav', 'clipped.wav', '8k.wav', 'long20.mp3'):
            g = page(b, u + 'probe/index.html', size=(1200, 700)); pick(g, s); g.wait_for_timeout(9000)
            o[s] = g.evaluate("""async()=>{const A=__AVX;const s=[0,0,0,0];let n=0,mi=9,ma=0;for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,150));for(let k=0;k<4;k++)s[k]+=A.band[k];mi=Math.min(mi,A.I);ma=Math.max(ma,A.I);n++}return {bands:s.map(v=>+(v/n).toFixed(2)),intensity:[+mi.toFixed(2),+ma.toFixed(2)],bass_hits:A.onsets.length,bad_number:[A.I,...A.band].some(v=>!isFinite(v)),time:document.getElementById('nowTime').textContent}}"""); o[s]['errs'] = g.errs; print('  ', s, json.dumps(o[s]), flush=True)
            if s == 'long20.mp3':
                g.evaluate("__t.audios[0].currentTime=1190"); g.wait_for_timeout(1500); print('   seek near the end', audio(g), g.inner_text('#nowTime'))
            g.context.close()
        return verdict(any(v['errs'] or v['bad_number'] for v in o.values()), checked=len(o))
@t
def memory():
    """Seven minutes of use: songs looping, embodiments changing, Focus, panels: memory, elements and listeners after cleaning up."""
    with rig() as (b, u):
        g = page(b, u, size=(1200, 700), query='?god'); pick(g, 'short a.wav', 'short b.wav', 'test one.wav'); g.evaluate("repeatBtn.click()"); cdp = g.context.new_cdp_session(g); cdp.send('Performance.enable'); rows = []; t0 = time.time(); k = 0; sh = ['bode', 'tyde', 'hinge', 'cyn']
        while time.time() - t0 < 425:
            g.evaluate(f"document.querySelector('#shapes [data-shape={sh[k % 4]}]').click()"); g.evaluate("(()=>{layersBtn.click();labBtn.click();closeLab.click();legendBtn.click();closeLegend.click();for(let i=0;i<5;i++)document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown',{clientX:300+i*100,clientY:300}))})()"); g.wait_for_timeout(1500); g.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}))"); g.wait_for_timeout(33500)
            cdp.send('HeapProfiler.collectGarbage'); m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}; rows.append([round(time.time() - t0), round(m['JSHeapUsedSize'] / 1e6, 1), int(m['Nodes']), int(m['JSEventListeners']), int(m.get('AudioHandlers', 0))]); print('   s, MB, elements, listeners, sound nodes', rows[-1], flush=True); k += 1
        return verdict(rows[-1][1] > rows[1][1] * 1.4 and rows[-1][1] - rows[-5][1] > 3, first=rows[0], last=rows[-1], errs=g.errs)
@t
def behind_home():
    """A returning visit: is the studio drawing behind the home while it waits?"""
    with rig() as (b, u):
        o = {}
        for first in (True, False):
            g = page(b, u, first=first, home=True, init=WR); g.wait_for_timeout(2500); a = meas(g, 3); o['first visit' if first else 'every later open'] = a; g.context.close()
        return verdict(o['every later open']['script_ms'] > 3 * o['first visit']['script_ms'], **o)
if __name__ == '__main__':
    for n in sys.argv[1:] or list(P):
        s = time.time(); print('##', n, '·', P[n].__doc__)
        try: P[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:600])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
