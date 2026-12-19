"""Hand constructions behind the number-based gv3 questions after the difficulty pass (2026-12-17).
Each distractor marked "possibly false" gets a concrete world that satisfies the passage and breaks it;
each key gets a check that no world breaks it. Run: python3 check_gv3_numbers.py"""
from fractions import Fraction as F
import itertools

ok = True
def check(name, cond):
    global ok
    print(("ok  " if cond else "FAIL"), name)
    ok &= bool(cond)

# q16: day price x1.1, season unchanged, more season passes, total revenue equal.
# Day revenue must fall; count ratio n2/n1 = (day revenue ratio)/1.1 < 1/1.1.
check("q16 key: a 5% fall in day passes is impossible", F(95, 100) * F(11, 10) > 1)
check("q16 min fall above 9%", 1 - F(10, 11) > F(9, 100))
# Worlds use a day pass of 100 -> 110 and a season pass of 1,000. Last winter: 1,100 day passes, 100 season passes.
def world(d2, s2):
    return 1100*100 + 100*1000 == d2*110 + s2*1000 and s2 > 100
check("q16 B world: 700 day, 133 season; day revenue -30%", world(700, 133) and 700*110 < 0.8*1100*100)
check("q16 C world: 800 day, 122 season; season revenue now larger", world(800, 122) and 122*1000 > 800*110 and 100*1000 < 1100*100)

# q27: 40 distinct whole scores 0..100, sum 2880; bottom ten eliminated.
def valid(L):
    return len(L) == 40 and len(set(L)) == 40 and sum(L) == 2880 and all(0 <= x <= 100 for x in L)
key_bound = sum(range(52, 92))
check("q27 key: top score <= 91 gives at most 2860", key_bound == 2860)
A = list(range(40, 50)) + [50, 51, 67, 70] + list(range(72, 98))
surv = sorted(A)[10:]
check("q27 A world: a survivor below 72", valid(A) and min(surv) < 72 and max(A) >= 92)
C = list(range(50, 60)) + list(range(60, 80)) + list(range(90, 100))
check("q27 C world: no eliminated score below 50", valid(C) and min(C) >= 50)
D = list(range(73, 93)) + [33] + list(range(54, 73))
check("q27 D world: exactly half above 72", valid(D) and sum(x > 72 for x in D) == 20)
check("q27 E world: someone scored 72", valid(D) and 72 in D)

# q28: 200 wines, 90 red, 60 medals, medals all oak, half of oak won, 2/3 of red oak.
oak = 2 * 60; red_oak = 90 * 2 // 3; nonred_oak = oak - red_oak
red_not_oak = 90 - red_oak; not_oak = 200 - oak
check("q28 key: most non-oak wines not red", not_oak - red_not_oak > not_oak / 2)
check("q28 A/B world: all medals to non-red oak wines", nonred_oak >= 60)
check("q28 C world: all medals to red oak wines (red rate higher)", red_oak >= 60 and F(60, 90) > 0)

# q29: last year 2,000,000 / 40 = 50,000 per patent, 25 filers; this year 100,000, 3,000,000 -> 30 patents.
per = 2_000_000 // 40; now = 3_000_000 // (2 * per)
check("q29 patents this year", now == 30)
check("q29 key: pigeonhole forces a filer with 2 patents", 40 > 25)
check("q29 B world: 15x2 + 10x1, max bonus 100,000", 15*2 + 10 == 40 and 15 + 10 == 25 and 2*per < 150_000)
check("q29 A/D world: 30 filers with one patent each", now == 30 and 30 > 25 and 2*per < 200_000)

print("all ok" if ok else "PROBLEMS")
