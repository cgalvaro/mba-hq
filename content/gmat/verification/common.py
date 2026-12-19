"""Shared helpers for the answer checks. The checks read the topic YAML, so they test what the engine will show."""
import os, sys, re
import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
TOPICS = os.path.join(HERE, "..", "topics")

DS = [
    "Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.",
    "Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.",
    "BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.",
    "EACH statement ALONE is sufficient.",
    "Statements (1) and (2) TOGETHER are NOT sufficient.",
]

def load(topic_dir):
    qs = yaml.safe_load(open(os.path.join(TOPICS, topic_dir, "questions.yaml"), encoding="utf8"))
    return {q["id"]: q for q in qs}

def divisors(n):
    out = set()
    for d in range(1, int(n**0.5) + 1):
        if n % d == 0:
            out.add(d); out.add(n // d)
    return sorted(out)

def ndiv(n): return len(divisors(n))

def is_prime(n):
    if n < 2: return False
    return all(n % p for p in range(2, int(n**0.5) + 1))

def ds(cases, question, s1, s2):
    """Data Sufficiency by brute force. cases: iterable of candidate worlds that satisfy the stem.
    question(world) gives the answer (a value, or True/False). A set of worlds is sufficient
    when the answer is the same in every world of the set. Returns the standard option text."""
    cases = list(cases)
    def suff(pred):
        vals = {question(w) for w in cases if pred(w)}
        assert vals, "no world satisfies the statement(s)"
        return len(vals) == 1
    a, b = suff(s1), suff(s2)
    if a and b: return DS[3]
    if a: return DS[0]
    if b: return DS[1]
    if suff(lambda w: s1(w) and s2(w)): return DS[2]
    return DS[4]

def run(Q, C, tid):
    ok = bad = 0
    for qid, q in Q.items():
        marked = [o["text"] for o in q["options"] if o.get("correct")]
        if qid not in C:
            print(f"  no check  {qid}"); continue
        got = C[qid]()
        if [got] == marked:
            ok += 1
        else:
            bad += 1
            print(f"  MISMATCH  {qid}: check says {got!r}, marked {marked!r}")
    missing = [k for k in Q if k not in C]
    print(f"{tid}: {ok} confirmed, {bad} mismatches, {len(missing)} without a check, {len(Q)} questions")
    sys.exit(1 if bad or missing else 0)
