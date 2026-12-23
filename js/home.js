/* α1.5.1 · the home. Contents:
     1. the timeline (seconds)
     2. drawing: the veils, the title, a vessel, Pelvy
     3. the home: every open, gone on start; a quiet loop while it waits
     4. the icon: C, the release (the vessel gone acute, the held light breaking out) */
window.AVHome = (function () {
  'use strict';
  const BLUE = '#8fd6ff',
    LIME = '#b6ff3c';
  const EMB = window.AV.EMB.filter((e) => e.awake).map((e) => [e.color, e.name]); // the four who are awake, from the db
  const STR = ['#ff4d6a', '#ff9c3a', '#62f58a', '#b07bff'];

  /* ---------- 1. the timeline ---------- */
  const T = { veils: 0.6, title: 0.9, vessels: 1.6, pelvy: 1.6, words: 1.9, rest: 2.2, currentEvery: 4.4, currentFor: 1.6 };
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
  function at(t, rest) {
    if (rest) return { veils: 1, title: 1, vessels: 4, pelvy: 1, words: 1, idle: 0, current: -1 };
    const idle = Math.max(0, t - T.rest),
      cur = idle % T.currentEvery;
    return {
      veils: ease(t / T.veils),
      title: ease((t - T.veils) / (T.title - T.veils)),
      vessels: clamp((t - T.title) / (T.vessels - T.title)) * 4,
      pelvy: ease((t - T.pelvy) / 0.5),
      words: ease((t - T.words) / 0.35),
      idle,
      current: idle > 0.8 && cur < T.currentFor ? cur / T.currentFor : -1,
    };
  }

  /* ---------- 2. drawing ---------- */
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /* light along a path without a blur: a wide faint line, a narrower one, a pale core (cheap enough for every frame) */
  function light(g, path, col, w, a) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = col;
    [
      [5, 0.07],
      [2.6, 0.16],
      [1.2, 0.75],
    ].forEach(([k, al]) => {
      g.globalAlpha = al * a;
      g.lineWidth = w * k;
      path();
      g.stroke();
    });
    g.globalAlpha = 0.85 * a;
    g.lineWidth = Math.max(0.7, w * 0.4);
    g.strokeStyle = 'rgba(232,248,255,0.9)';
    path();
    g.stroke();
    g.restore();
  }
  function lamp(g, x, y, r, col, a) {
    g.save();
    g.globalAlpha = a;
    let h = g.createRadialGradient(x, y, 0, x, y, r * 6);
    h.addColorStop(0, rgba(col, 0.3));
    h.addColorStop(1, rgba(col, 0));
    g.fillStyle = h;
    g.beginPath();
    g.arc(x, y, r * 6, 0, 7);
    g.fill();
    h = g.createRadialGradient(x, y, 0, x, y, r * 2);
    h.addColorStop(0, rgba(col, 0.95));
    h.addColorStop(1, rgba(col, 0));
    g.fillStyle = h;
    g.beginPath();
    g.arc(x, y, r * 2, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(236,250,240,0.92)';
    g.beginPath();
    g.arc(x, y, r * 0.6, 0, 7);
    g.fill();
    g.restore();
  }

  /* a VeilAcute CurVessel: a curve that holds a light; k is how acute it is (0 soft, 1 acute, as on release) */
  function vesselPath(g, x, y, s, k) {
    return () => {
      g.beginPath();
      g.moveTo(x - s, y - s * 0.9);
      g.quadraticCurveTo(x - s * (0.15 + k * 0.17), y + s * (1 - k * 0.1), x, y + s * (0.55 + 0.6 * k));
      g.quadraticCurveTo(x + s * (0.15 + k * 0.17), y + s * (1 - k * 0.1), x + s, y - s * 0.9);
    };
  }
  function vessel(g, x, y, s, col, k, a) {
    light(g, vesselPath(g, x, y, s, k), col, Math.max(1.2, s * 0.055), a);
    lamp(g, x, y + s * 0.15, s * 0.09, col, a);
  }

  /* the veils: the dark side of each corner's curve with its lit edge, as on the studio's hardware */
  function veilPaths(g, w, h) {
    if (w < h)
      /* the phone: shorter curves, kept to the corners and clear of the words */
      return [
        () => {
          g.beginPath();
          g.moveTo(0, h * 0.2);
          g.quadraticCurveTo(w * 0.1, h * 0.07, w * 0.32, 0);
        },
        () => {
          g.beginPath();
          g.moveTo(w, h * 0.14);
          g.quadraticCurveTo(w * 0.9, h * 0.05, w * 0.74, 0);
        },
        () => {
          g.beginPath();
          g.moveTo(w, h * 0.93);
          g.quadraticCurveTo(w * 0.9, h * 0.96, w * 0.78, h);
        },
      ];
    return [
      () => {
        g.beginPath();
        g.moveTo(0, h * 0.42);
        g.quadraticCurveTo(w * 0.12, h * 0.2, w * 0.3, 0);
      },
      () => {
        g.beginPath();
        g.moveTo(w, h * 0.3);
        g.quadraticCurveTo(w * 0.88, h * 0.12, w * 0.78, 0);
      },
      () => {
        g.beginPath();
        g.moveTo(w, h * 0.8);
        g.quadraticCurveTo(w * 0.85, h * 0.86, w * 0.7, h);
      },
    ];
  }
  function veils(g, w, h, on) {
    if (on <= 0) return;
    g.save();
    g.setLineDash([2400 * on, 2400]);
    veilPaths(g, w, h).forEach((p) => light(g, p, BLUE, 1.1, 0.8));
    g.restore();
  }
  /* the current that runs the veils now and then: a short bright stretch travelling along each edge */
  function current(g, w, h, u) {
    if (u < 0) return;
    g.save();
    g.setLineDash([60, 2400]);
    g.lineDashOffset = -u * 1400;
    veilPaths(g, w, h).forEach((p) => light(g, p, BLUE, 1.6, Math.sin(u * Math.PI)));
    g.restore();
  }

  function title(g, L, a) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.textBaseline = 'alphabetic';
    g.font = `600 ${L.titleSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const w1 = g.measureText('Ay-Vee ').width,
      w2 = g.measureText('Utopia').width,
      x0 = L.cx - (w1 + w2) / 2;
    g.shadowBlur = 14;
    g.shadowColor = BLUE;
    g.fillStyle = BLUE;
    g.fillText('Ay-Vee', x0, L.titleY);
    g.shadowColor = LIME;
    g.fillStyle = LIME;
    g.fillText('Utopia', x0 + w1, L.titleY);
    g.restore();
  }

  /* ---------- 3. the home ---------- */
  const H = { el: null, cv: null, raf: 0, t0: 0, L: null, still: false, open: false, back: null };

  /* the vessels in a row on the PC, a 2 x 2 on the phone; the title above, start under them.
     α1.5.2: laid out from the bottom up. the words of a first visit are measured, start sits over them, and the
     vessels close up under the title by as much as is needed: on a small screen "take the tour" used to be below the
     window (AV10). where even that is not enough, the words scroll. a screen with room looks as it did. */
  function layout() {
    const w = window.innerWidth,
      h = window.innerHeight,
      k = Math.min(window.devicePixelRatio || 1, 2),
      phone = w < h;
    const first = document.getElementById('avFirst'),
      news = document.getElementById('avNew'),
      GO = 47,
      AIR = 8;
    const s0 = phone ? Math.min(34, w * 0.08) : Math.min(46, h * 0.05);
    const floor = h - news.offsetHeight - 14; /* the words end over "what's new" */
    let titleY = h * (phone ? 0.15 : 0.22),
      go = Math.round(h * (phone ? 0.53 : 0.6)),
      firstY = Math.round(h * (phone ? 0.61 : 0.7)),
      squeeze = 1,
      tight = false;
    H.el.style.setProperty('--first-max', 'none');
    H.el.style.setProperty('--first-size', '14px');
    let need = first.hidden ? 0 : first.offsetHeight;
    if (phone && need > floor - 200) {
      /* the smallest phones: the words a size smaller, so the tour is on the screen */
      H.el.style.setProperty('--first-size', '12.5px');
      need = first.offsetHeight;
    }
    if (firstY + need > floor) {
      tight = phone && go - (floor - need - GO - AIR) > h * 0.08; /* a phone without the room: the four stand in one row, as on the PC */
      const least = tight ? Math.max(40, h * 0.085) + 96 : titleY * 0.62 + s0 * 2.16 + 14; /* start never climbs higher than this */
      firstY = Math.max(least + GO + AIR, floor - need);
      const goWas = go,
        top = titleY;
      go = Math.min(go, firstY - GO - AIR);
      if (tight) titleY = Math.max(40, Math.min(titleY, h * 0.085 + (go - least) * 0.35));
      else if (go < goWas) {
        titleY = Math.max(h * 0.09, titleY * (0.62 + 0.38 * clamp((go - least) / (goWas - least))));
        squeeze = (go - titleY) / (goWas - top);
      }
      H.el.style.setProperty('--first-max', Math.floor(floor - firstY) + 'px');
    }
    const s = tight ? Math.min(24, w * 0.06) : s0 * Math.min(1, Math.max(0.62, squeeze)),
      at0 = h * (phone ? 0.15 : 0.22);
    const row = (y) => titleY + (y * h - at0) * squeeze; /* the same places as before, closed up toward the title */
    const line = titleY + (go - titleY) * 0.5 - s * 0.1; /* the one row's height on a tight phone */
    const spots = tight
      ? EMB.map((_, i) => [w / 2 + (i - 1.5) * w * 0.225, line])
      : phone
        ? EMB.map((_, i) => [w / 2 + (i % 2 ? 1 : -1) * w * 0.2, row(i < 2 ? 0.27 : 0.42)])
        : EMB.map((_, i) => [w / 2 + (i - 1.5) * Math.min(w * 0.13, s0 * 5.6), row(0.4)]);
    /* on the phone Pelvy roams the gap between the two rows, never over a name */
    const gapTop = tight ? titleY + 6 : phone ? spots[0][1] + s * 1.75 + 5 : 0,
      gapEnd = tight ? line - s * 0.9 : phone ? spots[2][1] - s * 0.9 : 0;
    H.L = {
      w,
      h,
      k,
      phone,
      cx: w / 2,
      s,
      spots,
      titleSize: phone ? 30 : 40,
      titleY,
      pelvyY: phone ? (gapTop + gapEnd) / 2 : row(0.29),
      pelvyUp: phone ? Math.max(1, (gapEnd - gapTop) / 2 - 7) : s * 0.45,
    };
    H.cv.width = Math.round(w * k);
    H.cv.height = Math.round(h * k);
    H.el.style.setProperty('--go-y', Math.round(go) + 'px');
    H.el.style.setProperty('--first-y', Math.round(firstY) + 'px');
    H.back = null;
  }

  /* Pelvy's lantern roams between the vessels on a slow figure of eight */
  function pelvy(g, L, s) {
    if (s.pelvy <= 0) return;
    const t = s.idle + 0.6,
      span = L.phone ? L.w * 0.26 : Math.min(L.w * 0.22, L.s * 8);
    lamp(g, L.cx + Math.sin(t * 0.55) * span, L.pelvyY + Math.sin(t * 1.1) * L.pelvyUp, L.phone ? 3.5 : 4.5, LIME, s.pelvy);
  }

  function vessels(g, L, s) {
    L.spots.forEach(([x, y], i) => {
      const a = clamp(s.vessels - i);
      if (a <= 0) return;
      const breath = Math.sin(s.idle * 0.9 + i * 1.3);
      vessel(g, x, y, L.s * (1 + 0.05 * breath), EMB[i][0], 0.22 + 0.14 * breath * clamp(s.idle), a);
      g.save();
      g.globalAlpha = a * 0.9;
      g.font = `500 ${L.phone ? 12 : 13}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillStyle = EMB[i][0];
      g.fillText(EMB[i][1], x, y + L.s * 1.75);
      g.restore();
    });
  }

  function lashes(g, w, h) {
    const v = g.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.32, w / 2, h * 0.46, Math.max(w, h) * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
  }

  /* the room: deep blue-black with a little cool light in its middle */
  function room(g, w, h) {
    g.fillStyle = '#04070b';
    g.fillRect(0, 0, w, h);
    const r = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.6);
    r.addColorStop(0, 'rgba(40,70,110,0.16)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  }

  function paint(s) {
    const g = H.cv.getContext('2d'),
      L = H.L,
      rested = s.veils >= 1 && s.title >= 1;
    if (rested && !H.back) {
      /* once arrived, the room, the veils and the title are one layer made once */
      H.back = document.createElement('canvas');
      H.back.width = H.cv.width;
      H.back.height = H.cv.height;
      const b = H.back.getContext('2d');
      b.setTransform(L.k, 0, 0, L.k, 0, 0);
      room(b, L.w, L.h);
      veils(b, L.w, L.h, 1);
      title(b, L, 1);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (rested) g.drawImage(H.back, 0, 0);
    g.setTransform(L.k, 0, 0, L.k, 0, 0);
    if (!rested) {
      room(g, L.w, L.h);
      veils(g, L.w, L.h, s.veils);
      title(g, L, s.title);
    }
    current(g, L.w, L.h, s.current);
    vessels(g, L, s);
    pelvy(g, L, s);
    lashes(g, L.w, L.h);
    H.el.style.setProperty('--words', s.words.toFixed(3));
  }

  function tick(now) {
    paint(at((now - H.t0) / 1000));
    H.raf = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(H.raf);
    H.raf = 0;
  }

  function show() {
    let seen = false;
    try {
      seen = !!localStorage.getItem('ayvee.seen');
    } catch {}
    const first = document.getElementById('avFirst');
    first.hidden = seen;
    if (!seen) {
      /* the card's own words, word for word */
      const ps = document.querySelectorAll('#tut .card > p');
      first.querySelector('.av-first-text').innerHTML =
        Array.from(ps)
          .map((p) => p.outerHTML)
          .join('') +
        '<p class="av-calm">There is bright, fast light in here. If your eyes don\u2019t like that, Calm light is in Layers.</p>';
    }
    document.getElementById('avNew').textContent = window.AV.version + ' \u00b7 what\u2019s new';
    H.el.hidden = false;
    H.el.classList.remove('gone');
    H.open = true;
    layout();
    stop();
    H.t0 = performance.now();
    if (H.still) paint(at(0, true));
    else H.raf = requestAnimationFrame(tick);
    setTimeout(() => H.open && document.getElementById('avStart').focus({ preventScroll: true }), 60);
  }

  /* start / the tour: the home pulls back into the studio (0.4 s) and the card's own button does the rest */
  function leave(button, instant) {
    if (!H.open) return;
    H.open = false;
    H.el.classList.add('gone');
    const b = document.getElementById(button);
    if (b) b.click();
    setTimeout(
      () => {
        if (!H.open) {
          stop();
          H.el.hidden = true;
        }
      },
      instant ? 0 : 420,
    );
  }

  function init() {
    H.el = document.getElementById('avHome');
    H.cv = H.el.querySelector('canvas');
    H.still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.getElementById('avStart').addEventListener('click', () => leave('start'));
    document.getElementById('avTour').addEventListener('click', () => leave('tourGo'));
    document.getElementById('avNew').addEventListener('click', () => window.AVCards.patches());
    /* while the home is up, nothing behind it hears a key; Enter or Space is start */
    window.addEventListener(
      'keydown',
      (e) => {
        if (!H.open || window.AVCards.up()) return; /* a card over the home has its own keys */
        const own = [...H.el.querySelectorAll('button')].filter((x) => x.offsetParent !== null);
        if (e.key === 'Enter' || e.key === ' ') {
          /* the focused word does its own thing; anywhere else it is start */
          e.preventDefault();
          const on = document.activeElement && document.activeElement.id;
          if (on === 'avNew') window.AVCards.patches();
          else leave(on === 'avTour' ? 'tourGo' : 'start');
        } else if (e.key === 'Tab') {
          /* Tab moves between the home's own words only, never into the studio behind */
          e.preventDefault();
          const i = own.indexOf(document.activeElement);
          const n = own[(i + (e.shiftKey ? own.length - 1 : 1) + own.length) % own.length];
          if (n) {
            n.focus({ preventScroll: true });
            n.scrollIntoView({ block: 'nearest' }); /* a very small screen scrolls the words */
          }
        }
        e.stopImmediatePropagation();
      },
      true,
    );
    window.addEventListener('resize', () => {
      if (H.open) {
        layout();
        if (H.still) paint(at(0, true));
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (H.open && !H.still && !H.raf) H.raf = requestAnimationFrame(tick);
    });
    show();
    window.AVFiles.arrived(); // the page's own script lets the keys through from here (index.html)
  }

  /* for the checks and the picture sheets: held at a moment (seconds, or 'rest'), the loop stopped */
  function hold(t) {
    stop();
    paint(t === 'rest' ? at(0, true) : at(t));
  }

  /* ---------- 4. the icon: C, the release ---------- */
  function icon(px) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = px;
    const g = cv.getContext('2d'),
      S = 420;
    g.scale(px / S, px / S);
    room(g, S, S);
    const cx = S / 2,
      cy = S * 0.45;
    for (let i = 0; i < 9; i++) {
      /* the held light breaking out of the vessel's mouth, in the Ears' colours */
      const a = -Math.PI / 2 + (i - 4) * 0.22,
        r0 = S * 0.07,
        r1 = S * (0.2 + (i % 3) * 0.05);
      light(
        g,
        () => {
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        },
        STR[i % 4],
        2.2,
        0.85,
      );
    }
    vessel(g, cx, S * 0.4, S * 0.3, BLUE, 1, 1);
    lashes(g, S, S);
    return cv;
  }

  return { init, show, hold, icon, start: () => leave('start'), timing: T, running: () => !!H.raf, isOpen: () => H.open };
})();
window.addEventListener('DOMContentLoaded', () => window.AVHome.init());
