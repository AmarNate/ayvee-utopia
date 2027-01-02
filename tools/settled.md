# Ay-Vee Utopia · the settled list

Every ruling and correction becomes one line here, in plain words, with what proves it holds. Every pass re-runs the whole
list before anything ships. The original wording is kept privately (23 Dec 2026).

## 8 Oct 2026 · the Clip fix

| what is settled | what proves it holds | result |
|---|---|---|
| Clip starts recording again: the block that starts it had ended up inside `clipRec.onstop` | function list lines `clip.key`, `clip.button`, `clip.noSong`, `clip.fromFile`, `clip.minute`, `clip.phone`: a clip starts, and the saved video is caught, opened, plays, is as long as it recorded and has the song in it | holds |
| `clipSaved(ty)` names the file by the type the recorder really used | the same lines: the file is saved with no page error and is named `.webm` or `.mp4` by the type the recorder really used | holds |
| The function list is built and run before anything else | `tools/functions.md` (110 lines, generated from the file and held against it), `tools/results/function-check-*.md` for α1.3.1 as received and α1.3.1 fixed | done |

## Found by the list, the same day

| what was found | what proves it holds | result |
|---|---|---|
| The Clip button had nothing listening to it (only the C key started a clip). Wired back to the same function. | the list's own check "a button nothing listens to" (fails on α1.3.1 as received, passes on the fixed build), and line `clip.button` | holds |

## 9 Oct 2026 · rulings on what the list found

| what is settled | what proves it holds | result |
|---|---|---|
| The Clip button stays | line `clip.button`, and the list's own check "a button nothing listens to" | holds |
| The dead-link message is mended | line `songs.link`: a dead link reads "Could not play that link...", the panel reads "Nothing loaded", Play keeps its icon, a good link afterwards plays | holds |
| Wren's light on the floor: version B (sheet `wren-floor-light-A-B.jpg`) | line `layer.cyn.wfloor`: the switch changes the picture; the sheet in `tools/results/` | holds |
| The list is not run on α1.3 for this fix | not run, by his ruling | - |

## 15 Nov 2026 · α1.3.1b

| what is settled | what proves it holds | result |
|---|---|---|
| Pressing Clip starts a clip on the live site too (it had never received the Oct mends) | this folder's build goes live; line `clip.button` PASS | holds |
| Tab clips: the tab's sound goes in (9 Oct) | line `clip.tab`-type check needs his hands: a clip with Tab on has the song once, in sync | needs his hands |
| After every upload to Pages, hard refresh (Ctrl+Shift+R) before testing | said at every handoff | standing |

## 16-17 Nov 2026 · the first α1.3.2 / α1.3.2a, rolled back on 22 Nov

That build was rolled back on 22 Nov, to α1.3.1. Its rows are kept here only for
what was carried over onto the new α1.3.2; the rest no longer applies.

| what was settled then | carried? | what proves it holds now |
|---|---|---|
| Auto follows the song's own arc | yes | line `tools.autoArc` |
| Sensitivity sits by Auto: in the bottom bar on the phone, in the row on the computer | yes | line `songs.sensitivity` (reachable, by Auto, PC and phone); line `phone.more` |
| Wall lights are kept off the middle | yes, then reshaped (see 22 Nov) | `bodeWallLights`, sheet 4 |
| Bod-e's light is dark and crisp on every machine | as a goal, met another way | 22 Nov row on white |
| Gali, Wren redrawn (16-17 Nov) | no: back to α1.3.1b's Gali and Wren until their own pass | - |

## 22 Nov 2026 · the new α1.3.2

| what is settled | what proves it holds | result |
|---|---|---|
| The build goes back to 1.3.1 and starts from there; base 1.3.1b | this build's diff is against α1.3.1b (`build/a1_3_2.diff`) | holds |
| The plan: 1.3.1's issues fixed, then the parts of Fable's version that worked, called 1.3.2; the UI overhaul is 1.4 | this build; 1.4 not started | holds |
| Gali and Wren stay as in 1.3.1 until their redesign | their code is α1.3.1b's, unchanged (diff) | holds |
| Bod-e's Focus unspools (video sheet 1), approved | `bodePhases`: body→room over 3.5 s, back over 6 s; Focus stills: plain white 0.00-0.01% of the frame | holds |
| Bod-e's everyday, crisp heads and the carried lamps (sheet 2), approved | `drawPins`; stills | holds |
| The wall lights are a little bigger, and only some of them | `AV.BODE.wallLight.big` = 0.26 on every third lamp; sheet 4 | his feel |
| Pelvy never looks pixelated; the lantern and the water (sheet 3), approved | `pelvyLantern`, `pelvyWater`; his layer at full size; he catches only her, never the room | holds |
| Floor lines multiplying on beat hits | owned by the old Pelvy (a copy of the whole stage laid near the floor); stills with Pelvy on/off; the new water catches only her | holds |
| A clip is always 1920x1080 | lines `clip.*` check 1920x1080; Chrome test: H.264 1920x1080 MP4 with sound | holds; AAC on his Windows Chrome needs his hands |

## 23 Nov 2026 · α1.4 (the Eclipse HUD)

| what is settled | what proves it holds | result |
|---|---|---|
| A fresh UI, modern, sleek and alive with the song; no house style (sketch C for the PC, borrowing from A and B) | sheets `a1_4_sheet1_pc.jpg`, `a1_4_sheet2_phone.jpg`; line `focus.release` | holds |
| The song list tappable, controls and list in one place | line `queue.rows` (tap plays, tap again pauses, x drops, grip drags); the queue sits beside the disc on the PC and opens from the disc on the phone | holds |
| Remove + reorder in the queue (card) | line `queue.rows` | holds |
| Nothing looks touchable that isn't | line `hud.touchable` | holds |
| Hide goes: Immerse, or slide away what you don't want; the slide-away tabs stay | line `hud.hide` (no button; H and the tab still work); `slide.*` | holds |
| Clip 2x / 3x for longer clips; not on the phone | lines `clip.length`, `clip.phone` | holds; a real 2x/3x clip in Edits needs his hands |
| The lamps stay; the light behind Bod-e goes; in Focus the lights go focused and edged | `bodeLamp` (no glow behind her; her middle light and pool stay); `bodeWallLights` (tight core + rim in Focus) | holds |
| Pelvy's size right; he roams, chases her Echoes, rushes in on Focus; catching counts; the economy stays | line `pelvy.catch`; `pelvy.staying` (1 Echo / 30 s); db `AV.PELVY.throwEvery 3, echoLife 2.6, catchWorth 0.2` | holds |
| Release: veils go acute and dark, only Focus burns | line `focus.release`; recording in chat | holds |
| Name stays Ay-Vee; VeilAcute CurVessel as early lore in the code; Utopia is the room | the lore block at the top of `index.html`; title reads "Ay-Vee · in Utopia" | holds |

## 23 Nov 2026 · α1.5 (They Come Alive)

| what is settled | what proves it holds | result |
|---|---|---|
| The HUD is fixed in position on the PC: only moved, and scaled where the buttons need it | `tools/scripts/fit.mjs` at 1915×908, 1729×927, 1920×1080: no control cut or overlapping, disc 46 px off the bottom; sheet `a1_5_sheet1_pc_fit.jpg` | holds |
| Bod-e: her whole body must react, not only her insides, and her frames always move | `bodeBody` (BODY in `bound3`, the shape both frames and her points share); recording `sketch_round3` | holds |
| The drop: she pulls in quickly, then bursts out | `bodeSlam`: crumple, burst to 1.6×, settle; her points keep up (`keepUp`) | holds |
| The held note: she fades slowly to see-through, snaps back, and the snap reverberates | `bodeLetGo` (0.85 s fade, hold, snap, three echo frames); rare (`susCool` 12-20 s); twice in 22hrs | holds |
| Pelvy and Bod-e together in Focus, approved | `pelvyLantern`, `pelvyGiving`; line `pelvy.stacks` | holds |
| Wren: cinders across the whole screen, embers sticking to its edges; the room does nothing, he does | `wrenStorm` (screen space), `wrenFly`; the room untouched | holds |
| The thread is about the moment that was marked | `fp.at`: in a file the thread is the stretch held; lines `thread.button`, `thread.key` | holds |
| The seam sits in the room, not flat on the screen, and is not too saturated | `threadLine`: in the room in depth, before her, her colour quieted; sheet `a1_5_sheet2_seam.jpg` | holds |
| Gali is redesigned in her own pass; her cannonball stays | only `galiCannonball` is new on her; one stack per Focus (line `focus.tyde`) | holds |
| Hingez: a WIP tag that is easy to see, and a note that pops up | tag + `wipNote`; line `hingez.wip` | holds |

## 23 Nov 2026 · α1.5a (the studio HUD, computer)

Rounds 1 to 4 (same day) solved numbers instead of the picture; round 5 started from the concept. Rows from round 4
that he kept are proven here too.

| what is settled | what proves it holds | result |
|---|---|---|
| No 8 px grid with corner boards, it smothers the room; keep the Eclipse layout, a system of Claude's own under it | `DESIGN.md` (the studio); no grid, the Eclipse pieces where they were | holds |
| The concept: the room is the room, the HUD is hardware, what you touch is light | sheets `a1_5a_sheet*`; this build | holds |
| Veils bolted to the real corners of the window at any size, no dead bands; each scales but anchors to its corner | `veil_check.mjs` rule 0 (WINDOW) at 1920×1080, 1904×901, 1729×927 | holds |
| Veils built from shadow, no flat fill with a cut edge; only the lit edge and the pins carry light | `veilShade` (shade carried past the window's edges, blurred); sheet 1 | holds |
| No boxes and no plates on the veils, just ink; every control its own colour; off = dimmed, no glow, smaller; touched or running = lit and grown | the colour code in the stylesheet (`--c`, `--off`, `--lit`); sheet 4 | holds |
| Nothing in the HUD is plain white | `ink_check.mjs`: 0 near-neutral ink in four states | holds |
| Layers, Lab and the Hingez note come out of what called them, float free, no veil, frame or box; closing pulls them back | `holo_check.mjs` (born at the source's centre, no veil, shuts at once, after-image 0.4 s, no box); sheets 2-3; clip | holds |
| The colour code (ears in string colours, lab red, playback live, embodiments their own) and the rest as shown | the stylesheet's colour code block; `DESIGN.md` §4 | holds |
| The picked embodiment keeps the lit rim | `#hud #shapes button.on::before` | holds |
| The playing row in the queue keeps its box | `.qrow.cur` unchanged | holds |
| The crescent is α1.4's curve, ~15% bigger, tilted toward its stack, never bent into a corner (round 4) | `veilCurve` k = 0, `leanFit`; veil check rule 1 | holds |
| Each veil is only as tall as its stack needs, so it takes no room from the room (round 4) | `fitHeight`, `data-fit="h"`, 21 clear | holds |
| The title veil's long top horn stays (round 4) | `#title` width 620 | holds |
| The shrink: small at rest, ~1.3x under the hand or for 8 s, the running one stays grown, on transforms (round 4) | `.blade button` scale 1 / 1.14 / 1.18 on a small base; `.warm` 8 s | holds |
| The floating bottom (queue, disc, Pelvy with his aura) takes nothing but the colour code | only colour rules touch `#track`, `#transport`, `#pelvy` | holds |
| The current on the veil edges and the spark on press: kept | `.vcurrent`, `B.boost` | holds |
| Pelvy leaves no straight line behind him | `pelvyTrail` keeps 0.25 s of path by time, in his colour, a jump clears it; sheet 5 (round 4 against this build, the same 10 s) | holds |
| The phone keeps α1.4's layout for now | `phone_same.mjs`: HUD pixel-identical to round 4 | holds |
| Found by the list: the small seek line at the middle of the arc must seek | line `songs.seekBar` PASS (the disc's slide arrow moved into its bottom row; slide lines all PASS) | holds |

## 23 Nov 2026 · α1.5b (the clip's sound)

| what is settled | what proves it holds | result |
|---|---|---|
| A clip's sound has no scratches and never speeds up | `clipTap` / `clipTapSound`; a clip's sound as long as its picture, the test song's bass hits all 0.500 s apart (`tools/scripts/clip_sound.mjs`) | holds; a real Tab clip needs his hands |

## Standing rulings from before α1.3.1 (Sept–Oct 2026), carried from memory on 5 Dec 2026

| what is settled | where it lives now |
|---|---|
| The song that started Ay-Vee: "right now" by onlywoke | lore |
| Ay-Vee works with online playlists, through Tab (26 Sept) | Songs / Tab |
| 0.x → Alpha 1.0, shown as α1.0 (25 Sept) | version mark |
| Ay-Vee and the Scribe share one version number: a release with updates is reshaped and renamed; one without is still renamed to match (26 Sept) | both builds |
| Sensitivity means how quiet a layer can be and still register, not how much it moves; each band read between its own floor and ceiling (18 Sept, built 0.4) | the analyser |
| Pelvy (coined 13 Sept): a companion, not a standalone embodiment; he is the Echo mechanism — gathers Echoes, holds at most 3 stacks, hoarding doesn't work because he trebles to oversaturation; Focused Frequency relieves him and he transmutes what he gathered into the Focus that releases the embodiment; the tremble is anticipation and wanting to give, not suffering | `pelvy*` |
| F spends everything Pelvy holds; 1, 2 and 3 stacks are three different Focuses, each kicking up her release fantasy a bit more (3 Oct) | `focus.*` |
| Hingez (25 Sept): literal hinges going unhinged ever so slightly and then going back in, in high-tech mythic realism — the frame some nasty material, the hinges made of frequency (WIP, flagged in the build) | `hingez.wip` |
| 900 points: the count is set by measurement against the frame budget, never offered as options (29 Sept) | statute |
| The test kit: Telo, right now, Growing Pain, lowerr, So proud, Death of a Daydream (sixth, 3 Oct), Astro Radio Disco, Possession, Your Type | `tools/` |
| Glass panes (3 Oct) | DESIGN.md |
| Live: https://amarnate.github.io/ayvee-utopia/ — after every upload, hard refresh (Ctrl+Shift+R) | standing |
| Its own icon, C (the release), home-screen name Ay-Vee; a home on every open: veils, title, the four vessels, Pelvy, start (also wakes the sound); the first-visit words with take the tour; a quiet loop on the homes only (7 Dec) | `AVHome`, scripts/home_check.cjs |
| No saver yet: when it comes, the spec is in NEXT.md (off by default; sleep = when the queue ends, or after 5 / 10 / 15 / 30 min; the clock starts at the queue's end, never on mouse movement; one touch wakes it straight into the studio) (7 Dec) | NEXT.md |

## 23 Dec 2026 · α1.5.2, and lines above that time has passed

| what is settled | what proves it holds | result |
|---|---|---|
| The function list exists and is run before anything else | `tools/functions.md` and `tools/lib.mjs` are in the repo; a fresh clone runs every line | holds again (α1.5c, α1.5d and α1.5.1 shipped without it) |
| Pelvy as lantern and water | `time_check.py water_120`: the water is there at 60 and at 120 | holds again |
| Start also wakes the sound | `found_check.py start_sound`: the sound engine is running after start | holds again; the iPhone needs his hands |
| Gali and Wren back to 1.3.1 until their redesign | α1.5 ruled additions on both; the redesign is α1.6 | replaced |
| A fresh UI, no house style (α1.4) | the studio HUD of α1.5a took its place | replaced |
| Everything is matched to what he sees at 120 frames a second | `time_check.py same_at_120`: at most 0.002 of 255 from the build before | holds |
| Reports go to an email made just for the apps | `AV.TELL`; empty hides Send it | waits for his address |
| Look, don't take: all rights reserved | LICENSE | holds |
| One bad song never stops the music | `found_check.py bad_song_stops_queue`, `review_check.py bad_behind_mic` | holds |
| The queue is never emptied by Mic or Tab | `found_check.py mic_empties_queue` | holds |
| Chat lines stay out of the public repo | this list, the changelog, the design rules and the code notes are in plain words; the last ones in the code notes went on 23 Dec (α1.5.2a) | holds |

## 23 Dec 2026 · α1.5.2a (the split)

| what is settled | what proves it holds | result |
|---|---|---|
| The split comes before α1.6, alone, and changes nothing he sees or presses | `same_picture.mjs` against α1.5.2: 82 moments, PC and phone; the whole function list, line by line the same | holds |
| It opens from disk as well as from Pages | `loading_check.mjs` opens both, PC and phone; `clip_from_file.mjs`: a clip made from disk | holds |
| Every file is asked for by its version | `files_check.mjs` | holds |
| Nothing half-built is ever seen or pressed | `loading_check.mjs every`: files late, files lost, files that come as something else | holds |

## 28 Dec 2026 · α1.6, the standing bodies (test copy)

| what is settled | what proves it holds | result |
|---|---|---|
| Gali's sketch, the wave that stood up, is approved | `preview/`; `tools/standing/gali_lines.mjs` | holds; frames need his hands |
| Every design direction for the embodiments from before the 3D ones is set aside; the rules may follow from how they are made now | DESIGN.md, 13. Replaces the look rows above for Bod-e (heads, lamps, wall lights, white frames) and Wren (light on the floor) | holds |
| Bod-e and Wren in one go, then the line-up is ready; the asleep ones are for the next session | `tools/standing/bodies_lines.mjs`; NEXT.md | waits for his eyes |
| Wren's flight stays exactly as it is | `bodies_lines.mjs`: the same spot on the screen, 600 frames, 0.00000 px apart | holds |

## 29 Dec 2026 · α1.6, Bod-e again (test copy)

| what is settled | what proves it holds | result |
|---|---|---|
| Bod-e stays ethereal: her body is her trying to contain herself, and she is the one light in the room | DESIGN.md, 13. Replaces the woven body of 28 Dec | waits for his eyes |
| She fights through her movement, and it shows at her rims | `bodies_lines.mjs`: a place opens, drags her, she throws herself back, it closes | holds |
| She is rooted | replaced on 30 Dec: it took the fluidity out of her | replaced |
| Focus is full release | `bodies_lines.mjs`: Focus on 1, 2 and 3 stacks, and back | holds; frames need his hands |
| Her Focus is loved: it stays as it is | what is new in her fades out as the Focus opens (`much`, `uWire`, `talk`) | holds |
| She was far too stiff: the bass, the voice and the melody have to be seen in her | `bodies_lines.mjs`: finds the beat and closes on it, pours while the voice holds and stops with it | waits for his eyes |
| The same note can still be moving: it is held, it stops, it shows up again | `bodies_lines.mjs`: one note, five times in, heard five times | holds |
| A digital voice is a straight line with a ripple too close to see until you zoom in; neither a vibrato nor a wobble | `bodies_lines.mjs`: straight 1, with a vibrato 0; ten square steps of ten | waits for his eyes |

## 30 Dec 2026 · Bod-e moves freely again (test copy)

| what is settled | what proves it holds | result |
|---|---|---|
| Her freeform movement from before was the right one; no root, no swinging left and right | `bodies_lines.mjs`: the line for how she hangs | waits for his eyes |
| The breaking and the effects stay | the lines for losing and closing a place; `bodies_lines.mjs` | holds |
| Her Focus stays exactly as it is | the same moments of the same song, before and after, side by side | holds |
| Her shape, pointed at both ends and never the same, is loved | `bode-light.js` untouched since; the same five numbers | holds |
| Her movement: not stiff, not twitchy, not a glide; she floats deliberately | `bodies_lines.mjs`: her heart stays in the middle, no jolt anywhere in two minutes of a hard song | turned down on 1 Jan: static, and she does not dance |

## 1 Jan 2027 · who Bod-e is 

| what is settled | what proves it holds | result |
|---|---|---|
| Start from the old Bod-e and her lore, not from a new body | NEXT.md, 1 Jan | built, he loves it (2 Jan) |
| She is not fighting; whether to spread across the room is a question she enjoys, and she flows through the states until she goes all out | his eyes, on the sketch | built, he loves it (2 Jan) |
| The mirror gave her a body: two halves that belong together, and the spread opens them equally on both sides | the sketch next to the 22hrs reel | built, he loves it (2 Jan) |
| The circles around her stay | a line in `bodies_lines.mjs`, with the build | built, he loves it (2 Jan) |
| She registers the song the way the old one did, and you can tell what answers what | old and new side by side, sound by sound | built, he loves it (2 Jan) |
| No build before he says it is her | he loved the sketch and gave the go, 1 Jan 14:01 | holds |

## 1 Jan 2027 · Bod-e's sketch, five rounds

| what is settled | what proves it holds | result |
|---|---|---|
| She is built on a rig: every part hangs off the one before it, and a hit travels through her | `tools/sketches/bod-e/rig.mjs` and the bare rig, looked at | holds in the sketch |
| Her spine is never a stick, her whole body is fluid, and it is slow: flowy, never a fast pulse | `curve.mjs` (bends about 37 and 27 degrees, an S most of the time), `smooth.mjs` (under 0.1 sharp turns a second in a hand) | holds in the sketch |
| On kicks, and when several things hit at once, you see her react and her body echoes | `react.py`, and his eyes | holds in the sketch |
| Hands are never raised and kept up stiff, and never sit on top of her body | his eyes | holds in the sketch |
| She reads as her, not him | his eyes | holds in the sketch |
| Two lines may say she has a body; never a closed skin round her | his eyes | holds in the sketch |
| In Focus the whole point is release: she keeps no form, the light fills real space and never lies on a sheet, and it does not move the same way all through | stills through the whole release | holds in the sketch, loved |
| Quiet things in the back of a song count, and a held line across a drop is the seam: the one thing that is not cut | the thread through the cuts, the white and the black | holds in the sketch, loved |
| A hit rises over a few frames, it never switches on | biggest change in one frame outside the spread | holds in the sketch |

## 1 Jan 2027 · Bod-e in the test copy

| what is settled | what proves it holds | result |
|---|---|---|
| She picks her own moves on any song, and hears kicks, claps, quiet hits and a held line live | `bode_lines.mjs`; on 22hrs her live ears catch what the sketch knew beforehand | holds, he loves it (2 Jan) |
| The same dance at 30, 60, 120 and 144 frames a second | `bode_time.mjs` | holds |
| Hands stay beside her head, never over it, and never snap | `bode_lines.mjs`, two minutes of a hard song | holds |
| A hit pushes her, it never jolts her | `bode_lines.mjs` (the fastest a hand ever goes) | holds |
| She lets go by herself on a big drop, rarely (45 s apart at least), and comes back by herself | `bode_lines.mjs`; on two whole songs, at their drops | holds, he loves it (2 Jan) |
| "I love how she moves, don't touch the movement" | the same song with the same luck (`SEED=7 film.mjs`): every bone, every frame, differs by 0 | holds |
| "Louder should mean sharper and brighter lines, not more haze. Trails only from the hands and hair, thin, fading fast. Save the haze for Focus" | `bode_lines.mjs` (how much of her is edge on a loud song); his song, before and after, same moments: lit area at 0:15 from 42% to 20%, edges doubled; the Focus is unchanged | holds, he loves it (2 Jan) |
| "I feel like there's a film over her" | 0:13 to 0:20 of his song with one layer left out at a time: the soft light lay over half the picture round her. Now a fifth, about what is left with no soft light at all; `bode_lines.mjs` (the gaps are dark) | holds, he loves it (2 Jan) |
| "when the bass hits hard and then she like kind of echoes. That was great" | her outline leaves her on a hard kick; `bode_lines.mjs` | holds, he loves it (2 Jan) |
| No white, no cuts and no black in calm light | `bode_lines.mjs` | holds |
| Her feet stand on the controls, never behind them, on his window | stills at 1904x901 | holds |

## 2 Jan 2027 · α1.7, Pelvy's new body
| ruling | proof | state |
|---|---|---|
| His kit stays; the body is rebuilt so he is in the room with her: behind her, in front, small when far, big when close, his light on her | `pelvy_lines.mjs`; lines `pelvy.*` | his feel |
| A new stack is a ring you see him win | `pelvy_lines.mjs` | his feel |
| Passing builds go straight to the live app; a test copy only when several things could break | α1.6 and α1.7 released that way | holds |
