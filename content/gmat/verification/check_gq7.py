"""Independent answer check for gq7 (counting and probability). Run: python3 -I check_gq7.py

Every key is recomputed by exhaustive enumeration with itertools and exact fractions: all
arrangements, selections, rolls or draws are listed and the favourable ones counted. Where the
sample space is a continuum (the event-probability DS question) or a model (the machines and
coins questions), worlds or equally likely paths are built explicitly. The script parses all five
options, requires them in ascending order (except DS), finds the options equal to the recomputed
value and requires exactly one, the marked one. A second table recomputes, by enumeration where
possible, the number behind every distractor whose explanation names a specific mistake.
Exercises are recomputed at the end."""
import os, re, sys
from fractions import Fraction as F
from itertools import permutations, combinations, product, combinations_with_replacement
from math import comb, factorial
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load, TOPICS, DS, ds

TOPIC = "07-counting-and-probability"
Q = load(TOPIC)
X = {x["id"]: x for x in yaml.safe_load(open(os.path.join(TOPICS, TOPIC, "exercises.yaml"), encoding="utf8"))}


def value(text):
    t = text.replace("$", "").replace(" ", "").replace("{,}", "").replace(",", "")
    m = re.fullmatch(r"\\dfrac\{(\d+)\}\{(\d+)\}", t)
    if m: return F(int(m.group(1)), int(m.group(2)))
    return F(t)


def count(it, pred=lambda x: True):
    return sum(1 for x in it if pred(x))


def prob(space, pred):
    space = list(space)
    return F(sum(1 for s in space if pred(s)), len(space))


def adjacent(seq, a, b):
    i, j = seq.index(a), seq.index(b)
    return abs(i - j) == 1


def round_canon(seq):
    """Canonical form of a circular seating under rotation only: rotate so person 0 is first."""
    i = seq.index(0)
    return tuple(seq[i:] + seq[:i])


def round_adjacent(seq, a, b):
    n = len(seq); i, j = seq.index(a), seq.index(b)
    return (i - j) % n in (1, n - 1)


DICE = list(product(range(1, 7), repeat=2))
A = {}   # question id -> recomputed answer (number, or DS option text)
D = {}   # question id -> {distractor value: recomputed value of the named mistake}

# q01 sandwiches
A["gq7.q01"] = lambda: count(product(range(4), range(6), range(3)))
D["gq7.q01"] = {13: 4 + 6 + 3, 18: count(product(range(6), range(3))), 24: count(product(range(4), range(6))), 432: 72 * 6}
# q02 speakers
A["gq7.q02"] = lambda: count(permutations(range(5)))
D["gq7.q02"] = {15: sum(range(1, 6)), 24: count(permutations(range(4))), 60: F(120, 2), 3125: count(product(range(5), repeat=5))}
# q03 panel
A["gq7.q03"] = lambda: count(combinations(range(8), 3))
D["gq7.q03"] = {24: 8 * 3, 168: F(count(permutations(range(8), 3)), 2), 336: count(permutations(range(8), 3)), 512: 8 ** 3}
# q04 marbles
BAG = ["r"] * 5 + ["b"] * 3 + ["g"] * 4
A["gq7.q04"] = lambda: prob(BAG, lambda m: m != "b")
D["gq7.q04"] = {F(1, 4): prob(BAG, lambda m: m == "b"), F(1, 3): prob(BAG, lambda m: m == "g"),
                F(5, 12): prob(BAG, lambda m: m == "r"), F(2, 3): prob(BAG, lambda m: m != "g")}
# q05 spinner
SP = list(product(range(1, 6), repeat=2))
A["gq7.q05"] = lambda: prob(SP, lambda s: s[0] % 2 and s[1] % 2)
D["gq7.q05"] = {F(4, 25): prob(SP, lambda s: s[0] % 2 == 0 and s[1] % 2 == 0),
                F(3, 10): prob(list(permutations(range(1, 6), 2)), lambda s: s[0] % 2 and s[1] % 2),
                F(3, 5): F(3, 5), F(6, 5): F(3, 5) + F(3, 5)}
# q06 coin 4 tosses
C4 = list(product("HT", repeat=4))
A["gq7.q06"] = lambda: prob(C4, lambda s: "H" in s)
D["gq7.q06"] = {F(1, 16): prob(C4, lambda s: "H" not in s), F(1, 4): prob(C4, lambda s: s.count("H") == 1),
                F(1, 2): F(1, 2), F(7, 8): prob(list(product("HT", repeat=3)), lambda s: "H" in s)}
# q07 medals
A["gq7.q07"] = lambda: count(permutations(range(10), 3))
D["gq7.q07"] = {30: 30, 120: count(combinations(range(10), 3)), 1000: count(product(range(10), repeat=3)),
                5040: count(permutations(range(10), 4))}
# q08 flags
A["gq7.q08"] = lambda: len(set(permutations("RRRBBW")))
D["gq7.q08"] = {20: comb(6, 3), 120: len(set(permutations(["R", "R", "R", "B1", "B2", "W"]))),
                360: len(set(permutations(["R1", "R2", "R3", "B", "B", "W"]))), 720: count(permutations(range(6)))}
# q09 mutually exclusive events (exact decimals)
pa, pb = F(3, 10), F(45, 100)
A["gq7.q09"] = lambda: 1 - (pa + pb - 0)
D["gq7.q09"] = {F(135, 1000): pa * pb, F(385, 1000): 1 - (pa + pb - pa * pb), F(75, 100): pa + pb, F(865, 1000): 1 - pa * pb}
# q10 four-digit integers, even digits only
A["gq7.q10"] = lambda: count(range(1000, 10000), lambda n: all(int(d) % 2 == 0 for d in str(n)))
D["gq7.q10"] = {96: count(range(1000, 10000), lambda n: all(int(d) % 2 == 0 for d in str(n)) and len(set(str(n))) == 4),
                256: count(product([2, 4, 6, 8], repeat=4)), 625: count(product([0, 2, 4, 6, 8], repeat=4)),
                4500: count(range(1000, 10000), lambda n: n % 2 == 0)}
# q11 round robin
A["gq7.q11"] = lambda: count(combinations(range(9), 2))
D["gq7.q11"] = {8: 8, 45: F(9 * 10, 2), 72: count(permutations(range(9), 2)), 81: count(product(range(9), repeat=2))}
# q12 Ana and Bea together (0 = Ana, 1 = Bea)
P6 = list(permutations(range(6)))
A["gq7.q12"] = lambda: count(P6, lambda s: adjacent(s, 0, 1))
D["gq7.q12"] = {120: factorial(5), 360: F(720, 2), 480: count(P6, lambda s: not adjacent(s, 0, 1)), 720: len(P6)}
assert F(sum(1 for i, j in combinations(range(6), 2) if j - i == 1), comb(6, 2)) == F(1, 3)  # 5 of 15 seat pairs
# q13 dictionary volumes apart
P7 = list(permutations(range(7)))
A["gq7.q13"] = lambda: count(P7, lambda s: not adjacent(s, 0, 1))
D["gq7.q13"] = {1440: count(P7, lambda s: adjacent(s, 0, 1)), 2520: F(5040, 2), 4320: 5040 - factorial(6), 5040: len(P7)}
assert F(3600, 5040) == F(5, 7)
# q14 exactly 2 analysts (0-5 engineers, 6-9 analysts)
T4 = list(combinations(range(10), 4))
na = lambda t: sum(1 for x in t if x >= 6)
A["gq7.q14"] = lambda: count(T4, lambda t: na(t) == 2)
D["gq7.q14"] = {21: comb(6, 2) + comb(4, 2), 115: count(T4, lambda t: na(t) >= 2),
                180: count(permutations(range(6), 2)) * comb(4, 2), 210: len(T4)}
# q15 bulbs (0-3 defective)
B2 = list(permutations(range(12), 2))
nd = lambda t, k=4: sum(1 for x in t if x < k)
A["gq7.q15"] = lambda: prob(B2, lambda t: nd(t) == 1)
D["gq7.q15"] = {F(1, 11): prob(B2, lambda t: nd(t) == 2), F(8, 33): prob(B2, lambda t: t[0] < 4 and t[1] >= 4),
                F(14, 33): prob(B2, lambda t: nd(t) == 0),
                F(4, 9): prob(list(product(range(12), repeat=2)), lambda t: nd(t) == 1)}
# q16 scratch cards (0-2 winners), 3 taken
S3 = list(combinations(range(10), 3))
nw = lambda t: sum(1 for x in t if x < 3)
A["gq7.q16"] = lambda: prob(S3, lambda t: nw(t) >= 1)
D["gq7.q16"] = {F(7, 24): prob(S3, lambda t: nw(t) == 0), F(21, 40): prob(S3, lambda t: nw(t) == 1),
                F(657, 1000): prob(list(product(range(10), repeat=3)), lambda t: nw(t) >= 1), F(9, 10): 3 * F(3, 10)}
# q17 divisible by 4 or 6
N60 = range(1, 61)
A["gq7.q17"] = lambda: prob(N60, lambda n: n % 4 == 0 or n % 6 == 0)
D["gq7.q17"] = {F(1, 12): prob(N60, lambda n: n % 12 == 0), F(1, 4): prob(N60, lambda n: n % 4 == 0),
                F(3, 8): F(1, 4) + F(1, 6) - F(1, 4) * F(1, 6),
                F(5, 12): F(sum(1 for n in N60 if n % 4 == 0) + sum(1 for n in N60 if n % 6 == 0), 60)}
# q18 dice, sum 8
S8 = [d for d in DICE if sum(d) == 8]
A["gq7.q18"] = lambda: prob(S8, lambda d: d[0] % 2 == 0 and d[1] % 2 == 0)
D["gq7.q18"] = {F(1, 12): prob(DICE, lambda d: sum(d) == 8 and d[0] % 2 == 0 and d[1] % 2 == 0),
                F(5, 36): prob(DICE, lambda d: sum(d) == 8), F(1, 4): prob(DICE, lambda d: d[0] % 2 == 0 and d[1] % 2 == 0),
                F(2, 3): prob({tuple(sorted(d)) for d in S8}, lambda d: d[0] % 2 == 0 and d[1] % 2 == 0)}
# q19 odd three-digit, distinct digits
T3 = range(100, 1000)
dist = lambda n: len(set(str(n))) == len(str(n))
A["gq7.q19"] = lambda: count(T3, lambda n: n % 2 and dist(n))
D["gq7.q19"] = {328: count(T3, lambda n: n % 2 == 0 and dist(n)), 360: 9 * 8 * 5, 450: count(T3, lambda n: n % 2),
                648: count(T3, dist)}
# q20 vouchers: 8 identical to 3 people, each >= 1
sols = lambda total, k, lo: [s for s in product(range(total + 1), repeat=k) if sum(s) == total and min(s) >= lo]
A["gq7.q20"] = lambda: len(sols(8, 3, 1))
D["gq7.q20"] = {6: len(sols(8, 3, 2)), 28: comb(8, 2), 45: len(sols(8, 3, 0)), 6561: count(product(range(3), repeat=8))}
# q21 exactly 3 heads in 5
C5 = list(product("HT", repeat=5))
A["gq7.q21"] = lambda: prob(C5, lambda s: s.count("H") == 3)
D["gq7.q21"] = {F(1, 32): prob(C5, lambda s: "".join(s) == "HHHTT"), F(1, 8): F(1, 8),
                F(1, 2): prob(C5, lambda s: s.count("H") >= 3), F(3, 5): F(3, 5)}
# q22 round table, 6 people, 0 and 1 adjacent, rotations identified
R6 = {round_canon(list(p)) for p in permutations(range(6))}
A["gq7.q22"] = lambda: count(R6, lambda s: round_adjacent(s, 0, 1))
D["gq7.q22"] = {24: factorial(4), 72: count(R6, lambda s: not round_adjacent(s, 0, 1)), 120: len(R6),
                240: 2 * factorial(5)}
# q23 exactly 2 women (0-4 men, 5-8 women)
G3 = list(combinations(range(9), 3))
nwmn = lambda t: sum(1 for x in t if x >= 5)
A["gq7.q23"] = lambda: prob(G3, lambda t: nwmn(t) == 2)
D["gq7.q23"] = {F(1, 21): prob(G3, lambda t: nwmn(t) == 3), F(17, 42): prob(G3, lambda t: nwmn(t) >= 2),
                F(4, 9): F(4, 9), F(10, 21): prob(G3, lambda t: nwmn(t) == 1)}
# q24 grid routes through (2,1)
ROUTES = set(permutations("EEEEENNN"))
def through(r, pt=(2, 1)):
    x = y = 0
    for m in r:
        if (x, y) == pt: return True
        x, y = (x + 1, y) if m == "E" else (x, y + 1)
    return (x, y) == pt
A["gq7.q24"] = lambda: count(ROUTES, through)
D["gq7.q24"] = {10: len(set(permutations("EEENN"))), 13: len(set(permutations("EEN"))) + len(set(permutations("EEENN"))),
                56: len(ROUTES), 336: F(factorial(8), factorial(5))}
# q25 Alma (0) immediately ahead of Ben (1)
P5 = list(permutations(range(5)))
A["gq7.q25"] = lambda: prob(P5, lambda s: s.index(1) == s.index(0) + 1)
D["gq7.q25"] = {F(1, 20): F(1, 5) * F(1, 4), F(2, 5): prob(P5, lambda s: adjacent(s, 0, 1)),
                F(1, 2): prob(P5, lambda s: s.index(0) < s.index(1))}
# q26 nine into three unlabelled teams of three
def splits(people, size):
    people = list(people)
    if not people: return [frozenset()]
    first, rest = people[0], people[1:]
    out = []
    for mates in combinations(rest, size - 1):
        team = frozenset((first,) + mates)
        for s in splits([p for p in rest if p not in mates], size):
            out.append(s | {team})
    return out
SPL = splits(range(9), 3)
A["gq7.q26"] = lambda: len(set(SPL))
D["gq7.q26"] = {84: comb(9, 3), 560: F(1680, 3), 840: F(1680, 2), 1680: comb(9, 3) * comb(6, 3) * comb(3, 3)}
# q27 4-letter codes from ABCDEF with a vowel
CODES = list(product("ABCDEF", repeat=4))
nv = lambda c: sum(1 for ch in c if ch in "AE")
A["gq7.q27"] = lambda: count(CODES, lambda c: nv(c) >= 1)
D["gq7.q27"] = {256: count(CODES, lambda c: nv(c) == 0), 512: count(CODES, lambda c: nv(c) == 1), 1296: len(CODES),
                1728: sum(nv(c) for c in CODES)}  # the overcount counts each code once per vowel
# q28 socks: 0-3 black, 4-7 white, 8-11 grey; 3 drawn
SK = list(combinations(range(12), 3))
col = lambda t: [x // 4 for x in t]
A["gq7.q28"] = lambda: prob(SK, lambda t: len(set(col(t))) < 3)
D["gq7.q28"] = {F(3, 55): prob(SK, lambda t: len(set(col(t))) == 1), F(16, 55): prob(SK, lambda t: len(set(col(t))) == 3),
                F(36, 55): prob(SK, lambda t: len(set(col(t))) == 2),
                F(7, 9): prob(list(product(range(3), repeat=3)), lambda t: len(set(t)) < 3)}
# q29 machines: 1000 equally likely parts built explicitly
PARTS = [("A", i < 12) for i in range(600)] + [("B", i < 20) for i in range(400)]
DEF = [p for p in PARTS if p[1]]
A["gq7.q29"] = lambda: prob(DEF, lambda p: p[0] == "B")
D["gq7.q29"] = {F(4, 125): prob(PARTS, lambda p: p[1]), F(3, 8): prob(DEF, lambda p: p[0] == "A"),
                F(2, 5): prob(PARTS, lambda p: p[0] == "B"), F(5, 7): F(5, 2 + 5)}
# q30 tiles AAABBCD, B tiles not adjacent
TL = set(permutations("AAABBCD"))
bb = lambda s: "BB" in "".join(s)
A["gq7.q30"] = lambda: count(TL, lambda s: not bb(s))
D["gq7.q30"] = {120: count(TL, bb), 180: len(TL) - 2 * count(TL, bb), 420: len(TL),
                2520: len(set(permutations(["A1", "A2", "A3", "B", "B", "C", "D"])))}
# q31 smallest n with P(at least one six in n rolls) > 3/4, by enumeration of all roll sequences
def p_six(n):
    return prob(product(range(6), repeat=n), lambda s: 0 in s)
A["gq7.q31"] = lambda: next(n for n in range(1, 12) if p_six(n) > F(3, 4))
D["gq7.q31"] = {2: next(n for n in range(1, 12) if F(5, 6) ** n < F(3, 4)), 5: next(n for n in range(1, 12) if F(n, 6) > F(3, 4))}
assert p_six(7) < F(3, 4) < p_six(8) and p_six(9) > F(3, 4)
# q32 DS: worlds (red, blue), positive... red and blue counts with r + b >= 2
W32 = [(r, b) for r in range(0, 41) for b in range(0, 41) if r + b >= 2]
def p_rr(w):
    r, b = w
    return prob(list(permutations(range(r + b), 2)), lambda t: t[0] < r and t[1] < r)
A["gq7.q32"] = lambda: ds([w for w in W32 if w[0] + w[1] <= 20], p_rr, lambda w: w[0] + w[1] == 10,
                          lambda w: F(w[0], w[0] + w[1]) == F(2, 5))
# q33 DS: worlds are (P(A), P(B), P(A and B)) on a grid of 0.05 that form valid probabilities
G = [F(k, 20) for k in range(21)]
W33 = [(a, b, c) for a in G for b in G for c in G if c <= min(a, b) and a + b - c <= 1]
A["gq7.q33"] = lambda: ds(W33, lambda w: w[0] + w[1] - w[2], lambda w: 1 - (w[0] + w[1] - w[2]) == F(35, 100),
                          lambda w: w[0] == F(2, 5) and w[1] == F(1, 4))
# q34 DS: worlds are department sizes n
A["gq7.q34"] = lambda: ds(range(2, 200), lambda n: count(combinations(range(n), 2)) if n < 60 else comb(n, 2),
                          lambda n: n * (n - 1) == 56, lambda n: comb(n + 1, 2) - comb(n, 2) == 8)
# q35 increasing digits among three-digit integers with distinct digits
DD = [n for n in T3 if dist(n)]
inc = lambda n: str(n)[0] < str(n)[1] < str(n)[2]
dec = lambda n: str(n)[0] > str(n)[1] > str(n)[2]
A["gq7.q35"] = lambda: prob(DD, inc)
D["gq7.q35"] = {F(7, 75): F(count(DD, inc), 900), F(1, 6): F(1, 6), F(5, 27): F(comb(10, 3), len(DD)),
                F(17, 54): prob(DD, lambda n: inc(n) or dec(n))}
# q36 Ada(0) left of Ben(1), Cal(2) not at an end
A["gq7.q36"] = lambda: count(P5, lambda s: s.index(0) < s.index(1) and s.index(2) not in (0, 4))
D["gq7.q36"] = {18: F(36, 2), 48: count(P5, lambda s: s.index(0) < s.index(1) and s.index(2) != 0),
                60: count(P5, lambda s: s.index(0) < s.index(1)), 72: count(P5, lambda s: s.index(2) not in (0, 4))}
# q37 coins: 4 coins x 4 two-toss outcomes, equally likely paths (coin 0 two-headed)
PATHS = [(c, t) for c in range(4) for t in product("HT", repeat=2)]
face = lambda c, x: "H" if c == 0 else x
HH = [(c, t) for c, t in PATHS if all(face(c, x) == "H" for x in t)]
A["gq7.q37"] = lambda: prob(HH, lambda p: p[0] == 0)
H1 = [(c, t) for c, t in PATHS if face(c, t[0]) == "H"]
D["gq7.q37"] = {F(1, 4): F(1, 4), F(2, 5): prob(H1, lambda p: p[0] == 0), F(7, 16): F(len(HH), len(PATHS)),
                F(1, 2): F(1, 4) / (F(1, 4) + F(1, 4))}
# q38 alternating round table: men 0-3, women 4-7, rotations identified
def alternating(s):
    return all((s[i] < 4) != (s[(i + 1) % 8] < 4) for i in range(8))
R8 = {round_canon(list(p)) for p in permutations(range(8)) if alternating(p)}
A["gq7.q38"] = lambda: len(R8)
def mirror(s): return round_canon([s[0]] + list(reversed(s[1:])))
D["gq7.q38"] = {72: len({min(s, mirror(s)) for s in R8}), 288: 2 * factorial(3) * factorial(4),
                576: factorial(4) ** 2, 1152: count(permutations(range(8)), alternating)}
# q39 card 1 left of cards 2 and 3 (labels 0, 1, 2)
P6c = P6
A["gq7.q39"] = lambda: prob(P6c, lambda s: s.index(0) < s.index(1) and s.index(0) < s.index(2))
D["gq7.q39"] = {F(1, 6): prob(P6c, lambda s: s.index(0) < s.index(1) < s.index(2)), F(1, 4): F(1, 2) * F(1, 2),
                F(1, 2): prob(P6c, lambda s: s.index(0) < s.index(1)),
                F(2, 3): prob(P6c, lambda s: not (s.index(0) > s.index(1) and s.index(0) > s.index(2)))}
# q40 positive integers below 1000 with digit sum 5
ds5 = lambda n: sum(int(d) for d in str(n)) == 5
A["gq7.q40"] = lambda: count(range(1, 1000), ds5)
D["gq7.q40"] = {6: count(range(1, 100), ds5), 15: count(range(100, 1000), ds5), 28: comb(8, 2), 35: comb(7, 3)}


# Arithmetic quoted inside explanations (DS case pairs, decimals, counts)
assert (p_rr((4, 6)), p_rr((5, 5)), p_rr((2, 3))) == (F(2, 15), F(2, 9), F(1, 10))
assert (F(2, 5), F(1, 4), F(1, 10)) in W33 and (F(2, 5), F(1, 4), 0) in W33  # independent (union 0.55) and exclusive (0.65)
assert comb(8, 2) == 28 and comb(9, 2) - comb(8, 2) == 8
assert [round(float(F(5, 6) ** n), 2) for n in range(1, 9)] == [0.83, 0.69, 0.58, 0.48, 0.4, 0.33, 0.28, 0.23]
assert round(float(1 - F(5, 6) ** 5), 2) == 0.6 and round(float(1 - F(5, 6) ** 7), 3) == 0.721 and round(float(F(5, 6) ** 8), 3) == 0.233
assert comb(9, 3) * comb(6, 3) == 1680 and len(set(permutations("AACDA"))) == 20 and comb(6, 2) == 15
assert count(SK, lambda t: len(set(col(t))) == 2) == 144 and len(SK) == 220
assert count(G3, lambda t: nwmn(t) == 2) == 30 and len(G3) == 84
assert len(set(permutations("EEN"))) == 3 and len(set(permutations("EEENN"))) == 10
assert len(DD) == 648 and count(DD, inc) == 84 and all(count(DD, lambda n, s=set(c): set(map(int, str(n))) == s) == 4 for c in combinations(range(10), 3) if 0 in c)


# Concept examples in concepts.yaml, recomputed by enumeration
assert count(product(range(3), range(4), range(2))) == 24 and 26 + count(product(range(26), repeat=2)) == 702
assert count(permutations(range(9), 3)) == 504 and count(combinations(range(7), 4)) == 35 and len(set(permutations("NOON"))) == 6
assert count(permutations(range(7)), lambda s: adjacent(s, 0, 1)) == 1440
assert len({p for p in permutations(range(8)) if all(abs(p.index(a) - p.index(b)) > 1 for a, b in combinations((5, 6, 7), 2))}) == 14400
assert count(range(100, 1000), lambda n: n % 2 == 0 and dist(n)) == 328
assert 10 ** 4 - count(product(range(10), repeat=4), lambda s: 7 not in s) == 3439
assert len(set(splits(range(6), 2))) == 15 and len(sols(7, 3, 1)) == 15 and len(set(permutations("EEEENN"))) == 15
assert prob(range(1, 21), lambda n: n % 3 == 0) == F(3, 10) and prob(DICE, lambda d: d[0] > 4 and d[1] > 4) == F(1, 9)
assert prob(list(combinations(range(10), 2)), lambda t: t[0] < 3 and t[1] < 3) == F(1, 15)
assert prob(range(1, 31), lambda n: n % 2 == 0 or n % 5 == 0) == F(3, 5)
assert prob(list(product("HT", repeat=3)), lambda s: "H" in s) == F(7, 8)
kids = [k for k in product("GB", repeat=2) if "G" in k]; assert F(kids.count(("G", "G")), len(kids)) == F(1, 3)
assert prob(list(product(range(6), repeat=4)), lambda s: s.count(0) == 2) == F(25, 216)
assert all(F(count(permutations(range(n)), lambda s: adjacent(s, 0, 1)), factorial(n)) == F(2, n) for n in range(2, 8))
assert prob(P5, lambda s: s.index(0) < s.index(1)) == F(1, 2) and prob(P5, lambda s: s.index(0) == min(s.index(k) for k in range(4))) == F(1, 4)


# Worked examples in notes.md, recomputed by enumeration
assert 26 * count(permutations(range(10), 3)) == 18720
assert count(combinations(range(12), 3)) == 220 and count(permutations(range(12), 3)) == 1320
assert len(set(permutations("COCOA"))) == 30 and len(set(permutations("EEEENNN"))) == 35 and len(sols(6, 4, 0)) == 84
assert count(range(1, 1000), lambda n: sum(map(int, str(n))) == 4) == 15
assert count(permutations(range(7)), lambda s: all(abs(s.index(a) - s.index(b)) > 1 for a, b in combinations((4, 5, 6), 2))) == 1440
R7 = {round_canon(list(p)) for p in permutations(range(7))}
assert len(R7) == 720 and count(R7, lambda s: round_adjacent(s, 0, 1)) == 240
assert len({min(s, round_canon([s[0]] + list(reversed(s[1:])))) for s in R7}) == 360
assert count(range(100, 1000), lambda n: "5" in str(n)) == 252
assert len(set(splits(range(10), 2))) == 945
P8r = list(permutations(range(4)))  # only the relative order of Ana, Bo, Cy (and one other) matters
assert prob(P8r, lambda s: s.index(0) < s.index(1) and s.index(0) < s.index(2)) == F(1, 3)
assert prob(P8r, lambda s: s.index(0) < s.index(1) < s.index(2)) == F(1, 6)
assert prob(list(combinations(range(8), 2)), lambda t: (t[0] < 5) != (t[1] < 5)) == F(15, 28)
assert 1 - F(1, 10) ** 3 == F(999, 1000) and prob(list(product("HT", repeat=6)), lambda s: s.count("H") == 2) == F(15, 64)
POP = [(i < 20, (i < 18) if i < 20 else (i < 20 + 49)) for i in range(1000)]
assert prob([p for p in POP if p[1]], lambda p: p[0]) == F(18, 67)
assert p_rr((2, 2)) == F(1, 6) and p_rr((10, 10)) == F(9, 38)


def exercises():
    out = {}
    out["gq7.x01"] = (count(permutations(range(26), 2)) * count(product(range(10), repeat=3)), "650{,}000")
    out["gq7.x02"] = ((count(permutations(range(7), 2)), count(combinations(range(7), 2))), "42 cones and 21 cups")
    r3 = list(product(range(6), repeat=3))
    out["gq7.x03"] = (prob(r3, lambda s: 0 in s), "91}{216}")
    P8 = permutations(range(8))
    def block3(s):
        pos = sorted(s.index(k) for k in (0, 1, 2)); return pos[2] - pos[0] == 2
    c4 = count(P8, block3)
    assert F(c4, factorial(8)) == F(3, 28)
    out["gq7.x04"] = (c4, "4320")
    cm = list(combinations(range(12), 5))  # 0-4 men
    men = lambda t: sum(1 for x in t if x < 5)
    good = count(cm, lambda t: men(t) >= 2)
    assert comb(5, 2) * comb(10, 3) == 1200
    out["gq7.x05"] = (good, "596")
    out["gq7.x06"] = (prob(list(combinations(range(1, 11), 2)), lambda t: sum(t) % 2 == 0), "dfrac49")
    rows = set(permutations("XXXXOOO"))
    ok = count(rows, lambda s: "OO" not in "".join(s))
    assert (ok, len(rows), F(ok, len(rows))) == (10, 35, F(2, 7))
    out["gq7.x07"] = (ok, "10 rows")
    games = list(product([0, 1], repeat=3))  # play all three; 1 = player wins
    pw = sum((F(6, 10) ** sum(g)) * (F(4, 10) ** (3 - sum(g))) for g in games if sum(g) >= 2)
    assert pw == F(648, 1000)
    out["gq7.x08"] = (pw, "0.648")
    a = len(set(splits(range(8), 4)))
    b = count(combinations(range(8), 5))
    out["gq7.x09"] = ((a, b), "(a) 35. (b) 56.")
    out["gq7.x10"] = (len(sols(10, 4, 2)), "10 ways")
    expected = {"gq7.x01": 650000, "gq7.x02": (42, 21), "gq7.x03": F(91, 216), "gq7.x04": 4320, "gq7.x05": 596,
                "gq7.x06": F(4, 9), "gq7.x07": 10, "gq7.x08": F(648, 1000), "gq7.x09": (35, 56), "gq7.x10": 10}
    return out, expected


if __name__ == "__main__":
    ok = bad = 0
    keys = {}
    for qid, q in Q.items():
        texts = [o["text"] for o in q["options"]]
        marked = [i for i, o in enumerate(q["options"]) if o.get("correct")]
        isds = texts == DS
        if qid not in A:
            print("  no check", qid); bad += 1; continue
        got = A[qid]()
        if isds:
            hits = [texts.index(got)]
            keys[qid] = "ABCDE"[hits[0]]
        else:
            vals = [value(t) for t in texts]
            assert vals == sorted(vals), f"{qid}: options not ascending {vals}"
            assert len(set(vals)) == 5, f"{qid}: duplicate option values"
            hits = [i for i, v in enumerate(vals) if v == F(got)]
            for v, rec in D.get(qid, {}).items():
                if F(v) != F(rec):
                    bad += 1; print(f"  DISTRACTOR {qid}: option {v} but its stated mistake gives {rec}")
                if F(v) not in vals:
                    bad += 1; print(f"  DISTRACTOR {qid}: {v} is not an option")
                if F(v) == F(got):
                    bad += 1; print(f"  DISTRACTOR {qid}: {v} equals the key")
        if hits == marked: ok += 1
        else: bad += 1; print(f"  MISMATCH {qid}: check {got!r} hits {hits}, marked {marked}")
    # every trap tag must resolve to a misconception in some concepts.yaml
    import glob
    traps = set()
    for fpath in glob.glob(os.path.join(TOPICS, "*", "concepts.yaml")):
        for c in yaml.safe_load(open(fpath, encoding="utf8")) or []:
            for m in c.get("misconceptions") or []:
                traps.add(c["id"] + "#" + m["id"])
    tags = [o["misconception"] for q in Q.values() for o in q["options"] if o.get("misconception")]
    for t in tags:
        if t not in traps: bad += 1; print("  UNRESOLVED trap tag", t)
    nd = sum(len(v) for v in D.values())
    print(f"gq7 questions: {ok} confirmed, {bad} problems, {len(Q)} questions, {nd} distractor computations, {len(tags)} trap tags, DS keys {keys}")
    xbad = 0
    out, expected = exercises()
    for xid, (val, needle) in out.items():
        res = X[xid]["result"]
        if val != expected[xid] or needle not in res:
            xbad += 1; print(f"  EXERCISE {xid}: computed {val}, result says {res!r}")
        else:
            print(f"  {xid}: {val} ok")
    print(f"gq7 exercises: {len(X) - xbad} of {len(X)} confirmed")
    sys.exit(1 if bad or xbad else 0)
