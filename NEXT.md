# Ay-Vee · what's next (open)

Carried from memory on 5 Dec 2026. Each new 1.x version gets a fresh chat.

## α1.6
- **2 Jan 2027 · α1.6 is live.** He wants builds released when they pass; a test copy only when several things could break. Pelvy's new body followed the same night
  (α1.7). Proposed next, from the movement test: bones and ears for Gali (she keeps one pose through a whole song), then Hingez (his
  slabs hardly swing, he is still flat, and his Focus burns to white). Wren moves well and needs none. (The dotted line his cinders draw along
  the window's edge in a Focus is his old smoulder, meant, but it looks flat next to his new room.) Owed: the copy on his PC for α1.6 and α1.7. The iPhone needs his hands.
- **28 Dec 2026 · the standing bodies.** Bod-e, Gali and Wren are drawn by the graphics card in the test copy (`preview/`, live under
  /preview/); the app itself is untouched. Gali's sketch was approved the same day; Bod-e and Wren followed in one go, with every
  look from before set aside (DESIGN.md, 13). Hingez is the one awake body that is still flat.
  - **29 Dec 2026 · Bod-e again:** the woven body is out. She is light holding itself in, rooted, and she fights for it
    (DESIGN.md, 13). Her Focus is approved. She got ears of her own (`preview/js/bode-ears.js`).
  - **30 Dec 2026 · Bod-e off the floor:** the root and the swing from side to side are out, his call. First she swam about the room: stiff and
    twitchy. Now she hangs in the middle and long waves go through her, as in his recording of her from before
    (`preview/js/bode-move.js`; DESIGN.md, 13). The breaking, the thrown light, the straight lines and her Focus stayed.
    **Turned down on 1 Jan 2027:** static, not dancing, too many strings to tell what answers what.
  - **1 Jan 2027 · Bod-e is in the test copy. START HERE.** The sketch he loved (`tools/sketches/bod-e/`), built so that she chooses for herself, live, on any song:
    `bode-hear.js` (what lands), `bode-rig.js` (her bones), `bode-dance.js` (what she means to do), `bode-light.js` (her sparks), `bode-around.js` (circles,
    hoops, thread, lines, hair), `bode-draw.js` (how it gets on the screen). DESIGN.md, 13 has her rules; who she is: her page in the private lore doc.
    - *Checked 1 Jan:* the whole function list on the test copy (172 runs: 157 pass, 15 need his hands), `bode_lines.mjs`, `bodies_lines.mjs`, `gali_lines.mjs`,
      `bode_time.mjs`, the linters, and a cold reader (20 findings; the ones that change anything are fixed, most with a line in `bode_lines.mjs`). Left from it: her
      rig still makes some hundred small arrays a step; worth a look only if his card shows hitches.
    - *Approved 2 Jan 2027*, nothing to add. 60 frames a second in his own clip on his PC, Focus included. Next: the ears for Gali, Wren (his look only) and Hingez.
    After her: her ears for the others, and a cold reviewer.
  - **Found on the way, for all of them:** on a loud master the bass band sits at its ceiling most of the time, so Gali, Wren and
    Hingez get a flat line there too. Bod-e's ears could serve everybody. It changes how all of them move and what Auto hears, so it
    is its own pass.
  - Where: `preview/js/card.js` (the graphics card, shared), and for each of them `*-light.js` (how light meets them) and `*-body.js`
    (how they move). The flat bodies stay in the app: they stand in where there is no graphics card, or until it is ready.
  - What changed outside them: `loop.js` calls `bodeFrame`, `galiFrame`, `wrenFrame`; `ears.js` leaves the hits to Gali; `hud.js`
    sends taps and shows the guard; `pelvy.js` lets him stay inside Bod-e and Gali; `shared.js` has the layers' new names.
  - Checks: `tools/standing/`.
  - **Owed before it ships as α1.6:** frames on his card for all three (loudest song, Focus on three stacks, a clip running); the whole
    function list on a machine with a graphics card; `time_check.py`; a cold reviewer; the guide's words; two or three stacks on
    Gali; the phone, by hand; `preview/` became the app on 2 Jan 2027 (α1.6).
- **Next session:** Hingez standing, then waking the asleep ones, one at a time: Zeph, Juno, In-Fil-Ity.
- Gali and Wren designed fresh by Claude, shown as sketches before any build; the approved 16 Nov sketches are dropped. Gali keeps her cannonball; her flat-water look does not show how quirky she is: a full visual/character rethink plus her Focus with Pelvy. Wren's movement and personality are fine; his look gets a redesign, so his place among the others is solid.
- Pelvy goes INSIDE each embodiment on Focus, relative to how each is made (e.g. Wren: Pelvy joins him for a sec, then on release Wren cascades into bursts of cinders all around).
- More "reactions" to music elements for Bod-e and Gali, giving them character. His standard: readable to the naked eye and anthropomorphic, like a person's emotional response.

## REAL LUX: the studio's own finish (α1.6, last in that version)

**What it is.** REAL LUX is the finish of the whole app: the atmosphere, not minimalism and not one spark on a still
page. Every app has its own version, never another app's skin. Five things make it:

1. **Depth in the field.** The background runs in a gradient with a direction. Never one flat fill, never neutral.
2. **Lines that flow.** A line changes colour along its length. Never one flat stroke.
3. **Shiny but matte.** A matte body with fine grain and one satin catch on the edge that faces the light.
4. **Type that sits right.** Few sizes, used the same way everywhere, even spacing, numbers that line up.
5. **Alive as a whole, even when still.** The surface does it. Nothing new moves at rest.

It is earned: the app does what it says first, so this comes last in its version and one finish covers everything new.

**Ay-Vee's version: dark lacquer in a room lit by whoever is awake.** The studio is already hardware built from shadow
(DESIGN.md, 1). What it lacks is a finish: the veils' edges are one flat blue from pin to pin, their shade is one even
dark, and the words sit on it small and equal. Give the hardware a body, and let the picked embodiment be the lamp in the
room.

- **Depth:** a veil's shade deepens from the lit edge back into its corner, from blue-black to near black, with a fine grain.
- **Lines:** a veil's edge runs from structure blue at the pins into the picked embodiment's own colour where it faces her.
  Pick another one and all the hardware relights. The current that already runs the edges takes the same two colours.
- **Shiny but matte:** one satin catch along the inside of each lit edge, strongest on the side facing the stage.
- **Type:** the ladder stays (26, 21, 17, 13, 11). The small words get air and even spacing; every number is even-width.
- **Holograms** stay without a frame. Their light falls off with distance from what called them.
- **The phone** still wears α1.4's layout and is waiting for its own system. That pass and this one are the same pass there.

**Holds:** no plates, no boxes, no white or grey ink; every control keeps its own colour; the floating bottom (queue,
disc, Pelvy) takes colour only; the stage behind her stays as dark as it is; Calm light. A veil's shade is redrawn only
when its shape or the picked embodiment changes, never per frame, and frames are measured before and after on his card.

**What proves it.** A still of every screen next to the version before, at real size on PC and phone. Turned to greyscale,
every plate and the field still show depth. No structural line of one flat colour is left (counted in the stylesheet and
the drawing code). Nothing new runs at rest. The app's own contrast, light and layout checks still pass. Put beside the
other apps, nobody would call it the same skin. The rules that come out of it go into DESIGN.md, each with its check.

## The saver (his spec, 7 Dec 2026, for the next Ay-Vee chat)
The home coming back on its own when the music has stopped, as a screensaver. It must not have to
be opened again every time a song ends while someone is busy on another screen. No
movement does not mean someone is away: they may be on another screen.
- A **saver** button in the screen tools (beside Clip and Immerse), **off by default**. Turning it on offers two
  things: the **mode** and, for "after", the **time**.
- Modes: **sleep** = the home comes back as soon as the queue ends; **after** = it comes back after **5 · 10 · 15
  minutes**, or **30** for the extreme cases (numbers locked).
- The clock starts when the queue ends (nothing playing). Mouse movement is not the trigger.
- **One touch wakes it** (any click or key) straight back into the studio: no start, no re-entering the app.
- Remembered per browser.

## From the health check
- **The styles, folded:** the HUD was drawn three times (1.3, the Eclipse, the studio) and each still lies over the one
  before, in `css/hud.css` and `css/computer.css`. Fold them into one while the finish is made (REAL LUX), not before.
- **The address for reports:** put it in `AV.TELL`; Send it appears by itself in Tell Nate.
- **Opening with no network:** a small helper file (a service worker). It changes how a new version reaches the phone, so it
  is its own pass.
- **Calm:** Gali's Focus is still the busiest (41 % of the screen on the loudest song).
- **Gali's back light** can flare over a readout: look at it in the redesign.

## Ideas to simmer (his)
- Room effects inside her existing room (a club), toggled on there: a spotlight from above, blackout before a slam, a rare strobe, beams through haze, the floor catching the light; e.g. a drop-in disco-ball-like fixture that is Focused Light™. No new room (2 Dec).
- The woven thread: Ay-Vee recognising the one element woven through each song he loves (often the sound hiding at the back) and reacting when it comes back — the thread mark (α1.5) is the start. His example: 22hrs, the faint violin/cello-like sound in the most peaceful bridge, 2:05 until the chorus.
- A Render button for frame-perfect offline full visualizers.
- Device dynamics for the beta phase: many phones, vertical monitors, PC and phone each with their own dynamics (features follow the device; Clip stays on PC). In alpha, builds fit his own PC windows and iPhone 16 Pro.
- A separate video-creation tool (sound isolation and clip editing moved out of Ay-Vee and the Scribe), with a niche: cinematic shorts of one luminous being centred in a dark void, mirrored symmetry, chromatic split on hits, tunnel-dive camera, colour shifting by section, his handle as signature — after Ay-Vee and the Scribe.

## Open for his hands
- His clip test of α1.5d (60 fps grid), and a clip of a real shared tab.
- Mic and Tab on his own machine: the queue rests, Play takes it up again.
- On the iPhone: does start wake the sound; Calm by eye.
- Thread on 22hrs, a real drop, frames on Wren's 3-stack Focus, Lab Record step count.
