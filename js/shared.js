/* ======================================================================
   AY-VEE · WHAT EVERY PART SHARES
   mood, clocks, Calm, the layer switches, the room lights
   ====================================================================== */

let chorus = false,
  paused = true,
  t = 0,
  last = performance.now();
let mood = 0; // 0 auto (sound decides), 1 verse, 2 chorus (forced)
let immersed = false,
  wakeLock = null;
/* α1.5.2 · Calm (AV22: the system asked for less motion and the stage moved just as much). hits land at a third, the
   highs flicker at a third, the four bands swell instead of jumping, the blast of a Focus opens without its flash,
   and she moves at half her pace. the embodiments, their colours and their Focus stay. */
let calm = false;
const CALM = { pace: 0.5, hit: 0.33, highs: 0.33, blast: 0.3, climb: 0.05, most: 0.75 };
// which embodiment is on the stage
let shape = 'bode';
// I: the intensity everything follows (0 quiet .. 1 chorus, up to 1.8 with sound). targetI: where it is heading.
let I = 0,
  targetI = 0;
let fps = 60,
  clk = 0,
  hostFade = 0.2; /* α1.3: clk = simulated seconds (sum of dt); hostFade = how much of the last frame the current embodiment wiped */
// the idle timer: with nothing playing (or a mood held), each embodiment does its own small thing when this runs out
let nextBurst = 1.2;

// the layer switches (the Layers panel flips these), and which switches each embodiment shows
const LY = {
  swirl: true,
  edge: true,
  bursts: true,
  grit: true,
  lights: true,
  lamp: true,
  floor: true,
  gwater: true,
  gfish: true,
  gfoam: true,
  gflowers: true,
  glights: true,
  glints: true,
  wtrail: true,
  wshards: true,
  wcoals: true,
  wdust: true,
  wfloor: true,
  hlight: true,
  hstrings: true,
  hveins: true,
  hmotes: true,
  pelvy: true,
};
const LYSETS = {
  bode: [
    ['swirl', 'Her light'],
    ['edge', 'Her two lines'],
    ['bursts', 'Her circles'],
    ['grit', 'The quiet things'],
    ['lights', 'Lights and rays'],
    ['lamp', 'Her heart'],
    ['floor', 'The floor'],
  ],
  tyde: [
    ['gwater', 'Water'],
    ['gfish', 'Fish'],
    ['gfoam', 'Foam and splashes'],
    ['glints', 'Glints'],
    ['gflowers', 'Sea-flowers'],
    ['glights', 'Lights'],
  ],
  cyn: [
    ['wtrail', 'Trail'],
    ['wshards', 'Shards and cinders'],
    ['wcoals', 'Coals'],
    ['wdust', 'Dust'],
    ['wfloor', 'Light on the stones'],
  ],
  hinge: [
    ['hstrings', 'Strings'],
    ['hlight', 'The light inside'],
    ['hveins', 'Veins and cracks'],
    ['hmotes', 'Motes'],
  ],
};

// the room lights. Bod-e's wall uses all of them; the other three rooms each borrow one or three.
const lights = [];
// hangs the lights at random places around the room (how many: AV.LIGHTS)
function lightsInit() {
  for (let i = 0; i < AV.LIGHTS; i++) {
    lights.push({
      ang: Math.random() * Math.PI * 2,
      orb: 0.36 + Math.random() * 0.1,
      ph: Math.random() * 100,
      sp: 0.06 + Math.random() * 0.07,
      drift: 0.05 + Math.random() * 0.05,
      ci: i,
      rad: 0.24 + Math.random() * 0.14,
      flick: 1,
      b: 0.5,
    });
  }
}
