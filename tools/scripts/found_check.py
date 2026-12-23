"""Everything the health check of 22 Dec 2026 found, played again. NOT REPRODUCED is the pass. python3 found_check.py [name ...]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
R = {}
def t(f): R[f.__name__] = f; return f

@t
def mic_leak():
    """Mic pressed twice before the browser answers, then Mic off: is a microphone still open?"""
    with rig() as (b, u):
        g = page(b, u, init="""window.__mics=[];{const o=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async(c)=>{await new Promise(r=>setTimeout(r,250));const s=await o(c);window.__mics.push(...s.getTracks());return s;};}""")
        bx = g.query_selector('#mic').bounding_box(); g.mouse.dblclick(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2, delay=30); g.wait_for_timeout(1500)
        on = g.inner_text('#mic'); g.click('#mic'); g.wait_for_timeout(500)
        off = g.inner_text('#mic'); live = g.evaluate("__mics.filter(t=>t.readyState==='live').length")
        # the honest control: one press, one release
        h = page(b, u, init="""window.__mics=[];{const o=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async(c)=>{const s=await o(c);window.__mics.push(...s.getTracks());return s;};}""")
        h.click('#mic'); h.wait_for_timeout(1200); h.click('#mic'); h.wait_for_timeout(300)
        ctl = h.evaluate("__mics.filter(t=>t.readyState==='live').length")
        return verdict(off == 'Mic off' and live > 0 and ctl == 0, button_after=off, microphones_still_open=live, single_press_control=ctl, was=on)

FAKE_TAB = """window.__tab={clones:[]};navigator.mediaDevices.getDisplayMedia=async()=>{const C=window.__tabctx=new AudioContext();await C.resume();const o=C.createOscillator();o.frequency.value=110;const d=C.createMediaStreamDestination();const g=C.createGain();g.gain.value=.5;o.connect(g);g.connect(d);o.start();
const cv=document.createElement('canvas');cv.width=cv.height=16;cv.getContext('2d').fillRect(0,0,16,16);const v=cv.captureStream(5).getVideoTracks()[0];const at=d.stream.getAudioTracks()[0];window.__tab.at=at;const cl=at.clone.bind(at);at.clone=()=>{const c=cl();window.__tab.clones.push(c);return c;};const s=new MediaStream();s.addTrack(at);s.addTrack(v);return s;};"""
@t
def tab_clone():
    """A clip of a shared tab, then Tab off: does the app let go of the tab's sound?"""
    with rig() as (b, u):
        g = page(b, u, init=FAKE_TAB); g.click('#tab'); g.wait_for_timeout(900); on = g.inner_text('#tab')
        g.keyboard.press('c'); g.wait_for_timeout(3500); g.keyboard.press('c'); f = grab(g, 0, 25, 'tab_clip.mp4')
        g.click('#tab'); g.wait_for_timeout(500)
        r = g.evaluate("({button:document.getElementById('tab').textContent,own:__tab.at.readyState,copies:__tab.clones.map(c=>c.readyState)})")
        return verdict(r['button'] == 'Tab off' and 'live' in r['copies'], was=on, clip=media(f) if f else None, **r)

@t
def tab_ends():
    """The shared tab closes or he presses the browser's own Stop sharing: what does the app say, during a clip too?"""
    with rig() as (b, u):
        g = page(b, u, init=FAKE_TAB); g.click('#tab'); g.wait_for_timeout(4500)
        g.evaluate("(__tab.at.stop(),__tab.at.dispatchEvent(new Event('ended')))"); g.wait_for_timeout(400)
        r = {'button': g.inner_text('#tab'), 'meter': g.inner_text('#meterState'), 'bubble': bub(g), 'errs': g.errs}
        h = page(b, u, init=FAKE_TAB.replace("s.addTrack(at);", "")); h.click('#tab'); h.wait_for_timeout(700); r['no_sound_says'] = bub(h); r['no_sound_button'] = h.inner_text('#tab')
        k = page(b, u, init="navigator.mediaDevices.getDisplayMedia=async()=>{throw new DOMException('x','NotAllowedError')};navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('x','NotAllowedError')};")
        k.click('#tab'); k.wait_for_timeout(300); r['cancel_says'] = bub(k); k.click('#mic'); k.wait_for_timeout(300); r['mic_refused_says'] = bub(k); r['mic_button'] = k.inner_text('#mic'); r['errs2'] = h.errs + k.errs
        return verdict(r['button'] == 'Tab off' and r['bubble'] == '', **r)

@t
def space_checkbox():
    """Keyboard only: Tab to a Layers switch and press Space."""
    with rig() as (b, u):
        g = page(b, u); g.keyboard.press('d'); g.wait_for_timeout(700); g.focus('#layerList input[data-ly=swirl]')
        a = g.evaluate("document.querySelector('input[data-ly=swirl]').checked"); g.keyboard.press('Space'); g.wait_for_timeout(200)
        z = g.evaluate("document.querySelector('input[data-ly=swirl]').checked"); foc = g.evaluate("document.activeElement.tagName")
        said = bub(g)
        g.focus('#labBtn'); g.keyboard.press('Space'); g.wait_for_timeout(300); lab = g.evaluate("document.getElementById('lab').classList.contains('open')")
        g.focus('#labBtn'); g.keyboard.press('Enter'); g.wait_for_timeout(300); lab2 = g.evaluate("document.getElementById('lab').classList.contains('open')")
        return verdict(a == z and foc == 'BODY', switch_before=a, switch_after_space=z, focus_lost_to=foc, bubble=said, space_on_Lab_opens_it=lab, enter_on_Lab_opens_it=lab2)

@t
def bad_song_stops_queue():
    """Three files, the middle one broken: does the queue go on?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'short a.wav', 'corrupt.mp3', 'short b.wav'); g.wait_for_timeout(7500)
        r = {'after_7s': audio(g), 'marked': cur(g), 'bubble': bub(g), 'disc': g.inner_text('#nowBar')}
        return verdict(r['marked'] == 'corrupt.mp3' and r['after_7s']['at'] == 0, third_song_played=r['marked'] == 'short b.wav', errs=g.errs, **r)

@t
def play_after_bad():
    """Play pressed after a broken file: a page error and no word?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'corrupt.mp3'); g.wait_for_timeout(7200); o = []
        for _ in range(3): g.click('#playTrack'); g.wait_for_timeout(600); o.append([g.inner_text('#playTrack').strip(), bub(g), len(g.errs)])
        return verdict(len(g.errs) > 0 or all(not x[1] for x in o), three_presses_button_bubble_errors=o, page_errors=g.errs, disc=g.inner_text('#nowBar'))

@t
def bad_file_words():
    """What a stranger reads when a file cannot be played: text file, empty file, corrupt file."""
    with rig() as (b, u):
        o = {}
        for n in ('notes.txt', 'empty.mp3', 'corrupt.mp3'):
            g = page(b, u); pick(g, n); g.wait_for_timeout(900); o[n] = bub(g); g.context.close()
        ctl = page(b, u); have = ctl.evaluate("[...document.querySelectorAll('button,label')].map(e=>e.textContent.trim()).filter(x=>/pick an audio file/i.test(x)).length")
        return verdict(all('link' in v for v in o.values()) and have == 0, says=o, controls_called_Pick_an_audio_file=have)

@t
def drop_leaves():
    """A picture or a video dropped on the window: does the browser leave the app?"""
    import shutil
    shutil.copy(COPY + '/icons/icon-192.png', SONGS + '/picture.png')
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(900)
        before = g.evaluate("[location.href, document.querySelectorAll('#queue .qrow').length]")
        cdp = g.context.new_cdp_session(g); data = {'items': [], 'files': [SONGS + '/picture.png'], 'dragOperationsMask': 1}
        for k in ('dragEnter', 'dragOver', 'drop'): cdp.send('Input.dispatchDragEvent', {'type': k, 'x': 950, 'y': 400, 'data': data}); g.wait_for_timeout(200)
        g.wait_for_timeout(1500); pages = [q.url for q in g.context.pages]
        try: said = bub(g)
        except Exception as e: said = 'the page is gone: ' + str(e)[:60]
        prev = None
        h = page(b, u); prev = h.evaluate("(()=>{const d=new DataTransfer();d.items.add(new File(['x'],'a.png',{type:'image/png'}));const e=new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true});document.body.dispatchEvent(e);return e.defaultPrevented})()")
        left = pages[0] != before[0] or len(pages) > 1
        return verdict(left or (not prev), left_the_app=left, pages=pages, app_stopped_the_browser=prev, bubble=said, bubble_control=bub(h))

@t
def name_runs_code():
    """A song whose file name holds page code: does the page run it?"""
    with rig() as (b, u):
        g = page(b, u); buf = open(song('short a.wav'), 'rb').read()
        g.set_input_files('#file', [{'name': '<img src=x onerror="window.__ran=1">.wav', 'mimeType': 'audio/wav', 'buffer': buf}]); g.wait_for_timeout(900)
        ran = g.evaluate("window.__ran||0"); g.context.close()
        h = page(b, u); h.click('#linkBtn'); h.fill('#url', u + 'x?<img src=x onerror=window.__ran=2>'); h.click('#loadUrl'); h.wait_for_timeout(900)
        return verdict(ran == 1, code_in_a_file_name_ran=bool(ran), code_in_a_link_ran=bool(h.evaluate("window.__ran||0")))

@t
def home_fit():
    """First visit at common window sizes: is 'take the tour' inside the window?"""
    with rig() as (b, u):
        o = {}; bad = []
        for (w, h, who) in [(1904, 901, 'his window'), (1729, 927, 'his window 2'), (1536, 730, 'laptop at 125%'), (1440, 789, 'MacBook Air'), (1366, 641, 'small laptop'), (1280, 593, 'smaller laptop')]:
            g = page(b, u, size=(w, h), first=True); g.wait_for_timeout(2300)
            r = g.evaluate("(()=>{const a=avTour.getBoundingClientRect(),t=avFirst.getBoundingClientRect();return [Math.round(t.top),Math.round(a.bottom),innerHeight,Math.round(a.top)]})()")
            o[f'{w}x{h} {who}'] = f'words from {r[0]}, take the tour ends at {r[1]} of {r[2]}'; 
            if r[1] > r[2]: bad.append(f'{w}x{h}')
            if (w, h) in ((1536, 730), (1366, 641), (1904, 901)): g.screenshot(path=f'{EV}/home_{w}x{h}.png')
            g.context.close()
        for (w, h, who) in [(402, 874, 'iPhone 16 Pro home-screen'), (402, 706, 'iPhone 16 Pro in Chrome'), (375, 553, 'iPhone SE in Safari'), (360, 640, 'small Android')]:
            g = page(b, u, where='phone', size=(w, h), first=True); g.wait_for_timeout(2300)
            r = g.evaluate("(()=>{const a=avTour.getBoundingClientRect(),t=avFirst.getBoundingClientRect();return [Math.round(t.top),Math.round(a.bottom),innerHeight]})()")
            o[f'{w}x{h} {who}'] = f'words from {r[0]}, take the tour ends at {r[1]} of {r[2]}'
            if r[1] > r[2]: bad.append(f'{w}x{h}')
            g.screenshot(path=f'{EV}/home_phone_{w}x{h}.png'); g.context.close()
        return verdict(len(bad) > 0, cut_off_at=bad, all=o)

@t
def storage():
    """Broken or blocked browser storage."""
    with rig() as (b, u):
        o = {}
        for k, v in [('ayvee.utopia', 'null'), ('ayvee.utopia', '{broken'), ('ayvee.slid', '{}'), ('ayvee.slid', 'null'), ('ayvee.threads', 'null'), ('ayvee.utopia', '{"echo":"abc","level":null}')]:
            g = page(b, u, keep={k: v}); pick(g, 'test one.wav'); g.wait_for_timeout(900)
            o[f'{k}={v}'] = {'alive': g.evaluate("document.querySelectorAll('#queue .qrow').length===1"), 'errs': g.errs[:1], 'echo': g.inner_text('#echoV')}; g.context.close()
        g = page(b, u, init="Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}});"); pick(g, 'test one.wav'); g.wait_for_timeout(900)
        o['storage blocked'] = {'alive': g.evaluate("document.querySelectorAll('#queue .qrow').length===1"), 'errs': g.errs[:2]}; g.context.close()
        g = page(b, u, init="Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};"); pick(g, 'test one.wav'); g.wait_for_timeout(2500)
        g.keyboard.down('t'); g.wait_for_timeout(1300); g.keyboard.up('t'); g.wait_for_timeout(150)
        o['storage full'] = {'alive': True, 'thread_says': bub(g), 'errs': g.errs[:2]}
        dead = [k for k, v in o.items() if not v['alive']]
        return verdict(len(dead) > 0, app_dead_with=dead, all=o)

@t
def immerse_stuck():
    """Immerse, then the HUD tab (or H): is it really out of Immerse?"""
    with rig() as (b, u):
        g = page(b, u + 'probe/index.html'); g.click('#immerseBtn'); g.wait_for_timeout(500); fs0 = g.evaluate("!!document.fullscreenElement")
        g.click('#hudTab'); g.wait_for_timeout(500)
        r = g.evaluate("({hud_back:!document.body.classList.contains('hud-off'),still_immersed:__AVX.immersed,still_fullscreen:!!document.fullscreenElement})")
        g.keyboard.press('i'); g.wait_for_timeout(400); r['next_I_hides_the_HUD'] = g.evaluate("document.body.classList.contains('hud-off')")
        h = page(b, u + 'probe/index.html', init="Element.prototype.requestFullscreen=()=>Promise.reject(new Error('no'));"); h.keyboard.press('i'); h.wait_for_timeout(300); s = bub(h); h.keyboard.press('Escape'); h.wait_for_timeout(300)
        r['without_fullscreen_says'] = s; r['Esc_brings_it_back'] = h.evaluate("!document.body.classList.contains('hud-off')")
        return verdict(r['hud_back'] and r['still_immersed'], was_fullscreen=fs0, **r)

@t
def clip_plate_overlap():
    """A clip starts: does the message sit on the red clip plate?"""
    with rig() as (b, u):
        o = {}; hit = False
        for (w, h) in ((1904, 901), (1729, 927)):
            g = page(b, u, size=(w, h)); pick(g, 'test one.wav'); g.wait_for_timeout(500); g.keyboard.press('c'); g.wait_for_timeout(400)
            r = g.evaluate("(()=>{const a=msg.getBoundingClientRect(),c=clipDot.getBoundingClientRect();return {msg:[a.left,a.top,a.right,a.bottom].map(Math.round),plate:[c.left,c.top,c.right,c.bottom].map(Math.round),over:Math.min(a.right,c.right)-Math.max(a.left,c.left)>1&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1}})()")
            hit |= r['over']; o[f'{w}x{h}'] = r; g.screenshot(path=f'{EV}/clip_start_{w}.png', clip={'x': w / 2 - 350, 'y': 0, 'width': 700, 'height': 110}); g.keyboard.press('c'); g.wait_for_timeout(1500); g.context.close()
        return verdict(hit, **o)

@t
def tell_reach():
    """Tell Nate: is there anywhere in the app that says where to send the report?"""
    with rig() as (b, u):
        g = page(b, u); g.click('#tellBtn'); g.fill('#tellWhat', 'a test'); g.click('[data-tell=copy]'); g.wait_for_timeout(300); said = bub(g); txt = g.evaluate("navigator.clipboard.readText()")
        g.evaluate("document.querySelectorAll('.hide').forEach(e=>e.classList.remove('hide'))")
        hrefs = g.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href)"); body = g.evaluate("document.body.innerText")
        contact = re.findall(r'[\w.]+@[\w.]+\.\w+|https?://\S+|instagram|discord|github', body + txt, re.I)
        g.screenshot(path=EV + '/tell.png')
        return verdict(not hrefs and not contact, bubble=said, links_in_the_app=hrefs, any_address=contact, report=txt.split('\n')[:9])

@t
def link_name():
    """A link played while the queue holds songs, and with an empty queue: which song does the app think it is?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test two.wav'); g.wait_for_timeout(600); g.click('#linkBtn'); g.fill('#url', u + 'test%20one.mp3'); g.click('#loadUrl'); g.wait_for_timeout(1500)
        g.evaluate("document.activeElement.blur()"); g.keyboard.down('t'); g.wait_for_timeout(1300); g.keyboard.up('t'); g.wait_for_timeout(150); s1 = bub(g); disc = g.inner_text('#nowBar'); mk = cur(g); th = g.evaluate("Object.keys(JSON.parse(localStorage.getItem('ayvee.threads')||'{}'))")
        h = page(b, u); h.click('#linkBtn'); h.fill('#url', u + 'test%20one.mp3'); h.click('#loadUrl'); h.wait_for_timeout(1500); h.evaluate("document.activeElement.blur()"); h.keyboard.down('t'); h.wait_for_timeout(1300); h.keyboard.up('t'); h.wait_for_timeout(150)
        s2 = bub(h); a = audio(h)
        return verdict('test two' in s1 or s2.startswith('Play a song first'), disc_says=disc, queue_marks=mk, thread_saved_under=th, thread_says=s1, empty_queue_playing=a, empty_queue_thread_says=s2)

@t
def record_seek():
    """Lab Record while the song is moved back, and across two songs."""
    with rig() as (b, u):
        def rec(g): g.keyboard.press('r'); f = grab(g, len(g.files) if False else 0, 6, 'rec.json'); return json.load(open(f))
        g = page(b, u); pick(g, 'test one.wav'); g.wait_for_timeout(500); g.evaluate("__t.audios[0].currentTime=8"); g.wait_for_timeout(300); g.keyboard.press('r'); g.wait_for_timeout(1500); g.evaluate("__t.audios[0].currentTime=1"); g.wait_for_timeout(3000); j = rec(g)
        h = page(b, u); pick(h, 'short a.wav', 'test two.wav'); h.wait_for_timeout(1500); h.keyboard.press('r'); h.wait_for_timeout(4300); at = audio(h); k = rec(h)
        back = {'listened_s': 4.5, 'steps_expected': 45, 'steps': j['n']}; two = {'listened_s': 4.3, 'steps_expected': 43, 'steps': k['n'], 'named': k['name'], 'song_now_at': at['at']}
        return verdict(j['n'] < 30 or k['n'] < 28, moved_back=back, across_two_songs=two)

@t
def fast_next():
    """Next double-clicked, by a real mouse, and as the very first thing after adding songs."""
    with rig() as (b, u):
        o = {}
        for d in (0, 60, 150):
            g = page(b, u); pick(g, 'test one.wav', 'test two.wav', 'test three.wav'); g.wait_for_timeout(900); bx = g.query_selector('#nextBtn').bounding_box(); x, y = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2
            if d == 0: g.mouse.dblclick(x, y)
            else: g.mouse.click(x, y); g.wait_for_timeout(d); g.mouse.click(x, y)
            g.wait_for_timeout(900); a = audio(g); o[f'two clicks {d} ms apart'] = {'at': a['at'], 'bubble': bub(g), 'disc': g.inner_text('#nowBar'), 'button': g.inner_text('#playTrack').strip()}; g.context.close()
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav', 'test three.wav'); g.evaluate("nextBtn.click()"); g.wait_for_timeout(1200); a = audio(g); o['Next at once after the very first songs'] = {'at': a['at'], 'bubble': bub(g), 'disc': g.inner_text('#nowBar'), 'button': g.inner_text('#playTrack').strip()}
        return verdict(any(v['at'] == 0 or v['bubble'] for v in o.values()), **o)

@t
def drop_paused_row():
    """Song paused, then its row is dropped with x: does the next one start by itself?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(700); g.click('#playTrack'); g.wait_for_timeout(200); p = audio(g)['paused']
        g.evaluate("document.querySelector('#queue .qrow.cur .qx').click()"); g.wait_for_timeout(800); a = audio(g)
        return verdict(p and not a['paused'], was_paused=p, now=a, song=g.inner_text('#nowBar'))

@t
def mic_empties_queue():
    """Three songs queued, then Mic: what is left of the queue, and does it say so?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav', 'test three.wav'); g.wait_for_timeout(700); n = len(names(g)); g.click('#mic'); g.wait_for_timeout(1200); s = bub(g); m = len(names(g)); g.click('#mic'); g.wait_for_timeout(300)
        return verdict(n == 3 and m == 0, before=n, after=m, bubble=s, after_mic_off=len(names(g)))

@t
def start_sound():
    """Start on the home: does it wake the sound, as the notes say?"""
    with rig() as (b, u):
        g = page(b, u, home=True); g.click('#avStart'); g.wait_for_timeout(900); n = g.evaluate("__t.ctx"); pick(g, 'test one.wav'); g.wait_for_timeout(900)
        return verdict(n == 0, sound_engines_after_start=n, sound_engines_after_first_song=g.evaluate("__t.ctx"), state=g.evaluate("__t.last&&__t.last.state"), plays=audio(g))

@t
def keys_behind_cards():
    """The guide, Tell Nate or a ? card open: do the app's keys still work behind it?"""
    with rig() as (b, u):
        g = page(b, u, keep={'ayvee.utopia': {'echo': 0, 'total': 0, 'level': 1, 'charges': 2}}); g.click('#legendBtn'); g.wait_for_timeout(200); g.keyboard.press('f'); g.wait_for_timeout(200)
        pips = g.evaluate("document.querySelectorAll('#pips s.f').length"); g.keyboard.press('h'); hid = g.evaluate("document.body.classList.contains('hud-off')"); foc = g.evaluate("document.activeElement.closest('#legend')?1:0")
        for _ in range(3): g.keyboard.press('Tab')
        ins = g.evaluate("!!document.activeElement.closest('#legend')")
        return verdict(pips == 1 and hid, stacks_left_of_2=pips, hud_hidden_behind_guide=hid, focus_moved_into_card=foc, tab_stays_in_card=ins)

@t
def thread_blur():
    """T held while the window loses the keyboard (Alt+Tab)."""
    with rig() as (b, u):
        g = page(b, u + 'probe/index.html'); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(700); g.keyboard.down('t'); g.wait_for_timeout(500); g.evaluate("window.dispatchEvent(new Event('blur'))"); g.wait_for_timeout(2500)
        return verdict(g.evaluate("__AVX.TH.marking"), still_listening=g.evaluate("__AVX.TH.marking"), button=g.inner_text('#threadBtn'), pieces_kept=g.evaluate("__AVX.TH.held.length"))

@t
def drop_on_home():
    """Songs dropped while the home is up."""
    with rig() as (b, u):
        g = page(b, u, home=True); g.wait_for_timeout(1500)
        g.evaluate("(async()=>{const bl=await (await fetch('/test one.wav')).blob();const d=new DataTransfer();d.items.add(new File([bl],'test one.wav',{type:'audio/wav'}));document.body.dispatchEvent(new DragEvent('dragover',{dataTransfer:d,bubbles:true,cancelable:true}));})()"); g.wait_for_timeout(300)
        z = g.evaluate("[document.body.classList.contains('drop'),getComputedStyle(document.body,'::after').zIndex,getComputedStyle(avHome).zIndex]")
        g.evaluate("(async()=>{const bl=await (await fetch('/test one.wav')).blob();const d=new DataTransfer();d.items.add(new File([bl],'test one.wav',{type:'audio/wav'}));document.body.dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}));})()"); g.wait_for_timeout(1200)
        q = len(names(g)); up = g.evaluate("AVHome.isOpen()")
        return verdict(q == 1 and up, drop_cue_under_home=z, queued=q, home_still_up=up, song=audio(g))

if __name__ == '__main__':
    todo = sys.argv[1:] or list(R)
    for n in todo:
        s = time.time(); print('##', n, '·', (R[n].__doc__ or '').strip())
        try: R[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:500])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
