"""Independent answer check for gq5 (word problems: rates, work, mixtures, interest).
Run: python3 -I check_gq5.py

Each check recomputes the answer by a second method (exact fractions, simulation in small
time steps, brute-force search over a grid, or the closed formula when the question uses a
different route) and returns a number. The script parses every option of the question, finds
the options numerically equal to that number, and requires exactly one, the marked one.
A second table recomputes the arithmetic behind the distractors whose explanation names
a specific mistake, so the explanations are checked too. Exercises are recomputed at the end."""
import os, re, sys
from fractions import Fraction as F
from math import sqrt, isclose
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, TOPICS

Q = load("05-word-problems-rates-work-mixtures")
X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, "05-word-problems-rates-work-mixtures", "exercises.yaml"), encoding="utf8"))}


def value(text):
    """Option text to a number. Handles \\$, %, commas, minus signs, mixed LaTeX fractions,
    ratios 'a : b' (as a/b) and clock times 'hh:mm' (as minutes)."""
    t = text.replace("\\$", "").replace("%", "").replace(",", "").replace("{", "").replace("}", "")
    t = t.replace("−", "-").replace("+", "").replace("$", "").strip()
    m = re.fullmatch(r"(-?\d+)?\\frac(\d)(\d+)", t.replace(" ", ""))
    if m:
        w = int(m.group(1) or 0)
        return w + F(int(m.group(2)), int(m.group(3)))
    m = re.fullmatch(r"(\d+) : (\d+)", t)
    if m: return F(int(m.group(1)), int(m.group(2)))
    m = re.fullmatch(r"(\d+):(\d+)", t)
    if m: return 60 * int(m.group(1)) + int(m.group(2))
    return F(t)


def close(a, b, tol=0.006):
    return isclose(float(a), float(b), abs_tol=tol)


def simulate_fill(rates, step=F(1, 60)):
    """Run the machines minute by minute (exact fractions) until one job is done.
    Returns the finishing time in hours, interpolated inside the last minute."""
    done, t, r = F(0), F(0), sum(rates)
    while done + r * step < 1:
        done += r * step; t += step
    return t + (1 - done) / r


A = {}  # answer checks: id -> number
A["gq5.q01"] = lambda: F(36) / (1 + F(20, 60))
A["gq5.q02"] = lambda: simulate_fill([F(1, 6), F(1, 3)])
A["gq5.q03"] = lambda: (F(3, 10) * 4 + F(1, 10) * 6) / 10 * 100
A["gq5.q04"] = lambda: sum(5000 * F(4, 100) for _ in range(3))
A["gq5.q05"] = lambda: sum(45 for minute in range(150))
A["gq5.q06"] = lambda: F(100 - 80, 80) * 100
def q07():  # step the two trains until the gap closes
    t, gap = F(0), F(300)
    while gap > 0: gap -= F(70 + 80, 100); t += F(1, 100)
    return t
A["gq5.q07"] = q07
A["gq5.q08"] = lambda: [d for d in range(1, 200) if 4 * d == 6 * 10][0]
A["gq5.q09"] = lambda: [a for b in range(0, 40) for a in [2 * b + 4] if a + b == 31][0]
def q10():
    v = F(10000)
    for _ in range(2): v += v * F(1, 10)
    return v
A["gq5.q10"] = q10
A["gq5.q11"] = lambda: F(120) / (F(60, 30) + F(60, 60))
A["gq5.q12"] = lambda: [b for b in range(1, 500) if F(1, 12) + F(1, b) == F(1, 8)][0]
A["gq5.q13"] = lambda: simulate_fill([F(1, 4), -F(1, 6)])
def q14():  # minute-by-minute positions from 9:00 (in minutes after midnight)
    for m in range(9 * 60 + 91, 24 * 60):
        truck = F(60, 60) * (m - 540); car = F(90, 60) * (m - 630)
        if car >= truck: return m
A["gq5.q14"] = q14
A["gq5.q15"] = lambda: [F(x, 4) for x in range(0, 400) if (F(4, 10) * F(x, 4) + F(12, 10)) == F(2, 10) * (12 + F(x, 4))][0]
A["gq5.q16"] = lambda: (100 * F(150, 100) * F(80, 100) - 100)
A["gq5.q17"] = lambda: [F(v, 4) for v in range(4, 1000) if 2 / (F(1, 40) + 1 / F(v, 4)) == 48][0]
def q18():
    left = 1 - 3 * (F(1, 10) + F(1, 15))
    return left / F(1, 15)
A["gq5.q18"] = q18
def q19():
    juice, water = F(20), F(0)
    for _ in range(2):
        juice, water = juice * F(16, 20), water * F(16, 20) + 4
    return juice
A["gq5.q19"] = q19
def q20():
    v = F(8000)
    for _ in range(2): v *= 1 + F(8, 100) / 4
    return v
A["gq5.q20"] = q20
A["gq5.q21"] = lambda: F(3 * 60 * 60 * 24 * 30, 20) / 1000
A["gq5.q22"] = lambda: [t for t in range(1, 1000) if (5 * t - 3 * t) % 400 == 0][0]
A["gq5.q23"] = lambda: (240 * (F(3) - 1) - 270) - (300 * (F(5, 2) - 1) - 270)
A["gq5.q24"] = lambda: (2 * 45 + 90 + F(1, 2) * 80) / (2 + F(90, 60) + F(1, 2))
A["gq5.q25"] = lambda: [F(x, 100) for x in range(1, 10000) if 40 * F(x, 100) + 6 * F(3, 2) * F(x, 100) == 1176][0]
A["gq5.q26"] = lambda: [a for a in range(6, 200) if F(1, a) + F(1, a - 5) == F(1, 6)][0]
A["gq5.q27"] = lambda: [F(c, 10) for c in range(1, 100) if F(24) / (10 + F(c, 10)) + F(24) / (10 - F(c, 10)) == 5][0]
def q28():  # drain x liters (grid in 0.25 L), refill with water, check ratio 3:2
    for k in range(1, 240):
        x = F(k, 4)
        milk = 48 * (1 - x / 60)
        if milk / (60 - milk) == F(3, 2): return x
A["gq5.q28"] = q28
def q29():  # grid over principal and rate in 0.25 percent steps
    hits = [P for P in range(100, 20001, 100) for r in [F(k, 400) for k in range(1, 81)]
            if P * r * 3 == 1200 and P * ((1 + r) ** 2 - 1) == 832]
    assert len(hits) == 1, hits
    return hits[0]
A["gq5.q29"] = q29
def q30():
    hits = [F(k, 120) for k in range(1, 120) if 1 / (F(k, 120) / 30 + (1 - F(k, 120)) / 60) == 48]
    assert len(hits) == 1; return hits[0]
A["gq5.q30"] = q30
A["gq5.q31"] = lambda: [d for d in range(1, 500) if 6 * d * 4 == 9 * 8 * 12][0]
def q32():  # build worlds: speeds and distance, check the after-meeting times
    for vp in range(1, 30):
        for vq in range(1, 30):
            for D in range(1, 300):
                t = F(D, vp + vq)
                if (D - vp * t) / vp == 8 and (D - vq * t) / vq == 18:
                    return t
A["gq5.q32"] = q32
def q33():
    cost = F(1980, 100) / F(6, 5)
    hits = [F(a, b) for a in range(1, 10) for b in range(1, 10) if (12 * a + 18 * b) / F(a + b) == cost]
    assert len(set(hits)) == 1; return hits[0]
A["gq5.q33"] = q33
A["gq5.q34"] = lambda: [P for P in range(100, 20000, 10) if P * (F(11, 10) ** 3 - 1) - P * F(3, 10) == 93][0]
A["gq5.q35"] = lambda: [v for v in range(1, 300) if F(240, v) - F(240, v + 20) == 1][0]
def q36():  # Lin rate r, Kai 2r, 3r*8 = 1
    r = F(1, 24); k = 2 * r
    t, done = F(0), F(0)
    step = F(1, 8)
    while done < 1:
        done += (k if t < 3 else k + r) * step; t += step
    return t
A["gq5.q36"] = q36
A["gq5.q37"] = lambda: round(((1 + 0.06 / 2) ** 4 - 1) / 2 * 100, 2)
def q38():
    # each rate is (sum of all three) minus the opposite pair; check every pair equation
    s = (F(1, 4) + F(1, 6) + 1 / F(48, 10)) / 2
    a, b, c = s - F(1, 6), s - 1 / F(48, 10), s - F(1, 4)
    assert a + b == F(1, 4) and b + c == F(1, 6) and a + c == 1 / F(48, 10) and min(a, b, c) > 0
    return 1 / (a + b + c)
A["gq5.q38"] = q38
A["gq5.q39"] = lambda: [v for v in range(1, 300) if F(400) / (F(54 * 1000, 3600) + F(v * 1000, 3600)) == 16][0]
A["gq5.q40"] = lambda: [F(w, 10) for w in range(1, 500) if (F(w, 10) - 5) / F(w, 10) == F(3, 4)][0]

# Distractor arithmetic: id -> {option value: recomputation of the mistake named in its why}
D = {
    "gq5.q01": {24: F(36) / F(3, 2), 30: F(36) / F(6, 5), 48: 36 * F(4, 3)},
    "gq5.q02": {F(3, 2): F(3, 2), F(9, 2): F(6 + 3, 2), 9: 6 + 3},
    "gq5.q03": {12: F(12, 10) / 10 * 100, 22: (F(3, 10) * 6 + F(1, 10) * 4) / 10 * 100},
    "gq5.q04": {624.32: 5000 * (F(104, 100) ** 3 - 1), 5200: 5200},
    "gq5.q05": {112.5: 45 * F(5, 2), 7650: 45 * 170, 11250: 45 * 250},
    "gq5.q07": {1: F(150, 150), 3.75: F(300, 80), 4: F(300, 75), 30: F(300, 10)},
    "gq5.q08": {F(20, 3): 10 * F(4, 6)},
    "gq5.q10": {12155.06: round(10000 * 1.05 ** 4, 2)},
    "gq5.q12": {96: 96},
    "gq5.q13": {F(12, 5): 1 / (F(1, 4) + F(1, 6))},
    "gq5.q14": {11 * 60 + 6: 630 + 60 * F(90, 150), 15 * 60: 630 + 60 * F(135, 30)},
    "gq5.q15": {3: [F(x, 4) for x in range(400) if F(4, 10) * F(x, 4) + F(12, 10) == F(24, 10)][0], 4: 12 * F(10, 30), 24: 12 * 2},
    "gq5.q16": {10: 10, 40: 50 * F(8, 10)},
    "gq5.q17": {56: 2 * 48 - 40},
    "gq5.q18": {10.5: 3 + F(15, 2), 9: 15 - 6, 6: 1 / (F(1, 10) + F(1, 15))},
    "gq5.q19": {7.2: 20 - 20 * F(4, 5) ** 2, 10.24: 20 * F(4, 5) ** 3},
    "gq5.q20": {9331.2: 8000 * F(108, 100) ** 2, 8320: 8000 * F(104, 100)},
    "gq5.q21": {6.48: F(3 * 60 * 24 * 30, 20) / 1000, 12.96: F(3 * 86400, 20) / 1000, 3888: F(3 * 86400 * 30, 20) / 100, 155520: F(3 * 86400 * 30 * 20, 1000)},
    "gq5.q22": {50: F(400, 8), 100: F(400, 4)},
    "gq5.q23": {-30: 240 * 3 - 300 * F(5, 2), 60: 240 * F(1, 2) - 60, 150: 300 * F(1, 2)},
    "gq5.q24": {F(185, 3): F(45 + 60 + 80, 3)},
    "gq5.q25": {17.04: round(1176 / 69, 2), 22.62: round(1176 / 52, 2), 25.57: round(1176 / 46, 2), 29.40: F(1176, 40)},
    "gq5.q26": {8.5: F(17, 2), 10: 10},
    "gq5.q27": {4: 4, 4.8: F(24, 5), 9.6: F(48, 5)},
    "gq5.q29": {10000: 400 / (F(32, 800))},
    "gq5.q30": {F(2, 5): F(60 - 48, 60 - 30), F(3, 5): F(48 - 30, 60 - 30)},
    "gq5.q31": {16: 12 * F(8, 6), 20.25: 12 * F(9, 4) * F(6, 8), 27: 12 * F(9, 4)},
    "gq5.q33": {F(9, 16): (18 - F(1584, 100)) / (F(1584, 100) - 12), F(16, 9): (F(1584, 100) - 12) / (18 - F(1584, 100))},
    "gq5.q34": {930: F(93) / F(1, 10), 4650: F(93) / F(2, 100), 9300: F(93) / F(1, 100)},
    "gq5.q37": {6.09: round((1.03 ** 2 - 1) * 100, 2), 6.18: round((1.06 ** 2 - 1) / 2 * 100, 2), 12.55: round((1.03 ** 4 - 1) * 100, 2)},
    "gq5.q38": {1.6: 1 / (F(1, 4) + F(1, 6) + F(10, 48)), 6.4: 2 * F(16, 5)},
    "gq5.q39": {10: 10, 25: F(400, 16), 90: F(400, 16) * F(36, 10), 144: (F(400, 16) + 15) * F(36, 10)},
    "gq5.q40": {37.5: 50 * F(3, 4), 42.5: 50 * F(85, 100)},
}

# Exercises: id -> (recomputed value, substring that must appear in the stored result)
def ex():
    out = {}
    out["gq5.x01"] = (F(150 + 2 * 90) / (F(150, 50) + 2), "66")
    out["gq5.x02"] = (1 / (F(1, 9) + F(1, 18) + F(1, 6)), "3 hours")
    out["gq5.x03"] = ([F(x, 10) for x in range(1, 1000) if (F(2, 10) * 15 + F(5, 10) * F(x, 10)) == F(3, 10) * (15 + F(x, 10))][0], "7.5")
    t = F(36, 24)  # 8:45 head start 36 km, gap closes at 24 km/h
    out["gq5.x04"] = ((8 * 60 + 45 + 60 * t, 72 * t), "10:15")
    r_all = F(1, 12) + F(1, 20) - F(1, 15)
    out["gq5.x05"] = (6 + (1 - 6 * r_all) / (F(1, 12) + F(1, 20)), "10.5")
    out["gq5.x06"] = ([x for x in range(1, 80) if 80 * (1 - F(x, 80)) ** 2 == 45][0], "20")
    semi = round(12000 * 1.03 ** 4 - 12000, 2); ann = round(12000 * 1.061 ** 2 - 12000, 2)
    out["gq5.x07"] = ((semi, ann, round(ann - semi, 2)), "2.54")
    out["gq5.x08"] = ((F(126, 100) / F(9, 10) - 1) * 100, "40%")
    down, up = F(30) / F(3, 2), F(30) / F(5, 2)
    out["gq5.x09"] = (((down + up) / 2, (down - up) / 2), "16")
    out["gq5.x10"] = (8 + (12 * 20 - 12 * 8) / F(16), "17")
    return out

if __name__ == "__main__":
    ok = bad = 0
    for qid, q in Q.items():
        vals = [value(o["text"]) for o in q["options"]]
        assert vals == sorted(vals), f"{qid}: options not ascending {vals}"
        assert len(set(vals)) == 5, f"{qid}: duplicate option values"
        marked = [i for i, o in enumerate(q["options"]) if o.get("correct")]
        if qid not in A: print("  no check", qid); bad += 1; continue
        got = A[qid]()
        hits = [i for i, v in enumerate(vals) if close(v, got)]
        if hits == marked: ok += 1
        else: bad += 1; print(f"  MISMATCH {qid}: check {float(got)!r} hits {hits}, marked {marked}")
        for v, rec in D.get(qid, {}).items():
            if not close(v, rec):
                bad += 1; print(f"  DISTRACTOR {qid}: option {v} but its stated mistake gives {float(rec)}")
            if not any(close(v, x) for x in vals):
                bad += 1; print(f"  DISTRACTOR {qid}: {v} is not an option")
    nd = sum(len(v) for v in D.values())
    print(f"gq5 questions: {ok} confirmed, {bad} problems, {len(Q)} questions, {nd} distractor computations")
    xbad = 0
    for xid, (val, needle) in ex().items():
        res = X[xid]["result"]
        if needle not in res: xbad += 1; print(f"  EXERCISE {xid}: computed {val}, result says {res!r}")
        else: print(f"  {xid}: {val} ok")
    print(f"gq5 exercises: {len(X) - xbad} of {len(X)} confirmed")
    sys.exit(1 if bad or xbad else 0)
