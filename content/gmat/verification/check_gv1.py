"""Structural check for gv1 (Critical Reasoning). Run: python3 check_gv1.py
Verbal answers cannot be brute-forced. This script enforces the review rules instead: five options,
exactly one correct, every option explained, every wrong option labelled with a nameable reason
(a trap id from concepts.yaml). The reasoning review itself is recorded in docs/GMAT-STUDY.md."""
import os, sys, yaml
from collections import Counter
from common import TOPICS

D = os.path.join(TOPICS, "09-cr-structure-and-assumptions")
qs = yaml.safe_load(open(os.path.join(D, "questions.yaml")))
cs = yaml.safe_load(open(os.path.join(D, "concepts.yaml")))
traps = {f"{c['id']}#{m['id']}" for c in cs for m in c.get("misconceptions", [])}
errors, labels = [], Counter()
for q in qs:
    opts = q["options"]
    if len(opts) != 5: errors.append(f"{q['id']}: {len(opts)} options")
    if sum(1 for o in opts if o.get("correct")) != 1: errors.append(f"{q['id']}: not exactly one correct")
    for o in opts:
        if not o.get("why"): errors.append(f"{q['id']}: option without explanation")
        if not o.get("correct"):
            m = o.get("misconception")
            if not m: errors.append(f"{q['id']}: wrong option without a reason label: {o['text'][:50]}")
            elif m not in traps: errors.append(f"{q['id']}: unknown label {m}")
            else: labels[m.split('#')[1]] += 1
print(f"gv1: {len(qs)} questions, {len(errors)} problems")
for e in errors: print("  ", e)
print("  wrong-option reasons:", dict(labels.most_common()))
sys.exit(1 if errors else 0)
