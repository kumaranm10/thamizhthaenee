"""Makes the English voice clips with Kokoro (open model, Apache-2.0), so new words cost nothing.

pip install kokoro-onnx soundfile ; needs ffmpeg and the two model files from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run: python3 tools/voices.py <folder with the model files>      [english|maths]  (only missing clips are made)
"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = sys.argv[1]
ONLY = sys.argv[2] if len(sys.argv) > 2 else ""  # one site, to run two at once
K = Kokoro(f"{M}/kokoro-v1.0.int8.onnx", f"{M}/voices-v1.0.bin")
VOICE = "bf_emma"

def save(site, name, text, speed=0.86, phonemes=False):
    out = f"sites/{site}/public/audio/{name}.mp3"
    if os.path.exists(out) or (ONLY and ONLY != site): return
    os.makedirs(os.path.dirname(out), exist_ok=True)
    a, sr = K.create(text, voice=VOICE, speed=speed, lang="en-gb", is_phonemes=phonemes)
    loud = np.where(np.abs(a) > 0.012)[0]
    if len(loud): a = a[max(0, loud[0] - 900): loud[-1] + 2400]
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        sf.write(t.name, a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", t.name, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.01", "-ar", "24000", "-ac", "1", "-b:a", "48k", out], check=True)

PRAISE = ["Well done!", "Yes, that's it!", "Great job!", "Wonderful!", "Super!"]
OOPS = ["Oops! Try again.", "Nearly! Have another go.", "Not that one. Try again!"]
for site in ("english", "maths"):
    for i, t in enumerate(PRAISE): save(site, f"praise-{i}", t, 1)
    for i, t in enumerate(OOPS): save(site, f"oops-{i}", t, 1)
    save(site, "finish", "Hooray! You filled the honey jar!", 0.95)

# ---- English
words = json.load(open("sites/english/src/data/words.json"))
for w in words:
    n = w["id"]
    save("english", f"word/{n}", n.replace("-", " ") + ".", 0.8)
    save("english", f"about/{n}", f'{w["text"]}', 0.88)
    for i, s in enumerate(w["see"]): save("english", f"see/{n}-{i}", s["text"] + ".", 0.88)
NAMES = dict(a="ay", b="bee", c="see", d="dee", e="ee", f="eff", g="jee", h="aitch", i="eye", j="jay", k="kay", l="ell", m="em", n="en", o="oh", p="pee", q="queue", r="are", s="ess", t="tee", u="you", v="vee", w="double you", x="ex", y="why", z="zed")
# sound twice, then a word that starts (x: ends) with it
SOUND = dict(a="æ", b="bə", c="kə", d="də", e="ɛ", f="fːː", g="ɡə", h="hə", i="ɪ", j="ʤə", k="kə", l="lːː", m="mːːː", n="nːː", o="ɒ", p="pə", q="kwə", r="ɹːː", s="sːː", t="tə", u="ʌ", v="vːː", w="wə", x="ks", y="jə", z="zːː")
KEY = json.load(open("sites/english/src/data/letters.json"))
for l, w in KEY.items():
    save("english", f"name/{l}", NAMES[l] + ".", 0.85)
    ph = K.tokenizer.phonemize(w, "en-gb").strip()
    save("english", f"sound/{l}", f"{SOUND[l]}, {SOUND[l]}, {ph}.", 0.8, True)
for w in json.load(open("sites/english/src/data/sight.json")): save("english", f"sight/{w}", w + ".", 0.8)
for k, t in {
    "fish": "Catch the fish!", "shells": "Find the twins. One big letter, and one small.", "sand": "Follow me!", "dig": "Dig up things that start with this sound.",
    "boat": "Load the letters, and build the word.", "light": "Shine the light, and find this word.", "twins": "Twins!", "wave": "Here comes the wave!",
}.items(): save("english", f"say-{k}", t, 0.92)

# ---- Maths
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
num = lambda n: "one hundred" if n == 100 else ONES[n] if n < 20 else TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
for n in range(101): save("maths", f"n/{n}", num(n) + ".", 0.85)
for n in range(1, 11): save("maths", f"cookies/{n}", f"Put {num(n)} cookie{'s' if n > 1 else ''} on the plate.", 0.9)
for n in range(1, 10): save("maths", f"ten/{n}", f"{num(n).capitalize()} bee{'s are' if n > 1 else ' is'} home. How many more make ten?", 0.92)
for n in range(1, 10): save("maths", f"tens/{n}", f"{num(n)} ten{'s' if n > 1 else ''},", 0.9)
for n in range(0, 10): save("maths", f"units/{n}", f"and {num(n)} one{'s' if n != 1 else ''}.", 0.9)
for k, t in {
    "train": "Which number is missing?", "more": "Which side has more?", "fewer": "Which side has fewer?", "same": "They are the same!", "add": "How many altogether?", "plus": "plus", "equals": "makes",
    "build": "Build this number.", "count": "Let's count!", "toomany": "Too many! Take one off.",
}.items(): save("maths", f"say-{k}", t, 0.92)
print("clips:", {s: sum(len(f) for _, _, f in os.walk(f"sites/{s}/public/audio")) for s in ("english", "maths")})
