# Ay-Vee changelog

## α1.7 · 2 Jan 2027 · Pelvy moves in
Base: α1.6. Asked: "a little bit of an update" for him, "like a VGU": his kit stays, his body and how he moves are new.

**What was wrong:** he was a flat drawing laid over the finished picture. He could not go behind anybody, never got smaller, his light
fell on nothing, he burned out to white where he crossed her, and his motes read as pale specks.
**Now** (`pelvy.js`: what he wants and how he gets there; `pelvy-body.js`: what he is made of, in each room):
- He has a place in the room, in R, and moves on springs: he overshoots, swings and lands. He has ideas (round her, a look at you, hide
  and peek, a rest over the floor), never the same one twice running; a hit pops him up; at three stacks he hops at her.
- One drawing of him, and a pen for every room: Bod-e's strokes, Gali's and Wren's pieces, and the flat one (Hingez, or no card).
  Bod-e hides him by her bones, Gali's water bends him and her floor gives him back, Wren's stones stand before him.
- His light: a little of his colour on Bod-e's strings near him (nothing else of her is touched: her movement and her light are as they
  were), on Gali's skin and through her, on the stones, on the floors.
- A stack that is won is a ring that opens wide and falls in, and a loop. A catch is a gold ring and a loop.
- From lime to her colour he goes round the colours, not straight across (with Hingez he met a grey in the middle). By Gali and Wren he
  keeps half of his own, or he was lost in them.
- His water under the flat selves is as it was. What he earns is as it was.
- Words: his paragraph in the guide.

**Checked:** the whole function list (172 runs: 157 pass, 15 need his hands, 0 fail; `tools/results/function-check-a1_7.json`),
`tools/standing/pelvy_lines.mjs` (a minute of him in every room: caught, in sight, never through her or the floor, behind
and in front, the same at 30, 60, 120 and 144 frames, calm, a Focus, the phone, no card), the other standing checks, the linters, and a
cold reader: 8 findings, all fixed but one (the pen for Gali's and Wren's rooms makes small lists every frame: 0.2 ms).

## α1.6 · 2 Jan 2027 · three stand up
Base: α1.5.2a. Asked: Gali and Wren designed fresh, Bod-e re-imagined so that she moves like somebody. Made in a test copy
(`preview/`, 28 Dec to 2 Jan) and released from it on his word; that folder only points here now.

**The card.** Bod-e, Gali and Wren are drawn by the graphics card (`card.js`): one card for everybody, a guard that takes detail
away when a machine cannot keep up, and the flat selves of α1.5 wherever there is no card, or while a lost one comes back.
- **Bod-e** has bones, and picks her own moves live, on any song (`bode-hear`, `bode-rig`, `bode-dance`, `bode-light`, `bode-around`,
  `bode-draw`). A kick lands in her hips and travels; a clap takes a shoulder; a quiet hit slips off her as a hoop; a held line is the
  thread. Louder is sharper, never hazier, and the gaps between her strings are dark. On a hard bass her outline leaves her as three
  clean lines. In a Focus, and now and then on a big drop, she keeps no form and is the whole room, then comes home.
- **Gali** is a body of water. The lamp's light goes through her onto the floor.
- **Wren** is the only light in a room of black stone. How he flies has not changed.
- She stands in the part of the window nothing lies over, and grows when the controls slide away, in Immerse and in a clip.
- Words: the guide for all three, the layers' names, and Wren is a he in his guide.

**Checked:** the function list (`tools/results`), the standing checks (`tools/standing`: her ears on real sound, the same at 30, 60,
120 and 144 frames a second, two minutes of a hard song, a lost card, no card, calm light), the linters, a cold reader (20 findings,
fixed), and his own clip: 60 frames a second on his PC, a Focus included.
**Needs his hands:** the iPhone. None of this could be tried on a real one.

## α1.5.2a · 23 Dec 2026 · the split
Base: α1.5.2. Asked: `index.html` into files, before α1.6 rewrites two whole characters. Nothing on the screen changes and
no control does anything else, so it is a letter.

**The files.** 10,417 lines in one file became the page (its markup and the list of files), 26 scripts and 7 stylesheets,
cut along the contents that stood at the top of the script. Plain scripts in a fixed order, sharing one set of names: script
modules would be refused when the page is opened from disk. Every file opens with what it is and what is in it. Every file is
asked for by the version, so a browser never mixes two builds.
- Bod-e is four files (body, ribbons, guard, bode); the values every embodiment reads each frame sit at the end of `song.js`.
- The cut itself was proven before anything else was touched: all 600 statements of the script, the home, the MP4 writer, the
  2,641 lines of style and the markup are the same as before.

**Out on the way:** the styles of the glass, the bend, the fissure and a few parts nothing wears; two icons and a filter;
eight names nothing read, and three more behind them; the home's own list of the four vessels and Pelvy's list of their
colours (both read the db now); the old release notes at the top of the page (they are here); the last chat lines in the notes.
`focus()` is `focusFire()`: in a shared set of names it would have replaced the browser's own.

**New, because files can be late or lost** (one file could not):
- The home's dark stands over the studio from the first moment, and no key gets through until the home is up.
- A file that never comes, comes as something else or breaks while loading: "Part of Ay-Vee did not arrive. load it again".

**Checked**
- `same_picture.mjs` (new): the same seed, clock and sound on both builds. Four embodiments at rest, on three stacks and after,
  Calm, the home, the first visit and its tour, every panel and card, the queue, the HUD away. 82 moments on PC and phone: the
  stage the same to the last bit, the screens too (the browser's own drawing wobbles by 2 of 255 on some twenty pixels).
- `loading_check.mjs` (new): from the site and from disk; the last six files late, or only the last; each of the 33 files lost
  three ways.
- The whole function list on α1.5.2 and on this one, on the same machine: 172 lines, not one different (156 pass, 15 need his
  hands, one fails on both: Wren's coals are too faint for the test to see).
- `time_check.py`, `found_check.py`, `review_check.py`, `clip_check.py`, `strangers_check.py`, veil, ink, holograms and home:
  as before. A clip made from disk: 9.97 s of picture, 9.86 s of sound.
- Frames, on the test machine without a graphics card: the same (17 and 17 loud, 15 and 15 in a Focus on three stacks).
- Four tools that could not run were mended: the tab clip's stand-in, the clip from disk (it stopped at the home), the home
  check against a build that has a home, and the icon maker's folder.
- The three linters run clean for the first time, and their rules are in the repo (`tools/lint/`).
- A cold reviewer read the split against the old file: four findings and five small ones. All four were in the moments
  while files are still coming; they are fixed and each has its line in `loading_check.mjs`.

**Costs:** on a phone line (60 ms away, 10 Mbit, nothing packed) the home is up about a tenth of a second later, 0.63 s where it
was 0.53: many files are asked for, not one. After that the browser has them.
**Not touched, named:** a stylesheet that is very slow leaves the page empty until it comes (before, there was nothing to
wait for). The HUD's three layers of style still lie over each other (NEXT.md).
**Web guides checked:** script priority. Not used: every script is needed before the first press, so none goes first.

## α1.5.2 · 23 Dec 2026 · the health check
Base: α1.5.1. Asked: the 26 findings of the health check of 22 December, fixed before the redesign (α1.6). Rulings: reports
go to a new email made just for the apps (the button is ready; it shows once the address is in `AV.TELL`); look, don't take
(LICENSE); matched to what is seen at 120 frames a second.

**Time, not frames**
- **Pelvy's water** (the reflection a beat late) is kept by age, so it is there at 120 frames a second on slow songs: 100 %
  of the time at 60 and at 120, where at 120 it used to go missing.
- **Trails, wipes, sparks, bubbles, glints and ribbons** last the same time and give the same light at 30, 60, 120 and 144.
  At 120 the picture is α1.5.1's: four moments of each embodiment, at most 0.002 of 255 apart.
- **Below 40 frames a second** a frame makes no more sparks than at 40, so a slow frame never makes the next one slower.
- **The guard's** first step (glass flat) changed nothing and is gone; each of the three left lightens the picture.

**Mic and Tab**
- Two quick presses open one microphone, not two; a press while the browser is asking says so. Tab off lets go of every copy
  of the tab's sound, a running clip's too. A tab that stops sharing by itself says so.
- The queue rests while Mic or Tab is on, and Play takes it up again. It used to be emptied without a word.

**The queue**
- A song that cannot be played is named, marked and skipped; the queue goes on, also when it was found out behind the mic. A
  file and a link have their own words.
- A link has its own row. While it loads, every row already does what it says.
- Next pressed fast, or as the very first thing, plays the right song. Dropping a paused song's row does not start the next.
- A file name can no longer run as page code. A picture or video dropped on the window no longer opens in place of Ay-Vee.
- The list follows the song that is on, wherever you last clicked.

**Keyboard and screen readers**
- Rows (song, grip, x), the crescent and the HUD tab are reached with Tab and named. Arrow up and down on a grip moves the
  row. Space on a switch flips the switch. Where the keyboard is shows as light.
- Cards (guide, Tell Nate, ?, What's new) take the keyboard: nothing behind them answers, Esc closes them (from the text box
  too), and the place is given back.

**Kept**
- Broken or blocked browser storage no longer stops the page; numbers that cannot be read start clean, and a Thread that
  could not be stored says so. Volume, sensitivity and Calm are remembered.

**Calm light**, new: a switch in Layers, on by itself when the system asks for less motion. Lower light, half the pace, softer
hits, no blasts; Echoes and Focus keep real time and Pelvy still catches. Flashing area on the loudest song here: Bod-e 41 % to
10 %, Gali 57 % to 6 %, Wren's and Hingez's Focus under 3 %, Gali's Focus 92 % to 41 %. A rough measure, not the official test:
it makes no promise of safety. A clip made in Calm is as dark as the screen.

**The home**
- Fits every window tried (his two, laptops from 1280 x 593, phones from 360 x 640 and 375 x 553): the words sit from the bottom up, the
  vessels take what is left. The calm line and "α1.5.2 · what's new" are on it. Songs dropped on the home start.
- Start wakes the sound (it only said so before).

**What's new**, a card with this version and the ones before it, from the guide and from the home.

**Clip:** a clip started before any song has the song at its own time; stopped while frozen, picture and sound are the same
length; the mic says a clip of it is silent; the bubble sits under the clip plate.
**Lab Record:** keeps every step when the song is moved or the next one starts; each part carries the name of what was on.
**Immerse** is left whole by Esc, H and the HUD tab, also before the browser has answered. **Thread** lets go when the window
loses the keyboard, the song changes, the mic takes over or the queue is cleared. **The hidden HUD** is no longer drawn (it
wrote an error a frame), and the studio is not drawn behind the home.

**Words changed:** "past that he trembles" is out; the Ears are "four strings, top right"; the Lab sits under Ears; no more
"in More", "use Track", "Pick an audio file"; new: "Could not play “…”. The file is damaged, or it is not a song.", "Resting:
…", "That tab stopped sharing, so there is nothing to hear.", "The browser is still asking. Answer its question first.", "Your
songs never leave this device. Echoes, threads and settings live in this browser only.", "Report copied. Paste it to Nate."

**Checked:** the function check is back in the repo and runs from a fresh clone (`tools/lib.mjs` rebuilt; test songs are
made by `tools/make_test_songs.py`). 172 lines, all pass but one: Wren's coals are too faint for the test to see, on α1.5.1
too. A cold reviewer read every changed line: 13 findings and 6 small ones, fixed, with nine new checks that fail on the
version before it (`tools/scripts/review_check.py`).
**Not touched, named:** the old recorder (browsers without the video encoder) still ends the picture early when stopped while
frozen. Pelvy keeps about 73 small pictures of himself at 120 frames a second, where it was 40.
**Web guides checked:** dialog, drag and drop, accessibility, background processing. The cards are not the browser's own
`<dialog>`: the message bubble has to stand over them.

## α1.5.1 · 7 Dec 2026 · the icon and the home
Base: α1.5d. Asked: "a round of app icons ... can you just also include Av here too? It's the one that we can start
pushing to people for testing", and an idle home that animates with a little button to start. Icon C, the release (his
pick); the home's storyboard (board 5) taken as drawn (his answer to that one question did not come through; he sees
it on the sheets before it ships); it shows on every open.
- **The icon** (C, the release): the vessel gone acute, the held light breaking out of its mouth in the Ears' four
  colours. Drawn by the app's own code (`AVHome.icon`, `scripts/make_icon.cjs`), in icons/ (1024, 512, 192, 180),
  with `manifest.webmanifest` and the home-screen tags: on an iPhone's home screen it is its own app, **Ay-Vee**.
- **The home:** the studio powers up (the veils' lit edges trace in from the window's corners), "Ay-Vee Utopia"
  lights, the four awake vessels (Bod-e, Gali, Hingez, Wren) curve into shape one by one in their own colours, each
  holding its light, Pelvy's lantern comes in and roams, and **start** lights in his lime. While it waits: the vessels
  breathe (soft to a little acute and back), a current runs the veils now and then, Pelvy roams. PC: the vessels in a
  row; phone: a 2 x 2.
- **Start also wakes the sound:** it presses the first-visit card's own Just start, so what it does is unchanged.
  On a first visit the card's words sit on the home word for word, with **take the tour** (presses the card's own
  Take the tour). The old card no longer shows; its words and buttons are the home's now.
- While the home is up, no key reaches the studio behind it; Enter or Space is start.
- No boxes, no plates, just ink (DESIGN 2): start and take the tour are lit words.

Saver (the home coming back on its own) is not in this build, by his call: his spec is in NEXT.md for the next chat.
The full function check (functions.mjs) could not run: its helper `lib.mjs` was never in the repo (it lived in an
old session's folder). `scripts/home_check.cjs` checks the home, the start and the tour, and proves the studio after
start is the old build's studio after Just start, control for control. Rebuilding lib.mjs is in NEXT.md.

## α1.5d · 24 Nov 2026 · the clip's picture on a 60 fps grid
Base: α1.5c. Reported: a clip lags now and then. The 22hrs clip: sound fixed (169.92 s against
169.93 s of picture), but 1382 skipped frames in 170 s, mostly every 4th or 5th frame, 53 fps on average.
- Owner: Clip took a picture when 14.7 ms had passed since the last one, checked once per screen refresh. His screen
  is 144 Hz (confirmed): two refreshes (13.9 ms) came too early, the third (20.8 ms) too late, so it recorded about
  48 a second and every 4th or 5th slot of the 60 came out empty. Simulated: the old rule skips ~2000 times per 170 s
  at 144 Hz, every 4 frames.
- Fix: each refresh is placed on its nearest slot of a fixed 60 fps grid, a filled slot waits, every picture is stamped
  on the grid. Simulated: 0 skips at 120, 144, 165 and 240 Hz (60 Hz about as before).
- Checks run (his call, light): the rule simulated per refresh rate; a real clip from a local file (sound holds, every
  picture on a grid slot). Not run: the whole function check, the frame check. Only Clip code changed.

## α1.5c · 24 Nov 2026 · the clip's sound, from a file on disk
Base: α1.5b. A probe, opened from the file on disk: "worklet module refused ... blob:null", the old reader:
1104 holes, 11.3 s lost in a 44 s clip.
- A page opened from disk has no origin of its own and refuses its own blob: address, so α1.5b's audio-thread reader
  never started there. The worker now loads from a data: address (blob: as the second try). Tested opened from disk:
  "data: loaded", 9.9 s of sound for 9.95 s of picture, 20 bass hits all 0.500 s apart.
- The old reader (used only where the worker can't start) keeps its time now: a deep queue (maxBufferSize 1000) and
  every hole filled with silence counted in whole pieces. Forced onto it: 9.6 s of sound for 9.85 s of picture.
- Checks NOT run on α1.5c (his call, to save usage): the whole function check and the frame check. Only Clip code and
  the version changed against α1.5b, which passed them.

## α1.5b · 23 Nov 2026 · the clip's sound
Base: α1.5a. Reported: a clip's sound scratches, and speeds up when it does, most at the beginning.
- **Owner, measured:** the clip's sound was read on the page's own thread, the one that draws her. Whenever a frame
  ran long (the clip starting up, a hit, a Focus), the browser dropped the sound that piled up meanwhile, and the
  encoder glued the rest together: a click at every seam, and the song running ahead of the picture. His 22hrs clip:
  172.3 s of picture, 162.0 s of sound. The test machine: 9.9 s of picture, 4.6 s of sound, 243 holes.
- **Fix:** the sound is read on the audio thread (an AudioWorklet), which never drops anything, and every piece is
  stamped by its own sample count, so it always lasts as long as the song. Where a browser can't, the old way stays.
- **Proof:** the same 10 s clip with a 3-stack Focus in it: 9.7 s of sound against 9.8 s of picture, 19 bass hits
  every one 0.500 s apart (before: 3 hits, 1.35 to 1.58 s apart).
- Not touched: the picture, the encoder settings, Mic clips (silent, as ruled), everything outside Clip.
- Checks: every-function check, 164 runs, 147 PASS, 13 NEEDS HIS HANDS, 4 FAIL, each re-run: `lab.panel` read the Lab
  mid-birth on a loaded machine; the Lab and Layers lines now wait 0.6 s for the hologram to settle (a test change,
  named), then PASS alone and under load, twice. `lab.record` ×2 and `thread.key` are the known timing lines on the
  2-core test machine (as in α1.5a). Every Clip line as in α1.5a: 4 PASS, 3 his hands.

## α1.5a · 23 Nov 2026 · the studio HUD (computer)
Base: α1.5a round 4 (the tilted crescent). Concept agreed, sketched on the real
build at his window (1904×901) with a clip, his yes on the card, then built in one pass.
- **The veils are hardware, bolted to the window's own corners** at any size: the title and the embodiments top left,
  Ears top right, the screen tools bottom right. No more dead bands at the sides (at 1904×901 they were ~150 px each).
  Each veil still scales with the window. The stage, the disc and the floating bottom stay centred on it.
- **Veils are built from shadow:** the dark side of the curve, blurred so it falls off into the room, carried past
  the window's edges so nothing lightens where it meets them. Only the lit edge (structure blue) and the pins carry
  light. The flat fill is gone. The shade is redrawn only when the veil's shape changes, not every frame.
- **Touch light:** no lens rims, no plates, just ink. Every control has its own colour: off is that colour dimmed
  (no glow, smaller), lit under the hand / for 8 s after use / while running is the same colour lit and grown.
  The single grey-violet `--unlit` is gone; nothing in the HUD is plain white or grey (ink check: 0 in four states).
- **The colour code:** the ears in their string colours, the lab and Clip in record red, playback in the live
  colour, the embodiments in their own (Bod-e green, Gali cyan, Hingez violet, Wren orange; the asleep ones in
  structure blue), and his yes on the rest: Auto teal, Thread gold, Mic pink, Tab sky, Freeze ice, Immerse
  sapphire, ? baby blue, Tell Nate citrine.
- **Holograms:** Layers, the Lab and the Hingez note have no veil, frame or box on the computer. They are born out
  of what called them (0.55 s) on a dark aura and pulled back into it on close (0.4 s after-image; the panel itself
  shuts at once). The Hingez note moved 34 out: it sat on the embodiments curve (in round 4 too).
- **The picked embodiment keeps its plate** (his ruling): the chevron rim lit in her own colour, dark inside.
  The WIP tag is ink, not a box. The message bubble is ink on its aura, in the live colour.
- **The disc's slide arrow moved off the seek arc** (found by line `songs.seekBar`, failing alone on round 4 too): it sat
  on the arc's middle, so a click there slid the disc away instead of seeking. It sits in the disc's bottom row now,
  after the volume, inside the circle.
- **The shade is its own layer:** sharing an SVG with the moving current made the browser blur it again on every
  repaint (8% of the frame at 1904×901 on the test machine). On its own layer it costs nothing measurable.
- **Veils refit at once when the embodiment changes** (Hingez's wider plate poked through the curve for up to 2 s).
- **Pelvy's trail keeps its time** (he saw a long straight line behind Pelvy): it kept twelve frames, so on a slow
  frame it drew his path as long straight chords in a fixed lime. Now a quarter second of his path, in his own
  colour, judged by speed per second; a jump clears it instead of being drawn.
- Not touched: the phone (pixel-identical HUD), the floating bottom beyond the colour code (the playing row keeps
  its soft box, his call), the crescent and its tilt, fitHeight, the title's long horn, the shrink and grow sizes,
  the current and the spark, the release, every embodiment.
- Checks (test machine: 2 cores, software drawing; his card is the truth for frames):
  veil check PASS at 1920×1080, 1904×901, 1729×927 × default, Layers, Lab, Hingez · ink check 0 near-neutral ink in
  four states · hologram check PASS · phone HUD pixel-identical to round 4 · every-function check on the shipped
  build: 164 runs, 148 PASS, 13 NEEDS HIS HANDS, 3 FAIL, every FAIL re-run alone: `lab.panel` PASS twice;
  `lab.record` the known timing line on this machine (8.7 of 10 steps a second, passed alone earlier; his hands, as
  in α1.5); `thread.button` (pc) a timing window: the button lets go 200-340 ms after a seek against a 400 ms limit
  (round 4: 60-300 ms), the thread code untouched, named for his hands · round 4 as received for comparison: 164 runs,
  141 PASS, 12 NEEDS HIS HANDS, 11 FAIL on a shared machine · frames at 1904×901, both orders: Bod-e loud 14.7 vs 15.0
  (noise), 3-stack Focus 13.6 vs 12.3 (faster).
- Tools: `veil_check.mjs` (veils against the window's edges, holograms as free things, ink room instead of lens
  padding), `ink_check.mjs`, `holo_check.mjs`, `phone_same.mjs`.

## α1.5 · 23 Nov 2026 · VeilAcute CurVessels, Patch 1.5: They Come Alive
Base: α1.4. Three sketch rounds, recorded from the real build, before anything was checked.
- **Bod-e's body moves with the song** (her frames and her insides together): the bass throbs her, the synths ripple her shape. Her reactions live in her body now: on a build both frames squeeze narrow and stretch tall; on the drop she crumples, then bursts out, overshoots and settles (1.1 s); when the song stops she freezes and dims, and exhales when it comes back; on a held note after a hit she thinks of letting go: she fades see-through into the room, holds, snaps back, and the snap reverberates as three echo frames (2.4 s, rare: 12 to 20 s apart). Her Focus is untouched.
- **Pelvy comes alive.** The tremble is gone: he warms toward the colour of whoever is on stage as he fills, moves faster and bouncier, and at three stacks hops at her (PLEASE PLEASE PLEASE). His plate hops instead of trembling. On Focus he charges (the only time he is still), rushes in and goes inside: Bod-e's core for the whole Focus, giving rings out of him (harder per stack, beams at three); the gap in Hingez; Wren for a second, then she cascades.
- **Wren all around.** On Focus, little wrens are let out over the whole screen (14 / 32 / 70 by stacks), swooping and looping, cinders fly off them, and from two stacks the embers that reach the edges of the screen stick there and smoulder about 8 s. Her own movement untouched.
- **The thread.** Hold Thread (by Auto) or T while the element woven through the song plays. In a song file the thread is the stretch held, on every play; on a tab or the mic, the same notes in the same shape (strict). While it plays Bod-e calms, and a seam runs through the room in depth, behind her, in her colour, layered with what crosses it. Kept per song in this browser (ayvee.threads).
- **Gali:** her cannonball on the drop. Her other reactions, her look and Pelvy's Focus on her wait for her redesign (1.6); she keeps one stack per Focus until then.
- **Every stack counts** on Hingez and Wren too (S spends them all).
- **Hingez is flagged as still being made:** a glowing tag on his card (WIP on the phone, under his name), a note beside his card when he is picked, a line in the guide.
- **PC fit:** the disc lifted 30 px (its lowest row 46 px off the bottom, was 16), Clear queue clear of the queue's arrow, the Ears blade 40 px wider so the sens ? sits inside a 1920 window.
- Bubble copy changed: "Pelvy is full and can't sit still. F gives one, S gives it all." (was "...He is trembling to give it back...").
- The moments, heard on 22hrs played through: the build and drop at 0:12 and the bridge (1:59, 2:05), a drop at 0:18, the held note twice (0:13, 0:41), the hush at the end (2:44).
- Checks: 164 runs, 149 PASS, 15 NEEDS HIS HANDS, 0 FAIL (four lines failed on a shared machine and were re-run alone: two passed, lab.record is timing on the two-core test machine and needs his hands).


## α1.4 · 23 Nov 2026 · the Eclipse HUD
- New look from what Ay-Vee is now (VeilAcute CurVessels): blades of veil with one curved edge ending in pinned points, lens buttons, the song in a dark disc eclipsed by a crescent of light whose arc is the seek. Live colour = whoever is on stage.
- Motion with the song: curves bow with the bass, sway with the synths, a pulse runs the edges with the voice, pins glint with the highs. Release (Focus): everything goes acute and dark, only Focus burns. Reduced motion respected.
- One home for the song: queue beside the disc (PC) / opening from the disc (phone); every row taps to play, x drops, grip drags; names cleaned; Link box behind a Link button; the debug status line and the second seek line are gone.
- Grouped by purpose: Ay-Vee in Utopia (? and Tell Nate), Embodiments + Layers, Ears (meter as strings, Auto, Sensitivity, Mic, Tab, Freeze, Lab), the song, Pelvy + Focus, the screen (Clip, Immerse). Hide button removed (H still works).
- Clip 1x / 2x / 3x (1-3 minutes), PC only.
- Bod-e: the glow behind her removed; wall lamps focused and edged in Focus.
- Pelvy roams the room, chases and catches the Echoes her bursts throw (0.2 each), rushes in on Focus; time earns 1 Echo / 30 s (was 15).
- Early lore of Ay-Vee in a comment at the top of the file.
- Checks: 159 runs, 146 PASS, 13 NEEDS HIS HANDS, 0 FAIL (3 timing lines failed on a shared machine, passed alone).


## α1.3.2 · 22 Nov 2026
Base: α1.3.1b. The first α1.3.2 (16-17 Nov) and Grok's α1.4 were rolled back by Nate's call.

- Bod-e's Focus unspools: body to room over 3.5 s, back over 6 s, from one value (`bodePhases`). The bloom is her colour and adds only what the wipe takes away, so it never runs to white (0.00% plain white on every Focus still).
- Bod-e's points: crisp spark heads; the points near her wall lunge on hits (5% against 1.8%).
- Pelvy: a lantern friend (core, blue shine, three rings for his stacks, motes he gathers, trembles when full) and her clean reflection on dark water a beat late. He catches only her, so the floor lines no longer double. His layer is full size.
- Clip: 1920×1080, up to 60 fps, 30 Mbps, H.264 on the graphics card via WebCodecs, AAC (or Opus) sound, MP4 via mp4-muxer 5.2.2 (MIT, inline). The old recorder takes over where the encoder is missing. The plate answers at once; the encoder is asked a few seconds after load.
- Carried over from the first α1.3.2: Auto follows the song's own arc, Sensitivity by Auto, the wall lights as lamps on the walls (every third one big, his note), her middle light with a core.
- Gali and Wren: back to α1.3.1b.
- Tools: `brightRGB` in lib.mjs (bright() counted the alpha channel); the Clip lines check the 1920×1080 size; `tools/probe/capture.py` records the build frame by frame.

## α1.3.1b · 15-16 Nov 2026
Base: α1.3.1 as mended on 8-9 Oct (the build in this folder before tonight). The live site had never received
those mends: GitHub held the build from before 8 Oct, so the Clip button, dead links and Wren's floor light
were broken live until this folder goes up.

- Tab clips carry the tab's sound (ruled 9 Oct). A recorder keeps one sound track, so a clip has the tab's
  sound or the song's, never both. Mic clips stay silent, as ruled.
- A frozen stage refuses to start a clip ("Unfreeze first") instead of saving an empty file.
- The version reads α1.3.1b on the title, the meta tag, the top bar and in reports.
- tools/functions.mjs: the Lab record line accepted only "α1.3.1"; it now accepts a lettered re-ship.

Checks: the every-function check on α1.3.1b, 151 runs: 148 the same as α1.3.1, 3 "broken since" = the
version-pinned Lab record lines; re-run after the test fix: 3 PASS. 0 FAIL in the end.
Needs his hands: a clip with Tab on (the song in it once, in sync).
What is not in it: the clip bitrate, the Focus whiteout, the clip's Opus sound (next Ay-Vee session).

## α1.3.1 · 8-9 Oct 2026
See CHANGE-NOTE.md.
