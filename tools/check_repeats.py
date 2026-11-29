"""Find messages in web/js/messages.js that repeat each other - even in different words.

    python3 tools/check_repeats.py              (from the project folder; on Windows: python tools\\check_repeats.py)
    python3 tools/check_repeats.py --details    (also prints each group's messages in full)

It compares every pair of numbered messages three ways:
  - letters: the same words, even with typos, slang or short forms ("u", "gonna", "'cause" ...)
  - words:   sharing the words that matter - a rare word like "chapter" counts for far more than "you"
  - ideas:   words that mean the same here count as one ("care", "grace", "softness" ... -> love)
and prints the groups it finds: first the ones that are basically the same message, then similar ideas.
It can't understand meaning the way a person does, so read each group and decide for yourself.
"""
import argparse
import math
import re
import shutil
import sys
from collections import Counter
from pathlib import Path

MESSAGES = Path(__file__).resolve().parent.parent / "web" / "js" / "messages.js"

# short forms and slang, written out
SPELL_OUT = {
    "u": "you", "ur": "your", "yr": "your", "r": "are", "ya": "you", "im": "i am", "ive": "i have", "ill": "i will", "id": "i would",
    "youre": "you are", "youll": "you will", "youve": "you have", "youd": "you would", "theyre": "they are", "theyll": "they will",
    "gonna": "going to", "wanna": "want to", "gotta": "got to", "cause": "because", "cuz": "because", "coz": "because", "bc": "because",
    "tho": "though", "til": "until", "till": "until", "dont": "do not", "doesnt": "does not", "didnt": "did not", "cant": "can not",
    "cannot": "can not", "wont": "will not", "isnt": "is not", "arent": "are not", "wasnt": "was not", "werent": "were not",
    "havent": "have not", "hasnt": "has not", "shouldnt": "should not", "wouldnt": "would not", "couldnt": "could not",
    "its": "it is", "thats": "that is", "theres": "there is", "whats": "what is", "lets": "let us", "okay": "ok", "alright": "ok",
    "pls": "please", "plz": "please", "thx": "thanks", "everyday": "every day", "ppl": "people", "bday": "birthday",
}
# phrases that mean one thing (checked before the single words)
PHRASES = {
    "what others think": "opinion", "what other people think": "opinion", "others opinion": "opinion", "someone elses opinion": "opinion",
    "everyone else": "others", "everyone around you": "others", "people around you": "others", "the people around you": "others",
    "leave behind": "past", "leaving behind": "past", "left behind": "behind", "slow down": "pause", "take a break": "rest",
    "get through": "survive", "getting through": "survive", "got through": "survive", "hold yourself together": "survive",
    "fake it": "pretend", "on your own path": "own pace", "your own pace": "own pace", "in your head": "mind",
    "talk to yourself": "speak yourself", "speak to yourself": "speak yourself", "say to yourself": "speak yourself",
}
# words that mean the same idea here
IDEAS = {
    "love": ["love", "loved", "loving", "care", "grace", "softness", "kindness", "consideration", "cherish", "cherished", "adore", "adored"],
    "deserve": ["deserve", "deserving", "worthy"], "worth": ["worth", "value"], "others": ["others", "everyone"],
    "give": ["give", "giving", "gave", "treat"], "pace": ["pace", "rush", "hurry", "speed", "slowly", "slow"], "behind": ["behind", "late"],
    "bloom": ["bloom", "blooming", "blossom", "flower", "flowers"], "rest": ["rest", "break"], "pause": ["pause", "breathe", "breath"],
    "cry": ["cry", "crying", "cried", "tear", "tears"], "smile": ["smile", "smiling", "laugh", "laughing"], "proud": ["proud", "pride"],
    "story": ["story", "chapter"], "ahead": ["ahead", "coming"], "past": ["gone", "past"], "mind": ["mind", "thought", "thoughts", "head"],
    "speak": ["speak", "talk"], "ok": ["ok", "fine"], "survive": ["survive", "surviving", "survived"], "peace": ["peace", "calm"],
    "guilt": ["guilt", "guilty"], "pretend": ["pretend", "pretending"], "wrong": ["wrong", "false"], "carry": ["carry", "carrying", "weight", "heavy"],
    "meet": ["meet", "met"], "eyes": ["eyes", "eye"], "world": ["world", "universe"], "lose": ["lose", "lost", "losing"],
    "find": ["find", "found", "finding"], "light": ["light", "shine", "brighter", "bright"],
}
WORD_IDEA = {w: idea for idea, words in IDEAS.items() for w in words}
STOP = set("""a an the and or but so to of in on at for with is are was were be been being it this that these those you your yours yourself
i me my mine we our us they them their he she his her as if then than there here do does did not no just very really also all any some more
most can could will would should shall may might must have has had am get got go going one ones thing things way even still every
because mean hope never forget remember reminder know life today always day days time people someone something everything nothing
anything maybe sometimes please keep make let need want like feel think see too much what how about when who where why which from
into through before after now right out up""".split())   # (the last lines: words almost every message here uses)


def read_messages(path):
    text = path.read_text(encoding="utf-8-sig")
    return [(int(m.group(1)), m.group(2).strip()) for m in re.finditer(r"(?m)^(\d+)\.\s*(.+)$", text)]


def plain(s):                           # lowercase, no punctuation, short forms written out
    s = s.lower().replace("’", "'").replace("‘", "'").replace("'", "")
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    return " ".join(SPELL_OUT.get(w, w) for w in s.split())


def stem(w):
    for end in ("ing", "ed", "es", "s", "ly"):
        if len(w) > 4 and w.endswith(end):
            return w[: -len(end)]
    return w


SEEN, SHOW = {}, {}                     # how each idea was written; the way it's written most often, to show


def ideas_of(s):                        # the words that carry the meaning, as ideas
    for phrase, idea in sorted(PHRASES.items(), key=lambda p: -len(p[0])):
        s = re.sub(rf"\b{phrase}\b", idea.replace(" ", "_"), s)
    out = []
    for w in s.split():
        if w in STOP:
            continue
        if "_" in w:                    # a phrase, turned into one idea above
            idea = w = w.replace("_", " ")
        else:
            idea = WORD_IDEA.get(w) or WORD_IDEA.get(stem(w)) or stem(w)
        SEEN.setdefault(idea, Counter())[idea if idea in IDEAS else w] += 1
        out.append(idea)
    return out


def analyse(msgs):
    items = []
    for n, raw in msgs:
        p = plain(raw)
        words = ideas_of(p)
        grams = Counter(words) + Counter(f"{a} {b}" for a, b in zip(words, words[1:]))
        items.append({"n": n, "raw": raw, "plain": p, "tri": {p[i:i + 3] for i in range(len(p) - 2)}, "words": set(words), "grams": grams})
    SHOW.update({idea: ways.most_common(1)[0][0] for idea, ways in SEEN.items()})
    df = Counter(g for it in items for g in it["grams"])
    total = len(items)
    COMMON.clear()                      # ideas in more than 1 in 12 messages ("love", "good" ...) don't make two alike alone
    COMMON.update(w for w, c in Counter(w for it in items for w in it["words"]).items() if c > total / 12)
    for it in items:                    # rare words and pairs of words count more
        rare = {g: math.log((1 + total) / (1 + df[g])) for g in it["grams"]}
        vec = {g: c * rare[g] for g, c in it["grams"].items()}
        norm = math.sqrt(sum(v * v for v in vec.values())) or 1
        it["vec"], it["rare"] = {g: v / norm for g, v in vec.items()}, rare
    return items


COMMON = set()


def similarity(a, b):
    letters = len(a["tri"] & b["tri"]) / max(1, len(a["tri"] | b["tri"]))
    short, long_ = (a, b) if len(a["words"]) <= len(b["words"]) else (b, a)
    shared, inside = short["words"] & long_["words"], 0
    telling = len(shared - COMMON)      # shared ideas that aren't in every other message
    words = sum(v * b["vec"].get(g, 0) for g, v in a["vec"].items()) * (1.0 if telling >= 2 else 0.75 if telling == 1 else 0.4)
    if len(short["words"]) >= 3 and len(shared) >= 3 and telling >= 2:   # a short message said again inside a longer one
        inside = 0.85 * sum(short["rare"][w] for w in sorted(shared)) / max(1e-9, sum(short["rare"][w] for w in sorted(short["words"])))
    return max(1.15 * letters, words, inside), shared


def group(items, pairs, cut):           # gather pairs into groups, keeping each group close-knit
    sim = {(a, b): s for s, a, b in pairs}
    near = lambda a, b: sim.get((min(a, b), max(a, b)), 0)
    where, groups = {}, []
    for s, a, b in pairs:
        if s < cut:
            break
        ga, gb = where.get(a), where.get(b)
        if ga is None and gb is None:
            groups.append({a, b}); where[a] = where[b] = len(groups) - 1
        elif ga is None or gb is None:
            g, new = (ga, b) if ga is not None else (gb, a)
            if sum(near(new, m) >= 0.75 * cut for m in groups[g]) * 2 >= len(groups[g]):
                groups[g].add(new); where[new] = g
        elif ga != gb and sum(near(x, y) for x in sorted(groups[ga]) for y in sorted(groups[gb])) / (len(groups[ga]) * len(groups[gb])) >= 0.75 * cut:
            groups[ga] |= groups[gb]
            for m in groups[gb]:
                where[m] = ga
            groups[gb] = set()
    return [g for g in groups if g]


def table(title, groups, items, width, details):
    by_n = {it["n"]: it for it in items}
    print(f"\n{title}")
    if not groups:
        print("  (none)")
        return
    rows = []
    for g in groups:
        ns = sorted(g)
        shared = Counter(w for n in ns for w in sorted(by_n[n]["words"]))
        common = [SHOW.get(w, w) for w, c in sorted(shared.items(), key=lambda p: (-p[1], p[0])) if c >= 2][:5]
        shortest = min(ns, key=lambda n: len(by_n[n]["raw"]))
        rows.append((", ".join(f"#{n}" for n in ns), ", ".join(common) or "-", by_n[shortest]["raw"], ns))
    cut = lambda s, w: s if len(s) <= w else s[: w - 1] + "…"
    w1 = max(len("Messages"), *(len(r[0]) for r in rows))
    if details:                         # every message is listed under its row, so no "shortest one" column
        w2 = max(len("Shared words"), *(len(r[1]) for r in rows))
        print(f"| {'Messages':<{w1}} | {'Shared words':<{w2}} |")
        print(f"|{'-' * (w1 + 2)}|{'-' * (w2 + 2)}|")
        for ms, words, short, ns in rows:
            print(f"| {ms:<{w1}} | {words:<{w2}} |")
            for n in ns:
                print(f"|   #{n}: {cut(by_n[n]['raw'], width - 12)}")
        return
    w2 = min(28, max(len("Shared words"), *(len(r[1]) for r in rows)))
    w3 = max(20, width - w1 - w2 - 10)
    print(f"| {'Messages':<{w1}} | {'Shared words':<{w2}} | {'Shortest one':<{w3}} |")
    print(f"|{'-' * (w1 + 2)}|{'-' * (w2 + 2)}|{'-' * (w3 + 2)}|")
    for ms, words, short, ns in rows:
        print(f"| {ms:<{w1}} | {cut(words, w2):<{w2}} | {cut(short, w3):<{w3}} |")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", nargs="?", type=Path, default=MESSAGES, help="the messages file (default: web/js/messages.js)")
    ap.add_argument("--same", type=float, default=0.55, help="how alike counts as basically the same (default 0.55)")
    ap.add_argument("--similar", type=float, default=0.38, help="how alike counts as a similar idea (default 0.38)")
    ap.add_argument("--details", action="store_true", help="print every message of each group in full")
    args = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    msgs = read_messages(args.file)
    items = analyse(msgs)
    pairs = []
    for i, a in enumerate(items):
        for b in items[i + 1:]:
            s = round(similarity(a, b)[0], 6)   # (rounded, so every run groups them the same way)
            if s >= args.similar:
                pairs.append((s, a["n"], b["n"]))
    pairs.sort(reverse=True)
    same = group(items, pairs, args.same)
    in_same = {n for g in same for n in g}
    rest = [(s, a, b) for s, a, b in pairs if not (a in in_same and b in in_same and any(a in g and b in g for g in same))]
    similar = [g for g in group(items, rest, args.similar) if not any(g <= s for s in same)]
    width = shutil.get_terminal_size((120, 20)).columns
    print(f"Checked {len(msgs)} messages ({len(msgs) * (len(msgs) - 1) // 2:,} pairs) in {args.file.name}.")
    table("BASICALLY THE SAME MESSAGE - change or remove one of each", same, items, width, args.details)
    table("SIMILAR IDEAS - fine to keep, worth a look", similar, items, width, args.details)
    print(f"\n{len(same)} groups that look the same, {len(similar)} with similar ideas. (--same / --similar change how strict it is.)")


if __name__ == "__main__":
    main()
