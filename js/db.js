/* ======================================================================
   AY-VEE · THE DB
   what must not drift between builds

   CONTENTS
     · the version, and what each version brought (What's new)
     · the embodiments, the bands, Pelvy, the points, the lights
     · the settings of the wall lights and of Auto
   ====================================================================== */

/* the metadata db (statute, article 2): what must not drift between builds */
const AV = Object.freeze({
  version: 'α1.7',
  patch: 'VeilAcute CurVessels, Patch 1.5: They Come Alive',
  /* what each version brought, in plain words: shown under "What's new" on the home and in the guide (his ruling,
     20 Dec 2026: the versions live in the app). the full record is CHANGELOG.md. */
  PATCHES: Object.freeze([
    {
      v: 'α1.7',
      name: 'Pelvy moves in',
      day: '2 Jan 2027',
      what: [
        'Pelvy is in the room now, not on top of it. He goes behind her and comes out on the other side, gets small when he is far, and big when he comes up to look at you.',
        'He is a real little lantern: ribs, a flame, three tassels that come after him, and three rings that turn round him.',
        'His light falls on things: on Bod-e\u2019s strings, through Gali\u2019s water, on Wren\u2019s stones, and on the floor.',
        'When he wins a stack you see it: a ring opens wide round him and falls into place, and he makes a loop for it. At three his rings rattle and he hops at her: please.',
        'He hides behind her and peeks. He rests low over the floor. He pops up on the beat. On a Focus he dives into her and stays until she is back.',
        'The pale dots around him are gone. What she gives him are a few fine threads of her own colour.',
      ],
    },
    {
      v: 'α1.6',
      name: 'Three stand up',
      day: '2 Jan 2027',
      what: [
        'Bod-e, Gali and Wren are drawn by the graphics card now: real bodies, with real light. Tap them.',
        'Bod-e has a body to move now: a kick lands in her hips, rolls up her back, and her arms and hair come after. She picks her own moves, live, on any song.',
        'Two lines say where she is; the rest of her is light. A quiet note that holds is a thin thread down the middle of her, and nothing cuts it. Small things at the back of a song slip off her as hoops.',
        'Louder is sharper: her lines get brighter and finer, every string stays by itself, and her heart keeps its light inside her chest. Only her hands and her hair trail.',
        'The gaps between her strings are dark, so her colours stay clean, and what is behind her is darker than what is before her. On a hard bass her outline leaves her, three clean lines going out into the room.',
        'In a Focus she lets go: her light fills the whole room, from far behind her to past your eye, and the song decides how it is carried. Now and then a big drop does it too.',
        'She stands in the part of the window that is free, and grows when you slide the controls away or Immerse.',
        'Gali is a body of water. The lamp\u2019s light goes through her onto the floor.',
        'Wren is the only light in a room of black stone. How he flies has not changed.',
        'The frame readout is in the Lab, under numbers.',
      ],
    },
    {
      v: 'α1.5.2a',
      name: 'one file per part',
      day: '23 Dec 2026',
      what: [
        'Nothing new on the stage: the one big file is now one file per part, so each can be worked on without touching the others.',
        'If a part doesn\u2019t arrive on a weak connection, Ay-Vee says so and offers to load it again.',
      ],
    },
    {
      v: 'α1.5.2',
      name: 'the health check',
      day: '23 Dec 2026',
      what: [
        'Pelvy\u2019s water is back under her on slow songs, on fast screens too.',
        'Trails, sparks and bubbles last the same time on every screen.',
        'A song that can\u2019t be played is named and skipped. The queue goes on.',
        'Mic and Tab let your queue rest instead of emptying it, and let go of everything when they are off.',
        'A song from a link has its own row in the queue.',
        'Lab Record keeps every step when you move the song or the next one starts.',
        'The whole studio works from the keyboard.',
        'Calm light, in Layers: softer hits, slower light.',
        'Volume and sensitivity are remembered.',
        'What\u2019s new, right here.',
      ],
    },
    {
      v: 'α1.5.1',
      name: 'the icon and the home',
      day: '7 Dec 2026',
      what: [
        'Its own icon, and Ay-Vee as an app on the home screen.',
        'A home on every open: the veils power up, the four awake vessels take shape, Pelvy comes in, and start wakes the sound.',
      ],
    },
    {
      v: 'α1.5a to α1.5d',
      name: 'the studio',
      day: '23 to 24 Nov 2026',
      what: [
        'The HUD became hardware bolted to the window\u2019s corners, and everything you touch became light.',
        'Every control has its own colour. Layers and the Lab are holograms.',
        'A clip\u2019s sound no longer scratches or runs ahead, and its picture sits on an even 60 frames a second.',
      ],
    },
    {
      v: 'α1.5',
      name: 'They Come Alive',
      day: '23 Nov 2026',
      what: [
        'Bod-e\u2019s whole body moves with the song: she braces, crumples and bursts on the drop, and lets go on a held note.',
        'Pelvy fills with excitement and goes inside on Focus. Wren goes all around the room. Gali cannonballs.',
        'Thread: hold it while the element woven through a song plays, and they feel it every time it comes back.',
      ],
    },
    {
      v: 'α1.4',
      name: 'the Eclipse',
      day: '23 Nov 2026',
      what: [
        'Veils that curve with the song, and one home for the song: the disc, its crescent and the queue beside it.',
        'Clips of one, two or three minutes.',
      ],
    },
    {
      v: 'α1.3.2',
      name: '',
      day: '22 Nov 2026',
      what: [
        'Bod-e\u2019s Focus unspools instead of snapping. Pelvy became a lantern, with her reflection on the water.',
        'Clips are 1920\u00d71080. Auto follows the song\u2019s own arc.',
      ],
    },
  ]),
  /* the embodiments. a colour is said here once for the code (the home's vessels, Pelvy as he fills); the stylesheet
     has its own copy (--live, --c), and tools/scripts/files_check.mjs holds the two together. */
  EMB: Object.freeze([
    Object.freeze({ id: 'bode', name: 'Bod-e', awake: true, color: '#62f58a' }),
    Object.freeze({ id: 'tyde', name: 'Gali', awake: true, color: '#2ad4ff' }),
    Object.freeze({ id: 'hinge', name: 'Hingez', awake: true, color: '#b07bff' }),
    Object.freeze({ id: 'cyn', name: 'Wren', awake: true, color: '#ff8a2a' }),
    Object.freeze({ id: 'infility', name: 'In-Fil-Ity', awake: false }),
    Object.freeze({ id: 'kora', name: 'Juno', awake: false }),
    Object.freeze({ id: 'zeph', name: 'Zeph', awake: false }),
  ]),
  BANDS: Object.freeze([
    [30, 150, 'bass'],
    [150, 650, 'synths'],
    [650, 3200, 'voice'],
    [3200, 11000, 'highs'],
  ]),
  PELVY: Object.freeze({ companion: true, maxStacks: 3, band: [20, 60], echoPerStack: 100, throwEvery: 3, echoLife: 2.6, catchWorth: 0.2 }),
  /* α1.5.2 · where a report goes: the email Nate makes for his apps (his pick, 23 Dec 2026). while it is empty the
     card copies, shares and saves as before; with an address in it, Send it opens a mail to him, filled in. */
  TELL: '',
  POINTS: 900,
  LIGHTS: 7,
  /* α1.3.2 · Bod-e's wall lights (carried from Fable's α1.3.2): size as a share of the window's short side
     (smallest, largest), and how far from her middle they sit as a share of the long side (nearest, farthest).
     big / bigEvery: every third lamp is a real one, this big (22 Nov), so the room has a few lamps up close and the small ones far off. */
  BODE: Object.freeze({ wallLight: Object.freeze({ small: 0.11, large: 0.17, near: 0.3, far: 0.47, big: 0.26, bigEvery: 3 }) }),
  /* α1.3.2 · Auto follows the song's own arc (ruled 16 Nov 2026 on the chart; carried from Fable's α1.3.2).
     weights: how much each band counts in "how loud is the song right now" (bass, synths, voice, highs).
     listen: seconds that reading is averaged over.  open: where the top starts for a file.
     rise / letGo: seconds the top takes to follow the song up, and to let go again.
     slack + span: this far under its own top the song is still in its chorus; a span further down, in its verse.
     up / down: seconds the arc takes to climb and to fall.  verse / reach: the intensity at the bottom, and how far the top adds.
     patience / hurry: a song that has not once reached its top after this many seconds is simply quieter than
     where the top started, so the top comes down to it this fast (seconds) until it has. */
  AUTO: Object.freeze({
    weights: Object.freeze([0.4, 0.25, 0.2, 0.15]),
    listen: 1,
    open: 0.62,
    rise: 1.5,
    letGo: 60,
    slack: 0.03,
    span: 0.1,
    up: 0.6,
    down: 2,
    verse: 0.15,
    reach: 1.45,
    patience: 12,
    hurry: 3,
  }),
});
window.AV = AV;
