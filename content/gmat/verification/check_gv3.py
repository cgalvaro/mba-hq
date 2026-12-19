"""Structural check for gv3 (CR: inference, paradox, boldface, method). Run: python3 check_gv3.py
Verbal answers cannot be brute-forced. This script enforces the review rules: five options, exactly one
correct, key position (3 x question number) mod 5, every option explained, every wrong option labelled with
a trap id that exists in concepts.yaml (this topic or gv1), level split, no em dashes, no unescaped dollars.
The reasoning review itself is recorded in docs/GMAT-STUDY.md."""
import os, sys, yaml
from collections import Counter
from common import TOPICS

D = os.path.join(TOPICS, "11-cr-inference-paradox-boldface-method")
qs = yaml.safe_load(open(os.path.join(D, "questions.yaml")))
traps = set()
for t in ("11-cr-inference-paradox-boldface-method", "09-cr-structure-and-assumptions"):
    for c in yaml.safe_load(open(os.path.join(TOPICS, t, "concepts.yaml"))):
        traps |= {f"{c['id']}#{m['id']}" for m in c.get("misconceptions", [])}
errors, labels = [], Counter()
for n, q in enumerate(qs, 1):
    opts = q["options"]
    if q["id"] != f"gv3.q{n:02d}": errors.append(f"{q['id']}: out of order")
    if len(opts) != 5: errors.append(f"{q['id']}: {len(opts)} options")
    keys = [i for i, o in enumerate(opts) if o.get("correct")]
    if len(keys) != 1: errors.append(f"{q['id']}: not exactly one correct")
    elif keys[0] != (3 * n) % 5: errors.append(f"{q['id']}: key at {keys[0]}, expected {(3*n)%5}")
    for o in opts:
        if not o.get("why"): errors.append(f"{q['id']}: option without explanation")
        if not o.get("correct"):
            m = o.get("misconception")
            if not m: errors.append(f"{q['id']}: wrong option without a reason label")
            elif m not in traps: errors.append(f"{q['id']}: unknown label {m}")
            else: labels[m.split('#')[1]] += 1
    if "verified" in q: errors.append(f"{q['id']}: verified written by hand")
    if q.get("status") != "draft": errors.append(f"{q['id']}: status not draft")
for f in os.listdir(D):
    s = open(os.path.join(D, f), encoding="utf8").read()
    if "\u2014" in s: errors.append(f"{f}: em dash")
    if "$" in s.replace("\\$", ""): errors.append(f"{f}: unescaped dollar")
lv = Counter(q["level"] for q in qs)
print(f"gv3: {len(qs)} questions {dict(lv)}, {len(errors)} problems")
for e in errors: print("  ", e)
print("  wrong-option reasons:", dict(labels.most_common()))
sys.exit(1 if errors else 0)
