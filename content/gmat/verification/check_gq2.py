"""Independent answer check for gq2 (fractions, decimals, percents and ratios). Run: python3 -I check_gq2.py
Each check recomputes the answer by brute force, exact Fraction arithmetic or a second method, then
finds the one option whose value matches. Option texts are parsed from the YAML, so the check tests
what the engine shows. "Must" questions test every option; DS questions enumerate worlds with ds()."""
import os, re, random
from fractions import Fraction as F
from math import isclose, sqrt
import sys
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, run, ds, DS, TOPICS

TOPIC = "02-fractions-percents-ratios"
Q = load(TOPIC)

def opt(qid): return [o["text"] for o in Q[qid]["options"]]

def parse(t):
    """Option text to a number. Handles \\$, %, commas, \\dfrac, mixed numbers, a:b ratios, 'about'."""
    s = t.replace("\\$", "").replace("\\%", "").replace("%", "").replace("$", "").replace("{,}", "")
    s = s.replace(",", "").replace("about", "").replace(" ", "")
    m = re.fullmatch(r"([+-]?\d+)\\frac\{(\d+)\}\{(\d+)\}", s)
    if m: return F(int(m[1])) + F(int(m[2]), int(m[3]))
    m = re.fullmatch(r"\\dfrac\{(\d+)\}\{(\d+)\}", s)
    if m: return F(int(m[1]), int(m[2]))
    m = re.fullmatch(r"(\d+):(\d+)", s)
    if m: return F(int(m[1]), int(m[2]))
    return F(s)

def pick(qid, value):
    """The unique option equal to value. 'about' options match to their shown decimals."""
    hits = []
    for t in opt(qid):
        v = parse(t)
        if "about" in t:
            dp = len(t.split(".")[1].rstrip("%")) if "." in t else 0
            if round(float(value), dp) == float(v): hits.append(t)
        elif v == value or isclose(float(v), float(value), abs_tol=1e-9):
            hits.append(t)
    assert len(hits) == 1, f"{qid}: options matching {value}: {hits}"
    return hits[0]

def only_true(qid, preds, domain):
    idx = [i for i, p in enumerate(preds) if all(p(*v) for v in domain)]
    assert len(idx) == 1, f"{qid}: options holding: {idx}"
    return opt(qid)[idx[0]]

def argmax_frac(qid):
    vals = [parse(t) for t in opt(qid)]
    assert len(set(vals)) == 5
    return opt(qid)[vals.index(max(vals))]

def pct(new, old): return (F(new) - F(old)) / F(old) * 100

C = {}
# easy
C["gq2.q01"] = lambda: pick("gq2.q01", F(3, 8) * 100)
C["gq2.q02"] = lambda: pick("gq2.q02", F(40, 100) * F(25, 100) * 360)
C["gq2.q03"] = lambda: pick("gq2.q03", pct(92, 80))
C["gq2.q04"] = lambda: pick("gq2.q04", [r for r in range(49) for b in [48 - r] if 5 * r == 3 * b][0])
C["gq2.q05"] = lambda: argmax_frac("gq2.q05")
C["gq2.q06"] = lambda: pick("gq2.q06", pct(5, 4))
C["gq2.q07"] = lambda: pick("gq2.q07", F(1, 1) - F(1, 3) - F(1, 4) * (1 - F(1, 3)))
C["gq2.q08"] = lambda: pick("gq2.q08", [F(p, 100) for p in range(1, 100000) if F(p, 100) * F(80, 100) == 96][0])
C["gq2.q09"] = lambda: pick("gq2.q09", F("0.003") * F("0.02") / F("0.0006"))
C["gq2.q10"] = lambda: pick("gq2.q10", (F(125) - 100) / 125 * 100)
C["gq2.q11"] = lambda: pick("gq2.q11", next(F(a, c) for a in range(1, 50) for b in range(1, 50) for c in range(1, 50)
                                         if F(a, b) == F(2, 3) and F(b, c) == F(4, 5)))
# medium
def q12():
    p = F(100)
    for m in [F(130, 100), F(70, 100), F(110, 100)]: p *= m
    return pick("gq2.q12", pct(p, 100))
C["gq2.q12"] = q12
C["gq2.q13"] = lambda: pick("gq2.q13", [F(c, 100) for c in range(1, 20000) if F(c, 100) * F(125, 100) * F(90, 100) == 54][0])
C["gq2.q14"] = lambda: pick("gq2.q14", pct(F(100) * F(160, 100) * F(80, 100), 100))
C["gq2.q15"] = lambda: pick("gq2.q15", [b for b in range(1, 500) for g in range(1, 500) if 3 * b == 5 * g and 4 * b == 5 * (g + 8)][0])
C["gq2.q16"] = lambda: pick("gq2.q16", -pct(F(6, 100) * 55000, F(8, 100) * 50000))
def q17():
    cost = F(100); sale = cost * F(150, 100) * F(80, 100)
    return pick("gq2.q17", (sale - cost) / cost * 100)
C["gq2.q17"] = q17
def q18():
    for start in range(1, 5000):
        w = F(start); w -= w * F(2, 5); w -= w * F(1, 3); w -= w * F(1, 4)
        if w == 60: return pick("gq2.q18", start)
C["gq2.q18"] = q18
C["gq2.q19"] = lambda: pick("gq2.q19", [c for a in range(1, 187) for b in range(1, 187) for c in [186 - a - b]
                                         if c > 0 and 4 * a == 3 * b and 5 * b == 6 * c][0])
C["gq2.q20"] = lambda: pick("gq2.q20", F(30 * 40 + 55 * 60, 100))
def q21():
    vals = [(F(x, 4), F(y, 4)) for x in range(1, 40) for y in range(1, 40) if x < y]
    def ok(f):
        def g(x, y):
            try: return f(x, y) > x / y
            except ZeroDivisionError: return False
        return g
    preds = [ok(lambda x, y: x / (y + 1)), ok(lambda x, y: x * x / (y * y)), ok(lambda x, y: (x + 1) / (y + 1)),
             ok(lambda x, y: 2 * x / (2 * y)), ok(lambda x, y: (x - 1) / (y - 1))]
    return only_true("gq2.q21", preds, vals)
C["gq2.q21"] = q21
def q22():
    # Long division of each option against the target digits 0.363636...
    target = "36" * 15
    def digits(fr, n=30):
        num, den, out = fr.numerator, fr.denominator, ""
        num %= den
        for _ in range(n):
            num *= 10; out += str(num // den); num %= den
        return out
    hits = [t for t in opt("gq2.q22") if digits(parse(t)) == target]
    assert len(hits) == 1; return hits[0]
C["gq2.q22"] = q22
C["gq2.q23"] = lambda: pick("gq2.q23", pct(F(150), F(100) * F(60, 100)))
def q24():
    n = 63 * 7  # any multiple of 63 keeps counts whole
    passed = n * 7 // 9; dist = passed * 3 // 7
    assert passed * 9 == n * 7 and dist * 7 == passed * 3
    return pick("gq2.q24", F(dist, n))
C["gq2.q24"] = q24
C["gq2.q25"] = lambda: pick("gq2.q25", pct(F(1) / F(75, 100), 1))
# hard
C["gq2.q26"] = lambda: pick("gq2.q26", [F(p, 2) for p in range(1, 200) if (1 + F(p, 200)) * (1 - F(p, 200)) == F(91, 100)][0])
C["gq2.q27"] = lambda: pick("gq2.q27", [n for n in range(201) if F(30, 100) * n - F(10, 100) * (200 - n) == F(12, 100) * 200][0])
C["gq2.q28"] = lambda: pick("gq2.q28", [g for r in range(1, 300) for g in range(1, 300) if 7 * r == 4 * g and 3 * (r - 9) == g + 3][0])
C["gq2.q29"] = lambda: pick("gq2.q29", pct(F(36, 100) * 400 * F(125, 100), F(30, 100) * 400))
C["gq2.q30"] = lambda: argmax_frac("gq2.q30")
def q31():
    worlds = [(m, w) for m in range(1, 201) for w in range(0, 201)]
    return ds(worlds, lambda W: F(W[1], W[0] + W[1]), lambda W: W[0] == 60, lambda W: 4 * W[1] == W[0])
C["gq2.q31"] = q31
def q32():
    worlds = [(F(a, 2), F(a, 2) + F(d, 2)) for a in range(100, 401) for d in range(-40, 81)]
    return ds(worlds, lambda W: (W[1] - W[0]) / W[0] > F(1, 10), lambda W: W[1] - W[0] == 12, lambda W: W[1] == 130)
C["gq2.q32"] = q32
def q33():
    worlds = [(F(x, 4), F(y, 4)) for x in range(1, 41) for y in range(1, 41)]
    return ds(worlds, lambda W: W[0] / W[1] > (W[0] + 3) / (W[1] + 3), lambda W: W[0] > W[1], lambda W: W[0] == 2 * W[1])
C["gq2.q33"] = q33
def q34():
    # Worlds: K and total in 2025 and 2026 as integers.
    worlds = []
    for k0 in (10, 20, 50):
        for t0 in (100, 200):
            for k1 in range(1, 200):
                for t1 in range(50, 400, 3):
                    if k0 <= t0 and k1 <= t1: worlds.append((k0, t0, k1, t1))
    return ds(worlds, lambda W: F(W[2], W[3]) > F(W[0], W[1]),
              lambda W: W[2] * 10 == W[0] * 11, lambda W: W[3] * 100 > W[1] * 105)
C["gq2.q34"] = q34
def q35():
    random.seed(2)
    worlds = [(15 * t, 6 * t, 8 * t) for t in range(1, 160)]
    worlds += [(a, b, 1200 - a - b) for a in range(50, 1200, 50) for b in range(50, 1200 - a, 50)]
    worlds += [tuple(random.randint(1, 800) for _ in range(3)) for _ in range(5000)]
    return ds(worlds, lambda W: F(W[0], W[2]), lambda W: 2 * W[0] == 5 * W[1] and 4 * W[1] == 3 * W[2], lambda W: sum(W) == 1200)
C["gq2.q35"] = q35
C["gq2.q36"] = lambda: pick("gq2.q36", (sqrt(1.1 * 1.2) - 1) * 100)
def q37():
    a_men, a_women = [(m, 60 - m) for m in range(61) if 2 * m == 3 * (60 - m)][0]
    return pick("gq2.q37", [n for n in range(1, 500) for bm in [F(n, 5)] if bm.denominator == 1 and a_men + bm == a_women + (n - bm)][0])
C["gq2.q37"] = q37
def q38():
    for P in range(20, 200000, 20):
        ana = F(P, 4); bruno = F(2, 5) * (P - ana); carmen = P - ana - bruno
        if carmen - ana == 2700: return pick("gq2.q38", P)
C["gq2.q38"] = q38
def q39():
    cost = F(100); sale = cost * F(140, 100) * F(80, 100); comm = sale * F(5, 100)
    return pick("gq2.q39", (sale - comm - cost) / cost * 100)
C["gq2.q39"] = q39
C["gq2.q40"] = lambda: pick("gq2.q40", [a + c for a in range(1, 500) for c in range(1, 500) if 4 * a == 7 * c and 4 * (a - 15) == 5 * (c + 4)][0])

# Exercises: recompute each stated result.
def check_exercises():
    X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, TOPIC, "exercises.yaml"), encoding="utf8"))}
    r = {}
    v = [F(7, 8), F(5, 6), F(3, 7), F(5, 12)]
    r["x01"] = [round(float(x) * 100, 1) for x in v] == [87.5, 83.3, 42.9, 41.7] and sorted(v) == [F(5, 12), F(3, 7), F(5, 6), F(7, 8)]
    r["x02"] = F(120, 100) * F(75, 100) * F(110, 100) == F(99, 100)
    R = [x for x in range(1, 2000) if x * 115 == 103500][0]
    r["x03"] = R == 900 and round(135 / 1035 * 100, 1) == 13.0
    shown = 10000; c0 = shown * F(24, 1000); c1 = shown * F(9, 10) * F(3, 100)
    r["x04"] = (F(30, 10) - F(24, 10)) == F(6, 10) and pct(3.0, 2.4).limit_denominator(1000) == 25 and pct(c1, c0) == F(25, 2)
    sols = [(a, b, c, d) for a in range(1, 256) for b in range(1, 256) if 3 * a == 2 * b
            for c in range(1, 256) if 4 * b == 5 * c for d in [255 - a - b - c] if d > 0 and 7 * c == 6 * d]
    r["x05"] = sols == [(50, 75, 60, 70)]
    r["x06"] = [x for x in range(0, 10000) if 3 * (2400 + x) == 2 * (4000 + x)] == [800] and 2400 * 5 == 4000 * 3
    r["x07"] = [a for a in range(151) if F(7, 10) * a + F(4, 10) * (150 - a) == F(52, 100) * 150] == [60]
    r["x08"] = [m for m in range(0, 300) if F(100 + m) * F(75, 100) == 120] == [60]
    s = 120; may = s * F(2, 3); june_loss = may * F(1, 4); after_june = may - june_loss; end = after_june * F(4, 5)
    r["x09"] = end == 48 and june_loss == 20
    def term(fr):
        d = fr.denominator
        for p in (2, 5):
            while d % p == 0: d //= p
        return d == 1
    d = F(245 - 2, 990)
    r["x10"] = d == F(27, 110) and [term(F(27, 110)), term(F(27, 112)), term(F(27, 120))] == [False, False, True] and F(27, 120) == F(225, 1000)
    bad = [k for k, ok in r.items() if not ok]
    print(f"gq2 exercises: {len(r) - len(bad)} of {len(X)} results confirmed" + (f", FAILED {bad}" if bad else ""))
    return not bad and len(r) == len(X)

def check_order_and_distractors():
    """Numeric options ascending (q05 and q30 ask for the greatest, so their order is deliberately mixed),
    and the arithmetic of distractors whose explanation names a specific mistake."""
    unsorted = []
    for qid, q in Q.items():
        if qid in ("gq2.q05", "gq2.q30"): continue
        try: vals = [parse(t) for t in opt(qid)]
        except Exception: continue
        if vals != sorted(vals): unsorted.append(qid)
    claims = {
        "q02": [F(15, 100) * 360 == 54, F(65, 100) * 360 == 234],
        "q04": [F(3, 5) * 48 == F(288, 10)],
        "q07": [F(1, 4) * F(2, 3) == F(1, 6), 1 - F(1, 3) - F(1, 4) == F(5, 12), F(1, 3) + F(1, 4) == F(7, 12)],
        "q08": [96 * F(8, 10) == F(7680, 100), 96 * F(12, 10) == F(11520, 100), F(96) / F(2, 10) == 480],
        "q11": [F(2 * 5, 3 * 4) == F(5, 6)],
        "q13": [54 * F(85, 100) == F(4590, 100), round(54 / 1.15, 2) == 46.96, F(54) / F(9, 10) == 60, 54 * F(125, 100) == F(6750, 100)],
        "q14": [F(2, 10) * 160 == 32, F(8, 10) * 60 == 48],
        "q16": [F(75, 100) * F(11, 10) == F(825, 1000)],
        "q17": [round(0.2 / 1.2 * 100, 1) == 16.7],
        "q18": [F(60) / F(3, 4) == 80, F(60) / (F(3, 5) * F(2, 3)) == 150, F(60) / (1 - F(2, 5) - F(1, 3) - F(1, 4)) == 3600],
        "q19": [F(186) * F(5, 12) == F(775, 10)],
        "q20": [F(6, 10) * 30 + F(4, 10) * 55 == 40],
        "q22": [F(36, 90) == F(2, 5), F(33, 90) == F(11, 30)],
        "q25": [F(75, 100) * F(125, 100) == F(9375, 10000), 1 / F(125, 100) == F(8, 10)],
        "q26": [F(9, 100) ** 2 == F(81, 10000)],
        "q27": [F(12, 30) * 200 == 80, F(3, 10) * 110 - F(1, 10) * 90 == 24],
        "q29": [F(125, 100) * F(12, 10) == F(15, 10)],
        "q30": [23 * 39 == 897, 29 * 31 == 899],
        "q32": [round(12 / 118 * 100, 1) == 10.2, round(12 / 130 * 100, 1) == 9.2],
        "q36": [F(115, 100) ** 2 == F(13225, 10000)],
        "q37": [F(12) / F(3, 5) == 20],
        "q38": [F(9, 20) * 13500 == 6075, 2700 * 4 == 10800, F(2700) / (F(7, 20) - F(5, 20)) == 27000, F(2700) / F(1, 20) == 54000],
        "q39": [F(5, 100) * F(112, 100) * 100 == F(56, 10)],
    }
    wrong = [k for k, v in claims.items() if not all(v)]
    n = sum(len(v) for v in claims.values())
    print(f"gq2 options: {'all numeric option lists ascending' if not unsorted else 'NOT ascending: ' + str(unsorted)}; "
          f"{n - sum(1 for v in claims.values() for x in v if not x)} of {n} distractor claims confirmed" + (f", FAILED {wrong}" if wrong else ""))
    return not unsorted and not wrong

if __name__ == "__main__":
    ok = check_exercises() and check_order_and_distractors()
    if not ok: raise SystemExit(1)
    run(Q, C, "gq2")
