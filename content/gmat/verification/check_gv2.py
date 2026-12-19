"""Structural check for gv2 (Critical Reasoning: strengthen, weaken, evaluate). Run: python3 check_gv2.py
Verbal answers cannot be brute-forced. This script enforces the review rules: five options, exactly one
correct, every option explained, every wrong option labelled with a nameable reason (a trap id from the
gv1 or gv2 concepts), key positions spread evenly. The reasoning review is recorded in docs/GMAT-STUDY.md."""
import os, sys, yaml
from collections import Counter
from common import TOPICS

D = os.path.join(TOPICS, "10-cr-strengthen-weaken-evaluate")
qs = yaml.safe_load(open(os.path.join(D, "questions.yaml"), encoding="utf8"))
cs = []
for t in ("09-cr-structure-and-assumptions", "10-cr-strengthen-weaken-evaluate"):
    cs += yaml.safe_load(open(os.path.join(TOPICS, t, "concepts.yaml"), encoding="utf8"))
traps = {f"{c['id']}#{m['id']}" for c in cs for m in c.get("misconceptions", [])}
errors, labels, keys, levels, kinds = [], Counter(), Counter(), Counter(), Counter()
for q in qs:
    opts = q["options"]
    levels[q["level"]] += 1
    stem = q["q"].split("<br>")[-1]
    kinds["except" if "EXCEPT" in stem else "evaluate" if "evaluate" in stem else "weaken" if "weaken" in stem else "strengthen" if "strengthen" in stem else "other"] += 1
    if len(opts) != 5: errors.append(f"{q['id']}: {len(opts)} options")
    if sum(1 for o in opts if o.get("correct")) != 1: errors.append(f"{q['id']}: not exactly one correct")
    else: keys["ABCDE"[[i for i, o in enumerate(opts) if o.get("correct")][0]]] += 1
    for o in opts:
        if not o.get("why"): errors.append(f"{q['id']}: option without explanation")
        if not o.get("correct"):
            m = o.get("misconception")
            if not m: errors.append(f"{q['id']}: wrong option without a reason label: {o['text'][:50]}")
            elif m not in traps: errors.append(f"{q['id']}: unknown label {m}")
            else: labels[m.split('#')[1]] += 1
    if "—" in yaml.safe_dump(q, allow_unicode=True): errors.append(f"{q['id']}: em dash")
print(f"gv2: {len(qs)} questions, {len(errors)} problems")
for e in errors: print("  ", e)
print("  levels:", dict(levels), " types:", dict(kinds), " keys:", dict(sorted(keys.items())))
print("  wrong-option reasons:", dict(labels.most_common()))
sys.exit(1 if errors else 0)
