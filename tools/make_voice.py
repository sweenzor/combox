"""Regenerate the announcer clips in voice/. The game does not need this: the clips are already there.

pip install sherpa-onnx==1.12.26 soundfile numpy scipy   (and ffmpeg on the PATH)
Model: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-en-v0_19.tar.bz2
Usage: python tools/make_voice.py path/to/kokoro-en-v0_19 output_dir
"""
import pathlib, subprocess, sys, tempfile

import numpy as np
import sherpa_onnx as so
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ARENA = {'first': 'First blood!',
 'spree': 'Killing spree!',
 'rampage': 'Rampage!',
 'dom': 'Dominating!',
 'unstop': 'Unstoppable!',
 'god': 'Godlike!',
 'wicked': 'Wicked, sick!',
 'm2': 'Double, kill!',
 'm3': 'Multi, kill!',
 'm4': 'Mega, kill!',
 'm5': 'Ultra, kill!',
 'm6': 'Monster kill!',
 'm7': 'Ludicrous kill!',
 'm8': 'Holy shit!',
 'head': 'Head shot!',
 'denied': 'Denied!',
 'clear': 'Inbox destroyed!',
 'win': 'You have won the match!',
 'wipe': 'Total wipeout!',
 'flawless': 'Flawless victory!',
 'three': 'Three!',
 'two': 'Two!',
 'one': 'One!'}
SHAPES = {"s1": "Point.", "s2": "Line.", "s3": "Triangle.", "s4": "Square.", "s5": "Pentagon.", "s6": "Hexagon!", "s7": "Super hexagon!", "again": "Again!"}

model, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
tmp = pathlib.Path(tempfile.mkdtemp())
kokoro = so.OfflineTtsKokoroModelConfig(
    model=str(model / "model.onnx"),
    voices=str(model / "voices.bin"),
    tokens=str(model / "tokens.txt"),
    data_dir=str(model / "espeak-ng-data"),
)
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=kokoro, num_threads=2)))


def speak(text, voice, speed):
    a = tts.generate(text, sid=voice, speed=speed)
    x = np.array(a.samples)
    loud = np.where(abs(x) > 0.02)[0]
    return x[max(0, loud[0] - 200) : loud[-1] + 900], a.sample_rate


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, args)], check=True)


def shift(x, sr, semitones, tempo):
    r = 2 ** (semitones / 12)
    sf.write(tmp / "in.wav", x, sr)
    ffmpeg("-i", tmp / "in.wav", "-af", f"asetrate={int(sr * r)},aresample={sr},atempo={tempo / r:.4f}", tmp / "out.wav")
    return sf.read(tmp / "out.wav")[0]


def save(name, y, sr, rate):
    sf.write(tmp / "clip.wav", y, sr)
    ffmpeg("-i", tmp / "clip.wav", "-ac", 1, "-b:a", rate, out / f"{name}.mp3")


def fade(y):
    y[-3000:] *= np.linspace(1, 0, 3000)
    return y


# Arena announcer: pitched down, thickened with a lower double, saturated, in a metal hall.
rng = np.random.default_rng(3)
for name, text in sorted(ARENA.items()):
    a, sr = speak(text, 9, 0.8)
    parts = [shift(a, sr, -2, 0.9), shift(a, sr, -7, 0.9), shift(a, sr, -1.7, 0.89)]
    n = max(map(len, parts))
    main, low, double = (np.pad(p, (0, n - len(p))) for p in parts)
    x = main + 0.2 * low + 0.35 * double
    x = np.tanh(x / abs(x).max() * 1.4)
    x = sosfilt(butter(2, 95, "high", fs=sr, output="sos"), x)
    x = x + 0.9 * sosfilt(butter(2, [1800, 5200], "band", fs=sr, output="sos"), x)
    t = np.arange(int(sr * 0.75)) / sr
    hall = rng.normal(size=len(t)) * np.exp(-t * 7) * 0.022
    hall[0] = 1
    for ms, gain in ((23, 0.3), (41, 0.22), (67, 0.16), (140, 0.13)):
        hall[int(sr * ms / 1000)] += gain
    y = fade(fftconvolve(x, hall)[: n + int(sr * 0.55)])
    y = np.tanh(y / abs(y).max() * 1.5)
    save(name, y * 0.95 / abs(y).max(), sr, "48k")

# Shape names for the stars: a cleaner voice with two short echoes.
rng = np.random.default_rng(1)
for name, text in SHAPES.items():
    x, sr = speak(text, 3, 0.9)
    x = np.tanh(x / abs(x).max() * 1.6)
    t = np.arange(int(sr * 0.5)) / sr
    room = np.zeros(len(t))
    room[0], room[int(sr * 0.09)], room[int(sr * 0.18)] = 1, 0.28, 0.13
    room += rng.normal(size=len(t)) * np.exp(-t * 9) * 0.025
    y = fade(fftconvolve(x, room))
    save(name, y * 0.8 / abs(y).max(), sr, "40k")
