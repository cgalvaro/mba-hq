"""Independent check for gd1 (Data Sufficiency). Run: python3 check_gd1.py
Each question is rebuilt as a set of candidate worlds that satisfy the stem. For each statement alone,
and for both together, the script collects the answers across all worlds that satisfy it. One answer
means sufficient. The resulting letter is compared with the option marked correct in questions.yaml."""
from fractions import Fraction as F
from itertools import combinations_with_replacement, product
from math import gcd, sqrt
from common import load, run, ds, ndiv, is_prime

Q = load("14-data-sufficiency")
grid = [F(k, 4) for k in range(-40, 41)]            # -10 to 10 in quarters
ints = range(-30, 31)
C = {}

C["gd1.q01"] = lambda: ds(ints, lambda x: x, lambda x: 3*x + 2 == 17, lambda x: x*x == 25)
C["gd1.q02"] = lambda: ds(ints, lambda n: n % 2 == 0, lambda n: (n + 3) % 2 == 1, lambda n: (3*n) % 2 == 0)
C["gd1.q03"] = lambda: ds([(n, p) for n in range(1, 1001) for p in range(1, 1001)], lambda w: w[0],
                          lambda w: 4*w[0] + 2*w[1] == 1000, lambda w: 2*w[0] + w[1] == 500)   # cents
C["gd1.q04"] = lambda: ds(grid, lambda x: x > 0, lambda x: x*x > 0, lambda x: x**3 > 0)
C["gd1.q05"] = lambda: ds([(a, b) for a in grid for b in grid], lambda w: w[0] + w[1],
                          lambda w: w[0] == 2*w[1], lambda w: 3*w[0] + 3*w[1] == 21)
C["gd1.q06"] = lambda: ds([(n, g) for n in range(1, 60) for g in range(0, n + 1)], lambda w: w[0],
                          lambda w: w[1] == 15, lambda w: w[0] + 3 == 30)
C["gd1.q07"] = lambda: ds(range(-120, 121), lambda k: k % 6 == 0, lambda k: k % 2 == 0, lambda k: k % 3 == 0)
C["gd1.q08"] = lambda: ds(grid, lambda y: y == 4, lambda y: y*y == 16, lambda y: y > 0)
C["gd1.q09"] = lambda: ds([(r, c) for r in range(0, 150001, 1000) for c in range(0, 90001, 1000)], lambda w: w[0],
                          lambda w: w[1] == 30000, lambda w: (w[0] - w[1]) * 4 == w[0])
C["gd1.q10"] = lambda: ds(range(1, 200), is_prime, lambda p: p % 2 == 1, lambda p: 20 < p < 24)
pos = [F(k, 4) for k in range(1, 81)]
C["gd1.q11"] = lambda: ds([(x, y) for x in pos for y in pos], lambda w: w[0] / w[1],
                          lambda w: 2*w[0] == 5*w[1], lambda w: w[0] + w[1] == 14)
C["gd1.q12"] = lambda: ds(range(1, 400), lambda x: x % 6, lambda x: x % 3 == 2, lambda x: x % 2 == 1)
C["gd1.q13"] = lambda: ds([(a, b) for a in grid for b in grid], lambda w: abs(w[0]) > abs(w[1]),
                          lambda w: w[0] > w[1], lambda w: w[0] + w[1] > 0)
C["gd1.q14"] = lambda: ds([(e, n) for e in range(0, 200) for n in range(0, 200) if e + n > 0], lambda w: F(w[0], w[0] + w[1]),
                          lambda w: 5*w[0] == 3*w[1], lambda w: w[0] == 24)
def median(xs): return sorted(xs)[len(xs) // 2]
C["gd1.q15"] = lambda: ds(grid, lambda x: median([x, 3, 7, 9, 12]), lambda x: x > 9, lambda x: x < 7)
C["gd1.q16"] = lambda: ds([(x, y) for x in grid for y in grid if y != 0], lambda w: w[0]*w[1] > 0,
                          lambda w: w[0] + w[1] > 0, lambda w: w[0] / w[1] > 0)
C["gd1.q17"] = lambda: ds(range(1, 500), lambda n: (n*n - 1) % 8 == 0, lambda n: n % 2 == 1, is_prime)
C["gd1.q18"] = lambda: ds([(a, b, c) for a in range(-15, 31) for b in range(-15, 31) for c in range(-15, 31)], lambda w: F(sum(w), 3),
                          lambda w: w[0] + w[1] + 2*w[2] == 30, lambda w: w[2] == 6)
def q19():
    worlds = []
    for k in range(25, 1001):            # A's hours from 6.25 to 250 in quarters
        a = F(k, 4)
        rb = F(1, 6) - 1 / a
        if rb > 0: worlds.append((a, 1 / rb))
    return ds(worlds, lambda w: w[0], lambda w: w[1] == 10, lambda w: w[1] == 2 * w[0])
C["gd1.q19"] = q19
C["gd1.q20"] = lambda: ds([(x, y) for x in grid for y in grid], lambda w: w[0] > w[1],
                          lambda w: w[0]**2 > w[1]**2, lambda w: w[0] > 0)
C["gd1.q21"] = lambda: ds([(p, q) for p in range(1, 100) for q in range(1, 100)],
                          lambda w: (100 + w[0]) * (100 - w[1]) > 100 * 100, lambda w: w[0] == w[1], lambda w: w[0] == 20)
C["gd1.q22"] = lambda: ds(range(1, 400), lambda n: pow(3, n, 10), lambda n: n % 2 == 0, lambda n: n % 4 == 0)
C["gd1.q23"] = lambda: ds([(c, pc, pm, c*pc + (200 - c)*pm) for c in range(0, 201) for pc in range(1, 7) for pm in range(1, 7)], lambda w: w[0],
                          lambda w: w[1] == 3 and w[2] == 2, lambda w: w[3] == 520)
C["gd1.q24"] = lambda: ds(range(-100, 101), lambda m: m % 2 == 1, lambda m: (m*m + m) % 2 == 0, lambda m: (m*m - 2*m) % 2 == 1)
C["gd1.q25"] = lambda: ds([(x, y) for x in ints for y in ints], lambda w: w[0] + w[1], lambda w: w[0] - w[1] == 4, lambda w: w[0]*w[1] == 0)
small = range(-4, 5)
C["gd1.q26"] = lambda: ds(list(product(small, small, small)), lambda w: len(set(w)) > 1, lambda w: w[0] == w[1], lambda w: w[1] == w[2])
C["gd1.q27"] = lambda: ds(grid, lambda x: x*x > x, lambda x: x > F(1, 2), lambda x: x < 0)
C["gd1.q28"] = lambda: ds(range(1, 3000), lambda n: n % 12 == 0, lambda n: (n*n) % 72 == 0, lambda n: n % 6 == 0 and (n // 6) % 2 == 0)
def is_sq(k): return int(sqrt(k))**2 == k
C["gd1.q29"] = lambda: ds(range(1, 3000), ndiv, lambda k: is_sq(k) and is_prime(int(sqrt(k))), lambda k: is_sq(k) and k < 10)
C["gd1.q30"] = lambda: ds([(x, y) for x in range(1, 100) for y in range(1, x)], lambda w: w[0],
                          lambda w: w[0]**2 - w[1]**2 == 13, lambda w: w[0]*w[1] == 42 and w[0] - w[1] < 5)
def q31():
    worlds = list(combinations_with_replacement(range(-5, 26), 5))
    return ds(worlds, lambda s: F(sum(s), 5) > s[2], lambda s: s[4] == 20, lambda s: s[0] == 1)
C["gd1.q31"] = q31
def q32():
    vals = range(10, 101, 10)
    worlds = [(r, c, r2, c2) for r in vals for c in vals for r2 in [F(r*k, 10) for k in (8, 9, 10, 11, 12)]
              for c2 in [F(c*k, 10) for k in (8, 9, 10, 11, 12)]]
    return ds(worlds, lambda w: w[2] - w[3] > w[0] - w[1], lambda w: w[2] == F(11, 10)*w[0], lambda w: w[3] == F(11, 10)*w[1])
C["gd1.q32"] = q32
C["gd1.q33"] = lambda: ds([(x, y) for x in grid for y in grid], lambda w: w[0] + w[1],
                          lambda w: w[0] > 0 and w[1] > 0 and (w[0] + w[1])**2 == 25, lambda w: 2*w[0] + 2*w[1] == 10)
C["gd1.q34"] = lambda: ds(grid, lambda x: x < 0, lambda x: x**3 < x, lambda x: x**3 < x*x)
C["gd1.q35"] = lambda: ds(range(1, 500), lambda n: n % 5, lambda n: (n*n) % 5 == 4, lambda n: (2*n) % 5 == 1)
def q36():
    worlds = [list(range(s, s + L)) for s in range(-30, 31) for L in range(1, 61)]
    return ds(worlds, len, lambda S: sum(S) == 0 and S[-1] == 7, lambda S: F(sum(S), len(S)) == 0 and S[0] == -7)
C["gd1.q36"] = q36
def q37():
    worlds = [F(k, 12) for k in range(-120, 121)] + [sqrt(m) for m in (2, 3, 5, 6, 7, 8)] + [-sqrt(2)]
    isint = lambda z: float(z) == int(float(z))
    near = lambda v: abs(v - round(v)) < 1e-9
    return ds(worlds, isint, lambda z: near(float(2*z)) and near(float(3*z)), lambda z: near(float(z*z)))
C["gd1.q37"] = q37
C["gd1.q38"] = lambda: ds([(x, y) for x in range(1, 121) for y in range(1, 61)], lambda w: w[0] % w[1] == 0,
                          lambda w: (w[0]**2) % w[1] == 0, lambda w: is_sq(w[1]) and w[1] > 1)
def q39():
    worlds = [(g, c, b) for g in range(0, 101) for c in range(0, 101) for b in range(0, min(g, c) + 1) if g + c - b <= 100]
    return ds(worlds, lambda w: w[2], lambda w: w[0] == 60, lambda w: w[1] == 70)
C["gd1.q39"] = q39
def q40():
    worlds = [(d, v1, v2) for d in range(10, 201, 2) for v1 in range(20, 121, 5) for v2 in range(20, 121, 5)]
    avg = lambda w: F(2 * w[0]) / (F(w[0], w[1]) + F(w[0], w[2]))
    return ds(worlds, lambda w: avg(w) > 50, lambda w: (w[1], w[2]) == (40, 60), lambda w: F(w[0], w[1]) + F(w[0], w[2]) == 2)
C["gd1.q40"] = q40

if __name__ == "__main__":
    run(Q, C, "gd1")
