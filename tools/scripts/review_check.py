"""What the cold reviewer of α1.5.2 found, each played as a person would meet it. NOT REPRODUCED is the pass. python3 review_check.py [name ...]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from av import *
import found_check
from found_check import FAKE_TAB
R = {}
def t(f): R[f.__name__] = f; return f
BARE = "document.activeElement&&document.activeElement.blur()"

@t
def slow_link():
    """A link that takes three seconds to load: do the rows say and do the right thing meanwhile, and after a pause?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'test two.wav', 'test three.wav'); g.wait_for_timeout(700)
        g.click('#linkBtn'); g.fill('#url', u + 'short a.wav?slow=1'); g.click('#loadUrl'); g.wait_for_timeout(500)
        rows = names(g); on = cur(g); g.evaluate("document.querySelectorAll('#queue .qrow')[2].querySelector('.qx').click()"); g.wait_for_timeout(300); left = names(g)
        return verdict(rows != ['test one.wav', 'short a.wav', 'test two.wav', 'test three.wav'] or on != 'short a.wav' or left != ['test one.wav', 'short a.wav', 'test three.wav'], rows=rows, marked=on, after_x_on_test_two=left)

@t
def bad_behind_mic():
    """The next song is damaged and is reached while the mic is on: does Play still find a good one afterwards?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav', 'corrupt.mp3', 'test three.wav'); g.wait_for_timeout(700); g.click('#mic'); g.wait_for_timeout(900)
        g.evaluate("document.querySelector('#queue .qrow.cur .qx').click()"); g.wait_for_timeout(700); marked = g.evaluate("document.querySelectorAll('#queue .qrow.bad').length")
        g.click('#mic'); g.wait_for_timeout(300); g.click('#playTrack'); g.wait_for_timeout(1500); a = audio(g)
        return verdict(marked != 1 or a['paused'] or cur(g) != 'test three.wav', marked=marked, plays=cur(g), says=bub(g), errs=g.errs, **a)

@t
def esc_in_tell():
    """Tell Nate opens with the text box ready: does Esc still close it?"""
    with rig() as (b, u):
        g = page(b, u); g.click('#tellBtn'); g.wait_for_timeout(300); f = g.evaluate("document.activeElement.id"); g.keyboard.type('hello'); g.keyboard.press('Escape'); g.wait_for_timeout(300)
        up = g.evaluate("!document.getElementById('tell').classList.contains('hide')"); g.click('#tellBtn'); g.wait_for_timeout(200); return verdict(up, box_ready=f, still_open=up, text_kept=g.input_value('#tellWhat'))

@t
def list_stays():
    """A song clicked at the top of a long queue, then songs further down: does the list follow the song that is on?"""
    with rig() as (b, u):
        g = page(b, u); n = ['test one.wav', 'test two.wav', 'test three.wav']; pick(g, *n)
        for _ in range(7): pick(g, *n); g.wait_for_timeout(120)
        g.click('#queue .qrow[data-qi="0"] .qt'); g.wait_for_timeout(500)
        for _ in range(16): g.click('#nextBtn') if False else g.evaluate("document.getElementById('nextBtn').click()"); g.wait_for_timeout(120)
        g.wait_for_timeout(500)
        r = g.evaluate("(()=>{const q=document.getElementById('queue').getBoundingClientRect(),c=document.querySelector('.qrow.cur').getBoundingClientRect();return [c.top>=q.top-2&&c.bottom<=q.bottom+2,+document.querySelector('.qrow.cur').dataset.qi]})()")
        return verdict(not r[0], current_row_in_view=r[0], current=r[1])

@t
def calm_echo():
    """Calm on, a loud song: does Pelvy still get Echoes to catch?"""
    with rig() as (b, u):
        g = page(b, u + 'probe/index.html', reduced=True, clock=True); g.evaluate("(()=>{const l=document.getElementById('avHome');})()"); pick(g, 'test one.wav'); g.wait_for_timeout(400)
        n = g.evaluate("(()=>{let n=0;__run(20,60,()=>{n=Math.max(n,__AVX.PV.chase.length)});return n})()"); c = g.evaluate("document.body.classList.contains('calm')")
        return verdict(not c or n == 0, calm=c, most_echoes_out_at_once=n)

@t
def part_names():
    """A record that starts on the mic and goes on with a song: what are its parts called?"""
    with rig() as (b, u):
        g = page(b, u); pick(g, 'test one.wav'); g.wait_for_timeout(600); g.click('#mic'); g.wait_for_timeout(900); g.evaluate(BARE); g.keyboard.press('r'); g.wait_for_timeout(1200); g.click('#playTrack'); g.wait_for_timeout(1500); g.evaluate(BARE); g.keyboard.press('r')
        f = grab(g, 0, 6, 'parts.json'); j = json.load(open(f)); got = [p['name'] for p in j.get('parts', [j])]
        return verdict(got != ['mic', 'test one.wav'], parts=got)

@t
def thread_rest():
    """T held while the queue is cleared, and while the mic takes over: does Thread let go?"""
    with rig() as (b, u):
        o = {}
        for how in ("document.getElementById('stopTrack').click()", "document.getElementById('mic').click()"):
            g = page(b, u + 'probe/index.html'); pick(g, 'test one.wav', 'test two.wav'); g.wait_for_timeout(700); g.keyboard.down('t'); g.wait_for_timeout(500); a = g.evaluate("__AVX.TH.marking"); g.evaluate(how); g.wait_for_timeout(1200); o[how[25:34]] = [a, g.evaluate("__AVX.TH.marking")]
        return verdict(any(v != [True, False] for v in o.values()), held_before_and_after=o)

@t
def clip_calm():
    """A clip made in Calm: is it as dark as the screen?"""
    with rig() as (b, u):
        out = {}
        for calm in (False, True):
            g = page(b, u, reduced=calm); pick(g, 'test one.wav'); g.wait_for_timeout(1500); n = len(g.files); g.keyboard.press('c'); g.wait_for_timeout(2500); shot = g.locator('body').screenshot(path=EV + '/calm.png') if calm else None; g.keyboard.press('c'); f = grab(g, n, 30, 'calm%d.mp4' % calm)
            y = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1.5', '-i', f, '-frames:v', '1', '-vf', 'scale=64:36', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; out['calm' if calm else 'normal'] = {'brightest': max(y), 'mean': round(sum(y) / len(y), 1)}
        return verdict(out['calm']['brightest'] > 0.75 * out['normal']['brightest'], **out)

@t
def tab_off_in_clip():
    """Tab off while a clip of the tab is still running: is every copy of its sound let go at once?"""
    with rig() as (b, u):
        g = page(b, u, init=FAKE_TAB); g.click('#tab'); g.wait_for_timeout(900); g.evaluate(BARE); g.keyboard.press('c'); g.wait_for_timeout(1500); g.click('#tab'); g.wait_for_timeout(300)
        live = g.evaluate("[__tab.at.readyState].concat(__tab.clones.map(c=>c.readyState))"); g.evaluate(BARE); g.keyboard.press('c'); f = grab(g, 0, 25, 'taboff.mp4'); return verdict('live' in live or not f, tracks=live, clip=media(f) if f else None)

if __name__ == '__main__':
    for n in sys.argv[1:] or list(R):
        s = time.time(); print('##', n, '·', (R[n].__doc__ or '').strip())
        try: R[n]()
        except Exception as e: print('ERROR', type(e).__name__, str(e)[:500])
        print(f'   ({time.time() - s:.0f}s)', flush=True)
