"""Everything keeps its time, not its frames (statute, frames 8). Does the motion take the same time at any frame rate? A hand-turned clock runs the same seconds at 30, 60, 120 and 144 frames a second."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
M = {}
def t(f): M[f.__name__] = f; return f
def listen(b, url, shape='bode', keep=None, **k):
    g = page(b, url, clock=True, size=k.pop('size', (640, 360)), keep=keep or {'ayvee.utopia': {'echo': 0, 'total': 0, 'level': 1, 'charges': 3}}, **k)
    g.evaluate("__run(0.2,60)"); g.evaluate("document.getElementById('mic').click()"); g.wait_for_timeout(900)
    if shape != 'bode': g.evaluate(f"document.querySelector('#shapes [data-shape={shape}]').click()")
    g.evaluate("window.__noGuard=true"); return g
WATER = """(fps)=>{const c=document.getElementById('echo'),W=c.width,H=c.height,g=c.getContext('2d');const k=document.createElement('canvas');k.width=W;k.height=H;const q=k.getContext('2d',{willReadFrequently:true});let n=0,lit=0,sum=0;
 const R=Math.min(innerWidth,innerHeight)*.26,y0=Math.round(H*.47+R*1.2),h=Math.min(H-y0,Math.round(R*.7)),x0=Math.round(W/2-R),w=Math.round(R*2);
 __run(3,fps,(i)=>{if(i%Math.round(fps/6))return;q.clearRect(0,0,W,H);q.drawImage(c,0,0);const d=q.getImageData(x0,y0,w,h).data;let s=0;for(let j=0;j<d.length;j+=4)s+=Math.max(d[j],d[j+1],d[j+2])*d[j+3]/255;s/=d.length/4;n++;sum+=s;if(s>1.5)lit++;});return {water_there_share:+(lit/n).toFixed(2),brightness:+(sum/n).toFixed(2)};}"""
@t
def water_120():
    """Pelvy's water (the reflection a beat late) on a slow song (75 bass hits a minute): 60 against 120 frames a second. The untouched app, Hingez on stage (light to draw)."""
    with rig() as (b, u):
        o = {}
        for fps in (60, 120):
            g = listen(b, u, 'hinge', size=(480, 360)); g.evaluate("window.__period=0.8"); g.evaluate(f"__run(5.5,{fps})"); o[f'{fps} frames a second'] = g.evaluate(WATER, fps); g.context.close()
        return verdict(o['60 frames a second']['water_there_share'] > 0.6 and o['120 frames a second']['water_there_share'] < 0.3, **o)
@t
def wren():
    """Wren: her trail, her fade and her Focus fireworks at 30, 60, 120 and 144."""
    with rig() as (b, u):
        o = {}
        for fps in (30, 60, 120, 144):
            g = listen(b, u + 'probe/index.html', 'cyn')
            g.evaluate("(()=>{window.__made={shards:0,cinders:0};for(const k of ['shards','cinders']){const a=__AVX.cyn[k];a.push=function(...x){window.__made[k]+=x.length;return Array.prototype.push.apply(this,x)}}})()")
            r = g.evaluate("""(fps)=>{__run(5,fps);const A=__AVX,c=A.cyn;const trail=c.trail.length/fps,wipe=Math.log(.1)/Math.log(1-A.hostFade)/fps;let speed=0,px=c.x,py=c.y,pz=c.z;__run(4,fps,()=>{speed+=Math.hypot(c.x-px,c.y-py,c.z-pz);px=c.x;py=c.y;pz=c.z});
              const m0={...window.__made};window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}));__run(1.0,fps);const blast=window.__made.shards-m0.shards;let peak=0;__run(4,fps,()=>{peak=Math.max(peak,c.shards.length+c.cinders.length+c.fly.length)});const st=c.storm&&c.storm[0]?c.storm[0].trail.length/fps:0;
              return {trail_s:+trail.toFixed(2),old_picture_gone_after_s:+wipe.toFixed(2),distance_4s:+speed.toFixed(2),shards_made_in_first_second_of_Focus:blast,most_sparks_at_once:peak,little_wrens_trail_s:+st.toFixed(3)}}""", fps)
            o[f'{fps} fps'] = r; g.context.close()
        a, z = o['60 fps'], o['120 fps']
        return verdict(z['trail_s'] < a['trail_s'] * 0.65, **o)
@t
def gali_hingez():
    """Gali and Hingez: fade, bubbles, fish and motes at 30, 60, 120."""
    with rig() as (b, u):
        o = {}
        for fps in (30, 60, 120):
            g = listen(b, u + 'probe/index.html', 'tyde')
            g.evaluate("(()=>{window.__made={foam:0,glints:0,fish:0};for(const k of ['foam','glints']){const a=__AVX.tyde[k];a.push=function(...x){window.__made[k]+=x.length;return Array.prototype.push.apply(this,x)}}})()")
            o[f'Gali {fps}'] = g.evaluate("""(fps)=>{__run(3,fps);const A=__AVX;const wipe=Math.log(.1)/Math.log(1-A.hostFade)/fps,m={...__made};__run(4,fps);const foam=(__made.foam-m.foam)/4,gl=(__made.glints-m.glints)/4;window.dispatchEvent(new KeyboardEvent('keydown',{key:'f'}));__run(3,fps);return {old_picture_gone_after_s:+wipe.toFixed(2),bubbles_a_second:+foam.toFixed(1),glints_a_second:+gl.toFixed(1),fish_3s_into_Focus:A.tyde.fish.length}}""", fps); g.context.close()
            g = listen(b, u + 'probe/index.html', 'hinge'); g.evaluate("__run(1,60)")
            g.evaluate("(()=>{window.__made={motes:0};const a=__AVX.HZ.motes;a.push=function(...x){window.__made.motes+=x.length;return Array.prototype.push.apply(this,x)}})()")
            o[f'Hingez {fps}'] = g.evaluate("""(fps)=>{__run(3,fps);const A=__AVX;const wipe=Math.log(.1)/Math.log(1-A.hostFade)/fps,m0=__made.motes;window.dispatchEvent(new KeyboardEvent('keydown',{key:'f'}));__run(3,fps);return {old_picture_gone_after_s:+wipe.toFixed(2),motes_made_in_3s_of_Focus:__made.motes-m0}}""", fps); g.context.close()
        return verdict(o['Gali 120']['old_picture_gone_after_s'] < o['Gali 60']['old_picture_gone_after_s'] * 0.65, **o)
@t
def bode_pelvy():
    """The controls: Bod-e's fade and ribbons (made time-true in 1.3.1) and Pelvy's bob at 30, 60, 120."""
    with rig() as (b, u):
        o = {}
        for fps in (30, 60, 120):
            g = listen(b, u + 'probe/index.html')
            o[f'{fps} fps'] = g.evaluate("""(fps)=>{__run(4,fps);const A=__AVX;const wipe=Math.log(.1)/Math.log(1-A.hostFade)/fps;let span=0;for(const p of A.P)span+=p.tl[p.tl.length-1][2]-p.tl[0][2];
             A.setCharges(2);const ys=[];A.PV.roamT=1e9;A.PV.roamX=100;A.PV.roamY=100;A.PV.lx=100;A.PV.ly=100;__run(1,fps);const real=A.PV.chase;__run(4,fps,()=>{A.PV.chase.length=0;A.PV.roamX=100;A.PV.roamY=100;ys.push(A.PV.ly)});return {old_picture_gone_after_s:+wipe.toFixed(2),ribbon_s:+(span/A.P.length).toFixed(3),pelvy_bob_px:+((Math.max(...ys)-Math.min(...ys))/2).toFixed(2)}}""", fps); g.context.close()
        return verdict(abs(o['120 fps']['old_picture_gone_after_s'] - o['60 fps']['old_picture_gone_after_s']) > 0.05 or o['120 fps']['pelvy_bob_px'] > 1.5 * o['60 fps']['pelvy_bob_px'], **o)
@t
def ears_rate():
    """The ears take a listen every 12 ms; on a busy machine they get fewer. The same 20 s of the same song at 80 and at 16 listens a second."""
    with rig() as (b, u):
        o = {}
        for step in (12, 25, 60):
            g = listen(b, u + 'probe/index.html', 'hinge'); g.evaluate(f"window.__earStep={step}")
            o[f'every {step} ms'] = g.evaluate("""()=>{const A=__AVX;__run(10,30);const n0=A.onsets.length?A.onsets[A.onsets.length-1]:0;let s=[0,0,0,0],n=0,kicks=0,last=n0;__run(10,30,()=>{for(let i=0;i<4;i++)s[i]+=A.band[i];n++;const z=A.onsets[A.onsets.length-1];if(z!==last){kicks++;last=z}});return {bass_hits_heard_of_20:kicks,bands:s.map(v=>+(v/n).toFixed(2)),intensity:+A.I.toFixed(2),pulse:A.pulse.map(v=>typeof v==='number'?+v.toFixed(2):v)}}"""); g.context.close()
        return verdict(o['every 60 ms']['bass_hits_heard_of_20'] < 15, **o)
SHOT = "()=>{const k=document.createElement('canvas');k.width=480;k.height=270;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(document.getElementById('c'),0,0,480,270);g.globalCompositeOperation='lighter';g.drawImage(document.getElementById('echo'),0,0,480,270);return Array.from(g.getImageData(0,0,480,270).data)}"

@t
def guard_notch():
    """The guard's steps: does each one lighten the picture it draws? (its old first step changed nothing and is gone)"""
    with rig() as (b, u):
        pics = []
        for q in range(4):
            g = page(b, u + 'probe/index.html', clock=True); pick(g, 'test one.wav'); g.wait_for_timeout(300)
            g.evaluate("(q)=>{__run(4,120,()=>{__AVX.GOV.q=q})}", q); one = g.evaluate(SHOT); g.evaluate("(q)=>{window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}));__run(1.2,120,()=>{__AVX.GOV.q=q})}", q); pics.append(one + g.evaluate(SHOT)); g.context.close()
        d = [round(sum(abs(x - y) for x, y in zip(pics[i], pics[i + 1])) / len(pics[i]), 3) for i in range(3)]
        return verdict(min(d) == 0, difference_each_step_makes=d)
def shots(g, fps, moments):
    out = []
    for s, key in moments:
        if key: g.evaluate("(k)=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}))", key)
        g.evaluate(f"__run({s},{fps})"); out.append(g.evaluate(SHOT))
    return out
LOOKS = [(3, None), (0.6, 's'), (1.5, None), (3, None)]
@t
def same_at_120():
    """His screen: the build before (AVOLD, an index.html) and this one, the same seconds at 120 frames a second, picture against picture."""
    old = os.environ.get('AVOLD')
    if not old: print('set AVOLD to the index.html of the build before'); return
    probe(old, 'old')
    with rig() as (b, u):
        o = {}
        for sh in ('bode', 'tyde', 'hinge', 'cyn'):
            two = []
            for which in ('old', 'probe'):
                g = listen(b, f'{u}{which}/index.html', sh); two.append(shots(g, 120, LOOKS)); g.context.close()
            o[sh] = [round(sum(abs(p - q) for p, q in zip(x, y)) / len(x), 3) for x, y in zip(*two)]
        return verdict(max(max(v) for v in o.values()) > 1.0, average_difference_of_255=o)
@t
def light_by_rate():
    """How bright each embodiment's picture is at 60 against 120, on the loud state and in a Focus: the same light on any screen."""
    with rig() as (b, u):
        o = {}; bad = False
        for sh in ('bode', 'tyde', 'hinge', 'cyn'):
            r = {}
            for fps in (60, 120):
                g = listen(b, u + 'probe/index.html', sh); r[fps] = [round(sum(p) / len(p) - 63.75, 2) for p in shots(g, fps, LOOKS)]; g.context.close()
            o[sh] = r; bad |= any(abs(x - y) > max(2.5, 0.25 * y) for x, y in zip(r[60], r[120]))
        return verdict(bad, brightness=o)
if __name__ == '__main__':
    for n in sys.argv[1:] or list(M):
        s = time.time(); print('##', n, '·', M[n].__doc__)
        try: M[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:600])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
