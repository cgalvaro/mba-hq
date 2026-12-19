## What you must be able to do {#gq1/what-you-must-be-able-to-do concepts="gq.prime-factorization gq.test-cases" source="Original notes"}

Number properties questions test structure, not arithmetic. You must factor any number in seconds, count divisors, handle remainders and units digits, and settle parity and sign questions by reasoning or by two quick test cases. On the hard end, two or three of these ideas combine in one question, and the stem hides a constraint such as "positive" or "integer".

You already know the mathematics. The work here is speed and trap awareness: what the question is really counting, which case you forgot to test, and when one counterexample is enough.

:::key
Factor first. Most hard number property questions become bookkeeping on prime exponents once every number is written as $2^a 3^b 5^c \cdots$.
:::

GMAT Ninja lessons for this topic: [How to Approach GMAT Quant](https://www.youtube.com/watch?v=CeZ45a2fucI); [Number Properties I](https://www.youtube.com/watch?v=bEm8yjQEU0Q); [Number Properties II](https://www.youtube.com/watch?v=sFIf2ow4mJw). Estimated study time: 4 hours, about half of it on the questions and exercises.

## Divisibility and primes {#gq1/divisibility-and-primes concepts="gq.divisibility gq.primes gq.prime-factorization" source="Original notes"}

$a$ is divisible by $b$ when $a = bk$ for an integer $k$. The quick rules: 3 and 9 by digit sum, 4 by the last two digits, 8 by the last three, and composite divisors by splitting into coprime parts (12 means 3 and 4, not 2 and 6).

Primes start at 2. 1 is not prime, and 2 is the only even prime, which is why parity arguments about primes must test 2 separately. To check whether $n$ is prime, try primes up to $\sqrt{n}$.

:::example{title="Is 221 prime?"}
$\sqrt{221} < 15$, so test 2, 3, 5, 7, 11, 13. $221 = 13 \times 17$. Not prime.
:::

If $d$ divides $a$ and $b$, it divides $a + b$ and $a - b$. The reverse fails: 3 divides $1 + 2$ but neither term.

:::pitfall
"Must be divisible by" asks for a guarantee. One counterexample, usually the smallest case, kills an option. The product of four consecutive positive integers is always a multiple of 24 because $1 \cdot 2 \cdot 3 \cdot 4 = 24$ already fails 16, 36 and 48.
:::

::practice{id="gq1.q19"}

## Counting divisors {#gq1/counting-divisors concepts="gq.factor-count gq.perfect-squares" source="Original notes"}

If $n = p^a q^b r^c$, the number of positive divisors is

$$(a+1)(b+1)(c+1)$$

because a divisor chooses 0 to $a$ copies of $p$, 0 to $b$ copies of $q$, and so on. Variants come from restricting the choice:

- Odd divisors: take zero 2s, so drop the factor for 2.
- Divisors that are multiples of $k$: count the divisors of $n/k$.
- Perfect squares have an odd number of divisors, because divisors pair as $d$ and $n/d$ except $\sqrt{n}$.
- Exactly 3 divisors means $n = p^2$ for a prime $p$.

:::example{title="72 and 360"}
$72 = 2^3 \cdot 3^2$: $4 \times 3 = 12$ divisors, 3 of them odd. $360 = 2^3 \cdot 3^2 \cdot 5$: 24 divisors, 6 odd, 12 multiples of 6.
:::

A square has even exponents only. So if $n^2$ is divisible by $72 = 2^3 3^2$, then $n^2$ has at least $2^4 3^2$ and $n$ has at least $2^2 \cdot 3 = 12$. It does not follow that $n$ is divisible by 72.

:::pitfall
Three traps sit in every divisor question: adding exponents instead of multiplying $(a+1)(b+1)$, counting only the prime factors, and forgetting 1 and $n$ itself.
:::

## GCD and LCM {#gq1/gcd-and-lcm concepts="gq.gcd-lcm" source="Original notes"}

GCD: shared primes at the lower exponent. LCM: all primes at the higher exponent. For two positive integers, $\gcd(a, b) \cdot \mathrm{lcm}(a, b) = ab$.

Recognise the story: the largest equal pieces, tiles or groups is a GCD; events repeating until they coincide is an LCM.

:::example
$\gcd(a, 18) = 6$ and $\mathrm{lcm}(a, 18) = 72$: $a = 6 \cdot 72 / 18 = 24$. Check both conditions before choosing; the formula alone can give an $a$ that breaks the GCD.
:::

## Remainders {#gq1/remainders concepts="gq.remainders gq.remainder-arithmetic" source="Original notes"}

$n = dq + r$ with $0 \le r < d$. The numbers with a given remainder form a list spaced by $d$: remainder 3 on division by 8 means 3, 11, 19, 27, ... When in doubt, list three of them and look.

Rules that save time:

- Remainders add and multiply: if $n$ leaves 3 on 8, then $3n$ leaves $9$, which reduces to 1.
- Replace a base by its remainder, and use $-1$ when it helps: $17 \equiv -1 \pmod 9$, so $17^{43} \equiv -1 \equiv 8$.
- If $d$ divides $D$, the remainder on $D$ fixes the remainder on $d$. Not the reverse: remainder 4 on 6 allows remainder 4 or 10 on 12.
- A decimal quotient gives the remainder: $x/y = 12.15$ means $r = 0.15y$.
- Two conditions such as "remainder 3 on 5 and 4 on 7": list one sequence until it fits the other, then jump by the LCM.

::figure{id="gq1.remainders" caption="Move the divisors and remainders. The filled cells satisfy both conditions and repeat every LCM."}

:::example{title="Remainder one less than each divisor"}
$n$ leaves 2, 3 and 4 on division by 3, 4 and 5. Then $n + 1$ is divisible by all three, so $n + 1 = 60$ and $n = 59$.
:::

:::pitfall
A remainder is never negative and never as large as the divisor. Reduce 9 on division by 8 to 1, and turn $-1$ on division by 9 into 8. And check you are answering with the remainder, not the quotient.
:::

## Units digits {#gq1/units-digits concepts="gq.units-digit-cycles" source="Original notes"}

The units digit of $a^n$ depends only on the units digit of $a$, and repeats with period at most 4:

- 2: 2, 4, 8, 6. 3: 3, 9, 7, 1. 7: 7, 9, 3, 1. 8: 8, 4, 2, 6.
- 4: 4, 6. 9: 9, 1. 0, 1, 5, 6 never change.

Divide the exponent by 4. Remainder 1 is the first term, remainder 0 is the fourth.

:::example
$3^{47} + 7^{29}$: $47 \equiv 3$, so 7; $29 \equiv 1$, so 7. The sum ends in 4.
:::

## Odd, even and signs {#gq1/odd-even-and-signs concepts="gq.odd-even gq.positive-negative gq.zero-and-one" source="Original notes"}

Parity rules: odd + odd and even + even are even; odd + even is odd; a product is odd only if all factors are odd. $n(n+1)$ is always even, and $a + b$ and $a - b$ always share a parity. There is no parity rule for division.

Signs: a product is negative when it has an odd number of negative factors. $xy < 0$ means opposite signs, $xy > 0$ the same sign. Even powers hide the sign.

Zero is even, neither positive nor negative, and a multiple of every integer.

:::example{title="Chaining conditions"}
$a + b$ odd and $b + c$ even. Then $b$ and $c$ share a parity and $a$ has the other one, so $a + c$ is odd and $ac$ is even. Adding the two conditions gives the same: $(a + b) + (b + c) = a + c + 2b$ is odd.
:::

:::pitfall
Unless the stem says positive, an unknown can be negative or zero. Unless it says integer, it can be a fraction. These two forgotten cases cause most "must be true" errors.
:::

## Consecutive integers and factorials {#gq1/consecutive-integers-and-factorials concepts="gq.consecutive-integers gq.factorial-powers" source="Original notes"}

Among $k$ consecutive integers exactly one is a multiple of $k$, and their product is a multiple of $k!$. So $n^3 - n = (n-1)n(n+1)$ is always divisible by 6.

The power of a prime $p$ in $n!$ is $\lfloor n/p \rfloor + \lfloor n/p^2 \rfloor + \cdots$. Trailing zeros count the 5s. For a composite base like 6 or 12, count each prime it needs and take the limiting one.

:::example
$6^k$ dividing $30!$: threes $10 + 3 + 1 = 14$, twos 26. So $k = 14$.
:::

## Counting multiples and digits {#gq1/counting-multiples-and-digits concepts="gq.counting-multiples gq.digits gq.terminating-decimals" source="Original notes"}

Multiples of $k$ in a range: (last multiple minus first multiple) divided by $k$, plus 1. For "divisible by 4 or 6", add the two counts and subtract the multiples of the LCM, 12.

A two-digit number is $10a + b$. Reversing changes it by $9(a - b)$, so reversal questions reduce to a digit difference.

A reduced fraction terminates exactly when its denominator has only 2s and 5s. Reduce first: $21/240 = 7/80$ terminates.

:::example
Integers below 200 divisible by 4 or 6: $49 + 33 - 16 = 66$.
:::

## Factoring to count solutions {#gq1/factoring-to-count-solutions concepts="gq.difference-of-squares gq.integer-constraints" source="Original notes"}

An equation in integers often becomes a product equal to a fixed number. $x^2 - y^2 = N$ becomes $(x - y)(x + y) = N$, and the two factors must have the same parity. Count factor pairs, then filter.

Hidden integer constraints decide many hard questions: $12m = n^3$ forces $n$ to be a multiple of 6, because a cube that contains $2^2$ and $3$ must contain $2^3$ and $3^3$.

:::example
$2^{12} - 1 = (2^6 - 1)(2^6 + 1) = 63 \times 65$: four distinct primes, 3, 5, 7 and 13.
:::

## Recognise it in 5 seconds {#gq1/recognise-it-in-5-seconds concepts="gq.test-cases gq.divisibility" source="Original notes"}

- "How many divisors / factors": factor, then multiply exponent plus one.
- "Remainder when ... is divided by": list the sequence, or reduce the base and use cycles.
- "Units digit": cycle of length 4.
- "Must be even / odd / positive / divisible": test the smallest legal cases, including negatives and zero, or factor the expression.
- "Could be": find one example and stop.
- "Integer", "positive" or "distinct" in the stem: a hidden constraint will remove cases.
- "Largest equal groups" is GCD; "next time together" is LCM.

:::key
Ask what is being counted before computing. Divisors or prime divisors? Remainder or quotient? Distinct or with repetition? Inclusive or not? The traps live in those words.
:::

## Cheat sheet {#gq1/cheat-sheet concepts="gq.factor-count gq.remainders gq.units-digit-cycles gq.gcd-lcm gq.factorial-powers" source="Original notes"}

- Primes below 50: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47. 1 is not prime. 91 = 7 × 13.
- Divisors of $p^a q^b r^c$: $(a+1)(b+1)(c+1)$. Odd divisors: drop the 2. Multiples of $k$: divisors of $n/k$.
- Square: all exponents even, odd number of divisors. 3 divisors means $p^2$.
- $\gcd \cdot \mathrm{lcm} = ab$. GCD: lower exponents. LCM: higher exponents.
- $n = dq + r$, $0 \le r < d$. Remainders add and multiply; $-1$ means $d - 1$.
- Decimal quotient: remainder = decimal part × divisor.
- Units cycles: 2486, 3971, 7931, 8426; 4 and 9 have period 2.
- Parity: $n(n+1)$ even; $a \pm b$ same parity; no rule for division. 0 is even.
- $k$ consecutive integers: product divisible by $k!$. $n^3 - n$ divisible by 6.
- Prime $p$ in $n!$: $\sum \lfloor n/p^i \rfloor$. Trailing zeros: count 5s.
- Multiples from $a$ to $b$: $(\text{last} - \text{first})/k + 1$. Union: subtract multiples of the LCM.
- Terminating decimal: reduced denominator has only 2s and 5s.
- $x^2 - y^2 = (x - y)(x + y)$; same-parity factor pairs.
