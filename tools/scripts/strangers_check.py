"""The window, the keyboard, the screen reader, no network, flashing."""
import glob, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
G = {}
def t(f): G[f.__name__] = f; return f
LONG = 'Some Artist With A Very Long Name Indeed - A Song Title That Simply Refuses To End Because It Has So Much To Say (Official Visualizer) 320k.wav'
def many(g, n=50, long=True):
    buf = open(song('short a.wav'), 'rb').read(); fs = [{'name': (LONG if long else 'test one.wav'), 'mimeType': 'audio/wav', 'buffer': open(song('test one.wav'), 'rb').read()}] + [{'name': f'Artist {i} - Song number {i}.wav', 'mimeType': 'audio/wav', 'buffer': buf} for i in range(2, n + 1)]
    g.set_input_files('#file', fs)
MEASURE = """()=>{const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();let o=1;for(let p=e;p&&p!==document;p=p.parentElement){const q=getComputedStyle(p);o*=+q.opacity;if(q.display==='none'||q.visibility==='hidden')return false}return o>.05&&r.width>1&&r.height>1&&!e.closest('#avHome')};
const nm=e=>(e.id?'#'+e.id:e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:e.tagName)+(e.textContent.trim()?' "'+e.textContent.trim().slice(0,14)+'"':'');
const ctl=[...document.querySelectorAll('#hud button,#hud input,#hud label.filebtn,.slideTab,#hudTab')].filter(vis).filter(e=>!(e.type==='file'));const cut=[],hid=[],small=[],over=[];
for(const e of ctl){const r=e.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)cut.push(nm(e)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));const x=r.left+r.width/2,y=r.top+r.height/2;if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&!e.closest('#queue')){const h=document.elementFromPoint(x,y);if(!(h&&(h===e||e.contains(h)||h.closest('label')===e)))hid.push(nm(e)+' under '+(h?nm(h):'nothing'))}
if(Math.min(r.width,r.height)<24)small.push(nm(e)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
for(let i=0;i<ctl.length;i++)for(let j=i+1;j<ctl.length;j++){if(ctl[i].contains(ctl[j])||ctl[j].contains(ctl[i])||ctl[i].closest('#queue')||ctl[j].closest('#queue'))continue;const a=ctl[i].getBoundingClientRect(),b=ctl[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)over.push(nm(ctl[i])+' x '+nm(ctl[j]))}
let min=99,who='';const sizes={};const w=document.createTreeWalker(document.getElementById('hud'),NodeFilter.SHOW_TEXT);const k=document.getElementById('hud').getBoundingClientRect().width/document.getElementById('hud').offsetWidth;while(w.nextNode()){const e=w.currentNode.parentElement;if(!w.currentNode.textContent.trim()||!vis(e))continue;const f=parseFloat(getComputedStyle(e).fontSize)*k;if(f<1)continue;if(f<min){min=f;who=nm(e)}sizes[f<8?'under 8':f<10?'8 to 10':f<12?'10 to 12':'12 up']=(sizes[f<8?'under 8':f<10?'8 to 10':f<12?'10 to 12':'12 up']||0)+1}
return {controls:ctl.length,cut,hidden:hid,overlap:over,under24px:small,smallest_text_px:+min.toFixed(1),smallest_is:who,text_sizes:sizes,page_scrolls:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight}}"""
@t
def windows():
    """The HUD at his windows, laptops, tablets and phones, with 50 songs and a very long name."""
    with rig() as (b, u):
        o = {}
        for w, h, ph, who in [(1904, 901, 0, 'his'), (1729, 927, 0, 'his 2'), (1536, 730, 0, 'laptop 125%'), (1366, 641, 0, 'small laptop'), (1024, 768, 0, 'tablet wide'), (820, 1180, 0, 'tablet tall'), (900, 700, 0, 'narrow window'), (2560, 1300, 0, 'big screen'), (402, 874, 1, 'his phone'), (402, 706, 1, 'his phone in Chrome'), (375, 553, 1, 'iPhone SE'), (874, 402, 1, 'his phone on its side')]:
            g = page(b, u, where='phone' if ph else 'pc', size=(w, h)); many(g); g.wait_for_timeout(1300); g.mouse.move(w / 2, h * .4) if not ph else None; g.wait_for_timeout(300)
            o[f'{w}x{h} {who}'] = r = g.evaluate(MEASURE); g.screenshot(path=f'{EV}/hud_{w}x{h}.png'); print('  ', f'{w}x{h} {who}', json.dumps(r, ensure_ascii=False), flush=True); g.context.close()
        return verdict(o['1366x641 small laptop']['smallest_text_px'] < 8, smallest_text={k: v['smallest_text_px'] for k, v in o.items()}, cut={k: v['cut'] for k, v in o.items() if v['cut']}, hidden={k: v['hidden'] for k, v in o.items() if v['hidden']}, overlap={k: v['overlap'] for k, v in o.items() if v['overlap']})
@t
def states():
    """Stills of every state at his window and on his phone."""
    with rig() as (b, u):
        o = {}
        for (w, h, ph) in ((1904, 901, 0), (402, 874, 1)):
            for st in ('layers', 'lab', 'hingez', 'numbers', 'guide', 'tell', 'help', 'tour', 'link', 'immersed', 'slid') + (('queue', 'ears') if ph else ()):
                g = page(b, u, where='phone' if ph else 'pc', size=(w, h)); pick(g, 'test one.wav', 'test two.wav', 'test three.wav'); g.wait_for_timeout(900)
                js = {'layers': 'layersBtn.click()', 'lab': 'labBtn.click()', 'hingez': "document.querySelector('#shapes [data-shape=hinge]').click()", 'numbers': 'numBtn.click()', 'guide': 'legendBtn.click()', 'tell': 'tellBtn.click()', 'help': "document.querySelector('[data-help=sens]').click()", 'tour': "legendBtn.click();document.querySelector('[data-tourgo]').click()", 'link': "document.getElementById('track').classList.add('open');linkBtn.click()", 'immersed': "window.dispatchEvent(new KeyboardEvent('keydown',{key:'i'}))", 'slid': "document.querySelectorAll('.slideBtn').forEach(b=>b.click())", 'queue': 'trackBtn.click()', 'ears': 'moreBtn.click()'}[st]
                g.evaluate('(()=>{' + js + '})()'); g.wait_for_timeout(1000 if st != 'hingez' else 1400); r = g.evaluate(MEASURE); o[f"{'phone' if ph else 'pc'} {st}"] = {k: r[k] for k in ('cut', 'hidden', 'overlap') if r[k]}; g.screenshot(path=f"{EV}/state_{'phone' if ph else 'pc'}_{st}.png"); g.context.close()
        for k, v in o.items(): print('  ', k, json.dumps(v, ensure_ascii=False))
        return verdict(False, states=len(o))
@t
def names_for_readers():
    """What a screen reader is told: controls with no name or a poor one; the queue, the seek and the messages."""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(900); g.evaluate("(()=>{layersBtn.click();document.getElementById('track').classList.add('linking')})()"); g.wait_for_timeout(700)
        cdp = g.context.new_cdp_session(g); ax = cdp.send('Accessibility.getFullAXTree')['nodes']; rows = []
        for n in ax:
            if n.get('ignored'): continue
            role = n['role']['value']; nm = n.get('name', {}).get('value', '')
            if role in ('button', 'slider', 'textbox', 'checkbox', 'link', 'searchbox', 'switch'): rows.append((role, nm, {p['name']: p['value'].get('value') for p in n.get('properties', [])}.get('focusable')))
        empty = [r for r in rows if not r[1].strip()]; mouse_only = [r for r in rows if not r[2] and r[1] != 'Focus']  # Focus is off until Pelvy holds a stack
        o = g.evaluate("({seek_focusable:miniSeek.tabIndex>=0,seek_role:miniSeek.getAttribute('role'),messages_announced:msgHeard.getAttribute('role')||'no',cards_are_dialogs:[...document.querySelectorAll('.overlay:not(#tut) .card')].map(e=>e.getAttribute('role')||'no').join(','),hud_tab:hudTab.tabIndex>=0?'focusable':'not focusable',lang:document.documentElement.lang,picked_state:document.querySelector('#shapes .on').getAttribute('aria-pressed')||'no'})")
        return verdict(bool(empty) or bool(mouse_only), no_name=empty, not_reachable_by_keyboard=mouse_only, total=len(rows), **o)
@t
def tab_walk():
    """Keyboard only on a computer: which controls does Tab reach, can a song be picked or sought, and is the focus visible?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(700); seen = []
        g.evaluate("document.body.focus()")
        for i in range(60):
            g.keyboard.press('Tab'); k = g.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return '';const s=getComputedStyle(e),f=getComputedStyle(e,'::before');return (e.id||e.dataset.shape||e.dataset.help||e.className||e.tagName)+'|'+(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0?'outline':'')+'|'+f.backgroundColor+f.backgroundImage.slice(0,20)})()")
            if k and k.split('|')[0] in [x.split('|')[0] for x in seen] and len(seen) > 20: break
            seen.append(k)
        # is the focus ring there: compare pixels of a focused and an unfocused control
        pics = {}
        for s in ('#mode', '#layersBtn', '#repeatBtn', '#vol', '#playTrack', '#clip1', '#shapes [data-shape=tyde]'):
            g.evaluate("document.activeElement.blur()"); g.mouse.move(950, 300); g.keyboard.press('Tab'); g.evaluate("document.activeElement.blur()")
            bx = g.query_selector(s).bounding_box(); cl = {'x': max(0, bx['x'] - 6), 'y': max(0, bx['y'] - 6), 'width': bx['width'] + 12, 'height': bx['height'] + 12}
            css = "(s)=>{const e=document.querySelector(s);const f=()=>{const a=getComputedStyle(e),b=getComputedStyle(e,'::before');return [a.color,a.filter,a.outline,a.boxShadow,a.transform,b.background,b.filter].join('~')};const x=f();e.focus({focusVisible:true});return [x!==f(),e.matches(':focus-visible')]}"
            pics[s] = g.evaluate(css, s)
        return verdict(not {'qt', 'qx', 'qg', 'miniSeek'} <= {s.split('|')[0] for s in seen} or not all(v[0] for v in pics.values()), reached=len(seen), order=[s.split('|')[0] for s in seen], focus_changes_the_look=pics)
@t
def network():
    """Outside requests in a full visit, offline use, and a reload with no network."""
    with rig() as (b, u):
        g = page(b, u, first=True); g.wait_for_timeout(2200); g.click('#avStart'); g.wait_for_timeout(500); pick(g, 'test one.wav'); g.wait_for_timeout(800); g.evaluate("(()=>{legendBtn.click();closeLegend.click();labBtn.click()})()"); g.context.set_offline(True); g.wait_for_timeout(500)
        g.click('#nextBtn'); g.wait_for_timeout(800); a = audio(g); out = [r for r in g.reqs if not r.startswith(('http://127.0.0.1', 'blob:', 'data:'))]
        try: g.reload(timeout=6000); re_ok = g.evaluate("!!window.AV")
        except Exception as e: re_ok = 'no: ' + str(e).split('\n')[0][:80]
        return verdict(bool(out), outside_requests=out, all_requests=sorted(set(g.reqs))[:12], plays_offline=a, reload_offline=re_ok, errs=g.errs, console=g.logs[:6], load_bytes=sum(os.path.getsize(p) for p in [COPY + '/index.html', *glob.glob(COPY + '/js/**/*.js', recursive=True), *glob.glob(COPY + '/css/*.css')]))
@t
def no_motion():
    """Reduced motion asked for: does the home stand still? (the stage: flashing)"""
    with rig() as (b, u):
        o = {}
        for red in (False, True):
            g = page(b, u, reduced=red, home=True); g.wait_for_timeout(2500); loop = g.evaluate("AVHome.running()"); g.click('#avStart'); g.wait_for_timeout(500); pick(g, 'bass.wav'); g.wait_for_timeout(3000)
            d = g.evaluate("""async()=>{const k=document.createElement('canvas');k.width=96;k.height=54;const q=k.getContext('2d',{willReadFrequently:true});const s=()=>{q.drawImage(document.getElementById('c'),0,0,96,54);return q.getImageData(0,0,96,54).data.slice()};let a=s(),t=0;for(let i=0;i<8;i++){await new Promise(r=>setTimeout(r,150));const b=s();let x=0;for(let j=0;j<a.length;j++)x+=Math.abs(a[j]-b[j]);t+=x/a.length;a=b}return +(t/8).toFixed(2)}""")
            o['reduced' if red else 'normal'] = {'home_loops': loop, 'stage_change_between_looks': d}; g.context.close()
        return verdict(o['reduced']['home_loops'], **o)
FLASH = """(secs)=>{const c=document.getElementById('c'),e=document.getElementById('echo'),k=document.createElement('canvas');k.width=32;k.height=18;const q=k.getContext('2d',{willReadFrequently:true});const N=32*18,L=[...Array(N)].map(()=>[]),mean=[];const dim=+getComputedStyle(c).opacity;const f=v=>{v*=dim/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
__run(secs,60,()=>{q.globalCompositeOperation='copy';q.drawImage(c,0,0,32,18);q.globalCompositeOperation='lighter';q.drawImage(e,0,0,32,18);const d=q.getImageData(0,0,32,18).data;let m=0;for(let i=0;i<N;i++){const y=.2126*f(d[i*4])+.7152*f(d[i*4+1])+.0722*f(d[i*4+2]);L[i].push(y);m+=y}mean.push(m/N)});
const flashes=a=>{let best=0,ext=a[0],dir=0,ev=[];for(let i=1;i<a.length;i++){if(dir>=0){if(a[i]>ext)ext=a[i];else if(ext-a[i]>=.1){ev.push(i);dir=-1;ext=a[i]}}if(dir<=0){if(a[i]<ext)ext=a[i];else if(a[i]-ext>=.1){ev.push(i);dir=1;ext=a[i]}}}for(let i=0;i<ev.length;i++){let n=0;for(let j=i;j<ev.length&&ev[j]-ev[i]<60;j++)n++;best=Math.max(best,n/2)}return best};
const per=L.map(flashes);return {whole_screen_flashes_a_second:flashes(mean),share_of_screen_flashing_over_3_a_second:+(per.filter(v=>v>3).length/N).toFixed(3),brightest_mean:+Math.max(...mean).toFixed(2)}}"""
@t
def flashing():
    """Photosensitive safety, a rough measure and not the official test: how much of the screen flashes more than three times a second, four hits a second, with Calm off and on."""
    with rig() as (b, u):
        from time_check import listen
        o = {}; worst = 0
        for sh in ('bode', 'tyde', 'hinge', 'cyn'):
            r = {}
            for calm in (False, True):
                g = listen(b, u, sh, size=(480, 270), reduced=calm); g.evaluate("window.__period=0.25"); g.evaluate("__run(3,60)"); loud = g.evaluate(FLASH, 5); g.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'s'}))"); foc = g.evaluate(FLASH, 6); g.context.close()
                r['calm' if calm else 'normal'] = [loud['share_of_screen_flashing_over_3_a_second'], foc['share_of_screen_flashing_over_3_a_second'], loud['whole_screen_flashes_a_second'], foc['whole_screen_flashes_a_second']]
            o[sh] = r; worst = max(worst, *r['calm'][:2]); print('  ', sh, json.dumps(r), flush=True)
        return verdict(any(r['calm'][i] > 0.1 and r['calm'][i] > 0.5 * r['normal'][i] for r in o.values() for i in (0, 1)), order='share loud, share Focus, whole screen loud, whole screen Focus', worst_share_in_calm=worst, **o)
@t
def monkey():
    """Ninety seconds of senseless use on the computer and on the phone: random keys, clicks, songs, resizes. Any page error?"""
    import random
    with rig() as (b, u):
        o = {}
        for ph in (0, 1):
            rnd = random.Random(7 + ph); g = page(b, u, where='phone' if ph else 'pc', keep={'ayvee.utopia': {'echo': 95, 'total': 0, 'level': 1, 'charges': 3}}); W, H = (402, 874) if ph else (1904, 901); pick(g, 'test one.wav', 'short a.wav', 'clipped.wav'); t0 = time.time(); n = 0; log = []
            while time.time() - t0 < 80:
                k = rnd.random(); n += 1
                try:
                    if k < .45: a = ('tap', rnd.randrange(W), rnd.randrange(H)); g.mouse.click(a[1], a[2])
                    elif k < .75: a = ('key', rnd.choice(list('fsidhrmt') + [' ', 'Escape', 'Tab', 'Enter', 'c'])); g.keyboard.press(a[1])
                    elif k < .82: a = ('songs',); pick(g, rnd.choice(['short b.wav', 'left.wav', 'corrupt.mp3', '8k.wav']))
                    elif k < .9: a = ('button', rnd.randrange(60)); g.evaluate("(i)=>{const b=[...document.querySelectorAll('#hud button')].filter(b=>!b.disabled&&b.offsetParent);const x=b[i%b.length];x&&x.click()}", a[1])
                    elif k < .93 and not ph: a = ('resize',); g.set_viewport_size({'width': rnd.choice([700, 1100, 1904]), 'height': rnd.choice([600, 901])})
                    else: a = ('drag', rnd.randrange(W), rnd.randrange(H)); g.mouse.move(a[1], a[2]); g.mouse.down(); g.mouse.move(rnd.randrange(W), rnd.randrange(H)); g.mouse.up()
                    log.append(a)
                except Exception as e: log.append(('gave up', str(e)[:60]))
                if g.errs: break
                g.wait_for_timeout(40)
            fin = g.evaluate("({frames:!!window.AV,echo:document.getElementById('echoV').textContent})"); o['phone' if ph else 'pc'] = {'actions': n, 'errors': g.errs[:2], 'last_actions': log[-6:] if g.errs else [], 'end': fin, 'console': g.logs[:3]}; print('  ', o['phone' if ph else 'pc'], flush=True); g.context.close()
        return verdict(any(v['errors'] for v in o.values()), **o)
if __name__ == '__main__':
    for n in sys.argv[1:] or list(G):
        s = time.time(); print('##', n, '·', G[n].__doc__)
        try: G[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:600])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
