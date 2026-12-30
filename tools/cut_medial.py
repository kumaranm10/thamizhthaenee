"""Cuts letters out of short words, because the voice says some letters right only inside a word:
அக்கா -> கா, அட்டா -> டா, அழா -> ழா, அங்ஙா -> ஙா, அப்பௌ -> பௌ. One recording holds the twelve words of a row, with pauses.
Use: python3 tools/cut_medial.py k|tt|p|zh|ng recording.mp3 out-folder     (needs ffmpeg with rubberband, numpy, scipy)
The ௌ of these rows: the opening of the ஆ letter with the vowel of the first recording of ௌ (tools/join_au.py).
"""
import subprocess
import sys

import numpy as np

from hard_tamil import SR, load, loud

ROW = "a aa i ii u uu e ee ai o oo au".split()
LONG = {"aa", "ii", "uu", "ee", "ai", "oo", "au"}
MS = SR // 1000


def words(x):
    e = loud(x, 70, 8000, MS, 5 * MS)
    on = np.flatnonzero(e > 0.03 * np.percentile(e, 99))
    cut = np.flatnonzero(np.diff(on) > 300)
    return [(on[a], on[b]) for a, b in zip([0, *(cut + 1)], [*cut, len(on) - 1]) if on[b] - on[a] > 120]


def stretch(y, k):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={1 / k:.4f}:transients=smooth:pitchq=quality", "-f", "f32le", "-"], input=y.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)


def letter(kind, w, v):
    """w: one word; returns the letter alone"""
    if kind in ("k", "tt", "p"):
        e = loud(w, 70, 8000, MS, 4 * MS)
        still = np.flatnonzero(e < 0.06 * e.max())
        runs = [r for r in np.split(still, np.flatnonzero(np.diff(still) > 6) + 1) if len(r) > 45 and r[0] > 50 and e[r[-1] :].max() > 0.3 * e.max()]
        gap = max(runs, key=len)  # the mouth is closed
        high = loud(w, 1000, 9000, MS, 3 * MS)
        middle = (gap[0] + gap[-1]) // 2
        floor = np.median(high[middle - 10 : middle + 10])
        opens = middle + int(np.argmax(high[middle : gap[-1] + 40] > max(5 * floor, 0.02 * high.max())))
        start, fade, onset = opens - 4, 2, 75 if kind == "k" else 45
    else:
        mid = loud(w, 900, 2600, MS, 12 * MS)
        top = int(np.argmax(mid[20:140])) + 20
        low = top + 40 + int(np.argmin(mid[top + 40 : top + 190]))
        if kind == "zh":
            start, fade, onset = low - 45, 30, 120
        else:  # the mouth opens where the sound gets bright again
            step = np.diff(np.convolve(loud(w, 500, 3500, MS, 8 * MS), np.ones(8) / 8, "same"))
            opens = top + 110 + int(np.argmax(step[top + 110 : top + 330]))
            start, fade, onset = opens - 120, 35, 165
    y = w[start * MS :].copy()
    y[: fade * MS] *= np.linspace(0, 1, fade * MS)
    head, tail = y[: onset * MS], y[onset * MS :]
    want = (0.58 if v in LONG else 0.26) * SR
    over = 12 * MS
    s = stretch(np.concatenate([y[(onset - 12) * MS : onset * MS], tail]), max(1.0, want / len(tail)))
    r = np.linspace(0, 1, over)
    out = np.concatenate([head[:-over], head[-over:] * (1 - r) + s[:over] * r, s[over:]])
    end = 25 * MS
    out[-end:] *= np.linspace(1, 0, end)
    return out


if __name__ == "__main__":
    kind, f, folder = sys.argv[1:4]
    x = load(f)
    ws = words(x)
    if len(ws) != 12:
        sys.exit(f"{f}: {len(ws)} words, not 12")
    for v, (a, b) in zip(ROW, ws):
        y = letter(kind, x[max(0, a - 10) * MS : (b + 25) * MS], v)
        y *= min(0.95 / abs(y).max(), 10 ** (-14.8 / 20) / np.sqrt(np.mean(y[y != 0] ** 2)))
        y = np.concatenate([np.zeros(25 * MS), y]).astype(np.float32)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "64k", f"{folder}/um_{kind}_{v}.mp3"], input=y.tobytes(), check=True)
