# Ay-Vee Utopia

**A music visualizer that reads a song the way I hear it: in layers.**

▶ **Live:** https://amarnate.github.io/ayvee-utopia/

Most visualizers react to "loudness". Ay-Vee splits a song into separate layers (bass, low end, voice and harmonics, and the hits) and gives each one its own floor and ceiling. So a quiet verse still moves the picture as much as a loud chorus, and a repeating bass line reads as a pulse, not noise.

## What's in it
- **Embodiments.** Named characters (Bod-e, Gali, Hingez, Wren; more asleep) that each move to the music in their own way
- **Focus.** A companion, Pelvy, gathers echoes from the song. Release them for a Focus moment; one, two or three stored echoes each release a different, bigger effect
- **Layer reading.** Four bands, each scaled to its own range, plus a bass pulse detector that finds the beat subdivision
- **The thread.** Hold Thread (or T) while the one element woven through a song plays; every time the song reaches it again, the embodiments feel it
- **Listens to what you're playing.** A browser tab (YouTube, Spotify web) or the microphone
- **Clip recorder.** Save a video of the visualizer dancing to your song, with the tab's sound
- **Calm light.** Lower light, half the pace, softer hits. On by itself when your system asks for less motion
- **Lab.** Live readouts of every layer and the frame rate, for testing
- **Phone and PC layouts,** each designed on its own

## How it's made
Designed by me, built by directing Claude. I set the vision, the look and the rules, test every build on a fixed six-song test kit, and rule on how it feels. Claude writes the code. Each release is checked function by function (`tools/`, runs from a fresh clone), with frame-rate checks on the heaviest moments. Three small ones in November and December went out without the full check; it is back.

**Your songs never leave your device.** There is no server.

The look is my own design language, **Frequency Realism**: a dark field, bevelled plates, circuit traces, and light that behaves like real light.

**Status:** alpha (α1.5.2a), in active development. Added to an iPhone's home screen it is its own app, Ay-Vee, and every open starts on its home.

## Where things are

```
index.html      the page, and the list of the files in the order they are read
js/             one file per part: db, ears, focus, bode, pelvy, hingez, wren, gali, hud, studio, clip, home ...
css/            the look: base, parts, cards, hud, computer, phone, home
tools/          every check, its helpers, its list and its last results
```

It opens from the site and straight from disk: plain scripts, nothing to build, nothing to install.

## Checks

```
node tools/scripts/files_check.mjs               # every file named, in order, by this version; one colour per embodiment
node tools/scripts/loading_check.mjs every       # half loaded, and with each file lost in turn
AVLINT=/tmp/lint node tools/lint/run.mjs         # the linters (tools/lint/README.md)
node tools/scripts/same_picture.mjs old new      # two builds, pixel for pixel (after moving code around)
python3 tools/make_test_songs.py                 # stand-in songs, made here
node tools/run_functions.mjs                     # every function, one line each (about an hour without a graphics card)
python3 tools/scripts/found_check.py             # what the health check found
python3 tools/scripts/review_check.py            # what the cold reviewer found
python3 tools/scripts/time_check.py              # the same light and length at any frame rate
python3 tools/scripts/clip_check.py              # clips, opened and measured
python3 tools/scripts/strangers_check.py         # keyboard, screen reader names, calm, senseless use
```

The results of the last run are in `tools/functions.md`.

## Licence

Look, don't take: all rights reserved (LICENSE). The clip's MP4 writer is mp4-muxer by Vanilagy, MIT.
