"""Makes the English, Maths and Science voice clips with Kokoro (open model, Apache-2.0), so new words cost nothing.

The engine adds a stray noise ("uh cat") to very short text. So a short word is always spoken inside a full
sentence and cut out at the pauses, and a speech recogniser then listens to every clip. A clip that is
misheard is made again another way; whatever is still misheard is listed at the end for a person to check.

pip install kokoro-onnx soundfile sherpa-onnx ; needs ffmpeg and
- kokoro-v1.0.onnx (not int8) and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
- the folder sherpa-onnx-whisper-small.en from
  https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models
Run: python3 tools/voices.py <folder with all of them> [english|maths|science]      only missing clips are made
Add --check to listen to every finished clip again and list the ones that are misheard.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx, soundfile as sf
from kokoro_onnx import Kokoro
CHECK = "--check" in sys.argv
sys.argv = [a for a in sys.argv if a != "--check"]
M = sys.argv[1]
ONLY = sys.argv[2] if len(sys.argv) > 2 else ""  # one site, to run two at once
K = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
W = f"{M}/sherpa-onnx-whisper-small.en/small.en"
EAR = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{W}-encoder.int8.onnx", decoder=f"{W}-decoder.int8.onnx", tokens=f"{W}-tokens.txt", num_threads=1)
VOICE = "bf_isabella"
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
num = lambda n: "one hundred" if n == 100 else ONES[n] if n < 20 else TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
doubt = []

def loud_parts(a, sr, gap=0.12):
    h = int(sr * 0.01)
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a) - h, h)])
    on = np.where(e > 0.04 * e.max())[0]
    out = []
    for i in on:
        if out and i - out[-1][1] <= gap / 0.01: out[-1][1] = i
        else: out.append([i, i])
    return [(s * h, (t + 1) * h) for s, t in out if t - s >= 3]

def inside(a, sr):
    """what is said between the two longest pauses"""
    s = loud_parts(a, sr)
    g = sorted(range(len(s) - 1), key=lambda i: s[i][1] - s[i + 1][0])[:2]
    if len(g) < 2: return None
    i, j = sorted(g)
    # room for the last sound to finish: the p in "cup" is a tiny puff after a short silence
    room = min(int(0.24 * sr), int((s[j + 1][0] - s[j][1]) * 0.7))
    return a[max(0, s[i + 1][0] - int(0.04 * sr)): s[j][1] + room]

ph = lambda t: K.tokenizer.phonemize(t, "en-gb").strip()
FRAMES = [("Now listen to this word.", "And say it with me."), ("Listen to this word.", "Can you say it too?"), ("Here is the next one.", "That was very good.")]

def in_sentence(phonemes, frame, speed, frames=FRAMES):
    a, sr = K.create(f'{ph(frames[frame][0])} "{phonemes}" {ph(frames[frame][1])}', voice=VOICE, speed=speed, lang="en-gb", is_phonemes=True)
    return inside(a, sr), sr

def hear(a, sr):
    s = EAR.create_stream()
    s.accept_waveform(sr, np.concatenate([np.zeros(int(sr * 0.4)), a, np.zeros(int(sr * 0.5))]).astype(np.float32))
    EAR.decode_stream(s)
    return s.result.text.strip()

SAME = {"ay": "a", "d": "dee", "g": "jee", "j": "jay", "k": "kay", "l": "ell", "m": "em", "n": "en", "p": "pee", "q": "queue", "s": "ess", "t": "tee", "v": "vee", "x": "ex", "e": "ee", "w": "double you", "bs": "bees", "h": "aitch", "jaw": "jar", "b": "bee", "c": "see", "sea": "see", "to": "two", "too": "two", "for": "four", "ate": "eight", "won": "one", "son": "sun", "i": "eye", "r": "are", "ɑ": "are", "ah": "are", "u": "you", "y": "why", "qi": "key", "o": "oh", "z": "zed", "yoyo": "yo yo", "wales": "whales", "tale": "tail"}
def plain(t):
    t = t.replace("+", " plus ").replace("110", "one ten")
    t = re.sub(r"(\d+)", lambda m: f" {num(int(m[1])) if int(m[1]) <= 99 else ONES[int(m[1]) // 100] + ' hundred' if int(m[1]) % 100 == 0 and int(m[1]) < 1000 else m[1]} ", t.lower().replace("-", " ").replace("'", ""))
    return " ".join(SAME.get(w, w) for w in re.sub(r"[^a-z0-9ɑ ]", " ", t.replace("-", " ")).split())

def write(out, a, sr):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    body = a[np.abs(a) > 0.02]
    a = a * (0.13 / max(1e-4, np.sqrt(np.mean(body ** 2))))
    a = np.tanh(a * 1.05) * 0.95  # soft ceiling
    f = int(sr * 0.008); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        sf.write(t.name, np.concatenate([np.zeros(int(sr * 0.02)), a]), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", t.name, "-ar", "24000", "-ac", "1", "-b:a", "56k", out], check=True)

EXACT = {"per.": "pˈɜː.", "her.": "hˈɜː.", "earn.": "ˈɜːn.", "or.": "ˈɔː.", "ay em.": "ˌeɪ ˈɛm.", "eff.": "ˈɛf.", "eff is for fish.": "ˈɛf ɪz fɔː fˈɪʃ.", "ant.": "ɐn ˈant.", "ay.": "ˈeɪ.", "are.": "ˈɑː.", "ball.": "bˈɔl.", "ay is for apple.": "ˈeɪ ɪz fɔːɹ ˈapəl."}  # spelling misleads the engine here

sounds = lambda t: re.sub(r"[^a-zɑ-ʯθðŋæː]", "", ph(t).replace("ˈ", "").replace("ˌ", ""))
def same(got, want, text):
    """the same words, or words that sound the same (son and sun)"""
    return plain(got) == want or (len(want.split()) < 3 and bool(got) and sounds(got) == sounds(text))

def make(text, speed=0.86, heard=None, quick=False):
    """returns sound, rate, what the recogniser heard, right?"""
    if text[-1] not in ".!?": text = text.rstrip(",") + "."
    want, best = plain(heard or text), None
    short = text in EXACT or len(text.split()) < 5 and len(re.findall(r"[.!?,]", text)) < 2  # no pause of its own inside
    tries = [(f, speed * k) for k in (1, 0.92, 1.08, 0.85, 0.96, 0.9) for f in range(3)] if short else [(None, speed * k) for k in (1, 0.94, 1.06, 0.88)] + [(f, speed * k) for k in (1, 0.92) for f in range(3)]
    if quick: tries = [(f, speed * k) for k in (1, 0.9) for f in range(3)] if short else tries[:4]
    for frame, sp in tries:
        a, sr = K.create(text, voice=VOICE, speed=sp, lang="en-gb") if frame is None else in_sentence(EXACT.get(text) or ph(text), frame, sp)
        if a is None: continue
        got = hear(a, sr)
        if same(got, want, heard or text): return a, sr, got, True
        best = best or (a, sr, got, False)
    return best

def check(out, name, text):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", out, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    got = hear(np.frombuffer(raw, np.float32), 16000)
    if plain(got) != plain(text): doubt.append((name, text, got)); print("DOUBT", name, "|", text, "|", got, flush=True)

def save(site, name, text, speed=0.86, heard=None, quick=False):
    out = f"sites/{site}/public/audio/{name}.mp3"
    if CHECK and (not ONLY or ONLY == site): return check(out, name, heard or text)
    if os.path.exists(out) or (ONLY and ONLY != site): return
    r = make(text, speed, heard, quick)
    if not r: doubt.append((name, text, "could not be cut")); print("NONE", name, flush=True); return
    write(out, r[0], r[1])
    if not r[3]: doubt.append((name, text, r[2])); print("DOUBT", name, "|", text, "|", r[2], flush=True)

PRAISE = ["Well done!", "Yes, that's it!", "Great job!", "Wonderful!", "Super!"]
OOPS = ["Oops! Try again.", "Nearly! Have another go.", "Not that one. Try again!"]
for site in ("english", "maths", "science"):
    for i, t in enumerate(PRAISE): save(site, f"praise-{i}", t, 0.86)
    for i, t in enumerate(OOPS): save(site, f"oops-{i}", t, 0.92)
    save(site, "finish", "Hooray! You filled the honey jar!", 0.95)
    save(site, "rest", "Thaenee is sleepy. Let your eyes rest, and go and play outside!", 0.9)

# ---- the picture menu of the home pages (packages/play/world/)
MENU = {
    "pick": "What shall we play?", "level": "Which one is for you? Tap the little sprout, if you are four, five or six.", "game": "Pick a game!", "hello": "Welcome back!", "next": "Play this one next!",
    "won": "Well done! A new star!", "all": "All finished! Hooray!", "whole": "You played everything! Play again?", "who": "Who is playing?", "up-2": "Wow! Now Level Two!", "up-3": "Wow! Now Level Three!",
}
TOPICS = {
    "maths": {"numbers": "Numbers!", "add-subtract": "Add, and take away!", "multiply-divide": "Times, and shares!", "money": "Money!", "time": "Time, and length!", "shapes-graphs": "Shapes!"},
    "english": {"letters": "Letters!", "words": "First words!", "vocabulary": "More words!", "grammar": "Grammar!", "sentences": "Sentences!", "reading": "Read, and listen!"},
    "science": {"living": "Living things!", "plants": "Plants!", "animals": "Animals!", "body": "My body!", "sky": "The sky!", "things": "Ice, and magnets!"},
}
for site, topics in TOPICS.items():
    for k, t in MENU.items(): save(site, f"menu/{k}", t, 0.92)
    for k, t in topics.items(): save(site, f"menu/t-{k}", t, 0.88)

# ---- English
words = json.load(open("sites/english/src/data/words.json"))
for w in words:
    n = w["id"]
    save("english", f"word/{n}", n.replace("-", " ") + ".", 0.76, "an ant" if n == "ant" else None)
    save("english", f"about/{n}", f'{w["text"]}', 0.88)
    for i, s in enumerate(w["see"]): save("english", f"see/{n}-{i}", s["text"] + ".", 0.88)
NAMES = dict(a="ay", b="bee", c="see", d="dee", e="ee", f="eff", g="jee", h="aitch", i="eye", j="jay", k="kay", l="ell", m="em", n="en", o="oh", p="pee", q="queue", r="are", s="ess", t="tee", u="you", v="vee", w="double you", x="ex", y="why", z="zed")
for l in NAMES: save("english", f"name/{l}", NAMES[l] + ".", 0.68 if l == "f" else 0.78, "f" if l == "f" else None)
KEY = json.load(open("sites/english/src/data/letters.json"))
for l, w in KEY.items():
    end = f"is the last letter of {w}." if l == "x" else f"is for {w}."
    save("english", f"for/{l}", f"{NAMES[l]} {end}", 0.82, f"{l} {end}")
for w in json.load(open("sites/english/src/data/sight.json")): save("english", f"sight/{w}", w + ".", 0.78)
for k, t in {
    "fish": "Catch the fish!", "shells": "Find the twins. One big letter, and one small.", "dig": "Find three things that start with this letter.", "cross": "Tap a cross to dig!", "start": "Does it start with this letter?", "chest": "Yes! Into the chest!", "not": "That's right! It does not start with this letter.", "more": "Now dig another cross!", "new": "The chest is full! Here is a new letter.",
    "boat": "Load the letters, and build the word.", "light": "Shine the light, and find this word.", "twins": "Twins!", "wave": "Here comes the wave!",
}.items(): save("english", f"say-{k}", t, 0.92)

# English topics: every word and meaning, every finished sentence, and the texts for listening
D = lambda f: json.load(open(f"sites/english/src/data/{f}.json"))
slug = lambda w: w.lower().replace(" ", "-")
OLD = {w["id"] for w in words}
for t in D("vocabulary"):
    for w, _, m in t["words"]:
        if slug(w) not in OLD: save("english", f"word/{slug(w)}", w + ".", 0.78, quick=True)
        save("english", f"mean/{slug(w)}", m + ".", 0.88, quick=True)
# the A2 word list: PART=0/2 and PART=1/2 share the work between two runs
KET = [r for v in D("ket")["words"].values() for r in v]
i0, n0 = map(int, os.environ.get("PART", "0/1").split("/"))
for w, m, x, _ in KET[i0::n0]:
    s = re.sub(r"[^a-z0-9]+", "-", w.lower().replace("'", "")).strip("-")
    save("english", f"word/{s}", {"a.m.": "ay em", "p.m.": "pee em"}.get(w, w) + ".", 0.78, quick=True)
    save("english", f"mean/{s}", m + ".", 0.88, quick=True)
for k, items in D("grammar").items():
    for i, (q, a, _, _) in enumerate(items): save("english", f"g/{k}-{i}", q.replace("___", a), 0.86, quick=True)
for i, (t, _) in enumerate(D("sentences")["build"]): save("english", f"build/{i}", t, 0.86, quick=True)
for i, x in enumerate(D("listening")["pick"]): save("english", f"pick/{i}", x[0], 0.86, quick=True)
for i, x in enumerate(D("listening")["notes"]): save("english", f"note/{i}", x[0], 0.88, quick=True)
for x in D("writing")["opposites"]:
    for w in x:
        if not os.path.exists(f"sites/english/public/audio/word/{w}.mp3"): save("english", f"word/{w}", w + ".", 0.78, quick=True)
for k, t in {
    "whatis": "What is this?", "spell": "Spell this word.", "opposite": "Which word means the opposite?", "riddle": "Which word is it?", "odd": "Which one does not belong?", "gap": "Which word is missing?",
    "order": "Put the words in order.", "storyorder": "What happened first? Put the story in order.", "right": "Which sentence is written correctly?", "readit": "Read, then answer.", "listen": "Listen, then tap the picture.", "listento": "Listen carefully.",
    "challenge": "Here comes the big challenge!", "look": "Look at the answer.",
}.items(): save("english", f"say-{k}", t, 0.9)

# ---- Maths
for n in range(101): save("maths", f"n/{n}", num(n) + ".", 0.85)
for n in range(1, 11): save("maths", f"cookies/{n}", f"Put {num(n)} cookie{'s' if n > 1 else ''} on the plate.", 0.9)
for n in range(1, 10): save("maths", f"ten/{n}", f"{num(n).capitalize()} bee{'s are' if n > 1 else ' is'} home. How many more make ten?", 0.92)
for n in range(1, 10): save("maths", f"tens/{n}", f"{num(n)} ten{'s' if n > 1 else ''},", 0.9)
for n in range(0, 10): save("maths", f"units/{n}", f"and {num(n)} one{'s' if n != 1 else ''}.", 0.9)
for k, t in {
    "train": "Which number is missing?", "more": "Which side has more?", "fewer": "Which side has fewer?", "same": "They are the same!", "add": "How many altogether?", "plus": "plus", "equals": "makes",
    "build": "Build this number.", "count": "Let's count!", "toomany": "Too many! Take one off.",
}.items(): save("maths", f"say-{k}", t, 0.92)
for h in range(1, 10):
    save("maths", f"h/{h}", f"{num(h)} hundred.", 0.85, f"{num(h)} hundred")
    save("maths", f"ha/{h}", f"{num(h)} hundred and", 0.85, f"{num(h)} hundred and")
for k, t in {
    "part": "What is the missing part?", "whole": "Put the two parts together.",
    "ones": "Add the ones.", "tens": "Add the tens.", "hundreds": "Add the hundreds.",
    "take-ones": "Take away the ones.", "take-tens": "Take away the tens.", "take-hundreds": "Take away the hundreds.",
    "carry10": "Ten ones make one ten. Carry one ten.", "carry100": "Ten tens make one hundred. Carry one hundred.",
    "canwe": "Do we have enough to take away?", "borrow10": "Borrow one ten. It breaks into ten ones.", "borrow100": "Borrow one hundred. It breaks into ten tens.",
    "minus": "take away", "answer": "The answer is", "times": "times", "column": "Start with the ones.",
    "number": "What number is this?", "worth": "How much is this digit worth?", "tenmore": "What is ten more?", "hundredmore": "What is one hundred more?", "tenless": "What is ten less?",
    "greatest": "Which number is the greatest?", "smallest": "Which number is the smallest?",
    "oddeven": "Is this number odd or even?", "odd": "Odd! One is left without a partner.", "even": "Even! Everyone has a partner.",
    "groups": "Count the groups. How many altogether?", "share": "Share them equally. Tap the cookies!", "each": "How many are on each plate?", "howmany": "How many groups can we make?",
    "moremoney": "Which is more money?", "order": "Put them in order.",
    "fraction": "What fraction is coloured?", "bigger": "Which fraction is bigger?", "fracadd": "Add the fractions.", "fracsub": "How much is left?",
    "howmuch": "How much money is this?", "dollars": "dollars", "dollar": "one dollar", "cents": "cents", "pay": "Pay the exact amount.", "change": "How much change? Put it on the tray.", "convert": "How many cents is this?",
    "time": "What time is it?", "setclock": "Set the clock to this time.", "oclock": "o'clock", "ampm": "Is it in the morning, or in the evening?", "howlong": "How long does it take?", "minutes": "minutes", "inmin": "How many minutes is this?",
    "long": "How long is it?", "heavy": "How heavy is it?", "water": "How much water is in the jug?", "heavier": "Which one is heavier?",
    "shape": "What shape is this?", "sides": "How many sides does it have?", "solid": "What is this solid called?", "next": "What comes next?",
    "graphmany": "How many are there? Look at the key.", "graphmore": "How many more?", "graphall": "How many altogether?",
    "challenge": "Here comes the big maths challenge!", "look": "Look at the answer.",
}.items(): save("maths", f"say-{k}", t, 0.88)
for st in json.load(open("sites/maths/src/data/stories.json")): save("maths", f"story/{st['id']}", st["text"], 0.9)

# ---- Science: every line of the animated stories, every question and the sentence after the right answer
for site in ("science", "maths", "english"):  # the 3D lessons
    for sh in json.load(open(f"sites/{site}/src/data/shows.json")):
        for i, t in enumerate(sh["steps"]): save(site, f"show/{sh['id']}-{i}", t, 0.86)
Z = json.load(open("sites/science/src/data/quiz.json"))
for k in ("alive", "float", "magnet", "cover"):
    for x in Z[k]: save("science", f"{k}/{x[0]}", x[-1], 0.88)
for k in ("senses", "sky", "water", "plant"):
    for x in Z[k]:
        save("science", f"{k}/{x[0]}-q", x[2], 0.88)
        save("science", f"{k}/{x[0]}", x[-1], 0.88)
for k, _, lines in Z["cycles"]:
    for i, t in enumerate(lines): save("science", f"cycle/{k}-{i}", t, 0.88)
for k, t in {"alive": "Is it alive?", "cover": "What covers its body?", "float": "Will it float, or will it sink?", "magnet": "Will it stick to the magnet?", "next": "What comes next?", "part": "What is this part called?", "challenge": "Here comes the science challenge!", "look": "Look at the answer."}.items(): save("science", f"say-{k}", t, 0.9)
print("clips:", {s: sum(len(f) for _, _, f in os.walk(f"sites/{s}/public/audio")) for s in ("english", "maths", "science")})
print("not sure about", len(doubt), doubt)
