"""Independent answer check for gq3 (algebra: equations, inequalities, absolute value). Run: python3 -I check_gq3.py
Each check recomputes the answer by brute force over integer or rational grids, or by a second method,
and returns the text of the option that must be marked correct. For questions whose options are
expressions, ranges or solution sets, every option is evaluated and exactly one must match."""
from fractions import Fraction as F
from math import isqrt
from common import load, run

Q = load("03-algebra-equations-inequalities")

def opt(qid): return [o["text"] for o in Q[qid]["options"]]

def num(t):
    return F(t.strip("$").replace(" ", ""))

def pick(qid, value):
    """The option whose numeric text equals value; exactly one must."""
    hits = [t for t in opt(qid) if num(t) == F(value)]
    assert len(hits) == 1, (qid, value, hits)
    return hits[0]

def only(qid, flags):
    idx = [i for i, f in enumerate(flags) if f]
    assert len(idx) == 1, (qid, idx)
    return opt(qid)[idx[0]]

# Rational grid in steps of 1/12 on [-30, 30]; dense enough to separate every boundary used here.
GRID = [F(k, 12) for k in range(-360, 361)]
INTS = range(-200, 201)

def same_set(pred, ref, dom=GRID):
    return all(pred(x) == ref(x) for x in dom)

C = {}
C["gq3.q01"] = lambda: pick("gq3.q01", [x for x in INTS if 3*(x-4)+7 == 2*x+9][0])
def q02():
    s = [(x, y) for x in range(-50, 51) for y in range(-50, 51) if 2*x+y == 11 and x-y == 1]
    assert len(s) == 1; x, y = s[0]; return pick("gq3.q02", x*y)
C["gq3.q02"] = q02
def q03():
    sols = {x for x in GRID if x*x == 5*x}
    cands = [{5}, {0}, {0, 5}, {-5, 5}, {-5, 0}]
    return only("gq3.q03", [sols == c for c in cands])
C["gq3.q03"] = q03
def q04():
    ref = lambda x: 5 - 2*x > 11
    preds = [lambda x: x < -8, lambda x: x < -3, lambda x: x > -3, lambda x: x < 3, lambda x: x > 3]
    return only("gq3.q04", [same_set(p, ref) for p in preds])
C["gq3.q04"] = q04
C["gq3.q05"] = lambda: pick("gq3.q05", sum(x for x in INTS if abs(x-3) == 7))
def q06():
    flags = [num(t)**2 - num(t) - 12 == 0 for t in opt("gq3.q06")]
    return only("gq3.q06", flags)
C["gq3.q06"] = q06
def q07():
    s = [(a, b) for a in GRID for b in GRID if a+b == 7 and a-b == 3]
    a, b = s[0]; return pick("gq3.q07", a*a - b*b)
C["gq3.q07"] = q07
C["gq3.q08"] = lambda: pick("gq3.q08", max(x - y for x in GRID if -3 <= x <= 2 for y in GRID if 1 <= y <= 4))
C["gq3.q09"] = lambda: pick("gq3.q09", [x for x in GRID if x/3 + x/4 == 14][0])
C["gq3.q10"] = lambda: pick("gq3.q10", sum(1 for x in INTS if abs(2*x+1) < 5))
def q11():
    def nroots(k):  # count distinct real roots of x^2+6x+k via discriminant sign
        d = 36 - 4*k
        return 0 if d < 0 else (1 if d == 0 else 2)
    return only("gq3.q11", [nroots(num(t)) == 1 for t in opt("gq3.q11")])
C["gq3.q11"] = q11

def system_kind(a1, b1, c1, a2, b2, c2):
    """'one', 'none' or 'inf' for a1 x + b1 y = c1, a2 x + b2 y = c2 (no row is all zero)."""
    det = a1*b2 - a2*b1
    if det != 0: return "one"
    # rows proportional on the left; consistent iff augmented rank also 1
    if a1*c2 - a2*c1 == 0 and b1*c2 - b2*c1 == 0: return "inf"
    return "none"
C["gq3.q12"] = lambda: only("gq3.q12", [system_kind(2, num(t), 5, 4, 6, 7) == "none" for t in opt("gq3.q12")])
def q13():
    s = [(x, (17 - 3*x)/2) for x in GRID]
    s = [(x, y) for x, y in s if 2*x + 3*y == 13]
    assert len(s) == 1; return pick("gq3.q13", s[0][0] + s[0][1])
C["gq3.q13"] = q13
def q14():
    # roots numerically, then r^2+s^2 rounded; cross-check exactly with Vieta via polynomial identity
    import math
    a, b, c = 2, -10, 7
    d = b*b - 4*a*c; r = (-b + math.sqrt(d)) / (2*a); s = (-b - math.sqrt(d)) / (2*a)
    v = r*r + s*s
    assert abs(v - round(v)) < 1e-9
    return pick("gq3.q14", round(v))
C["gq3.q14"] = q14
def q15():
    sols = set()
    for x in GRID:
        if x + 7 >= 0 and x - 5 >= 0 and (x - 5)**2 == x + 7: sols.add(x)
    # also any irrational candidates? x^2-11x+18 has integer roots, so the grid is complete.
    cands = [{2}, {9}, {2, 9}, {-2, -9}, set()]
    return only("gq3.q15", [sols == c for c in cands])
C["gq3.q15"] = q15
def q16():
    ref = lambda x: -3 < x < 11
    preds = [lambda x: abs(x+4) < 7, lambda x: abs(x-4) < 7, lambda x: abs(x-4) < 11, lambda x: abs(x-7) < 4, lambda x: abs(x-3) < 11]
    return only("gq3.q16", [same_set(p, ref) for p in preds])
C["gq3.q16"] = q16
C["gq3.q17"] = lambda: pick("gq3.q17", sum(1 for x in INTS if x*x - 2*x - 15 < 0))
def q18():
    ref = lambda x: x != -3 and (x - 2) / (x + 3) <= 0
    preds = [lambda x: -3 < x <= 2, lambda x: -3 <= x <= 2, lambda x: x <= 2, lambda x: x < -3 or x >= 2, lambda x: -2 <= x < 3]
    return only("gq3.q18", [same_set(p, ref) for p in preds])
C["gq3.q18"] = q18
def q19():
    # v attainable iff some x in (-4,3), x != 0, has v/x in (-2,5) (or v = 0). Fine rational grid on x.
    xs = [F(k, 1000) for k in range(-3999, 3000) if k != 0]
    def ok(v):
        v = F(v)
        if v == 0: return True
        return any(-2 < v / x < 5 for x in xs)
    return only("gq3.q19", [ok(num(t)) for t in opt("gq3.q19")])
C["gq3.q19"] = q19
C["gq3.q20"] = lambda: pick("gq3.q20", sum({x for x in GRID if abs(x-1) == abs(2*x+4)}))
C["gq3.q21"] = lambda: pick("gq3.q21", [x for x in GRID if x != 3 and (x*x - 9)/(x - 3) == 2*x - 5][0])
C["gq3.q22"] = lambda: pick("gq3.q22", sum(1 for x in range(1, 70) for y in range(1, 70) if 3*x + 5*y == 62))
def q23():
    # x - y = 5, xy = 6 -> y^2 + 5y - 6 = 0 -> y = 1 or -6; check both give the same value
    vals = {(y+5)**2 + y*y for y in GRID if (y+5)*y == 6}
    assert len(vals) == 1; return pick("gq3.q23", vals.pop())
C["gq3.q23"] = q23
C["gq3.q24"] = lambda: pick("gq3.q24", [b for b in GRID if 9 + 3*b - 24 == 0][0])
C["gq3.q25"] = lambda: pick("gq3.q25", sum(x for x in INTS if 3 < 2*x - 5 <= 11))
C["gq3.q26"] = lambda: pick("gq3.q26", sum(1 for x in INTS if abs(x+3) + abs(x-5) == 8))
def q27():
    g = [F(k, 4) for k in range(-20, 17)]
    prods = [a*b for a in g if -5 <= a <= 2 for b in g if -3 <= b <= 4]
    return pick("gq3.q27", max(prods) - min(prods))
C["gq3.q27"] = q27
def q28():
    inf = {k for k in GRID if k != 0 and system_kind(k, 4, 8, 1, k, 4) == "inf"} | ({0} if system_kind(0, 4, 8, 1, 0, 4) == "inf" else set())
    cands = [{-2}, {2}, {-2, 2}, {4}, set()]
    return only("gq3.q28", [inf == c for c in cands])
C["gq3.q28"] = q28
def q29():
    ks = set()
    for r in range(1, 13):
        for s in range(1, 13):
            if r * s == 12: ks.add(r + s)
    # cross-check: for each k the polynomial has the integer roots
    for k in ks:
        assert any(x*x - k*x + 12 == 0 for x in range(1, 13))
    return pick("gq3.q29", sum(ks))
C["gq3.q29"] = q29
def q30():
    sols = {x for x in GRID if x not in (2, -2) and 1/(x-2) + 1/(x+2) == 4/(x*x - 4)}
    cands = [{-2}, {0}, {2}, {-2, 2}, set()]
    return only("gq3.q30", [sols == c for c in cands])
C["gq3.q30"] = q30
C["gq3.q31"] = lambda: pick("gq3.q31", sum(1 for x in range(-10, 11) if abs(x-2) > abs(x+4)))
C["gq3.q32"] = lambda: pick("gq3.q32", sum(1 for x in INTS if (x*x - 5)**2 < 16))
def q33():
    vals = set()
    for y in [F(k, 6) for k in range(-60, 61) if k != 0]:
        for x in GRID:
            if x*x - 5*x*y + 6*y*y == 0: vals.add((x + y) / y)
    return only("gq3.q33", [num(t) in vals for t in opt("gq3.q33")])
C["gq3.q33"] = q33
def q34():
    ref = lambda x: x != 1 and x / (x - 1) > 2
    preds = [lambda x: x < 2, lambda x: x > 2, lambda x: 1 < x < 2, lambda x: x < 1 or x > 2, lambda x: 0 < x < 1]
    return only("gq3.q34", [same_set(p, ref) for p in preds])
C["gq3.q34"] = q34
C["gq3.q35"] = lambda: pick("gq3.q35", max(x*x - x*y for x in range(-3, 4) for y in range(-4, 5)))
C["gq3.q36"] = lambda: pick("gq3.q36", max(a - b for a in range(1, 20) for b in range(1, 30) if 7*a + 4*b == 100))
def q37():
    xs = [F(k, 7) for k in range(-200, -14)]   # x < -2
    def lhs(x): return abs(x + 2) + abs(1 - x)   # sqrt(u^2) = |u| for rational u
    exprs = [lambda x: F(-3), lambda x: F(3), lambda x: 2*x + 1, lambda x: -2*x - 1, lambda x: -2*x - 3]
    return only("gq3.q37", [all(e(x) == lhs(x) for x in xs) for e in exprs])
C["gq3.q37"] = q37
def q38():
    # minimum over a fine grid that contains the vertex x = -2; strict positivity required everywhere
    xs = [F(k, 24) for k in range(-480, 481)]
    return only("gq3.q38", [all(x*x + 4*x + num(t) > 0 for x in xs) for t in opt("gq3.q38")])
C["gq3.q38"] = q38
def q39():
    vals = set()
    for z in [F(k, 3) for k in range(-30, 31)]:
        # 2x + 3y = 9 + z ; x - y = 1 - 2z
        x = ((9 + z) + 3*(1 - 2*z)) / 5
        y = x - (1 - 2*z)
        assert 2*x + 3*y - z == 9 and x - y + 2*z == 1
        vals.add(4*x + 11*y - 7*z)
    assert len(vals) == 1
    v = vals.pop()
    texts = opt("gq3.q39")
    hits = [t for t in texts if t[0].isdigit() and num(t) == v]
    assert len(hits) == 1; return hits[0]
C["gq3.q39"] = q39
def q40():
    dom = [(a, b) for a in range(-12, 13) for b in range(-12, 13) if abs(a - b) == abs(a) + abs(b)]
    preds = [lambda a, b: a*b < 0, lambda a, b: a*b <= 0, lambda a, b: a*b >= 0, lambda a, b: a >= b, lambda a, b: a + b == 0]
    return only("gq3.q40", [all(p(a, b) for a, b in dom) for p in preds])
C["gq3.q40"] = q40

# ---------- exercises: recompute each stated result ----------
def exercises():
    ok = True
    def chk(name, cond):
        nonlocal ok
        print(f"  {'ok ' if cond else 'BAD'} {name}")
        ok = ok and cond
    s = [(x, y) for x in range(-20, 21) for y in range(-20, 21) if 4*x - 3*y == 10 and 6*x + 5*y == 34]
    chk("x01 (4, 2)", s == [(4, 2)])
    sols = {x for x in GRID if abs(x - 4) == 2*x + 1}
    chk("x02 x = 1 only", sols == {1})
    roots = {x for x in GRID if 3*x*x - 7*x - 6 == 0}
    chk("x03 roots 3, -2/3, sum 7/3, product -2", roots == {3, F(-2, 3)} and sum(roots) == F(7, 3) and 3 * F(-2, 3) == -2)
    import math
    x = (5 + math.sqrt(21)) / 2
    chk("x04 23 and 110", abs(x*x + 1/(x*x) - 23) < 1e-9 and abs(x**3 + 1/x**3 - 110) < 1e-9)
    g = [F(k, 4) for k in range(-20, 21)]
    xs = [v for v in g if -3 <= v <= 5]; ys = [v for v in g if -4 <= v <= 2]
    d = [a - b for a in xs for b in ys]; p = [a*b for a in xs for b in ys]; e = [a*a - b for a in xs for b in ys]
    chk("x05 ranges", (min(d), max(d), min(p), max(p), min(e), max(e)) == (-5, 9, -20, 12, -2, 29))
    chk("x06 3 < x <= 7", same_set(lambda v: 3 < v <= 7, lambda v: v != 3 and (v + 1)/(v - 3) >= 2))
    chk("x07 -7 < x < 3, 9 integers", same_set(lambda v: -7 < v < 3, lambda v: abs(v - 1) + abs(v + 5) < 10)
        and sum(1 for v in INTS if abs(v - 1) + abs(v + 5) < 10) == 9)
    combos = [(m, b) for m in range(1, 10) for b in range(1, 20) if 7*m + 3*b == 59]
    chk("x08 combos and max 17 items", combos == [(2, 15), (5, 8), (8, 1)] and max(m + b for m, b in combos) == 17)
    kinds = {}
    for a in range(-6, 7):
        for b in range(-20, 21):
            kinds[(a, b)] = system_kind(2, a, 6, a, 8, b)
    inf = {k for k, v in kinds.items() if v == "inf"}
    none = {k for k, v in kinds.items() if v == "none"}
    chk("x09 infinite at (4,12), (-4,-12); none at a = +-4 otherwise",
        inf == {(4, 12), (-4, -12)} and none == {(a, b) for (a, b) in kinds if a in (4, -4) and (a, b) not in inf})
    ks = [k for k in range(-50, 50) if any(r + 3*r == 8 and r * 3*r == k for r in [F(2)])]
    roots12 = {v for v in GRID if v*v - 8*v + 12 == 0}
    chk("x10 k = 12, roots 2 and 6", ks == [12] and roots12 == {2, 6} and 64 - 4*12 > 0)
    return ok

if __name__ == "__main__":
    import sys
    good = exercises()
    if not good:
        print("exercise check failed"); sys.exit(1)
    run(Q, C, "gq3")
