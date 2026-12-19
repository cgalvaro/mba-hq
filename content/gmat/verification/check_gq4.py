"""Independent answer check for gq4 (exponents and roots).
Run: python3 -I check_gq4.py   (from this folder or anywhere)

Every option text is parsed from its LaTeX into a number (or, for options that contain x, y, a, b, c,
into a function of those variables), so the check tests what the engine will show. Each answer is
recomputed by a second route: brute force over integers or rational grids, exact integer and Fraction
arithmetic, numeric root finding, or direct evaluation of the stem. The marked option must be the
only option that matches. A second table recomputes the arithmetic behind distractors whose
explanation names a specific mistake. Numeric options must be in ascending order. Exercises are
recomputed at the end."""
import os, re, sys, math
from fractions import Fraction as F
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, TOPICS

TOPIC = "04-exponents-and-roots"
Q = load(TOPIC)
X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, TOPIC, "exercises.yaml"), encoding="utf8"))}

# ---------------------------------------------------------------- LaTeX option text -> Python

def _group(s, i):
    """s[i] == '{'; return (content, index after the matching '}')."""
    assert s[i] == "{", (s, i)
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "{": depth += 1
        elif s[j] == "}":
            depth -= 1
            if depth == 0: return s[i + 1:j], j + 1
    raise ValueError(s)

def _conv(s):
    out, i = [], 0
    while i < len(s):
        if s.startswith("\\frac", i):
            a, i = _group(s, i + 5); b, i = _group(s, i)
            out.append(f"(({_conv(a)})/({_conv(b)}))")
        elif s.startswith("\\sqrt", i):
            i += 5; n = "2"
            if s[i] == "[":
                j = s.index("]", i); n = s[i + 1:j]; i = j + 1
            a, i = _group(s, i)
            out.append(f"root(({_conv(a)}),{n})")
        elif s[i] == "^":
            if s[i + 1] == "{":
                a, i = _group(s, i + 1)
            else:
                a, i = s[i + 1], i + 2
            out.append(f"**({_conv(a)})")
        elif s[i] == "{":
            a, i = _group(s, i); out.append(f"({_conv(a)})")
        else:
            out.append(s[i]); i += 1
    return "".join(out)

def tex2py(t):
    s = t.strip().replace("$", "").replace("\\dfrac", "\\frac").replace("\\left", "").replace("\\right", "")
    s = s.replace("\\cdot", "*").replace("\\times", "*").replace("{,}", "").replace("\\,", "")
    s = re.sub(r"(?<=\d),(?=\d{3})", "", s)
    s = _conv(s)
    toks = re.findall(r"root|\d+\.?\d*|[a-z]|\*\*|[-+*/(),<>]", s.replace(" ", ""))
    assert "".join(toks) == s.replace(" ", ""), (t, s, toks)
    res, prev = [], None
    for k in toks:
        val_end = prev is not None and (re.fullmatch(r"\d+\.?\d*|[a-z]", prev) or prev == ")") and prev != "root"
        starts = re.fullmatch(r"\d+\.?\d*|[a-z]|root", k) or k == "("
        if val_end and starts: res.append("*")
        res.append(k); prev = k
    return "".join(res)

def root(a, n):
    if a < 0:
        assert n % 2 == 1, "even root of a negative"
        return -((-a) ** (1.0 / n))
    if n == 2: return math.sqrt(a)
    r = a ** (1.0 / n)
    return r

def ev(t, **env):
    return eval(tex2py(t), {"root": root, "__builtins__": {}}, env)

def chain_holds(t, **env):
    parts = [ev(p, **env) for p in t.replace("$", "").split("<")]
    return all(parts[i] < parts[i + 1] for i in range(len(parts) - 1))

def eq(a, b):
    a, b = float(a), float(b)
    return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)

def opts(qid): return [o["text"] for o in Q[qid]["options"]]

def hits_value(qid, value, **env):
    return [i for i, t in enumerate(opts(qid)) if eq(ev(t, **env), value)]

def hits_pred(qid, pred):
    return [i for i, t in enumerate(opts(qid)) if pred(t)]

GRID = [F(k, 16) for k in range(-800, 801)]  # rationals from -50 to 50 in steps of 1/16

# ---------------------------------------------------------------- answer checks
# Each returns the list of option indices that match the independently computed answer.
A = {}
A["gq4.q01"] = lambda: hits_value("gq4.q01", F(3 ** 4 * 3 ** 4 * 3 ** 3, 3 ** 9))
A["gq4.q02"] = lambda: hits_value("gq4.q02", 1 / (F(2, 5) * F(2, 5)))
def q03():
    r = [k for k in range(1, 65) if k ** 3 == 64][0]  # cube root by search
    return hits_value("gq4.q03", F(1, r * r))
A["gq4.q03"] = q03
A["gq4.q04"] = lambda: hits_value("gq4.q04", sum([3 ** 8] * 3))
A["gq4.q05"] = lambda: hits_value("gq4.q05", math.sqrt(72) + math.sqrt(50))
A["gq4.q06"] = lambda: hits_value("gq4.q06", 18 / math.sqrt(6))
def q07():
    vals = [ev(t, x=0.64) for t in opts("gq4.q07")]
    return [vals.index(max(vals))]
A["gq4.q07"] = q07
A["gq4.q08"] = lambda: hits_value("gq4.q08", (-2) ** 5 + (-2) ** 4 - (-2) ** 3)
def q09():
    sol = [x for x in range(-60, 61) if F(4) ** (x + 1) == F(8) ** (x - 1)]
    assert len(sol) == 1; return hits_value("gq4.q09", sol[0])
A["gq4.q09"] = q09
A["gq4.q10"] = lambda: hits_value("gq4.q10", abs(-7) + (-7))
A["gq4.q11"] = lambda: hits_value("gq4.q11", F(4, 1000) * 600000 / F(8, 100))
A["gq4.q12"] = lambda: hits_value("gq4.q12", F(2 ** 20 + 2 ** 22, 2 ** 19))
A["gq4.q13"] = lambda: hits_value("gq4.q13", F(3 ** 15 - 3 ** 13, 3 ** 12 + 3 ** 11))
def q14():
    sol = [x for x in range(1, 5000) if x ** 3 == 64 ** 2]  # x^(3/2) = 64 <=> x^3 = 4096, x > 0
    assert len(sol) == 1; return hits_value("gq4.q14", sol[0])
A["gq4.q14"] = q14
def argmax_exact(qid):
    vals = [ev(t) for t in opts(qid)]
    return [vals.index(max(vals))]
A["gq4.q15"] = lambda: argmax_exact("gq4.q15")
A["gq4.q16"] = lambda: hits_value("gq4.q16", 4 / (math.sqrt(7) - math.sqrt(3)))
A["gq4.q17"] = lambda: hits_value("gq4.q17", math.sqrt(2 * math.sqrt(2 * math.sqrt(2))))
def q18():  # compare 12th powers exactly: radicand^(12/index)
    pairs = {0: 400, 1: 8 ** 3, 2: 5 ** 4, 3: 3 ** 6, 4: 30 ** 2}
    for i, t in enumerate(opts("gq4.q18")):
        assert eq(ev(t) ** 12, pairs[i])
    best = max(pairs, key=pairs.get)
    return [best]
A["gq4.q18"] = q18
def q19():
    out = None
    for x in (64.0, 2.7, 0.3):
        stem = math.sqrt(x ** 3) * x ** (2 / 3) / x ** (1 / 6)
        h = set(hits_value("gq4.q19", stem, x=x))
        out = h if out is None else out & h
    return sorted(out)
A["gq4.q19"] = q19
def q20():
    out = None
    for x, y in ((1.0, 2.0), (3.0, -5.0), (0.5, 7.0)):
        stem = (x ** -2 - y ** -2) / (x ** -1 - y ** -1)
        h = set(hits_value("gq4.q20", stem, x=x, y=y))
        out = h if out is None else out & h
    return sorted(out)
A["gq4.q20"] = q20
def q21():
    xs = [F(-k, 64) for k in range(1, 64)]
    return hits_pred("gq4.q21", lambda t: all(chain_holds(t, x=x) for x in xs))
A["gq4.q21"] = q21
A["gq4.q22"] = lambda: hits_value("gq4.q22", F(6 ** 8 * 10 ** 3, 15 ** 4 * 4 ** 5))
def q23():
    n = [n for n in range(-50, 200) if F(1, 8) ** n < F(16) ** -7][0]
    return hits_value("gq4.q23", n)
A["gq4.q23"] = q23
def q24():
    us = [F(k, 100) for k in range(0, 10001) if F(k, 100) ** 2 - 5 * F(k, 100) + 6 == 0]  # u = sqrt(x) >= 0
    return hits_value("gq4.q24", sum(u * u for u in us))
A["gq4.q24"] = q24
A["gq4.q25"] = lambda: hits_value("gq4.q25", sum(1 for n in range(1, 1000) if 4 * n > 225 and 100 * n < 6724))
A["gq4.q26"] = lambda: hits_value("gq4.q26", len(str(4 ** 12 * 5 ** 20)))
A["gq4.q27"] = lambda: hits_value("gq4.q27", sum(int(d) for d in str(2 ** 30 * 5 ** 27 - 1)))
def q28():
    n, p, big = 4 ** 17 - 2 ** 28, 2, 1
    while n > 1:
        while n % p == 0: n //= p; big = p
        p += 1
    return hits_value("gq4.q28", big)
A["gq4.q28"] = q28
def q29():
    xs = [x for x in GRID if x != 0 and x ** 6 == 64 and x ** 5 * x ** -2 < 0]
    assert len(xs) == 1; x = xs[0]
    return hits_value("gq4.q29", x ** -2 + x ** -3)
A["gq4.q29"] = q29
def q30():
    xs = [x for x in GRID if x ** 3 < x ** 2]
    return hits_pred("gq4.q30", lambda t: all(chain_holds(t, x=x) for x in xs))
A["gq4.q30"] = q30
A["gq4.q31"] = lambda: hits_value("gq4.q31", math.sqrt(5 + 2 * math.sqrt(6)) - math.sqrt(5 - 2 * math.sqrt(6)))
def q32():
    xs = [x for x in range(-10000, 10001) if x * x == 16 ** 3]  # cbrt(x^2) = 16 <=> x^2 = 4096
    p = 1
    for x in xs: p *= x
    return hits_value("gq4.q32", p)
A["gq4.q32"] = q32
A["gq4.q33"] = lambda: hits_value("gq4.q33", math.log2(3) * math.log(16, 3))
A["gq4.q34"] = lambda: hits_value("gq4.q34", sum(1 for x in range(-4096, 4097) for y in range(1, 14) if x ** y == 4 ** 6))
def q35():
    env = dict(a=math.sqrt(11) - math.sqrt(10), b=math.sqrt(10) - 3, c=math.sqrt(12) - math.sqrt(11))
    return hits_pred("gq4.q35", lambda t: chain_holds(t, **env))
A["gq4.q35"] = q35
A["gq4.q36"] = lambda: hits_value("gq4.q36", (math.sqrt(5) + 2) ** 10 * (math.sqrt(5) - 2) ** 8)
A["gq4.q37"] = lambda: hits_value("gq4.q37", 1 / (math.sqrt(2) + math.sqrt(3) + math.sqrt(5)))
def bisect(f, lo, hi):
    for _ in range(200):
        mid = (lo + hi) / 2
        if (f(lo) < 0) == (f(mid) < 0): lo = mid
        else: hi = mid
    return (lo + hi) / 2
def q38():
    x = bisect(lambda x: x ** 0.5 + x ** -0.5 - 3, 1.0, 100.0)  # root with x > 1 (x < 1 is its reciprocal)
    return hits_value("gq4.q38", round(x ** 2 + x ** -2, 9))
A["gq4.q38"] = q38
def q39():
    x = bisect(lambda x: 3 ** x - 5, 0.0, 5.0)
    return hits_value("gq4.q39", round(9 ** (x + 1) + 27 ** (x / 3), 9))
A["gq4.q39"] = q39
def q40():
    f = lambda x: 9 ** x - 4 * 3 ** (x + 1) + 27
    xs = [k / 100 for k in range(-1000, 1001)]
    roots = [bisect(f, a, b) for a, b in zip(xs, xs[1:]) if (f(a) < 0) != (f(b) < 0)]
    return hits_value("gq4.q40", round(sum(roots), 9))
A["gq4.q40"] = q40

# ---------------------------------------------------------------- distractor arithmetic
# id -> {option index: recomputation of the mistake named in its why}
s2, s3, s5, s6, s7 = (math.sqrt(k) for k in (2, 3, 5, 6, 7))
D = {
    "gq4.q01": {0: F(1, 9), 1: F(3 ** (4 + 2 + 3), 3 ** 9), 2: 3 * 2, 4: 3 ** (4 ** 2 + 3 - 9)},
    "gq4.q02": {0: -F(2, 5) ** 2, 1: F(2, 5) ** 2, 2: F(5, 2 ** 2), 4: F(5 ** 2, 2)},
    "gq4.q03": {0: 64 * F(-2, 3), 1: -16, 2: -F(1, 16), 4: 16},
    "gq4.q04": {1: 3 ** (8 + 3), 2: (3 + 3 + 3) ** 8, 3: (3 ** 8) ** 3, 4: (3 * 3 * 3) ** (8 + 8 + 8)},
    "gq4.q05": {0: math.sqrt(72 + 50), 2: 6 * s2 + 25 * s2, 3: math.sqrt(72 * 50), 4: 36 * s2 + 25 * s2},
    "gq4.q06": {0: 18 * s6 / 36, 1: math.sqrt(18 / 6), 2: 18 / 6, 4: 18 * s6},
    "gq4.q08": {0: -32 - 16 + 8, 1: -32 + 16 - 8, 3: 32 - 16 - 8, 4: 32 + 16 - 8},
    "gq4.q09": {0: [x for x in range(-20, 20) if 2 * x + 2 == 3 * x + 3][0], 1: [x for x in range(-20, 20) if 2 * x + 1 == 3 * x - 1][0],
                2: [x for x in range(-20, 20) if 2 * x + 2 == 4 * x - 4][0]},
    "gq4.q10": {0: -7 + -7, 4: 7 + 7},
    "gq4.q11": {0: F(24, 8) * F(10) ** (-2 - 2), 1: F(24, 8) * F(10) ** (-3 + 5 - 2), 2: F(24, 8) * 10 ** (-3 + 5), 4: F(24, 8) * 10 ** (3 + 5 - 2)},
    "gq4.q12": {0: 2, 1: 1 + 4, 2: 2 ** 3, 4: 2 ** (20 + 22 - 19)},
    "gq4.q13": {0: F(3 ** 13 * 2, 3 ** 11 * 4), 1: 3 ** 2, 3: 3 ** 3, 4: 9 * 8},
    "gq4.q14": {0: 4, 2: 64 / F(3, 2), 3: 64 * F(3, 2), 4: 8 ** 3},
    "gq4.q16": {0: s7 - s3, 1: 4 * (s7 + s3) / (7 - 3) ** 2, 2: 4 / math.sqrt(7 - 3), 4: 4 * (s7 + s3)},
    "gq4.q17": {0: 2 ** (1 / 8), 1: 2 ** (1 / 2 + 1 / 4), 4: 2 ** (3 / 2)},
    "gq4.q19": {0: 2.7 ** (F(3, 2) * F(2, 3) - F(1, 6)), 3: 2.7 ** (F(3, 2) + F(2, 3)), 4: 2.7 ** (F(3, 2) + F(2, 3) + F(1, 6))},
    "gq4.q22": {0: F(2, 5), 2: 2 * 81, 3: F(2 ** (11 - 7) * 81, 5), 4: 2 * 81 * 5},
    "gq4.q23": {0: [n for n in range(1, 50) if 3 * n > 11][0], 1: [n for n in range(1, 50) if n > 7][0], 2: 9},
    "gq4.q24": {0: 2 + 3, 1: 2 * 3, 3: (2 + 3) ** 2, 4: 4 * 9},
    "gq4.q25": {1: sum(1 for n in range(1, 200) if n * 100 > 5625 and n * 100 < 6404),
                3: sum(1 for n in range(56, 200) if n * 100 < 6724),
                4: sum(1 for n in range(1, 200) if n * 100 > 4925 and n * 100 < 6404)},
    "gq4.q26": {0: 20, 4: 12 + 20},
    "gq4.q27": {0: 27 * 9, 2: 28 * 9, 3: 7 + 28 * 9, 4: 30 * 9},
    "gq4.q28": {3: 2 ** 5 - 1, 4: 2 ** (34 - 28) - 1},
    "gq4.q29": {0: (-2) ** 2 + (-2) ** 3, 1: -F(1, 4) - F(1, 8), 2: -F(1, 4) + F(1, 8), 4: F(1, 4) + F(1, 8)},
    "gq4.q31": {3: math.sqrt(10), 4: (s3 + s2) + (s3 - s2)},
    "gq4.q32": {1: -64, 2: 64 + -64, 3: 64, 4: 64 * 64},
    "gq4.q34": {1: sum(1 for x in range(1, 4097) for y in range(1, 14) if x ** y == 4096), 3: 2 * 6,
                4: sum(1 for d in range(1, 4097) if 4096 % d == 0)},
    "gq4.q36": {0: 1, 1: 5 + 4, 2: 9 + 2 * s5, 4: (s5 + 2) ** 18},
    "gq4.q37": {0: (s2 + s3 - s5) / (2 + 3 + 5), 2: (s2 + s3 - s5) * s6 / 6, 3: s2 + s3 - s5, 4: (s2 * s6 + s3 * s6 + s5 * s6) / 12},
    "gq4.q38": {0: 3 ** 2 - 2, 1: 3 ** 2, 3: (3 ** 2 - 2) ** 2, 4: 3 ** 4},
    "gq4.q39": {0: 25 + 9 + 5, 1: 9 * 5 + 5, 3: 9 * 25 + 25, 4: 9 * 25 + 125},
    "gq4.q40": {3: 3 + 9, 4: 3 * 9},
}

# ---------------------------------------------------------------- exercises
def ex():
    out = {}
    out["gq4.x01"] = (F(4) * F(1, 2) / F(1, 8), 16, "16")
    out["gq4.x02"] = (math.sqrt(98) - math.sqrt(32) + math.sqrt(18), 6 * s2, "6\\sqrt{2}")
    out["gq4.x03"] = ([x for x in range(-30, 31) if F(25) ** x == F(125) ** (x - 2) * 5][0], 5, "5")
    n, p, big = 7 ** 8 + 7 ** 9 - 7 ** 7, 2, 1
    while n > 1:
        while n % p == 0: n //= p; big = p
        p += 1
    out["gq4.x04"] = (big, 11, "11")
    vals = {"5^{20}": 5 ** 20, "2^{55}": 2 ** 55, "3^{35}": 3 ** 35}
    order = " < ".join(sorted(vals, key=vals.get))
    out["gq4.x05"] = (order, "5^{20} < 2^{55} < 3^{35}", "5^{20} < 2^{55} < 3^{35}")
    out["gq4.x06"] = (6 / (3 - s7), 9 + 3 * s7, "9 + 3\\sqrt{7}")
    x = bisect(lambda x: x ** 2 + x ** -2 - 14, 1.0, 10.0)
    out["gq4.x07"] = (x ** 0.5 + x ** -0.5, s6, "\\sqrt{6}")
    v = 25 ** 9 * 8 ** 7
    out["gq4.x08"] = ((len(str(v)), sum(int(d) for d in str(v))), (19, 8), "19 digits")
    f = lambda x: 2 ** (2 * x + 1) - 9 * 2 ** x + 4
    xs = [k / 100 for k in range(-1000, 1001)]
    roots = [bisect(f, a, b) for a, b in zip(xs, xs[1:]) if (f(a) < 0) != (f(b) < 0)]
    out["gq4.x09"] = (sorted(round(r, 9) for r in roots), [-1, 2], "-1")
    r = math.sqrt(7 - 4 * s3)
    out["gq4.x10"] = (r + 1 / r, 4, "4")
    return out

ORDER_ENV = {"gq4.q07": {"x": 0.64}}

def same(a, b):
    if isinstance(a, (list, tuple)): return len(a) == len(b) and all(same(p, q) for p, q in zip(a, b))
    if isinstance(a, str): return a == b
    return eq(a, b)

if __name__ == "__main__":
    ok = bad = 0
    for qid, q in Q.items():
        texts = opts(qid)
        assert len(texts) == 5 and len(set(texts)) == 5, qid
        try:
            vals = [float(ev(t, **ORDER_ENV.get(qid, {}))) for t in texts]
        except Exception:
            vals = None  # options with variables or inequalities: no natural order
        if vals is not None:
            if vals != sorted(vals) or len(set(vals)) != 5:
                bad += 1; print(f"  ORDER {qid}: {vals}")
        marked = [i for i, o in enumerate(q["options"]) if o.get("correct")]
        if qid not in A: bad += 1; print("  no check", qid); continue
        got = A[qid]()
        if got == marked: ok += 1
        else: bad += 1; print(f"  MISMATCH {qid}: check hits {got}, marked {marked}")
        for i, rec in D.get(qid, {}).items():
            val = ev(texts[i], x=2.7) if qid == "gq4.q19" else ev(texts[i])
            if not eq(val, rec):
                bad += 1; print(f"  DISTRACTOR {qid} option {i} ({texts[i]}): shows {float(val)}, stated mistake gives {float(rec)}")
    nd = sum(len(v) for v in D.values())
    print(f"gq4 questions: {ok} confirmed, {bad} problems, {len(Q)} questions, {nd} distractor computations")
    xbad = 0
    for xid, (got, expect, needle) in ex().items():
        res = X[xid]["result"]
        if not same(got, expect) or needle not in res:
            xbad += 1; print(f"  EXERCISE {xid}: computed {got}, expected {expect}, result says {res!r}")
        else: print(f"  {xid}: {got} ok")
    print(f"gq4 exercises: {len(X) - xbad} of {len(X)} confirmed")
    sys.exit(1 if bad or xbad else 0)
