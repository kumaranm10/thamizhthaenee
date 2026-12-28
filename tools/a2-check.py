"""Is every word of the official A2 Key for Schools list on the English site?
The list belongs to Cambridge and is not in this project. Give your own copy as JSON, [{"word": "..."}, ...]:
    python3 tools/a2-check.py ~/word_list.json
"""
import json, re, sys
key = lambda w: re.sub(r"[^a-z0-9]+", "", w.lower())
site = set()
D = "sites/english/src/data/"
for t in json.load(open(D + "vocabulary.json")): site |= {key(w[0]) for w in t["words"]}
for rows in json.load(open(D + "ket.json"))["words"].values(): site |= {key(r[0]) for r in rows}
for x in json.load(open(D + "ket.json"))["also"].values(): site |= {key(p) for p in x.split(",")}
def forms(w):
    """'aeroplane/airplane', 'pencil (case)', 'smart (clever)' and plurals count as the word itself"""
    bare = re.sub(r"\s*\([^)]*\)", "", w)
    out = {w, bare, re.sub(r"[()]", "", w), re.sub(r"\((.*?)\)", r"\1", bare)}
    for x in list(out): out |= {p.strip() for p in x.split("/")}
    for x in list(out): out |= {x + "s", x + "es", x[:-1] if x.endswith("s") else x, x[:-2] if x.endswith("es") else x}
    return {key(x) for x in out if key(x)}
words = [x["word"] for x in json.load(open(sys.argv[1]))]
missing = [w for w in words if not forms(w) & site]
print(f"{len(words)} entries, {len(words) - len(missing)} on the site"); print("look at:", missing)
