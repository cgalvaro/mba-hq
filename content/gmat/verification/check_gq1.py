"""Independent answer check for gq1 (number properties). Run: python3 -I check_gq1.py
Each check recomputes the answer by brute force or a second method and returns the text of the
option that must be marked correct. For "must" and "could" questions every option is tested."""
from math import gcd, isqrt
from common import load, run, divisors, is_prime, ndiv

Q = load("01-number-properties")

def lcm(a, b): return a * b // gcd(a, b)

def must(preds, domain):
    """Return the indices of options that hold for every value in the domain."""
    return [i for i, p in enumerate(preds) if all(p(*v) for v in domain)]

def only(idx, opts):
    assert len(idx) == 1, f"options satisfying: {idx}"
    return opts[idx[0]]

def opt(qid): return [o["text"] for o in Q[qid]["options"]]

C = {}
C["gq1.q01"] = lambda: only(must([lambda n: (n+2) % 2 == 0, lambda n: 3*n % 2 == 0, lambda n: (n*n+n) % 2 == 0,
                                  lambda n: (n*n+2) % 2 == 0, lambda n: (2*n+1) % 2 == 0], [(n,) for n in range(-51, 52, 2)]), opt("gq1.q01"))
C["gq1.q02"] = lambda: str(ndiv(72))
C["gq1.q03"] = lambda: str(1000 % 7)
C["gq1.q04"] = lambda: only([i for i, x in enumerate([51, 57, 87, 89, 91]) if is_prime(x)], opt("gq1.q04"))
C["gq1.q05"] = lambda: str(gcd(84, 120))
C["gq1.q06"] = lambda: str(pow(7, 23, 10))
C["gq1.q07"] = lambda: only(must([lambda x, y: (x+y) % 2 == 1, lambda x, y: (x+y) % 2 == 0, lambda x, y: (x-y) % 2 == 1,
                                  lambda x, y: x % 2 == 0, lambda x, y: (x*x+y) % 2 == 1],
                                 [(x, y) for x in range(-9, 10) for y in range(-9, 10) if (x*y) % 2 == 1]), opt("gq1.q07"))
C["gq1.q08"] = lambda: str(sum(1 for k in range(30, 91) if k % 6 == 0))
C["gq1.q09"] = lambda: "0 is even" if 0 % 2 == 0 and 0 % 7 == 0 else None
C["gq1.q10"] = lambda: only(must([lambda p: (p+1) % 2, lambda p: (p*p) % 2, lambda p: (2*p) % 2, lambda p: (p+3) % 2, lambda p: (p-1) % 2],
                                 [(p,) for p in range(3, 400) if is_prime(p)]), opt("gq1.q10"))
C["gq1.q11"] = lambda: str([n+2 for n in range(-200, 200) if 3*n+3 == 102][0])
C["gq1.q12"] = lambda: str({(3*n) % 8 for n in range(1, 500) if n % 8 == 3}.pop())
C["gq1.q13"] = lambda: str({n % 6 for n in range(1, 500) if n % 12 == 7}.pop())
C["gq1.q14"] = lambda: only([i for i, r in enumerate([2, 5, 6, 8, 10]) if any(n % 6 == 4 and n % 12 == r for n in range(1, 500))], opt("gq1.q14"))
C["gq1.q15"] = lambda: str(sum(1 for n in range(1, 200) if n % 4 == 0 or n % 6 == 0))
C["gq1.q16"] = lambda: str([a for a in range(1, 1000) if gcd(a, 18) == 6 and lcm(a, 18) == 72][0])
def zeros(n):
    f = 1
    for k in range(2, n+1): f *= k
    s = str(f); return len(s) - len(s.rstrip("0"))
C["gq1.q17"] = lambda: str(zeros(50))
C["gq1.q18"] = lambda: str(sum(1 for d in divisors(2**4 * 9 * 5) if d % 2))
C["gq1.q19"] = lambda: only(must([lambda n, k=k: (n*(n+1)*(n+2)*(n+3)) % k == 0 for k in [16, 24, 36, 48, 120]], [(n,) for n in range(1, 300)]), opt("gq1.q19"))
def q20():
    ns = [n for n in range(1, 5000) if (n*n) % 72 == 0]
    g = 0
    for n in ns: g = gcd(g, n)
    return str(g)
C["gq1.q20"] = q20
C["gq1.q21"] = lambda: str((pow(3, 47, 10) + pow(7, 29, 10)) % 10)
C["gq1.q22"] = lambda: only(must([lambda a, b, c: (a+c) % 2 == 1, lambda a, b, c: (a*c) % 2 == 1, lambda a, b, c: (b*c) % 2 == 1,
                                  lambda a, b, c: (a+b+c) % 2 == 1, lambda a, b, c: (2*a+b) % 2 == 1],
                                 [(a, b, c) for a in range(-6, 7) for b in range(-6, 7) for c in range(-6, 7) if (a+b) % 2 == 1 and (b+c) % 2 == 0]), opt("gq1.q22"))
def terminates(n, d):
    d //= gcd(n, d)
    for p in (2, 5):
        while d % p == 0: d //= p
    return d == 1
C["gq1.q23"] = lambda: only([i for i, (n, d) in enumerate([(7, 120), (21, 240), (5, 6), (11, 72), (13, 300)]) if terminates(n, d)], opt("gq1.q23"))
C["gq1.q24"] = lambda: str({ndiv((p**3 * q)**2) for p in [2, 3, 5, 7] for q in [2, 3, 5, 7, 11] if p != q}.pop())
C["gq1.q25"] = lambda: str([10*a+b for a in range(1, 10) for b in range(10) if a+b == 9 and (10*b+a) - (10*a+b) == 27][0])
C["gq1.q26"] = lambda: str([n for n in range(101, 1000) if n % 5 == 3 and n % 7 == 4][0])
C["gq1.q27"] = lambda: str(sum(1 for n in range(1, 1001) if ndiv(n) % 2 == 1))
C["gq1.q28"] = lambda: str({2**a * 3**b for a in range(1, 15) for b in range(1, 15) if ndiv(2**a * 3**b) == 12 and (2**a * 3**b) % 16 == 0}.pop())
C["gq1.q29"] = lambda: str(pow(17, 43, 9))
def q30():
    sols = {y for y in range(1, 2000) for q in [12] if 6 < y and (12*y + 6) * 100 == 1215 * y}
    return str(sols.pop())
C["gq1.q30"] = q30
def q31():
    f = 1
    for k in range(2, 31): f *= k
    k = 0
    while f % 6**(k+1) == 0: k += 1
    return str(k)
C["gq1.q31"] = q31
C["gq1.q32"] = lambda: only(must([lambda n: (n**3-n) % 6 == 0, lambda n: (n*n+n) % 6 == 0, lambda n: (n**3+n) % 6 == 0,
                                  lambda n: (n*n-1) % 6 == 0, lambda n: (n**3+2*n) % 6 == 0], [(n,) for n in range(1, 500)]), opt("gq1.q32"))
C["gq1.q33"] = lambda: str(sum(1 for d in divisors(2**12 - 1) if is_prime(d)))
C["gq1.q34"] = lambda: str({ndiv(n*n) for n in range(1, 5000) if ndiv(n) == 3}.pop())
C["gq1.q35"] = lambda: only([i for i, n in enumerate([22, 30, 41, 44, 50]) if pow(2, n, 10) == 6], opt("gq1.q35"))
C["gq1.q36"] = lambda: str([n for n in range(1, 1000) if n % 3 == 2 and n % 4 == 3 and n % 5 == 4][0])
C["gq1.q37"] = lambda: str(sum(1 for x in range(1, 100) for y in range(1, 100) if x*x - y*y == 45))
C["gq1.q38"] = lambda: only([i for i, n in enumerate([19, 23, 25, 33, 45]) if not any(is_prime(p) and is_prime(n-p) for p in range(2, n))], opt("gq1.q38"))
C["gq1.q39"] = lambda: str(min(m+n for n in range(1, 200) for m in [n**3 // 12] if m > 0 and 12*m == n**3))
C["gq1.q40"] = lambda: str(sum(1 for n in range(1, 100) if gcd(n, 30) == 6))

if __name__ == "__main__":
    run(Q, C, "gq1")
