# Ay-Vee · the studio (α1.5a)

Ay-Vee's own design system for the computer, written 23 Nov 2026. Its rules come from this design, not from a
textbook. It replaces the Eclipse doc. The layout underneath is still the Eclipse (α1.4): balance in
disproportion. What changed is what each piece *is*.

The concept was approved in round 5. Why there was one: rounds 1 to 4 solved numbers (curve fits,
gaps, a check that passed) instead of the picture that was described. A passing check is not a picture.

## The concept: a sci-fi studio

**The room is the room. The HUD is hardware in it. What you touch is light.**

Three kinds of thing, and nothing else:

| kind | what it is | where it lives |
|---|---|---|
| **hardware** | the veils: the title, the embodiments, Ears, the screen tools | bolted to the window's own corners |
| **light** | every control, every word | on the veils, or floating (the queue, Pelvy, the disc's song) |
| **hologram** | Layers, the Lab, the Hingez note | spawned out of what called them, floating free in the room |

The stage (the 1920 × 1080 room the embodiment lives in) stays centred and scaled to the window. The disc and the
floating bottom (queue, disc, Pelvy with his aura) stay on it. Only the hardware leaves the stage for the window.

## 1 · The veils are hardware

- **Bolted to the window's corners at any size.** Each veil scales with the window (the stage's scale) but anchors
  to its own corner: the title and the embodiments top left, Ears top right, the screen tools bottom right. No
  dead bands at the sides. In stage pixels the window runs past the stage by `--ax` on each side and `--ay` top and
  bottom; a corner veil is pulled out by exactly that.
- **Built from shadow.** A veil is the dark side of its curve: black at 72%, blurred 26 so the dark falls off past
  the curve into the room. The shade runs on past the window's edges (90 stage px) so the blur never lightens it
  where it meets the window. Never a flat fill, never a visible cut edge.
- **Only the lit edge and the pins carry light.** The edge in structure blue `#8fd6ff`, the pins a paler blue.
- **The crescent is α1.4's curve** (k = 0), about 15% bigger, **tilted toward its stack** (both horns pinned, the
  belly leans, `lean` from -0.3 to 0.3 by leanFit). Never bent into a corner.
- **Each veil is only as tall as its stack needs** (fitHeight, `data-fit="h"`, 21 clear). No empty tail.
- **The title veil's long top horn stays.**
- **The current runs the edges; a press sends a spark down its veil.**
- The shade follows the veil's rest shape, not every bow of the bass, so it is redrawn only when that shape
  changes (a new size, a new tilt, the picked embodiment, the release). A blurred path is dear to redraw.
- A veil refits at once when the picked embodiment changes (a wider plate must never poke through its curve).

## 2 · What sits on the veils is touch light

- **No boxes and no plates, just ink.** A control has no lens rim and no face at rest. Its box is only where the
  hand lands.
- **Every control has its own colour** (`--c`). Two states of one colour:
  - **off** (`--off`): that colour mixed 58% into the dark. Muted, no glow, smaller (0.9; inside a veil the small
    size is the rest size).
  - **lit** (`--lit`): that colour with 18% light, a glow in its own colour, grown: 1.14 under the hand or for
    8 s after use (`.warm`), 1.18 while running. Behind lit ink, a soft round of its own colour, never a shape.
  - Everything grows by transform, so nothing around it moves.
- **Nothing in the HUD is plain white or grey.** Words that are only read take their family's colour, dimmed
  (38% into the dark). The ink check (`tools/scripts/ink_check.mjs`) fails any visible ink whose colour is
  near-neutral.
- **The picked embodiment is the big plate** (his ruling): its chevron rim lit in her own colour, dark inside.
  The others are small names, off.
- The release (Focus) keeps α1.4's ruling: every curve goes acute, the HUD goes dark, the edges flare.

## 3 · What spawns is a hologram

- Layers, the Lab and the Hingez note **come out of the thing that called them** (Layers of …, Lab, Hingez's
  name): they grow from its centre in 0.55 s, bright and a little blurred, then settle.
- **No veil, no frame, no box.** A dark aura under the ink (3, 9 and 18 px of black) so it reads over the room.
- **Closing pulls it back into its source** (0.4 s). The panel shuts at once, so every way of closing (Close,
  the D key, opening the other panel) sees it shut; an after-image plays the way back with nothing to press on it.
- Holograms are free things: they sit on no veil's curve. They float beside their source's corner.
- Reduced motion: no growing, no pulling back; they simply appear and go.

## 4 · The colour code

Every family gets a hue. Off is the dark version of that hue; on is the hue lit.

| family | colour | who |
|---|---|---|
| the ears | their string colours | bass `#ff4d6a`, synths `#ff9c3a`, voice `#62f58a`, highs `#b07bff` |
| the lab | record red `#ff3d66` | Lab, Record, Mark, numbers, the Lab hologram, Clip and its lengths |
| playback | the live colour | play, previous, next, repeat, volume, the queue, the song in the disc, Pelvy's words |
| the embodiments | their own | Bod-e `#62f58a`, Gali `#2ad4ff`, Hingez `#b07bff`, Wren `#ff8a2a`; the asleep ones in structure blue |
| the controls of their own (his yes, 23 Nov) | | Auto `#3fe0c5`, Thread `#ffd64a`, Mic `#ff5c8a`, Tab `#5ab8ff`, Freeze `#a8e6ff`, Immerse `#4a8cff`, ? `#8fd6ff`, Tell Nate `#ffd64a` |
| structure | `#8fd6ff` | veil edges and pins, section labels, sensitivity, the title |

## 5 · Two ladders, like a curve (kept from the Eclipse)

- **Space** steps by about ×1.6: **5 · 8 · 13 · 21 · 34 · 55**.
- **Type** steps by ×1.25 from the song's name: **26 · 21 · 17 · 13 · 11**, section labels whisper at 10 in
  tracked capitals.

## 6 · The disc holds its song (kept)

Everything in the disc keeps **13** inside its circle; its lowest row keeps **21** above the stage's bottom. The
floating bottom is his favourite part: only the colour code touches it.

## 7 · Pieces are sized by what they hold (kept)

No piece has a size of its own choosing: each is its content plus its breath, so they differ.

## 8 · How it is checked

- `tools/scripts/veil_check.mjs` at 1920 × 1080, 1904 × 901 and 1729 × 927, with nothing open, Layers open, the
  Lab open and Hingez picked:
  0. every veil's straight sides sit on the window's own edges (its corner);
  1. everything held sits on the dark side of its veil's curve, at least 13 clear;
  2. free things and holograms sit on no curve;
  3. every control's ink keeps 6 px from its touch box on each side;
  4. the disc rules above;
  5. no two controls overlap, no control sits on a label, nothing is cut by the window.
- `tools/scripts/ink_check.mjs`: no plain white or grey ink in the HUD, in the same four states.
- One hit fails.

## 9 · The home (α1.5.1)

Before the studio, on every open: the room powers up first (the veils' lit edges trace in from the window's corners,
structure blue), then the title ("Ay-Vee" in structure blue, "Utopia" in the lamp lime), then the four awake vessels
curve into shape one by one, each in its own colour holding its own light, then Pelvy's lantern comes in, then
**start** in his lime. Quiet loop while it waits (the homes only, his ruling 7 Dec 2026): the vessels breathe, a
current runs the veils, Pelvy roams on a slow figure of eight. Everything is a lamp or ink: no boxes, no plates. The
first visit carries the old card's words word for word (blue-tinted ink, never grey) and **take the tour** in gold.
Start presses the card's own Just start (the sound wakes on that tap); the home pulls back into the studio in 0.4 s.
It is laid out from the bottom up (α1.5.2): the words first, at their full size, then start, and the title and the vessels
take what is left. PC: the vessels in a row. Phone: 2 x 2 where there is room (his), one row on a tighter screen; Pelvy
never roams over a name; its veils stay in the corners, clear of the words. Under everything: the calm line on a first
visit, and the version with **what's new**. Checked by `scripts/home_check.cjs`.

## 10 · Calm light (α1.5.2)

For eyes that need less, and on by itself when the system asks for less motion. The stage's light at 0.6, her clock at half
pace, hits and highs at a third, blasts at 0.3, chorus never past 0.75, the bands slow to rise and fall. What it never
touches: the song, the Echoes, the length of a Focus. Quieter, not emptier: she is still there and Pelvy still catches.
The switch sits in Layers and wears the ladder of every other light: dimmed when off, lit when on.

## 11 · Where the keyboard is (α1.5.2)

Shown as light, never as a box: the control under the keyboard brightens and carries its own colour round it. Only while he
moves with the keyboard. Cards take the keyboard and give it back where it was.

## Phone

The phone layout keeps α1.4's and moves onto its own system in its own pass.

## 12 · Where it lives (since α1.5.2a)

The palette and the materials: `css/base.css`. The parts every panel is made of: `css/parts.css`. The Eclipse underneath:
`css/hud.css`. The studio on the computer: `css/computer.css`. The phone: `css/phone.css`. The cards, the tour: `css/cards.css`.
The home: `css/home.css`. A later file wins over an earlier one. How the veils are drawn and move: `js/studio.js`. An
embodiment's colour is in the db (`AV.EMB`) and in the stylesheet, and `files_check.mjs` holds the two together. While files
are missing there is only the home's dark, a little cool light in its middle, and two lines of ink.

## 13 · The standing bodies (α1.6, in the test copy)

**A body in 3D is built like 3D (1 Jan 2027).** Rig first: anchors that hang off each other, each one later the further out it sits. Look at the
bare rig before any light goes on it. Then a real camera, real places for the floor and the lights, and light that has a near and a far.
Small sounds touch the light; only kicks and claps push the body. Bod-e's sketch is the reference: `tools/sketches/bod-e/`.

On 28 Dec 2026 every look an embodiment had before was set aside. What stays is who they are: their names, their colours, what
they do with a song. These rules come out of the first three (Gali, Bod-e, Wren).

- **A body is made of something, and it is what its name already says.** Gali is water. Bod-e is light
  that dances.
  Wren is a spark. The material decides everything after it.
- **One light, and it does real work.** Every body has one light, and that light lands on something: through Gali onto the floor, out
  of Bod-e's heart over the whole room, from Wren over the stones. If a light is only drawn and lands nowhere, it goes.
- **The three relate to light differently:** Gali bends it, Bod-e is it, and lets it go, Wren carries it through the dark. The next one needs a fourth way.
- **Depth is shadow.** What the light does not reach stays black. Nothing is lifted to be seen.
- **The song moves the material, not a size.** Bass, voice, build, drop, hush each do what that material would do.
- **A Focus changes where you are, not how bright it is.** You see Pelvy through Gali; Bod-e lets go and goes
  round you; Wren leaves nobody in
  charge of the room.
- **Bod-e is light with a body to move** (1 Jan 2027; it replaces everything said here about her from 28 to 30 Dec: the woven body, the fight, the
  hanging wave). She enjoys the room, and the question whether to let go. What holds for her:
  - *She chooses, the song moves her.* What she means to do is slow and hers (`bode-dance.js`: a way for her arms, a side to face, a turn, for four or
    eight beats). What happens in the song lands in her rig and travels (`bode-rig.js`). The two never mix: no hit sets a pose.
  - *A hit is a push.* It takes three hundredths of a second to arrive, and the more she is already thrown about, the less the next one adds.
  - *Her hands are on a way, never in a place,* loose, and beside her head, never over it or lying on her.
  - *Her light is late, her heart is not.* Her heart is the smallest and the clearest thing in the room, and everything streams from it.
  - *Louder is sharper, never hazier* (his ruling, 1 Jan). While she is herself, a loud song makes her two lines brighter and finer. Nothing of her
    stays in the air but her hands and her hair, thin and soon gone: no echo of her body, no old copies of her lines, and the string behind each spark
    is the way it went on her, not the way she went. What echoes on a hard bass is her outline, as three clean lines, never a soft copy. The light of her heart stays inside her chest. The haze is saved for letting go (`haze()`).
  - *The gaps are dark* (1 Jan). He reads depth from light against shadow, so nothing may lie between her strings: soft light stays close to what is
    bright, and ten colours spread over each other are a grey film. What is behind her is darker, what is before her brighter. A line that shines gets
    more colour, never paler, its colours run into each other, and every string is fine at both ends.
  - *Two lines, never a skin.* They turn with her outline, and the note she hears is a light on them.
  - *Every kind of sound has one answer:* a kick is the hips and a circle; a clap a shoulder; a quiet hit a hoop at its own height; a held line the
    thread; the voice opens her chest and carries the light out of her hands. So you can tell what answers what.
  - *When she lets go she keeps no form.* The same light fills a real room, from behind her to past your eye, and is carried: thrown, a wheel, a
    fountain, a tunnel, two wings, a breath. No two in a row the same. Three rings stay, as what all of it is read against.
  - *The cuts, the white and the black come once,* at the moment she lets go, never in calm light; the thread goes on through all three.
  - *She stands where nothing lies over her:* between the top of the window and the song's controls, and grows when they go.
- **Nothing goes white, nothing is a square, nothing is a drawn outline.** The brightest channel bends under 0.92.
- **Movement that was already right is not touched.** Wren is on the same spot of the screen as before, to the pixel.

## For the next system

Every new UI gets its own DESIGN.md with rules born from its own design. Traditional techniques are tools for
making rules, not the rules themselves.

## 14 · Pelvy (α1.7)
- **He is somewhere, always.** A place in the room, a size that follows from it, something that can hide him, and a light that lands on
  something. If he can only be drawn on top, he is not in that room yet.
- **One lantern, many pens.** He is made once (`pelvyDraw`). A new room brings its own line and its own glow, never its own Pelvy.
- **He wants something.** What he does comes from an idea with a reason a person could name: curious, shy, tired, greedy, begging. He never
  drifts for the sake of drifting, and never does the same thing twice running.
- **Springs, held back a little too little.** That is where the play is: he arrives late, overshoots, swings, lands.
- **Every ring is a thing that happened.** It is won in front of you, it is lit while he has it, and it goes when he gives it.
- **His own colour stays readable.** He fills with hers, but never so far that he is lost in front of her.
