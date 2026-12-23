// Ay-Vee · the home check (α1.5.1): every line uses the real thing and reads back its result.
// node scripts/home_check.cjs <path to index.html> [<path to the previous build's index.html>]
// With the previous build, the studio after "start" is compared control by control with the studio after the old
// card's "Just start": the home must change nothing behind it.
const { chromium } = require(process.env.AVPLAYWRIGHT ? process.env.AVPLAYWRIGHT + '/playwright' : 'playwright');
const [, , BUILD, OLD] = process.argv;
const R = [];
const line = (fn, ok, proof) => { R.push([fn, ok ? 'PASS' : 'FAIL', proof]); console.log((ok ? 'PASS ' : 'FAIL ') + fn + '  · ' + proof); };

// every visible control of the studio, by its id or words, with its box
const controls = () => [...document.querySelectorAll('button, input, [role=button]')]
  .filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && !e.closest('#avHome') && getComputedStyle(e).visibility !== 'hidden'; })
  .map(e => { const r = e.getBoundingClientRect(); return [e.id || e.textContent.trim().slice(0, 18), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; });
const lit = () => { const c = document.querySelector('#avHome canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let i = 0; i < d.length; i += 16) if (Math.max(d[i], d[i + 1], d[i + 2]) > 70) n++; return n; };

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [w, h, dpr, mob, tag] of [[1904, 901, 1, false, 'PC 1904x901'], [402, 874, 3, true, 'phone']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + BUILD); await p.waitForTimeout(1200);
    line(`${tag}: the home is up on open`, await p.evaluate(() => AVHome.isOpen() && !document.getElementById('avHome').hidden), 'open');
    line(`${tag}: a quiet loop while it waits`, await p.evaluate(() => AVHome.running()), 'running');
    const g = await p.evaluate(fn => { const lit = eval(fn); AVHome.hold(0.4); const a = lit(); AVHome.hold(1.2); const m = lit(); AVHome.hold('rest'); const r = lit(); AVHome.show(); return [a, m, r]; }, '(' + lit.toString() + ')');
    line(`${tag}: veils first, then the vessels, then Pelvy and start`, g[0] < g[1] && g[1] < g[2], g.join(' < ') + ' lit samples');
    const words = await p.evaluate(() => [document.querySelector('#avFirst .av-first-text').innerText.trim(), [...document.querySelectorAll('#tut .card > p')].map(x => x.innerText.trim()).join('\n\n')]);
    line(`${tag}: first visit: the card's words, word for word`, words[0].replace(/\s+/g, ' ').startsWith(words[1].replace(/\s+/g, ' ')), words[0].slice(0, 40) + '…');
    const ink = await p.evaluate(() => [...document.querySelectorAll('#avHome button, #avHome p, #avHome b')].map(e => getComputedStyle(e).color)
      .filter(c => { const [r, g, b] = c.match(/\d+/g).map(Number); return Math.max(r, g, b) - Math.min(r, g, b) < 18; }));
    line(`${tag}: no plain white or grey ink on the home`, ink.length === 0, ink.join(' ') || 'all coloured');
    const before = await p.evaluate(() => [document.body.className, document.getElementById('pauseBtn') && document.getElementById('pauseBtn').textContent]);
    await p.keyboard.press('f'); await p.keyboard.press('c'); await p.waitForTimeout(150);
    const afterKeys = await p.evaluate(() => [document.body.className, document.getElementById('pauseBtn') && document.getElementById('pauseBtn').textContent, AVHome.isOpen()]);
    line(`${tag}: keys behind the home do nothing while it is up`, before[0] === afterKeys[0] && before[1] === afterKeys[1] && afterKeys[2], 'body and Freeze unchanged');
    await p.click('#avStart'); await p.waitForTimeout(700);
    const st = await p.evaluate(() => ({ home: AVHome.isOpen(), hidden: document.getElementById('avHome').hidden, loop: AVHome.running(), card: document.getElementById('tut').classList.contains('hide'), seen: localStorage.getItem('ayvee.seen') }));
    line(`${tag}: start: the home goes, its loop stops, the card's start ran`, !st.home && st.hidden && !st.loop && st.card && st.seen === '1', JSON.stringify(st));
    const now = await p.evaluate(controls);
    if (OLD) {
      const op = await ctx.newPage(); await op.goto('file://' + OLD); await op.waitForTimeout(1200);
      await op.evaluate(() => localStorage.removeItem('ayvee.seen')); await op.reload(); await op.waitForTimeout(1200);
      await op.click((await op.$('#avStart')) ? '#avStart' : '#start'); // a build with a home, or one from before it
      await op.waitForTimeout(700);
      const was = await op.evaluate(controls);
      // the same controls, each within 2 px of where it was (the version in the title, α1.5.1 for α1.5d, is one
      // character longer, so what sits after it on that line can move by a pixel); anything that moved is named
      const near = (a, b) => a[0] === b[0] && a.slice(1).every((v, i) => Math.abs(v - b[i + 1]) <= 2);
      const missing = was.filter(c => !now.some(n => near(n, c))), extra = now.filter(c => !was.some(o => near(o, c)));
      const moved = now.filter(c => was.some(o => near(o, c) && o.join() !== c.join())).map(c => c[0]);
      line(`${tag}: the studio after start is the studio after the old card, control for control`, !missing.length && !extra.length,
        `${now.length} controls; missing ${missing.length}, extra ${extra.length}` + (moved.length ? `; moved a pixel: ${moved.join(', ')}` : '') +
        (missing.length + extra.length ? ' ' + JSON.stringify([missing.slice(0, 3), extra.slice(0, 3)]) : ''));
      await op.close();
    }
    await p.reload(); await p.waitForTimeout(1000);
    const again = await p.evaluate(() => [AVHome.isOpen(), document.getElementById('avFirst').hidden]);
    line(`${tag}: next open: the home again, without the first-visit words`, again[0] && again[1], JSON.stringify(again));
    await p.evaluate(() => localStorage.removeItem('ayvee.seen')); await p.reload(); await p.waitForTimeout(1000);
    if (mob) await p.tap('#avTour');
    else { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); } // the PC by keyboard: Tab to the tour, Enter
    await p.waitForTimeout(900);
    const tour = await p.evaluate(() => { const c = document.querySelector('.tour-card'); return !!c && getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0; });
    line(`${tag}: take the tour${mob ? '' : ' (Tab, Enter)'}: the home goes and the tour starts`, tour && !(await p.evaluate(() => AVHome.isOpen())), 'tour card shown');
    line(`${tag}: zero page errors`, errs.length === 0, errs.join(' | ') || 'none');
    await ctx.close();
  }
  const vp = await b.newPage(); await vp.goto('file://' + BUILD); const V = await vp.evaluate(() => AV.version);
  await b.close();
  const pass = R.filter(r => r[1] === 'PASS').length;
  console.log(`\n${pass} PASS / ${R.length - pass} FAIL`);
  require('fs').writeFileSync(require('path').join(__dirname, '..', 'results', 'home-check-' + V.replace('α', 'a').replace(/\./g, '_') + '.md'),
    '# Ay-Vee · the home check (' + V + ')\n\n| line | result | proof |\n|---|---|---|\n' + R.map(r => `| ${r[0]} | ${r[1]} | ${String(r[2]).replace(/\|/g, '/')} |`).join('\n') + `\n\n${pass} PASS / ${R.length - pass} FAIL\n`);
})();
