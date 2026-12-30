"""Makes க ட த ப at the start of a clip hard: "ka", not "ga".

The voice hums before the mouth opens, and that hum is what turns ka into ga. This cuts the hum
and keeps the real opening sound, with a short soft breath after k. Clips without the hum are not touched.
Use: python3 tools/hard_tamil.py [--check] sites/tamil/public/audio/um_k_*.mp3     (needs ffmpeg, numpy, scipy)
"""
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfiltfilt

SR = 44100
# this voice opens some letters very shortly: they need more breath to be heard as hard (checked with a speech recogniser, 30 Dec 2026)
GAP = {"k_a": 45, "k_aa": 45, "k_ai": 45, "k_u": 45, "k_uu": 38, "k_e": 52, "k_o": 52, "k_oo": 52, "k_au": 52, "th_a": 45}


def load(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def loud(x, lo, hi, step, n):
    y = sosfiltfilt(butter(4, [lo, hi], "band", fs=SR, output="sos"), x)
    return np.array([np.sqrt(np.mean(y[i : i + n] ** 2)) for i in range(0, len(y) - n, step)])


def hum(x):
    """samples: where the voice starts, where the mouth opens"""
    step = SR // 1000
    low, high = loud(x, 70, 400, step, step * 5), loud(x, 1200, 8000, step, step * 3)
    return int(np.argmax(low > 0.12 * low.max())) * step, int(np.argmax(high > 0.12 * high.max())) * step


def harden(x, gap):
    """gap: seconds between the opening and the voice: 0.03, or as listed in GAP (more would be kha, tha)"""
    start, opens = hum(x)
    if opens - start < 0.04 * SR:
        return None
    ms = SR / 1000
    a, cut = opens - int(4 * ms), opens + int(20 * ms)
    # the hum still sounds under the opening for a moment: take the low part away there
    soft = sosfiltfilt(butter(4, 500, "high", fs=SR, output="sos"), x)
    head = soft[a:cut].copy()
    vowel = x[cut:].copy()
    rise = int(12 * ms)
    vowel[:rise] *= np.linspace(0, 1, rise)
    extra = int((gap - 0.02) * SR)
    if extra > 0:  # a short soft breath, made of the opening itself
        g = np.random.default_rng(1)
        src = soft[a + int(8 * ms) : cut]
        n = len(src)
        breath = np.zeros(extra + 2 * n)
        for i in range(0, len(breath) - n, n // 4):
            breath[i : i + n] += np.roll(src, g.integers(n)) * np.hanning(n) * g.choice([-1, 1]) * 0.56
        head = join(head, breath[n // 2 : n // 2 + extra], int(4 * ms))
    y = join(head, vowel, int(6 * ms))
    fade = int(2 * ms)
    y[:fade] *= np.linspace(0, 1, fade)
    return np.concatenate([np.zeros(int(30 * ms)), y]).astype(np.float32)


def join(a, b, over):
    down = np.linspace(1, 0, over)
    return np.concatenate([a[:-over], a[-over:] * down + b[:over] * (1 - down), b[over:]])


if __name__ == "__main__":
    check = "--check" in sys.argv
    bad = 0
    for f in [a for a in sys.argv[1:] if not a.startswith("--")]:
        name = f.rsplit("/", 1)[-1]
        y = harden(load(f), GAP.get(name[3:-4], 30) / 1000)
        if y is None:
            continue
        bad += 1
        print(("soft: " if check else "made hard: ") + f)
        if not check:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "64k", f], input=y.tobytes(), check=True)
    sys.exit(1 if check and bad else 0)
