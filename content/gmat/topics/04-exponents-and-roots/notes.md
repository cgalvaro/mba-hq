## What you must be able to do {#gq4/what-you-must-be-able-to-do concepts="gq.exponent-rules gq.common-base gq.sum-of-powers" source="Original notes"}

Exponent questions are fast if you rewrite before you compute. Almost every item becomes easy once all bases are primes, all roots are fractional exponents and every sum has its smallest power factored out. The hard end combines two of these moves, hides a negative solution behind an even power, or puts the intermediate value ($u = 3^x$, or $2^{ab}$ instead of $ab$) among the options.

You know the rules. The score comes from three habits: never apply an exponent rule to a sum, always ask whether a negative base or a number between 0 and 1 changes the picture, and finish by answering the quantity asked.

:::key
Rewrite, then compute. Primes for bases, fractions for roots, factor out the smallest power in sums. Most hard exponent questions are three lines after that.
:::

GMAT Ninja lesson for this topic: [Exponents](https://www.youtube.com/watch?v=nvYgC_hDWhs) (57:59). Estimated study time: 3 hours, about half of it on the questions and exercises.

## The rules and where they stop {#gq4/rules concepts="gq.exponent-rules gq.power-of-power" source="Original notes"}

Same base: multiply adds, divide subtracts, a power of a power multiplies. Same exponent: bases multiply, $a^n b^n = (ab)^n$. Nothing else combines.

- $a^m a^n = a^{m+n}$, $\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$.
- $(ab)^n = a^n b^n$ and $\left(\frac{a}{b}\right)^n = \frac{a^n}{b^n}$: the exponent reaches every factor.
- $a^{m+n} = a^m \cdot a^n$, so $9^{x+1} = 9 \cdot 9^x$.
- $(3^4)^2 = 3^8$ but $3^{4^2} = 3^{16}$: a stacked exponent is evaluated from the top.

:::example{title="Different bases, same exponent"}
$2^5 \cdot 5^5 = 10^5$ and $\frac{12^4}{3^4} = 4^4 = 2^8$. Look for a shared exponent before splitting into primes.
:::

:::pitfall
$2^3 \cdot 3^4$ is not $6^7$, and $2^a + 2^b$ is not $2^{a+b}$. Exponents add only in a product of equal bases. Under time pressure, test any doubtful step with small numbers: $2^1 + 2^2 = 6$, while $2^{1+2} = 8$.
:::

::practice{id="gq4.q01"}

## Negative and fractional exponents {#gq4/negative-and-fractional concepts="gq.negative-exponents gq.fractional-exponents gq.powers-of-ten" source="Original notes"}

A negative exponent is a reciprocal: $a^{-n} = \frac{1}{a^n}$, and $\left(\frac{a}{b}\right)^{-n} = \left(\frac{b}{a}\right)^n$. It never makes a positive base negative.

A fractional exponent is a root and a power: $a^{p/q} = (\sqrt[q]{a})^p$. Take the root first. Read $64^{-2/3}$ as three instructions: cube root (4), square (16), reciprocal ($\frac{1}{16}$).

To solve $x^{p/q} = c$ for $x > 0$, raise both sides to $\frac{q}{p}$: $x^{3/2} = 64$ gives $x = 64^{2/3} = 16$.

Nested roots: work from the inside, or give each level half the exponent of the one outside it. $\sqrt{3\sqrt{3}} = 3^{1/2} \cdot 3^{1/4} = 3^{3/4}$.

:::example{title="Scientific notation"}
$\frac{(5 \times 10^{-4})(9 \times 10^{7})}{3 \times 10^{-2}}$: coefficients $\frac{45}{3} = 15$, powers $10^{-4 + 7 + 2} = 10^5$, so $1.5 \times 10^6$.
:::

:::pitfall
Dividing by $10^{-2}$ multiplies by 100. Write the exponent bookkeeping as one line, top exponents minus bottom exponents with signs in brackets, before you touch the coefficients.
:::

::practice{id="gq4.q14"}

## Common base and prime split {#gq4/common-base concepts="gq.common-base gq.prime-base-rewrite gq.linked-exponents" source="Original notes"}

To solve $4^{x+1} = 8^{x-1}$, write both in base 2 and equate the full exponents: $2(x + 1) = 3(x - 1)$. The bracket is where the marks are lost; $4^{x+1}$ is $2^{2x+2}$, not $2^{2x+1}$.

Decimals and fractions convert as well: $0.125 = 2^{-3}$, $0.04 = 5^{-2}$, $\frac{1}{81} = 3^{-4}$.

For long products and quotients with composite bases, split every base into primes and keep one running exponent per prime. $\frac{6^8 \cdot 10^3}{15^4 \cdot 4^5}$ is three short counts: twos $8 + 3 - 10$, threes $8 - 4$, fives $3 - 4$.

When the bases share no prime (2 and 3), chain instead: if $2^a = 3$ and $3^b = 16$, then $2^{ab} = (2^a)^b = 3^b = 16$, so $ab = 4$. No logarithms.

:::example{title="Prime split"}
$\frac{18^3 \cdot 2^4}{12^5} = \frac{2^3 3^6 \cdot 2^4}{2^{10} 3^5} = \frac{3}{2^3} = \frac{3}{8}$.
:::

:::pitfall
Compare exponents only once the bases match. "$\left(\frac{1}{8}\right)^n < 16^{-7}$ so $n > 7$" compares exponents of different bases. In base 2 it is $-3n < -28$.
:::

::practice{id="gq4.q39"}

## Sums of powers: factor, never add exponents {#gq4/sums-of-powers concepts="gq.sum-of-powers gq.digits-of-powers" source="Original notes"}

Exponent rules say nothing about sums. Factor out the smallest power and the rest becomes a small bracket:

- $2^{20} + 2^{22} = 2^{20}(1 + 2^2) = 5 \cdot 2^{20}$.
- $3^{15} - 3^{13} = 3^{13}(3^2 - 1) = 8 \cdot 3^{13}$.
- $k$ equal terms: $5^x + 5^x + 5^x + 5^x + 5^x = 5 \cdot 5^x = 5^{x+1}$.

In a fraction, factor numerator and denominator separately, then cancel. Questions about the greatest prime factor of such a sum hide the answer in the bracket: $4^{17} - 2^{28} = 2^{28}(2^6 - 1) = 2^{28} \cdot 3^2 \cdot 7$.

Digits work the same way. Pair twos with fives: $4^{12} \cdot 5^{20} = 2^{24} 5^{20} = 16 \times 10^{20}$, which has 22 digits. And $8 \times 10^{27} - 1$ is 7 followed by 27 nines.

:::example{title="Solve with a factored sum"}
$3^k + 3^{k+2} = 10 \cdot 9^6$: the left side is $3^k(1 + 9) = 10 \cdot 3^k$ and the right side is $10 \cdot 3^{12}$, so $k = 12$.
:::

:::pitfall
Do not cancel or keep only the leading terms. $\frac{3^{15} - 3^{13}}{3^{12} + 3^{11}}$ is 18, not $3^3 = 27$. The smaller terms are a ninth and a third of the leading ones, far from negligible.
:::

::practice{id="gq4.q13"}

## Negative bases and even roots {#gq4/negative-bases-and-roots concepts="gq.negative-base-parity gq.even-and-odd-roots gq.sqrt-of-square" source="Original notes"}

Even powers erase the sign, odd powers keep it. Brackets decide: $(-2)^4 = 16$, $-2^4 = -16$.

Roots follow the same split:

- $\sqrt{x^2} = |x|$, never plain $x$. The radical sign returns the non-negative root.
- $\sqrt[3]{x^3} = x$ for every $x$; odd roots of negatives are fine.
- $x^2 = 16$ has two solutions, $\pm 4$; $\sqrt{16}$ is 4 only.
- $\sqrt[3]{x^2} = 16$ means $x^2 = 4096$, so $x = \pm 64$.

Integer solutions of $x^y = N$: for each divisor $y$ of the exponent of $N$, one positive base, plus a negative base when $y$ is even. $x^y = 2^{12}$ has 6 positive and 4 negative solutions.

:::example{title="A sign condition picks the root"}
$x^6 = 64$ and $x^5 \cdot x^{-2} < 0$. The first gives $x = \pm 2$, the second simplifies to $x^3 < 0$, so $x = -2$.
:::

:::pitfall
An even power in the stem means two candidates. The wrong options are built from the one you forgot: the positive root alone, the product $64 \cdot 64$ instead of $64 \cdot (-64)$, or the sum $0$ when the product is asked.
:::

::practice{id="gq4.q32"}

## Radicals: simplify, multiply, rationalise {#gq4/radicals concepts="gq.simplifying-radicals gq.radical-arithmetic gq.rationalising gq.nested-radicals" source="Original notes"}

Pull out the largest square: $\sqrt{72} = 6\sqrt{2}$. Only like radicals add. Roots multiply and divide ($\sqrt{a}\sqrt{b} = \sqrt{ab}$) but never add under one sign.

Rationalise a single root by multiplying by it: $\frac{18}{\sqrt{6}} = \frac{18\sqrt{6}}{6} = 3\sqrt{6}$. For $a \pm \sqrt{b}$, multiply by the conjugate; the denominator becomes $a^2 - b$. With three terms, group two and do it twice.

The conjugate also explains a favourite comparison: $\sqrt{n + 1} - \sqrt{n} = \frac{1}{\sqrt{n + 1} + \sqrt{n}}$, so the gaps between consecutive roots shrink as $n$ grows.

Conjugate pairs multiply to a rational number. $(\sqrt{5} + 2)^{10}(\sqrt{5} - 2)^8 = 1^8 \cdot (\sqrt{5} + 2)^2 = 9 + 4\sqrt{5}$.

Nested radicals denest when the inside is a perfect square: $5 + 2\sqrt{6} = (\sqrt{3} + \sqrt{2})^2$ because $3 + 2 = 5$ and $3 \cdot 2 = 6$. If you do not see it, square the whole expression.

:::example{title="Square instead of denesting"}
$x = \sqrt{5 + 2\sqrt{6}} - \sqrt{5 - 2\sqrt{6}}$. Then $x^2 = 10 - 2\sqrt{25 - 24} = 8$ and $x > 0$, so $x = 2\sqrt{2}$.
:::

:::pitfall
Check the size of your answer. $\frac{18}{\sqrt{6}}$ is about $18 / 2.45 \approx 7.3$; options such as $\sqrt{3}$, 3 or $18\sqrt{6}$ fail the estimate at once.
:::

::practice{id="gq4.q37"}

## Comparing sizes {#gq4/comparing-sizes concepts="gq.comparing-powers gq.powers-between-0-and-1" source="Original notes"}

To compare powers, make the exponents equal. $2^{60}$, $3^{40}$, $5^{25}$ share the factor 5: compare $2^{12} = 4096$, $3^8 = 6561$ and $5^5 = 3125$. To compare roots, raise all of them to the LCM of the indices.

Region decides the order of powers and roots:

- $x > 1$: $\sqrt{x} < x < x^2 < x^3$.
- $0 < x < 1$: $x^3 < x^2 < x < \sqrt{x} < \sqrt[3]{x}$, and $\frac{1}{x} > 1$.
- $-1 < x < 0$: $\frac{1}{x} < x < x^3 < 0 < x^2$.
- $x < -1$: $x^3 < x < \frac{1}{x} < 0$.

For "must be true" questions on inequalities such as $x^3 < x^2$, factor instead of dividing ($x^2(1 - x) > 0$), then test one number in each region: $-2$, $-\frac{1}{2}$, $\frac{1}{2}$, 2.

:::example{title="Roots with different indices"}
$\sqrt{3}$ or $\sqrt[3]{5}$? Raise both to the 6th power: $3^3 = 27$ against $5^2 = 25$, so $\sqrt{3}$ is larger.
:::

:::pitfall
Never divide an inequality by $x$ or $x^2$ without knowing the sign. Dividing $x^3 < x^2$ by $x^2$ is safe only after excluding 0; dividing by $x$ flips the inequality for negative $x$.
:::

::practice{id="gq4.q21"}

## Equations in disguise {#gq4/equations-in-disguise concepts="gq.exponent-substitution gq.reciprocal-power-sums gq.exponent-inequalities" source="Original notes"}

Exponential equations that mix $a^{2x}$ and $a^x$ are quadratics: set $u = a^x$. $9^x - 4 \cdot 3^{x+1} + 27 = 0$ is $u^2 - 12u + 27 = 0$, so $u = 3$ or $9$ and $x = 1$ or $2$. The same works for $x - 5\sqrt{x} + 6 = 0$ with $u = \sqrt{x}$. Keep only $u > 0$ (or $u \ge 0$ for a root), then return to $x$.

Power and reciprocal sums: if $t + t^{-1} = s$, then $t^2 + t^{-2} = s^2 - 2$. With $t = x^{1/2}$: $x^{1/2} + x^{-1/2} = 3$ gives $x + x^{-1} = 7$ and $x^2 + x^{-2} = 47$.

Inequalities: with a base above 1, the inequality between powers is the inequality between exponents. For a base below 1, rewrite it as a negative power first. For counts, square the bounds exactly: $7.5^2 = 56.25$, $8.2^2 = 67.24$.

:::example{title="Sum of solutions without solving"}
$2^{2x+1} - 9 \cdot 2^x + 4 = 0$ is $2u^2 - 9u + 4 = 0$. The product of the $u$ values is 2, so $2^{x_1 + x_2} = 2$ and the sum of the $x$ values is 1.
:::

:::pitfall
The options will contain the values of $u$, their sum and their product. Write "back to $x$" before you solve, and reread whether the question asks for a sum, a product or one value.
:::

::practice{id="gq4.q40"}

## Recognise it in 5 seconds {#gq4/recognise-it-in-5-seconds concepts="gq.common-base gq.sum-of-powers gq.comparing-powers gq.exponent-substitution" source="Original notes"}

- Bases 2, 4, 8, 16, 0.5, 0.25 (or 3, 9, 27; 5, 25, 0.04): common base.
- Composite bases 6, 10, 12, 15, 18 in a fraction: split into primes and count each prime.
- A plus or minus between powers: factor out the smallest power.
- "Greatest prime factor of" a sum of powers: the answer is in the bracket.
- "How many digits" or "sum of the digits" with 2s and 5s: pair them into tens.
- "Which is greatest" among powers or roots: common exponent, or LCM of the indices.
- $a^{2x}$ next to $a^x$, or $x$ next to $\sqrt{x}$: substitute $u$.
- $t + t^{-1}$ given, $t^2 + t^{-2}$ asked: square and subtract 2.
- An even power or $\sqrt{x^2}$ in the stem: two signs, or an absolute value.
- A root in a denominator: conjugate.
- "Must be true" with powers of an unknown: test a number in each region, including negatives and fractions.

:::key
Before computing, ask which of four rewrites the question wants: common base, prime split, factoring a sum, or substitution. The choice takes five seconds and saves the minute.
:::

## Cheat sheet {#gq4/cheat-sheet concepts="gq.exponent-rules gq.power-of-power gq.negative-exponents gq.fractional-exponents gq.sum-of-powers gq.even-and-odd-roots gq.rationalising gq.comparing-powers" source="Original notes"}

- $a^m a^n = a^{m+n}$, $\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $a^n b^n = (ab)^n$.
- $a^0 = 1$, $a^{-n} = \frac{1}{a^n}$, $\left(\frac{a}{b}\right)^{-n} = \left(\frac{b}{a}\right)^n$.
- $a^{p/q} = (\sqrt[q]{a})^p$. Undo $x^{p/q}$ with the power $\frac{q}{p}$.
- Powers: $2^{10} = 1024$, $3^5 = 243$, $3^6 = 729$, $5^4 = 625$, $6^4 = 1296$, $7^3 = 343$.
- Sums: $a^m + a^n = a^m(1 + a^{n-m})$. $k$ copies of $a^n$ make $k \cdot a^n$.
- $2^a 5^b$ with $a \ge b$: $2^{a-b} \times 10^b$.
- $(-a)^{\text{even}} > 0$, $(-a)^{\text{odd}} < 0$. $-a^2 \ne (-a)^2$.
- $\sqrt{x^2} = |x|$, $\sqrt[3]{x^3} = x$. $x^2 = c > 0$ has two roots.
- $\sqrt{a}\sqrt{b} = \sqrt{ab}$; $\sqrt{a} + \sqrt{b} \ne \sqrt{a + b}$.
- $\frac{k}{\sqrt{n}} = \frac{k\sqrt{n}}{n}$; conjugate: $(a + \sqrt{b})(a - \sqrt{b}) = a^2 - b$.
- $\sqrt{n + 1} - \sqrt{n} = \frac{1}{\sqrt{n + 1} + \sqrt{n}}$, shrinking with $n$.
- $\sqrt{a + 2\sqrt{b}} = \sqrt{m} + \sqrt{n}$ when $m + n = a$, $mn = b$.
- $t^2 + t^{-2} = (t + t^{-1})^2 - 2$.
- Compare powers with a common exponent; roots at the LCM of the indices.
- $0 < x < 1$: powers shrink, roots grow. $-1 < x < 0$: $\frac{1}{x} < x < x^3 < x^2$.
- Substitution $u = a^x > 0$; then go back to $x$.
