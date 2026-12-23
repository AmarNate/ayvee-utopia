"""Makes the stand-in songs every check plays, fresh, into tools/songs/ (never in the repo, never his music).
   python3 tools/make_test_songs.py        needs ffmpeg for the two .mp3 files
   What each one is for:
     test one / two / three   12 s, a kick every half second, a pad and a voice, each in its own key
     short a / b              3 s, so a queue can be heard running out
     beeps, beeps44, beep2s   a sharp beep every 0.5 s (48 and 44.1 kHz) or every 2 s: is a clip's sound in step?
     bass                     40 s, loud wall to wall, deep bass
     arc                      loud 22 s, 30 dB quieter 8 s, loud again 12 s: does Auto follow the song?
     swings, quiet, silence, left, clipped, 8k, long20   the odd ones
     corrupt.mp3, empty.mp3, notes.txt                   not songs"""
import os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('AVSONGS', os.path.join(HERE, 'songs'))


def save(name, a, rate=48000):
    """a: one row (mono) or two (stereo), -1 to 1"""
    a = np.atleast_2d(a)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(a.shape[0])
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(a, -1, 1).T * 32767).astype('<i2').tobytes())


def song(secs, key=110.0, rate=48000, beat=0.5, level=1.0, bass=0.6):
    """a kick on every beat, a pad that swells, a voice that comes and goes, hats"""
    t = np.arange(int(secs * rate)) / rate
    b = t % beat
    kick = np.sin(2 * np.pi * (50 * b + 6 * (1 - np.exp(-30 * b)))) * np.exp(-9 * b)
    pad = sum(np.sin(2 * np.pi * key * m * t) / m for m in (2, 3, 4)) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 6))
    voice = np.sin(2 * np.pi * key * 8 * t + 3 * np.sin(2 * np.pi * 5 * t)) * np.clip(np.sin(2 * np.pi * t / 4), 0, 1)
    hats = np.random.default_rng(7).normal(0, 1, len(t)) * np.exp(-60 * ((t + beat / 2) % beat))
    return level * (bass * kick + 0.13 * pad + 0.16 * voice + 0.07 * hats)


def beeps(secs, every, rate=48000):
    t = np.arange(int(secs * rate)) / rate
    return 0.8 * np.sin(2 * np.pi * 880 * t) * ((t % every) < 0.06)


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, key in (('one', 110.0), ('two', 130.8), ('three', 98.0)):
        save(f'test {name}.wav', song(12, key))
    save('short a.wav', song(3, 110))
    save('short b.wav', song(3, 146.8))
    save('beeps.wav', beeps(60, 0.5))
    save('beeps44.wav', beeps(60, 0.5, 44100), 44100)
    save('beep2s.wav', beeps(60, 2))
    save('bass.wav', np.tanh(1.6 * song(40, 82.4, bass=0.95)))
    arc = song(42, 110)
    arc[22 * 48000:30 * 48000] *= 10 ** (-30 / 20)
    save('arc.wav', arc)
    sw = song(30, 110)
    save('swings.wav', sw * (0.05 + 0.95 * (np.sin(2 * np.pi * np.arange(len(sw)) / 48000 / 10) > 0)))
    save('quiet.wav', song(30, 110, level=0.03))
    save('silence.wav', np.zeros(30 * 48000))
    one = song(30, 110)
    save('left.wav', np.stack([one, one * 0]))
    save('clipped.wav', song(30, 110) * 9)
    save('8k.wav', song(30, 110, 8000), 8000)
    mp3 = lambda src, dst, *a: subprocess.run(['ffmpeg', '-v', 'error', '-y', *a, '-i', os.path.join(OUT, src), '-b:a', '64k', os.path.join(OUT, dst)], check=True)
    mp3('test one.wav', 'test one.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-stream_loop', '39', '-i', os.path.join(OUT, 'clipped.wav'), '-t', '1200', '-ac', '1', '-b:a', '32k', os.path.join(OUT, 'long20.mp3')], check=True)
    open(os.path.join(OUT, 'corrupt.mp3'), 'wb').write(np.random.default_rng(3).bytes(60000))
    open(os.path.join(OUT, 'empty.mp3'), 'wb').close()
    open(os.path.join(OUT, 'notes.txt'), 'w').write('not a song\n')
    print(len(os.listdir(OUT)), 'files in', OUT)


if __name__ == '__main__':
    main()
