/* ======================================================================
   AY-VEE · THE ECHOES AND FOCUS
   what you earn by staying, and the Focused Frequency

   CONTENTS
     · what this browser keeps (kept, persist)
     · Echoes: earning them, showing them
     · the phases of a Focus
     · focusFire: one stack (F) or all of them (S); the Focus button
   ====================================================================== */

// ---- Echoes: proof you stayed ----
const ECHO_MAX = AV.PELVY.echoPerStack,
  TRICKLE_CAP = 30;
// what this browser remembers of you (read once, at the start)
/* α1.5.2: anything this browser kept is read through here. what is missing, damaged or of the wrong kind gives the
   empty one instead: a stored "null" used to leave the whole studio dead behind a working home. */
function kept(key, empty) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty) ? v : empty;
  } catch {
    return empty;
  }
}
const save = kept('ayvee.utopia', {}),
  count = (v, least = 0) => (Number.isFinite(v) && v > least ? v : least);
const you = {
  echo: count(save.echo) % ECHO_MAX,
  total: count(save.total),
  level: count(save.level, 1),
  charges: Math.min(AV.PELVY.maxStacks, Math.floor(count(save.charges))),
  songs: count(save.songs),
  seconds: count(save.seconds),
  per: { bode: 0, tyde: 0, cyn: 0, hinge: 0 },
  focusFired: count(save.focusFired),
};
for (const k in you.per) you.per[k] = count((save.per || {})[k]);
let trickle = 0,
  secAcc = 0,
  ff = { on: false, t: 0, shape: null, dur: 20 };
const god = /[?&]god\b/.test(location.search); // α1.1: no longer hidden behind a click on the title

// phases of a Focused Frequency: gather, blast, then the wide part where she is the room
const FF_GATHER = 0.42,
  FF_BLAST = 0.3;
let FF = { g: 0, b: 0, w: 0, k: 0 };
/* α1.3.1: how long a Focus lasts, by how many stacks went into it (1, 2 or 3) */
const FF_DUR = [0, 20, 26, 34];
// where the running Focus is right now: g = gather, b = blast, w = wide, k = the two mixed. all 0 with no Focus.
function ffPhases() {
  if (!ff.on) return { g: 0, b: 0, w: 0, k: 0 };
  const T = ff.t;
  if (ff.shape === 'bode') return bodePhases(T);
  const g = T < FF_GATHER ? Math.pow(T / FF_GATHER, 1.5) : Math.max(0, 1 - (T - FF_GATHER) / 0.16);
  const b = T >= FF_GATHER && T < FF_GATHER + FF_BLAST ? Math.sin(((T - FF_GATHER) / FF_BLAST) * Math.PI) : 0;
  const rel = clamp((T - FF_GATHER) / 0.3, 0, 1);
  const tail = clamp((ff.dur - T) / 2.4, 0, 1);
  const w = rel * tail;
  return { g: g, b: b, w: w, k: clamp(w + b * 0.75, 0, 1) };
}

/* α1.3.2 (22 Nov 2026): Bod-e's Focus unspools instead of snapping. in α1.3.1 she went from her body to
   the whole room in about half a second (gather 0.42 s, blast 0.3 s, room in 0.3 s), so it read as a cut.
   now one slow value carries her out: a short gather, her shell stretches along its own lines (b), and she
   unspools into the room over BODE_IN seconds (w); at the end she pulls back in over BODE_OUT seconds.
   release is slower than engage, so the way back is felt too. the other embodiments keep their own timing. */
const BODE_IN = 3.5,
  BODE_OUT = 6;
function smooth01(v) {
  v = clamp(v, 0, 1);
  return v * v * (3 - 2 * v);
}
function bodePhases(T) {
  const g = T < 0.9 ? Math.sin((T / 0.9) * Math.PI) * 0.8 : 0;
  const b = 0.45 * Math.sin(clamp((T - 0.5) / 2.5, 0, 1) * Math.PI);
  const w = smooth01((T - 0.6) / (BODE_IN - 0.6)) * smooth01((ff.dur - T) / BODE_OUT);
  return { g: g, b: b, w: w, k: clamp(w + b * 0.75, 0, 1) };
}

// writes what you have earned into this browser
function persist() {
  try {
    localStorage.setItem('ayvee.utopia', JSON.stringify(you));
  } catch {}
}
// adds n Echoes. every full hundred is a level, and a stack for Pelvy while he has room.
function earn(n) {
  if (n <= 0) return;
  you.echo += n;
  you.total += n;
  while (you.echo >= ECHO_MAX) {
    you.echo -= ECHO_MAX;
    you.level++;
    if (you.charges < AV.PELVY.maxStacks) {
      you.charges++;
      say(
        you.charges >= AV.PELVY.maxStacks
          ? "Pelvy is full and can't sit still. F gives one, S gives it all."
          : 'Pelvy holds ' + you.charges + (you.charges === 1 ? ' stack' : ' stacks') + '. Press F when the chorus hits.',
        3500,
      );
    } else say('Pelvy cannot hold more than three. Let him give it back: F.', 3200);
  }
  echoUI();
  persist();
}
// the small Echoes (taps, picking an embodiment): capped per session
function trickleEarn(n) {
  if (trickle >= TRICKLE_CAP) return;
  const k = Math.min(n, TRICKLE_CAP - trickle);
  trickle += k;
  earn(k);
}
// shows the Echoes on Pelvy's plate: the fill line, the count, the level, the pips, and the Focus button
function echoUI() {
  document.getElementById('echoFill').style.width = (you.echo / ECHO_MAX) * 100 + '%';
  document.getElementById('echoV').textContent = Math.floor(you.echo) + '/' + ECHO_MAX;
  document.getElementById('lvl').textContent = 'Lv ' + you.level;
  document.querySelectorAll('#pips s').forEach((q, i) => q.classList.toggle('f', i < you.charges));
  const fb = document.getElementById('focusBtn');
  fb.disabled = !you.charges;
  fb.classList.toggle('charged', you.charges > 0 && !ff.on);
  document.getElementById('pelvy').classList.toggle('charged', you.charges > 0 && !ff.on);
}
// staying earns: one Echo for every 30 seconds of listening
function stayEarns(dt, listening) {
  if (!listening) return;
  secAcc += dt;
  you.seconds += dt;
  you.per[shape] = (you.per[shape] || 0) + dt;
  /* α1.4: one Echo for every 30 seconds (was 15); the other half is what Pelvy catches from her bursts */
  if (secAcc >= 30) {
    secAcc -= 30;
    earn(1);
  }
}

/* fires a Focused Frequency on the embodiment that is on the stage.
     focusFire(false)  one stack: the Focus you know.                    key F, or a tap on the button
     focusFire(true)   everything Pelvy holds, spent in one go.          key S, or holding the button
   α1.3.1: on Bod-e every stack kicks her release up a level (ff.level):
     1  out of her body     she blooms and becomes the room, and the room swirls
     2  out of the room     the walls and the floor let go and run with the bass, the lights lock to it,
                            and she spills past the edges of the screen
     3  out of everything   her two white frames unhook and orbit, Pelvy gives his echo twice,
                            and she reforms from the outside in
   α1.5: on Gali, Hingez and Wren S spends everything too. Their own Focus stays theirs; what the stacks
   change on them is Pelvy (harder rings, his heart, the beams at three) and on Wren the cascade. */
// (its own name since the split: the browser has a focus() too)
function focusFire(all) {
  if (ff.on || !you.charges) return;
  /* α1.5: every stack counts on every embodiment now (it was Bod-e only): S spends them all, and every
     stack makes Pelvy's part harder (and on Wren, the cascade bigger) */
  const level = all && shape !== 'tyde' ? you.charges : 1; // Gali: one stack until her redesign (1.6)
  if (!god) you.charges -= level;
  you.focusFired++;
  ff = { on: true, t: 0, shape: shape, dur: FF_DUR[level], level: level, id: Math.random() };
  persist();
  echoUI();
  say(focusLine(level), 2400);
  if (shape === 'cyn') {
    cyn.goto = { x: 0.5, y: 0.85, z: 0.5, t: 3, launch: true };
  }
}
// moves the running Focus along, and ends it when its time is up
function focusClock(dt) {
  if (!ff.on) return;
  ff.t += dt;
  if (ff.t >= ff.dur) {
    ff.on = false;
    echoUI();
    say('...and back.', 1500);
  }
}
// what the message bubble says when a Focus fires
function focusLine(level) {
  if (shape === 'tyde') return 'Pelvy lets go. Gali splits.';
  if (shape === 'hinge') return 'Pelvy lets go. Hingez comes undone.';
  if (shape === 'cyn') return 'Pelvy lets go. Wren goes up.';
  if (level >= 3) return 'Pelvy gives everything. Nothing holds her.';
  if (level === 2) return 'Pelvy gives two. The room lets go.';
  return 'Pelvy lets go. Bod-e blooms.';
}
/* the Focus button: a tap fires one stack; holding it for a little over half a second spends them all */
const focusBtnEl = document.getElementById('focusBtn');
let focusHoldTimer = null,
  focusWasHeld = false;
focusBtnEl.addEventListener('pointerdown', () => {
  focusWasHeld = false;
  focusHoldTimer = setTimeout(() => {
    focusWasHeld = true;
    focusFire(true);
  }, 600);
});
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) {
  focusBtnEl.addEventListener(ev, () => clearTimeout(focusHoldTimer));
}
focusBtnEl.addEventListener('click', () => {
  if (!focusWasHeld) focusFire(false);
  focusWasHeld = false;
});
