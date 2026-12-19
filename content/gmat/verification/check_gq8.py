"""Independent answer check for gq8 (functions, sequences and estimation). Run: python3 -I check_gq8.py
Each check recomputes the answer by brute force, simulation, exact Fraction arithmetic or a second method,
then finds the one option whose value matches. Option texts are parsed from the YAML, so the check tests
what the engine shows. Must-be questions test every option; DS questions enumerate worlds with ds()."""
import os, re, sys, random
from fractions import Fraction as F
from math import comb, floor, isqrt, sqrt
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, run, ds, DS, TOPICS

TOPIC = "08-functions-sequences-estimation"
Q = load(TOPIC)

def opt(qid): return [o["text"] for o in Q[qid]["options"]]

def parse(t):
    s = t.replace("$", "").replace("{,}", "").replace(",", "").replace(" ", "")
    m = re.fullmatch(r"\\dfrac\{(\d+)\}\{(\d+)\}", s)
    if m: return F(int(m[1]), int(m[2]))
    m = re.fullmatch(r"([\d.]+)\\times10\^\{(\d+)\}", s)
    if m: return F(m[1]) * 10 ** int(m[2])
    return F(s)

def pick(qid, value):
    hits = [t for t in opt(qid) if parse(t) == F(value)]
    assert len(hits) == 1, f"{qid}: options matching {value}: {hits}"
    return hits[0]

def closest(qid, value):
    """The option nearest to a float value; the runner-up must be clearly further away."""
    d = sorted((abs(float(parse(t)) - value), t) for t in opt(qid))
    assert d[0][0] < d[1][0] * 0.5, f"{qid}: no clear closest option {d[:2]}"
    return d[0][1]

def in_range(qid, value):
    """Options of the form '$a < S < b$', '$S < b$', '$S > a$'. Exactly one must contain value."""
    hits = []
    for t in opt(qid):
        s = t.strip("$").replace(" ", "")
        m = re.fullmatch(r"([\d.]+)<S<([\d.]+)", s)
        if m: lo, hi = float(m[1]), float(m[2])
        elif s.startswith("S<"): lo, hi = -1e9, float(s[2:])
        elif s.startswith("S>"): lo, hi = float(s[2:]), 1e9
        else: raise ValueError(t)
        if lo < value < hi: hits.append(t)
    assert len(hits) == 1, f"{qid}: {hits}"
    return hits[0]

C = {}
# ---------- easy ----------
f1 = lambda x: 3 * x * x - 5 * x + 2
C["gq8.q01"] = lambda: pick("gq8.q01", f1(-2))
dia = lambda a, b: a * b - a + b
C["gq8.q02"] = lambda: pick("gq8.q02", dia(3, 5) - dia(5, 3))
def q03():
    a = 7
    for _ in range(24): a += 4
    return pick("gq8.q03", a)
C["gq8.q03"] = q03
C["gq8.q04"] = lambda: pick("gq8.q04", sum(1 for n in range(30, 301) if n % 7 == 0))
def q05():
    g = 3
    for _ in range(7): g *= 2
    return pick("gq8.q05", g)
C["gq8.q05"] = q05
f6 = lambda x: 2 * x + 1; g6 = lambda x: x * x - 3
C["gq8.q06"] = lambda: pick("gq8.q06", f6(g6(2)))
C["gq8.q07"] = lambda: pick("gq8.q07", sum(4 + 5 * k for k in range(30)))
C["gq8.q08"] = lambda: closest("gq8.q08", 397 * 0.0498 / 19.6)
C["gq8.q09"] = lambda: pick("gq8.q09", [F(a, 100) for a in range(-10000, 10000) if 5 * F(a, 100) - 3 == 22][0])
def q10():
    a = 2
    for _ in range(3): a = 3 * a - 1
    return pick("gq8.q10", a)
C["gq8.q10"] = q10
C["gq8.q11"] = lambda: closest("gq8.q11", sqrt(0.0089 * 4050))
# ---------- medium ----------
f12 = lambda x: x * x - 4 * x
C["gq8.q12"] = lambda: pick("gq8.q12", [k for k in range(-50, 51) if f12(k) == f12(k + 2)][0])
nab = lambda a, b: a * a - 2 * a * b
C["gq8.q13"] = lambda: pick("gq8.q13", sum(x for x in range(-1000, 1001) if nab(x, 3) == 16))
def q14():
    sols = [(a1, d) for a1 in range(-100, 101) for d in range(-20, 21) if a1 + 5 * d == 23 and a1 + 14 * d == 59]
    assert len(sols) == 1
    a1, d = sols[0]
    return pick("gq8.q14", a1 + 29 * d)
C["gq8.q14"] = q14
C["gq8.q15"] = lambda: pick("gq8.q15", sum(n for n in range(102, 251) if n % 2 == 0))
def q16():
    sols = [(F(g1), r) for r in range(1, 20) for g1 in [F(12, r * r)] if g1 * r ** 6 == 192]
    assert len(sols) == 1
    g1, r = sols[0]
    return pick("gq8.q16", g1 * r ** 4)
C["gq8.q16"] = q16
def seq_sub(a1, a2, n):
    s = [a1, a2]
    while len(s) < n: s.append(s[-1] - s[-2])
    return s
C["gq8.q17"] = lambda: pick("gq8.q17", seq_sub(2, 5, 100)[99])
def q18():
    cnt = sum(1 for x in range(1, 16) if x - 3 >= 0 and x - 7 != 0)
    return pick("gq8.q18", cnt)
C["gq8.q18"] = q18
C["gq8.q19"] = lambda: closest("gq8.q19", sqrt(10 ** 11 + 10 ** 10))
def q20():
    m = F(20 - 11, 5 - 2); b = 11 - 2 * m
    return pick("gq8.q20", m * 10 + b)
C["gq8.q20"] = q20
def q21():
    terms = []; t = 7
    while t < 1000: terms.append(t); t += 4
    return pick("gq8.q21", sum(1 for t in terms if t % 3 == 0))
C["gq8.q21"] = q21
def q22():
    terms = [3]
    while terms[-1] < 1536: terms.append(terms[-1] * 2)
    assert terms[-1] == 1536
    return pick("gq8.q22", sum(terms))
C["gq8.q22"] = q22
def q23():
    worlds = [(F(a, 2), F(d, 2)) for a in range(-40, 41) for d in range(-20, 21)]
    a = lambda w, n: w[0] + (n - 1) * w[1]
    return ds(worlds, lambda w: a(w, 10), lambda w: a(w, 4) + a(w, 16) == 50, lambda w: a(w, 3) == 7)
C["gq8.q23"] = q23
def q24():
    worlds = [(F(a, 2), F(b, 2)) for a in range(-30, 31) for b in range(-30, 31)]
    f = lambda w, x: w[0] * x * x + w[1] * x
    return ds(worlds, lambda w: f(w, 3), lambda w: f(w, 1) == 5, lambda w: f(w, 2) == 14)
C["gq8.q24"] = q24
C["gq8.q25"] = lambda: in_range("gq8.q25", float(sum(F(1, k) for k in range(31, 41))))
# ---------- hard ----------
def q26():
    b = [F(2), F(6)]
    while len(b) < 50: b.append(b[-1] / b[-2])
    p = F(1)
    for x in b: p *= x
    return pick("gq8.q26", p)
C["gq8.q26"] = q26
def q27():
    S = lambda n: 3 * n * n + 5 * n
    return pick("gq8.q27", S(12) - S(11))
C["gq8.q27"] = q27
def q28():
    # Build f on 1..4 from the rule, by every split, and require agreement; also check the closed form.
    f = {1: F(3)}
    for n in range(2, 5):
        vals = {f[x] + f[n - x] + x * (n - x) for x in range(1, n)}
        assert len(vals) == 1, vals
        f[n] = vals.pop()
    assert all(f[n] == F(n * (n + 5), 2) for n in f)
    return pick("gq8.q28", f[4])
C["gq8.q28"] = q28
def q29():
    # 2x^2 - 12x + 11 = 0 from expanding; recheck numerically on the roots and on the coefficient form.
    f = lambda x: 2 * x - 3; g = lambda x: x * x + 1
    a, b, c = 2, -12, 11
    for x in [F(n, 7) for n in range(-50, 50)]:
        assert f(g(x)) - g(f(x)) == -(a * x * x + b * x + c)
    disc = b * b - 4 * a * c; assert disc > 0
    r1 = (-b + sqrt(disc)) / (2 * a); r2 = (-b - sqrt(disc)) / (2 * a)
    assert abs(f(g(r1)) - g(f(r1))) < 1e-9 and abs(f(g(r2)) - g(f(r2))) < 1e-9
    return pick("gq8.q29", F(round((r1 + r2) * 1000), 1000))
C["gq8.q29"] = q29
def q30():
    worlds = [(F(b, 2), F(c, 2)) for b in range(-40, 41) for c in range(-10, 11)]
    f = lambda w, x: x * x + w[0] * x + w[1]
    s2 = lambda w: all(f(w, F(x, 3)) == f(w, 8 - F(x, 3)) for x in range(-12, 40))
    return ds(worlds, lambda w: w[0], lambda w: f(w, 1) == f(w, 7), s2)
C["gq8.q30"] = q30
C["gq8.q31"] = lambda: closest("gq8.q31", 0.98 ** 10)
C["gq8.q32"] = lambda: in_range("gq8.q32", float(sum(F(1, k) for k in range(51, 151))))
def q33():
    st = lambda x, y: x + y - x * y
    random.seed(8)
    vals = [F(random.randint(-20, 20), random.randint(1, 6)) for _ in range(60)] + [F(0), F(1), F(-1)]
    trip = [(x, y, z) for x in vals[:25] for y in vals[:25] for z in vals[:12]]
    I = all(st(x, y) == st(y, x) for x, y, _ in trip)
    II = all(st(st(x, y), z) == st(x, st(y, z)) for x, y, z in trip)
    III = all(st(x, y + z) == st(x, y) + st(x, z) for x, y, z in trip)
    truth = (I, II, III)
    labels = {(True, False, False): "I only", (True, True, False): "I and II only", (True, False, True): "I and III only",
              (False, True, True): "II and III only", (True, True, True): "I, II and III"}
    ans = labels[truth]; assert ans in opt("gq8.q33")
    return ans
C["gq8.q33"] = q33
def q34():
    p = F(1)
    for n in range(2, 41): p *= 1 - F(1, n * n)
    return pick("gq8.q34", p)
C["gq8.q34"] = q34
def q35():
    ta = tb = 0
    for m in range(1, 100):
        ta += 1000 + 150 * (m - 1); tb += 10 * 2 ** (m - 1)
        if tb > ta: return pick("gq8.q35", m)
C["gq8.q35"] = q35
def q36():
    worlds = [(F(a, 2), F(d, 2)) for a in range(-30, 31) for d in range(-12, 13)]
    t = lambda w, n: w[0] + (n - 1) * w[1]
    return ds(worlds, lambda w: sum(t(w, n) for n in range(1, 22)) > 0,
              lambda w: w[0] > 0, lambda w: t(w, 5) + t(w, 17) > 0)
C["gq8.q36"] = q36
def q37():
    worlds = [F(k, 4) for k in range(-40, 41)]
    s2 = lambda k: k * k - 2; s3 = lambda k: s2(k) ** 2 - 2
    return ds(worlds, lambda k: k, lambda k: s2(k) == 7, lambda k: s3(k) == 47)
C["gq8.q37"] = q37
C["gq8.q38"] = lambda: pick("gq8.q38", sum(isqrt(n) for n in range(1, 51)))
def q39():
    seq = []; k = 1
    while len(seq) < 100: seq += [k] * k; k += 1
    return pick("gq8.q39", sum(seq[:100]))
C["gq8.q39"] = q39
def q40():
    x = F(1000)
    for _ in range(400): x = x * F(9, 10) + 300
    # gap to the fixed point after 400 days is 2000 * 0.9^400, tiny
    fixed = [o for o in opt("gq8.q40") if o[0].isdigit() and abs(float(parse(o)) - float(x)) < 1e-6]
    assert len(fixed) == 1
    return fixed[0]
C["gq8.q40"] = q40

def check_order_and_distractors():
    unsorted = []
    for qid in Q:
        try: vals = [parse(t) for t in opt(qid)]
        except Exception: continue
        if vals != sorted(vals): unsorted.append(qid)
    S = lambda n: 3 * n * n + 5 * n
    sqsum = sum(sqrt(n) for n in range(1, 51))
    claims = {
        "q01": [3 * (-4) + 10 + 2 == 0, f1(2) == 4, 12 + 10 == 22, 36 + 10 + 2 == 48],
        "q02": [dia(5, 3) - dia(3, 5) == -4, dia(3, 5) == 17, dia(3, 5) + dia(5, 3) == 30],
        "q03": [24 * 4 == 96, 25 * 4 == 100, 7 + 25 * 4 == 107, 7 * 25 == 175],
        "q04": [(294 - 35) // 7 == 37, round(270 / 7, 1) == 38.6, 300 // 7 == 42, 300 - 30 + 1 == 271,
                [n for n in range(1, 30) if n % 7 == 0] == [7, 14, 21, 28]],
        "q05": [3 + 7 * 2 == 17, 3 * 2 ** 6 == 192, 3 * 2 ** 8 == 768, 6 ** 7 == 279936],
        "q06": [g6(2) == 1, f6(2) == 5, f6(2) + g6(2) == 6, g6(f6(2)) == 22],
        "q07": [4 + 29 * 5 == 149, 29 * (4 + 144) / 2 == 2146, 15 * 158 == 2370, 30 * 153 == 4590],
        "q08": [400 * 0.0005 / 20 == 0.01, abs(400 * 0.005 / 20 - 0.1) < 1e-12, 400 * 0.5 / 20 == 10, 400 * 5 / 20 == 100,
                round(397 * 0.0498 / 19.6, 3) == 1.009],
        "q09": [F(22 - 3, 5) == F(38, 10), 22 - 3 == 19, 22 + 3 == 25, 5 * 22 - 3 == 107],
        "q10": [seq_rec(2, lambda a: 3 * a - 1, 5) == [2, 5, 14, 41, 122], seq_rec(2, lambda a: 3 * (a - 1), 4) == [2, 3, 6, 15], 2 * 27 == 54],
        "q11": [round(sqrt(0.36), 1) == 0.6, round(sqrt(3.6045), 1) == 1.9, round(sqrt(360.45)) == 19, round(sqrt(3604.5)) == 60,
                round(sqrt(0.0089 * 4050), 3) == 6.004],
        "q12": [f12(-1) == 5, f12(1) == -3, f12(0) == 0, f12(2) == -4, f12(4) == 0, f12(3) == -3, f12(5) == 5],
        "q13": [nab(-2, 3) == 16, nab(8, 3) == 16, 8 - (-2) == 10],
        "q14": [23 + 24 * F(36, 10) == F(1094, 10), 3 + 28 * 4 == 115, 2 * 59 == 118, 3 + 30 * 4 == 123,
                all(3 + (n - 1) * 4 == 4 * n - 1 for n in range(1, 40))],
        "q15": [75 * 176 // 2 == 6600, 74 * 176 == 13024, 149 * 176 // 2 == 13112, 75 * 352 == 26400,
                (250 - 102) // 2 + 1 == 75, sum(range(102, 251)) == 149 * 176],
        "q16": [12 // 4 == 3, 24 * 2 == 48 and 48 * 2 == 96, (12 + 192) // 2 == 102, isqrt(12 * 192) ** 2 == 2304 == 48 ** 2],
        "q17": [seq_sub(2, 5, 8) == [2, 5, 3, -2, -5, -3, 2, 5], 100 % 6 == 4],
        "q19": [round(sqrt(1e11) / 1e5, 2) == 3.16, round((sqrt(1e11) + sqrt(1e10)) / 1e5, 1) == 4.2, round(sqrt(11), 2) == 3.32],
        "q20": [3 * 10 == 30, 3 * 11 + 5 == 38, 2 * 20 == 40, 5 * 11 == 55],
        "q21": [(999 - 15) // 12 == 82, len(range(7, 1000, 4)) == 249, 249 - 83 == 166, 999 % 12 == 3 and 15 % 12 == 3],
        "q22": [3 * (2 ** 9 - 1) == 1533, 3 * 2 ** 10 == 3072, 3 * (2 ** 11 - 1) == 6141, 2 * 1536 - 3 == 3069],
        "q23": [all(F(a) + 3 * d + F(a) + 15 * d == 2 * (a + 9 * d) for a in range(-3, 4) for d in range(-3, 4))],
        "q24": [9 + 12 == 21, 18 + 9 == 27, 4 + 10 == 14 and 9 + 15 == 24],
        "q25": [F(10, 40) == F(1, 4), round(10 / 31, 3) == 0.323],
        "q26": [prod_first(4) == 18, prod_first(1) == 2],
        "q27": [F(S(12), 12) == 41, S(11) - S(10) == 68, S(11) == 418 and S(10) == 350, S(13) - S(12) == 80, S(12) == 492],
        "q28": [4 * 3 == 12, 7 + 7 == 14, 12 + 3 == 15, 4 * 3 + 12 == 24, 4 * 3 + comb(4, 2) == 18],
        "q29": [F(11, 2) == F(55, 10), 12 / 4 == 3],
        "q31": [comb(10, 2) * 0.02 ** 2 == 0.018 or abs(comb(10, 2) * 0.02 ** 2 - 0.018) < 1e-12, comb(10, 3) * 0.02 ** 3 < 0.001,
                0.98 ** 2 == 0.9604 or abs(0.98 ** 2 - 0.9604) < 1e-12, 0.9604 ** 5 < 0.97 ** 5 < 0.86, round(0.97 ** 5, 3) == 0.859,
                round(0.98 ** 10, 3) == 0.817],
        "q32": [100 / 150 > 0.66, 50 / 100 + 50 / 150 > 0.83, 50 / 51 + 50 / 101 < 1.48, 1.95 < 100 / 51 < 1.97,
                round(float(sum(F(1, k) for k in range(51, 151))), 2) == 1.09],
        "q34": [prod_family(lambda n: F(n - 1, n)) == F(1, 40), prod_family(lambda n: F(n + 1, n)) == F(41, 2), 1 - F(1, 1600) == F(1599, 1600)],
        "q35": [totals(9) == (14400, 5110), totals(10) == (16750, 10230), totals(11) == (19250, 20470),
                1000 + 150 * 8 == 2200 and 10 * 2 ** 8 == 2560, 1000 + 150 * 7 > 10 * 2 ** 7],
        "q38": [sum(isqrt(n) for n in range(1, 49)) == 203, 203 + 7 == 210, 203 + 7 * 15 == 308, round(sqsum, 1) == 239.0,
                sum(1 for n in range(1, 51) if isqrt(n) ** 2 != n) == 43],
        "q39": [sum(k * k for k in range(1, 14)) == 819, 819 + 10 * 14 == 959, sum(k * k for k in range(1, 15)) == 1015, sum(range(1, 101)) == 5050],
        "q40": [F(9, 10) * 3000 == 2700, F(300) / F(1, 10) + 1000 == 4000, [2000 * F(9, 10) ** k for k in range(3)] == [2000, 1800, 1620]],
    }
    wrong = [k for k, v in claims.items() if not all(v)]
    n = sum(len(v) for v in claims.values())
    print(f"gq8 options: {'all numeric option lists ascending' if not unsorted else 'NOT ascending: ' + str(unsorted)}; "
          f"{n - sum(1 for v in claims.values() for x in v if not x)} of {n} distractor claims confirmed" + (f", FAILED {wrong}" if wrong else ""))
    return not unsorted and not wrong

def seq_rec(a1, rule, n):
    s = [a1]
    while len(s) < n: s.append(rule(s[-1]))
    return s

def prod_first(k):
    b = [F(2), F(6)]
    while len(b) < k: b.append(b[-1] / b[-2])
    p = F(1)
    for x in b[:k]: p *= x
    return p

def prod_family(fn):
    p = F(1)
    for n in range(2, 41): p *= fn(n)
    return p

def totals(m):
    return (sum(1000 + 150 * (i - 1) for i in range(1, m + 1)), sum(10 * 2 ** (i - 1) for i in range(1, m + 1)))

def check_exercises():
    X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, TOPIC, "exercises.yaml"), encoding="utf8"))}
    r = {}
    m9 = [n for n in range(101, 500) if n % 9 == 0]
    r["x01"] = len(m9) == 44 and sum(m9) == 13266 and m9[0] == 108 and m9[-1] == 495
    f = lambda x: x * x + 2 * x; g = lambda x: x - 3
    r["x02"] = f(g(5)) == 8 and g(f(5)) == 32 and [x for x in range(-100, 101) if f(g(x)) == 0] == [1, 3]
    sols = [(F(6, r_), r_) for r_ in range(1, 20) if F(6, r_) * r_ ** 4 == 162]
    r["x03"] = sols == [(F(2), 3)] and sum(2 * 3 ** k for k in range(6)) == 728
    c = seq_sub(1, 4, 75)
    r["x04"] = c[74] == 3 and sum(c) == 8 and c[:8] == [1, 4, 3, -1, -4, -3, 1, 4]
    S = lambda n: 2 * n * n - n
    a = [S(1)] + [S(n) - S(n - 1) for n in range(2, 21)]
    r["x05"] = a == [4 * n - 3 for n in range(1, 21)] and a[19] == 77 and S(20) - S(10) == 590 and S(19) == 703
    # g(x + y) = g(x) g(y), g(1) = 3: 3^x satisfies it; values at 0, 3, -1.
    gg = lambda x: F(3) ** x
    r["x06"] = all(gg(x + y) == gg(x) * gg(y) for x in range(-3, 4) for y in range(-3, 4)) and (gg(0), gg(3), gg(-1)) == (1, 27, F(1, 3))
    approx = 1 + 0.5 + comb(50, 2) * 1e-4 + comb(50, 3) * 1e-6
    r["x07"] = round(1.01 ** 50, 4) == 1.6446 and round(approx, 3) == 1.642 and abs(1.01 ** 50 - 1.65) < abs(1.01 ** 50 - 1.5) \
        and comb(50, 2) == 1225 and comb(50, 3) == 19600 and round(comb(50, 4) * 1e-8, 3) == 0.002
    s8 = sum(F(1, k) for k in range(21, 61))
    lo = sum(F(10, hi) for hi in (30, 40, 50, 60)); hi_ = sum(F(10, l) for l in (21, 31, 41, 51))
    r["x08"] = lo == F(19, 20) and round(float(hi_), 3) == 1.239 and lo < s8 < hi_ and round(float(s8), 2) == 1.08 \
        and F(9, 10) < lo and hi_ < F(5, 4)
    x = F(1200); ys = []
    for _ in range(2): x = F(4, 5) * x + 400; ys.append(x)
    r["x09"] = ys == [1360, 1488] and F(400) / F(1, 5) == 2000
    worlds = [(F(a1, 2), F(d, 2)) for a1 in range(-40, 41) for d in range(-12, 13)]
    t = lambda w, n: w[0] + (n - 1) * w[1]
    letter = ds(worlds, lambda w: sum(t(w, n) for n in range(1, 16)), lambda w: t(w, 8) == 12, lambda w: t(w, 3) + t(w, 13) == 24)
    r["x10"] = letter == DS[3] and all(sum(t(w, n) for n in range(1, 16)) == 180 for w in worlds if t(w, 8) == 12)
    bad = [k for k, ok in r.items() if not ok]
    print(f"gq8 exercises: {len(r) - len(bad)} of {len(X)} results confirmed" + (f", FAILED {bad}" if bad else ""))
    return not bad and len(r) == len(X)

def check_ds_keys_and_traps():
    concepts = yaml.safe_load(open(os.path.join(TOPICS, TOPIC, "concepts.yaml"), encoding="utf8"))
    traps = {f"{c['id']}#{m['id']}" for c in concepts for m in c.get("misconceptions", [])}
    used = [o["misconception"] for q in Q.values() for o in q["options"] if "misconception" in o]
    missing = sorted({u for u in used if u not in traps})
    keys = [DS.index(o["text"]) for q in Q.values() for o in q["options"] if o.get("correct") and o["text"] in DS]
    print(f"gq8 traps: {len(used)} tags, {len(missing)} unresolved {missing if missing else ''}; DS keys {sorted('ABCDE'[k] for k in keys)}")
    return not missing

if __name__ == "__main__":
    ok = check_exercises() & check_order_and_distractors() & check_ds_keys_and_traps()
    if not ok: raise SystemExit(1)
    run(Q, C, "gq8")
