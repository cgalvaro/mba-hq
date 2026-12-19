"""Independent answer check for gq6 (statistics and overlapping sets).
Run: python3 -I check_gq6.py   (from this folder)

Each numeric question is recomputed by a second route (exact fractions, brute force over lists,
Venn regions or worlds) and the result must match exactly one option, the marked one.
Options must be in ascending order. Non-numeric questions (q14, q23, q37, q38, q40) evaluate every
option and require exactly one to hold. Table D recomputes the arithmetic that each distractor's
explanation names. Exercises are recomputed at the end."""
import os, re, sys, random, itertools
from fractions import Fraction as F
from math import sqrt, isclose
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, TOPICS

T = "06-statistics-and-sets"
Q = load(T)
X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, T, "exercises.yaml"), encoding="utf8"))}


def value(text):
    t = text.replace(",", "").replace("%", "").replace("$", "").replace(" ", "").strip()
    m = re.fullmatch(r"\\frac\{(\d+)\}\{(\d+)\}", t)
    if m: return F(int(m.group(1)), int(m.group(2)))
    m = re.fullmatch(r"(\d*)\\sqrt\{(\d+)\}", t)
    if m: return (int(m.group(1)) if m.group(1) else 1) * sqrt(int(m.group(2)))
    return F(t)


def close(a, b): return isclose(float(a), float(b), abs_tol=1e-9)
def mean(xs):
    t = sum(xs)
    return t / len(xs) if isinstance(t, float) else F(t, len(xs))
def median(xs):
    s = sorted(xs); n = len(s)
    return F(s[n // 2]) if n % 2 else F(s[n // 2 - 1] + s[n // 2], 2)
def var(xs):
    m = mean(xs); return sum((x - m) ** 2 for x in xs) / len(xs)
def sd(xs): return sqrt(var(xs))
def modes(xs):
    c = {v: xs.count(v) for v in set(xs)}; k = max(c.values())
    return {v for v in c if c[v] == k}


def venn3(T_, A, B, C, ts, ns):
    """All Venn worlds (a, b, c only one set; ab, ac, bc exactly two; t all three; n none) with
    total T_ and set sizes A, B, C, for t in ts and n in ns. Uses union = A + B + C - E2 - 2t
    only to fix E2 for the loop; every world is then rebuilt region by region and checked."""
    for t in ts:
        for n in ns:
            e2 = A + B + C - 2 * t - (T_ - n)
            if e2 < 0: continue
            for ab in range(0, e2 + 1):
                for ac in range(0, e2 - ab + 1):
                    bc = e2 - ab - ac
                    a = A - ab - ac - t; b = B - ab - bc - t; c = C - ac - bc - t
                    if min(a, b, c) < 0: continue
                    w = dict(a=a, b=b, c=c, ab=ab, ac=ac, bc=bc, t=t, n=n)
                    assert a + ab + ac + t == A and b + ab + bc + t == B and c + ac + bc + t == C
                    assert sum(w.values()) == T_
                    yield w


A = {}
A["gq6.q01"] = lambda: 6 * 14 - 5 * 12
A["gq6.q02"] = lambda: median([17, 4, 23, 9, 12, 30, 8, 15])
A["gq6.q03"] = lambda: mean(list(range(18, 97, 6)))
A["gq6.q04"] = lambda: mean([70] * 12 + [80] * 18)
A["gq6.q05"] = lambda: sd([3 * x + 5 for x in [0, 8]]) * 4 / sd([0, 8])  # [0,8] has SD 4
def q06():
    # two-set worlds: both = k; check total
    return [k for k in range(0, 29) if (35 - k) + (28 - k) + k + 9 == 60][0]
A["gq6.q06"] = q06
A["gq6.q07"] = lambda: mean([8, 5, 13, 3, 6, 5, 9]) - median([8, 5, 13, 3, 6, 5, 9])
A["gq6.q08"] = lambda: [median([x, 2 * x, 15]) for x in range(-50, 50) if x + 2 * x + 15 == 33][0]
A["gq6.q09"] = lambda: median([0] * 4 + [1] * 9 + [2] * 8 + [3] * 4)
A["gq6.q10"] = lambda: F(sum(1 for i in range(100) if (i < 60 and i % 5 < 2) or (i >= 60 and i % 4 == 0)))
A["gq6.q11"] = lambda: max(94, 61) - min(94 - 25, 61)
A["gq6.q12"] = lambda: [x for x in range(0, 200) if mean([25] * 8 + [x]) == 27][0]
A["gq6.q13"] = lambda: sum(range(24, 87, 2))
A["gq6.q15"] = lambda: 100 - (45 + 38 + 30 - 12 - 10 - 8 + 5)
def q15b():  # region by region
    t = 5; ab, ac, bc = 12 - t, 10 - t, 8 - t
    a, b, c = 45 - ab - ac - t, 38 - ab - bc - t, 30 - ac - bc - t
    return 100 - (a + b + c + ab + ac + bc + t)
assert q15b() == A["gq6.q15"]()
A["gq6.q16"] = lambda: [n for n in range(0, 121) if (70 - 2 * n) + (65 - 2 * n) + 2 * n + n == 120][0]
A["gq6.q17"] = lambda: [70 - b for b in range(0, 56) if (70 - b) + (55 - b) + b + 15 == 100][0]
A["gq6.q18"] = lambda: [F(x, 2) for x in range(0, 400) if (74 * 11 - 82 + F(x, 2)) / 11 == F(145, 2)][0]
A["gq6.q19"] = lambda: F(240 * 3 // 8 // 3, 240 * 3 // 8 // 3 + (240 - 90) * 20 // 100)
def q20():
    for e in range(1, 500):
        a = e + 12
        if F(47 * e + 37 * a, e + a) == 41: return e + a
A["gq6.q20"] = q20
A["gq6.q21"] = lambda: [F(f, 10) for f in range(0, 1001) if F(2, 10) * 80 + F(3, 10) * 60 + F(5, 10) * F(f, 10) == 75][0]
A["gq6.q22"] = lambda: sd([14, 18, 22, 26, 30]) / sd([101, 102, 103, 104, 105])
def q24():  # brute force lists of five with the stated means: middle value must be unique
    vals = set()
    for a, b, c, d in itertools.product(range(0, 31), repeat=4):
        if a + b + c == 30 and c + d <= 48:
            e = 48 - c - d
            if e >= 0 and a + b + c + d + e == 60: vals.add(c)
    assert len(vals) == 1, vals
    return vals.pop()
A["gq6.q24"] = q24
def q25():
    both = [k for k in range(0, 28) if 32 + 27 - k <= 50]
    return max(both) - min(both)
A["gq6.q25"] = q25
def q26():
    sols = set()
    for x4 in range(-400, 800):  # x in quarters
        x = F(x4, 4)
        if mean([3, 6, 8, 11, x]) == median([3, 6, 8, 11, x]): sols.add(x)
    return sum(sols)
A["gq6.q26"] = q26
A["gq6.q27"] = lambda: one({w["n"] for w in venn3(200, 90, 80, 70, [10], range(201)) if w["ab"] + w["ac"] + w["bc"] == 35})
def one(s):
    assert len(s) == 1, s
    return s.pop()
def q28():
    best = 0
    for combo in itertools.combinations(range(1, 61), 5):
        if sum(combo) == 60 and combo[2] == 13: best = max(best, combo[4] - combo[0])
    return best
A["gq6.q28"] = q28
A["gq6.q29"] = lambda: sqrt(F(6 * 4 + (4 - 10) ** 2 + (16 - 10) ** 2, 8))
def q29b():  # an explicit set with mean 10 and SD 2
    s = [8, 8, 8, 12, 12, 12]; assert mean(s) == 10 and var(s) == 4
    return sd(s + [4, 16])
assert close(q29b(), A["gq6.q29"]())
A["gq6.q30"] = lambda: one({w["ab"] + w["ac"] + w["bc"] for w in venn3(120, 60, 50, 45, [8], [0])})
def q31():
    base = [4, 8, 12, 16, 20]
    # solve var(base + [12-d, 12+d]) == var(base): (160 + 2d^2)/7 = 32
    d2 = F(7 * 32 - 160, 2)
    d = sqrt(d2)
    assert close(sd(base + [12 - d, 12 + d]), sd(base))
    return d
A["gq6.q31"] = q31
def q32():
    for n in range(1, 200):
        if F(18 * n + 32, n + 1) == 20:
            total = 18 * n + 32
            return [F(x, 2) for x in range(0, 400) if F(total - F(x, 2), n) == F(37, 2)][0]
A["gq6.q32"] = q32
def partitions(total, parts, lo=1):
    if parts == 1:
        if total >= lo: yield (total,)
        return
    for v in range(lo, total // parts + 1):
        for rest in partitions(total - v, parts - 1, v): yield (v,) + rest
def q33():
    best = 0
    for p in partitions(70, 7):
        if modes(list(p)) == {4}: best = max(best, p[3])
    return best
A["gq6.q33"] = q33
A["gq6.q34"] = lambda: min(w["t"] for w in venn3(100, 80, 75, 70, range(71), [0]))
def q35():
    P = [7, 7, 13, 13]; Qs = [13, 13, 19, 19]
    assert mean(P) == 10 and var(P) == 9 and mean(Qs) == 16 and var(Qs) == 9
    P2 = [10 - 3 * sqrt(2), 10, 10, 10 + 3 * sqrt(2)]  # a second group with mean 10 and SD 3
    assert close(sd(P2), 3) and close(sd(P2 + Qs), sd(P + Qs))
    return sd(P + Qs)
A["gq6.q35"] = q35
A["gq6.q36"] = lambda: F(60 * 45, 60 * 45 + 40 * 30)
def q39():
    base = [34] * 5 + [46] * 5; assert mean(base) == 40 and var(base) == 36
    return sd(base + [40, 52])
A["gq6.q39"] = q39

# Non-numeric questions: each option is evaluated; exactly the marked one must be true.
def nonnum():
    res = {}
    # q14: option true iff its SD is the largest of the five
    sets = {}
    for o in Q["gq6.q14"]["options"]:
        nums = [int(v) for v in re.findall(r"\d+", o["text"])]
        sets[o["text"]] = var(nums)
    top = max(sets.values())
    res["gq6.q14"] = [t for t, v in sets.items() if v == top]
    # figures quoted in the q14 explanations
    assert var([1000, 1001, 1002, 1003]) == F(5, 4) and var([0, 2, 8, 10]) == 17 and var([1, 3, 5, 7]) == 5
    assert round(float(var([0, 5, 5, 11])), 1) == 15.2 and mean([0, 5, 5, 11]) == F(21, 4) and var([4, 4, 4, 4]) == 0
    # q23: random lists of 9, mean 20, not all equal; compare SDs
    rel = set()
    rnd = random.Random(6)
    for _ in range(2000):
        xs = [rnd.randint(0, 40) for _ in range(8)]; xs.append(180 - sum(xs))
        if len(set(xs)) == 1: continue
        a, b = var(xs), var(xs + [20, 20])
        rel.add("less" if b < a else "equal" if b == a else "greater")
    texts = {"It equals 0.": False, "It is less than $s$.": rel == {"less"}, "It equals $s$.": rel == {"equal"},
             "It is greater than $s$.": rel == {"greater"}, "It cannot be determined from the information given.": len(rel) > 1}
    res["gq6.q23"] = [t for t, ok in texts.items() if ok]
    # q37: test I, II, III on random non-constant sets
    keep = {"I": True, "II": True, "III": True}
    for _ in range(2000):
        xs = [F(rnd.randint(-50, 50), rnd.randint(1, 5)) for _ in range(5)]
        if len(set(xs)) == 1: continue
        s0 = var(xs); m = mean(xs)
        keep["I"] &= var([x + 3 for x in xs]) == s0
        keep["II"] &= var([-x for x in xs]) == s0
        keep["III"] &= var(xs + [m]) == s0
    truth = {k for k, v in keep.items() if v}
    combos = {"I only": {"I"}, "II only": {"II"}, "I and II only": {"I", "II"}, "I and III only": {"I", "III"}, "I, II and III": {"I", "II", "III"}}
    res["gq6.q37"] = [t for t, c in combos.items() if c == truth]
    # q38: an option is "true" (CANNOT be the median) if no construction reaches it.
    # Explicit constructions for the reachable ones, plus a random search bounding the median.
    def comb_median(a, b): return median(a + b)
    def okA(a): return len(a) == 9 and median(a) == 20
    def okB(b): return len(b) == 11 and median(b) == 30
    built = {
        F(20): ([5, 5, 5, 5, 20, 20, 20, 20, 20], [1, 1, 1, 1, 1, 30, 40, 40, 40, 40, 40]),
        F(24): ([5, 5, 5, 5, 20, 28, 28, 28, 28], [1, 1, 1, 1, 1, 30, 40, 40, 40, 40, 40]),
        F(55, 2): ([10, 10, 10, 10, 20, 25, 25, 25, 25], [25, 30, 30, 30, 30, 30, 30, 40, 40, 40, 40]),
        F(30): ([5, 5, 5, 5, 20, 30, 30, 30, 30], [30, 30, 30, 30, 30, 30, 40, 40, 40, 40, 40]),
    }
    for target, (a, b) in built.items():
        assert okA(a) and okB(b) and comb_median(a, b) == target, target
    hi, lo = F(-1), F(10 ** 9)
    for _ in range(20000):
        a = sorted([rnd.randint(0, 20) for _ in range(4)] + [20] + [rnd.randint(20, 60) for _ in range(4)])
        b = sorted([rnd.randint(0, 30) for _ in range(5)] + [30] + [rnd.randint(30, 60) for _ in range(5)])
        mm = comb_median(a, b); hi = max(hi, mm); lo = min(lo, mm)
    assert lo >= 20 and hi <= 30, (lo, hi)
    res["gq6.q38"] = [o["text"] for o in Q["gq6.q38"]["options"] if value(o["text"]) not in built and not (20 <= value(o["text"]) <= 30)]
    # q40: compute the z of the transformed value and match the option wording
    data = [42, 58]  # mean 50, SD 8
    assert mean(data) == 50 and var(data) == 64
    new = [100 - F(x, 2) for x in data]; z = (100 - F(62, 2) - mean(new)) / F(sqrt(var(new))).limit_denominator()
    want = f"{abs(float(z)):g} standard deviations {'below' if z < 0 else 'above'} the new mean"
    res["gq6.q40"] = [o["text"] for o in Q["gq6.q40"]["options"] if o["text"] == want]
    return res


# Distractor arithmetic: option value -> recomputation of the mistake its explanation names.
D = {
    "gq6.q01": {2: 14 - 12, 26: 14 + 12},
    "gq6.q02": {F(21, 2): F(9 + 12, 2), F(59, 4): mean([17, 4, 23, 9, 12, 30, 8, 15])},
    "gq6.q03": {14: len(range(18, 97, 6)), 48: F(0 + 96, 2), 78: 96 - 18, 798: sum(range(18, 97, 6))},
    "gq6.q04": {74: mean([80] * 12 + [70] * 18), 75: F(150, 2), 150: 150},
    "gq6.q05": {9: 4 + 5, 17: 3 * 4 + 5, 36: 9 * 4},
    "gq6.q06": {3: 35 + 28 - 60, 16: 28 - 12, 23: 35 - 12},
    "gq6.q07": {2: 7 - 5, 3: 10 - 7, 4: 7 - [8, 5, 13, 3, 6, 5, 9][3]},
    "gq6.q08": {6: 6, 11: 11, 18: 3 * 6},
    "gq6.q09": {F(37, 25): mean([0] * 4 + [1] * 9 + [2] * 8 + [3] * 4), F(3, 2): median([0, 1, 2, 3]), 6: median([4, 9, 8, 4]), F(25, 4): mean([4, 9, 8, 4])},
    "gq6.q10": {24: F(6, 10) * 40, 31: F(6, 10) * 25 + F(4, 10) * 40, F(65, 2): F(40 + 25, 2), 65: 40 + 25},
    "gq6.q11": {8: 69 - 61, 69: 94 - 25},
    "gq6.q12": {41: 25 + 8 * 2, 45: 27 + 9 * 2, 52: 25 + 27},
    "gq6.q13": {1705: 31 * 55, 1815: 33 * 55, 3410: 62 * 55, 3465: sum(range(24, 87))},
    "gq6.q15": {7: 100 - (113 - 30 + 10), 17: 100 - (113 - 30), 22: 100 - (113 - 30 - 5), 27: 100 - (113 - 30 - 10)},
    "gq6.q16": {F(15, 2): F(70 + 65 - 120, 2), 30: 2 * 15, 35: 65 - 30, 40: 70 - 30},
    "gq6.q17": {25: 70 + 55 - 100, 40: 70 + 55 - 85, 45: 70 - 25},
    "gq6.q18": {64: 82 - 12 * F(3, 2), 67: 82 - 10 * F(3, 2), F(161, 2): 82 - F(3, 2)},
    "gq6.q19": {F(1, 8): F(30, 240), F(1, 4): F(60, 240)},
    "gq6.q20": {24: 24, 36: 36, 120: 12 * (6 + 4)},
    "gq6.q21": {41: 75 - 16 - 18, 85: 3 * 75 - 80 - 60},
    "gq6.q22": {F(1, 4): F(1, 4), 2: sqrt(4), 16: var([14, 18, 22, 26, 30]) / var([101, 102, 103, 104, 105])},
    "gq6.q24": {6: 16 - 10, 13: F(10 + 16, 2), 78: 30 + 48},
    "gq6.q25": {5: 32 - 27, 9: 32 + 27 - 50, 27: 27, 59: 32 + 27},
    "gq6.q26": {7: 7, 9: 2 + 7, 14: 2 + 12, 19: 7 + 12},
    "gq6.q27": {5: 200 - (240 - 35 - 10), 20: 200 - (240 - 70 + 10), 25: 200 - (240 - 35 - 30), 30: 200 - (240 - 70)},
    "gq6.q28": {30: 60 - 1 - 2 - 13 - 14, 31: 32 - 1, 32: 60 - 1 - 1 - 13 - 13},
    "gq6.q29": {3: F(6 * 2 + 2 * 6, 8), 4: sqrt(F(96, 6)), 6: sd([4, 16])},
    "gq6.q30": {11: 35 - 24, 27: 35 - 8, 35: 155 - 120, 93: 120 - 19 - 8},
    "gq6.q31": {32: var([4, 8, 12, 16, 20]), 16: 20 - 4},
    "gq6.q32": {24: (lambda n: 18 * n + 32 - F(37, 2) * n)([n for n in range(1, 99) if 18 * n + 32 == 20 * n][0])},
    "gq6.q34": {45: 75 + 70 - 100, 55: 80 + 75 - 100, 70: 70},
    "gq6.q35": {3: 3, 6: 16 - 10, 9: 9, 18: var([7, 7, 13, 13, 13, 13, 19, 19])},
    "gq6.q36": {F(27, 100): F(6, 10) * F(45, 100), F(39, 100): F(27, 100) + F(4, 10) * F(3, 10), F(9, 20): F(45, 100), F(3, 5): F(45, 75)},
    "gq6.q39": {sqrt(42): sqrt(F(360 + 0 + 144, 12)), 7: sqrt(F(588, 12))},
}
# Option checks that are counterexamples rather than computations.
CX = {
    "gq6.q21": [(75, lambda: F(2, 10) * 80 + F(3, 10) * 60 + F(1, 2) * 75 != 75), (90, lambda: F(2, 10) * 80 + F(3, 10) * 60 + F(1, 2) * 90 == 79)],
    "gq6.q28": [(27, lambda: (lambda l: len(set(l)) == 5 and sum(l) == 60 and median(l) == 13 and l[-1] - l[0] == 29)([1, 2, 13, 14, 30]))],
    "gq6.q31": [(4, lambda: var([4, 8, 12, 16, 20, 8, 16]) < 32), (8, lambda: var([4, 8, 12, 16, 20, 4, 20]) == F(288, 7))],
    "gq6.q32": [(32, lambda: mean([18] * 6) == 18), (38, lambda: F(140 - 38, 6) == 17)],
    "gq6.q33": [(12, lambda: (lambda l: sum(l) == 70 and modes(l) == {4} and median(l) == 14)([4, 4, 4, 14, 14, 15, 15])),
                (13, lambda: (lambda l: sum(l) == 70 and modes(l) == {4} and median(l) == 13)([1, 4, 4, 13, 14, 15, 19])),
                (15, lambda: (lambda l: sum(l) == 70 and modes(l) != {4} and median(l) == 15)([1, 4, 4, 15, 15, 15, 16])),
                (16, lambda: (lambda l: sum(l) == 70 and 4 not in l and median(l) == 16)([1, 1, 1, 16, 17, 17, 17])),
                (14, lambda: sum([4, 4, 4, 15, 15, 16, 16]) == 74 and sum([1, 4, 4, 15, 16, 17, 18]) == 75)],
    "gq6.q34": [(0, lambda: 100 - (20 + 25 + 30) > 0)],
    "gq6.q39": [(5, lambda: A["gq6.q39"]() > 6)],
    "gq6.q24": [(18, lambda: (lambda l: sum(l) == 60 and sum(l[:3]) == 30 and sum(l[2:]) == 48)([6, 6, 18, 15, 15]))],
}

NONNUM = {"gq6.q14", "gq6.q23", "gq6.q37", "gq6.q38", "gq6.q40"}


def ex():
    out = {}
    out["gq6.x01"] = (F(12 * 45 - 30 - 36, 10), "47.4")
    L = list(range(3, 100, 4)); out["gq6.x02"] = ((len(L), median(L), sum(L)), "1,275")
    assert len(L) == 25 and median(L) == 51 and sum(L) == 1275
    out["gq6.x03"] = (90 - (54 - 30), "66")
    out["gq6.x04"] = ([n for n in range(37) if F(52 * (36 - n) + 40 * n, 36) == 47][0], "15")
    s = [25] * 4 + [35] * 4; assert mean(s) == 30 and var(s) == 25
    out["gq6.x05"] = (sd(s + [30, 30]), "2\\sqrt{5}")
    assert close(sd(s + [30, 30]), 2 * sqrt(5))
    out["gq6.x06"] = (one({w["n"] for w in venn3(260, 120, 110, 90, [15], range(261)) if w["ab"] + w["ac"] + w["bc"] == 40}), "10")
    best = 0
    for c in itertools.combinations(range(1, 91), 5):
        rest = 90 - sum(c)
        if rest > c[-1]:
            l = list(c) + [rest]
            if median(l) == 12: best = max(best, rest)
    out["gq6.x07"] = (best, "49")
    s_, m_ = [(s, m) for s in range(1, 50) for m in range(0, 120) if m + 2 * s == 74 and m - s == 50][0]
    out["gq6.x08"] = (m_ + F(3, 2) * s_, "70")
    out["gq6.x09"] = (min(w["t"] for w in venn3(40, 34, 32, 30, range(31), range(41))), "16")
    sols = sorted(F(k, 4) for k in range(-400, 800) if mean([4, 9, 13, 20, F(k, 4)]) == median([4, 9, 13, 20, F(k, 4)]) + 2)
    out["gq6.x10"] = (sols, "$x = 9$ or $x = 29$")
    assert sols == [9, 29]
    return out


if __name__ == "__main__":
    ok = bad = 0
    nn = nonnum()
    for qid, q in Q.items():
        marked = [o["text"] for o in q["options"] if o.get("correct")]
        if qid in NONNUM:
            if nn.get(qid) == marked: ok += 1
            else: bad += 1; print(f"  MISMATCH {qid}: check {nn.get(qid)} marked {marked}")
            continue
        vals = [value(o["text"]) for o in q["options"]]
        assert [float(v) for v in vals] == sorted(float(v) for v in vals), f"{qid}: options not ascending"
        assert len(set(float(v) for v in vals)) == 5, f"{qid}: duplicate values"
        if qid not in A: print("  no check", qid); bad += 1; continue
        got = A[qid]()
        hits = [o["text"] for o, v in zip(q["options"], vals) if close(v, got)]
        if hits == marked: ok += 1
        else: bad += 1; print(f"  MISMATCH {qid}: check {float(got)!r} hits {hits}, marked {marked}")
        for v, rec in D.get(qid, {}).items():
            if not close(v, rec): bad += 1; print(f"  DISTRACTOR {qid}: option {v} but its mistake gives {float(rec)}")
            if not any(close(v, x) for x in vals): bad += 1; print(f"  DISTRACTOR {qid}: {v} is not an option")
        for v, test in CX.get(qid, []):
            if not test(): bad += 1; print(f"  COUNTEREXAMPLE {qid}: option {v} check failed")
    nd = sum(len(v) for v in D.values()) + sum(len(v) for v in CX.values())
    print(f"gq6 questions: {ok} confirmed, {bad} problems, {len(Q)} questions, {nd} distractor checks")
    xbad = 0
    for xid, (val, needle) in ex().items():
        res = str(X[xid]["result"])
        if needle not in res: xbad += 1; print(f"  EXERCISE {xid}: computed {val}, result says {res!r}")
        else: print(f"  {xid}: {val} ok")
    print(f"gq6 exercises: {len(X) - xbad} of {len(X)} confirmed")
    sys.exit(1 if bad or xbad else 0)
