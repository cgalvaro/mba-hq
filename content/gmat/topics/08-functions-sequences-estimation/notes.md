## What you must be able to do {#gq8/what-you-must-be-able-to-do concepts="gq.function-evaluation gq.arithmetic-sequences gq.option-spread" source="Original notes"}

This topic collects three small skills that the exam dresses up as long questions: reading a function or a made-up operation literally, handling sequences without off-by-one errors, and estimating only as precisely as the options demand. None of the mathematics is new. The points are lost on a misread definition, a count that is one too high, or a long calculation where rounding would have done.

You must evaluate and compose functions, solve for an input, read domain restrictions and use the symmetry of a quadratic; find terms, counts and sums of arithmetic and geometric sequences; write out recursive sequences until a pattern or cycle appears; and estimate by rounding, bounding or a binomial correction, chosen by the spread of the options.

:::key
Three habits carry the topic. Substitute in parentheses. Check every count on a tiny case (from 1 to 3 is 2 steps and 3 terms). Look at the options before you estimate.
:::

GMAT Ninja lessons for this topic: [Counting & Sequences](https://www.youtube.com/watch?v=7x8fZ2wXZjI) (Quant 11); [Why Long GMAT Quant Questions Are Easier Than They Look](https://www.youtube.com/watch?v=sQAoNVcd07c); [How to Manage Time on an Adaptive Test Like the GMAT](https://www.youtube.com/watch?v=6NejHz-JL5U). Estimated study time: 3 hours, about half of it on the questions and exercises.

## Functions and custom operations {#gq8/functions-and-custom-operations concepts="gq.function-evaluation gq.composite-functions gq.custom-operations gq.solving-for-input gq.function-domain" source="Original notes"}

A function is a rule. Replace every $x$ with the input in parentheses and follow the order of operations: $f(x) = 3x^2 - 5x + 2$ gives $f(-2) = 3(-2)^2 - 5(-2) + 2 = 24$.

- Composition works inside out. $f(g(2))$: first $g(2)$, then $f$ of that. In general $f(g(x)) \ne g(f(x))$.
- Given an output, solve for the input. $f(a) = 22$ means set the rule equal to 22; it does not mean compute $f(22)$.
- A quadratic rule can give two inputs. For their sum use $-\frac{b}{a}$, after checking that the discriminant is positive.
- Domain: no zero denominator, no negative number under an even root. $\sqrt{0} = 0$ is fine.

Custom operations ($a \diamond b$, $x \star y$, $\lfloor x \rfloor$) are functions of two inputs or new brackets. Rewrite the definition with the actual numbers, keep the order of the inputs, and assume none of the usual rules.

:::example{title="Order matters"}
$a \diamond b = ab - a + b$. Then $3 \diamond 5 = 17$ and $5 \diamond 3 = 13$. The operation is not commutative, and an option of 0 for $(3 \diamond 5) - (5 \diamond 3)$ is the trap.
:::

:::pitfall
On "which must be true" questions about an operation, test each property with 0, 1 and a negative number. $x \star y = x + y - xy$ is commutative and associative, but $x \star (y + z) \ne (x \star y) + (x \star z)$: with $x = 1$, $y = z = 0$ the sides are 1 and 2.
:::

::practice{id="gq8.q33"}

## Linear functions, symmetry and rules for all inputs {#gq8/function-properties concepts="gq.linear-functions gq.quadratic-symmetry gq.functional-equations" source="Original notes"}

Linear: two points fix $f(x) = mx + b$. Equal input steps give equal output steps, so from $f(2) = 11$ and $f(5) = 20$ the slope is 3 and $f(10) = 20 + 5 \times 3 = 35$. Doubling the input doubles the output only when $b = 0$.

Quadratic: $ax^2 + bx + c$ is symmetric about $x = -\frac{b}{2a}$. Two inputs with the same output average to that axis. So $f(1) = f(7)$ for $x^2 + bx + c$ puts the axis at 4 and gives $b = -8$ without ever knowing $c$.

Rules for all inputs, such as $f(x + y) = f(x) + f(y) + xy$: plug in convenient values and build up. Set $x = y = 0$ for $f(0)$, $y = x$ to double, and reach the target by two routes as a check.

:::example{title="Build up from one value"}
$f(x + y) = f(x) + f(y) + xy$ and $f(1) = 3$. Then $f(2) = 3 + 3 + 1 = 7$ and $f(4) = 7 + 7 + 4 = 18$. Second route: $f(3) = 7 + 3 + 2 = 12$, $f(4) = 12 + 3 + 3 = 18$.
:::

:::pitfall
The extra term is what the question tests. Options built from $4 \times f(1)$ or from dropping $xy$ at one step are always present. Write the full rule at every step.
:::

::practice{id="gq8.q28"}

## Arithmetic sequences and counting terms {#gq8/arithmetic-sequences-and-counting concepts="gq.arithmetic-sequences gq.counting-terms gq.symmetric-terms" source="Original notes"}

An arithmetic sequence adds $d$ each step: $a_n = a_1 + (n - 1)d$. Between positions $p$ and $q$ there are $q - p$ steps, so two known terms give $d$ at once: the 6th term 23 and the 15th term 59 give $d = \frac{36}{9} = 4$.

Counting terms from $a$ to $b$ in steps of $d$, both ends included: $\frac{b - a}{d} + 1$. For multiples of $k$, find the first and last multiple in the range, or subtract floors: multiples of 7 from 30 to 300 are $\lfloor 300/7 \rfloor - \lfloor 29/7 \rfloor = 42 - 4 = 38$.

Symmetric positions average to the middle: $a_p + a_q = 2a_m$ whenever $p + q = 2m$. This turns many two-unknown statements into one known term.

:::key
Test every count on a tiny case. From 1 to 3 there are 2 steps and 3 terms. Check every term formula with $n = 1$: it must return the first term.
:::

:::example{title="Two conditions at once"}
Terms of 7, 11, 15, ... below 1,000 that are divisible by 3. Every third term qualifies, starting at 15, so they form a new sequence with difference 12: 15, 27, ..., 999. Count: $\frac{999 - 15}{12} + 1 = 83$.
:::

:::pitfall
Off-by-one options come in pairs around the answer: $n$ steps instead of $n - 1$, gaps instead of terms, a lower bound ignored. If the options include $N - 1$, $N$ and $N + 1$, recount the ends explicitly.
:::

::practice{id="gq8.q21"}

## Sums of arithmetic sequences {#gq8/sums-of-arithmetic-sequences concepts="gq.arithmetic-series gq.sum-formula-sequences gq.symmetric-terms" source="Original notes"}

Sum = number of terms $\times$ average of first and last. Even integers from 102 to 250: 75 terms, average 176, sum 13,200. The order is always count first, then average.

The sum of an odd number of terms is the count times the middle term: $S_{21} = 21a_{11}$, $S_{15} = 15a_8$. In Data Sufficiency, rephrase the question as the middle term and look for a statement that fixes it.

If the stem gives the sum formula $S_n$, a term is a difference of consecutive sums: $a_n = S_n - S_{n-1}$, and $a_1 = S_1$. With $S_n = 3n^2 + 5n$, $a_{12} = 492 - 418 = 74$. A quadratic $S_n$ with no constant term always gives an arithmetic sequence.

:::pitfall
Three wrong answers recur: first plus last without halving, the right average on the wrong count, and $\frac{S_n}{n}$ (the average) given as the $n$-th term.
:::

::practice{id="gq8.q27"}

## Geometric sequences and growth {#gq8/geometric-sequences-and-growth concepts="gq.geometric-sequences gq.geometric-series gq.growth-comparison" source="Original notes"}

A geometric sequence multiplies by $r$: $g_n = g_1 r^{n-1}$. Between two positions the terms multiply, so the term halfway between two terms is their geometric mean: $g_3 = 12$ and $g_7 = 192$ give $g_5 = \sqrt{12 \times 192} = 48$, not the average 102.

Sum: $g_1 \frac{r^n - 1}{r - 1}$. With ratio 2 the sum of all terms is twice the last term minus the first: $3 + 6 + \cdots + 1{,}536 = 2 \times 1{,}536 - 3 = 3{,}069$.

Exponential growth overtakes linear growth, but running totals cross later than per-period amounts.

:::example{title="Monthly against cumulative"}
Plan A pays 1,000 then 150 more each month; plan B pays 10 and doubles. Monthly, B passes A in month 9 (2,560 against 2,200). In totals B is still far behind then (5,110 against 14,400) and passes only in month 11 (20,470 against 19,250).
:::

:::pitfall
Read whether the question compares the amounts in one period or the totals so far. Both crossings are among the options.
:::

::practice{id="gq8.q35"}

## Recursive and periodic sequences {#gq8/recursive-and-periodic-sequences concepts="gq.recursive-sequences gq.periodic-sequences gq.telescoping gq.steady-state" source="Original notes"}

For a recursive rule, write the terms with their index: $a_1 = 2$, $a_2 = 5$, ... The answer, a cycle or a pattern usually appears within six terms. If the rule uses two earlier terms, write at least eight.

A cycle of length $p$ means $a_n = a_r$ with $r$ the remainder of $n$ divided by $p$. Sums and products split into full cycles plus leftovers.

:::example{title="A product cycle"}
$b_1 = 2$, $b_2 = 6$, $b_n = \frac{b_{n-1}}{b_{n-2}}$: 2, 6, 3, $\frac12$, $\frac16$, $\frac13$, then 2, 6 again. Each cycle multiplies to 1. For 50 terms, $50 = 6 \times 8 + 2$, so the product is $2 \times 6 = 12$.
:::

Telescoping: split each factor so neighbours cancel. $1 - \frac{1}{n^2} = \frac{n - 1}{n} \cdot \frac{n + 1}{n}$; from $n = 2$ to 50 the first family leaves $\frac{1}{50}$, the second $\frac{51}{2}$, product $\frac{51}{100}$.

Steady state: $x_{n+1} = rx_n + c$ with $0 < r < 1$ approaches $L = \frac{c}{1 - r}$, and the gap to $L$ shrinks by the factor $r$ each step. The starting value does not matter in the long run.

:::pitfall
Cycle questions offer the term at the neighbouring position, the answer for whole cycles only, and the $n$-th term when the sum or product was asked. Write $n = pq + r$ on paper.
:::

::practice{id="gq8.q26"}

## Sequences and functions in Data Sufficiency {#gq8/sequences-in-data-sufficiency concepts="gq.symmetric-terms gq.quadratic-symmetry gq.solving-for-input" source="Original notes"}

Rephrase before reading the statements. Arithmetic questions become a statement about $a_1 + kd$; ask which combination the question needs and whether a statement fixes exactly that combination.

- "What is $a_{10}$?" with $a_4 + a_{16} = 50$: sufficient alone, because the sum is $2a_{10}$.
- "Is the sum of the first 21 terms positive?" is "is $a_{11} > 0$?"; $a_5 + a_{17} > 0$ answers it.
- A quadratic's $b$ follows from any two equal outputs; $c$ is not needed.
- Squaring hides signs. If every later term depends on $k^2$, no statement about later terms can fix the sign of $k$.

:::example{title="The sign that never comes back"}
$s_1 = k$, $s_{n+1} = s_n^2 - 2$. Knowing $s_2 = 7$ or $s_3 = 47$, or both, gives $k^2 = 9$. Both 3 and $-3$ remain, so the answer is E.
:::

::practice{id="gq8.q37"}

## Estimation and the spread of the options {#gq8/estimation-and-option-spread concepts="gq.estimation-rounding gq.option-spread" source="Original notes"}

Look at the options first. Their spread decides the precision:

- Factor of 10 apart: keep only the power of ten. $\frac{397 \times 0.0498}{19.6} \approx \frac{400 \times 0.05}{20} = 1$.
- Factor of 2 or 3 apart: round to one significant figure.
- A few percent apart: keep a second-order term, or bound from both sides.

Write decimals as digits times a power of ten before rounding. Factor out the larger term of a sum rather than dropping the smaller one: $\sqrt{10^{11} + 10^{10}} = \sqrt{11} \times 10^5 \approx 3.32 \times 10^5$, and dropping $10^{10}$ gives 3.16, which can be a different option.

Compounding: $(1 + x)^n \approx 1 + nx + \binom{n}{2}x^2$. Losing 2% a year for 10 years: $1 - 0.2 + 0.018 = 0.818$. The first-order 0.80 is the trap whenever options are 0.02 apart.

:::pitfall
The root of a sum is not the sum of the roots, and rounding everything in the same direction builds up error. Round some numbers up and others down, and know which way the net error goes.
:::

::practice{id="gq8.q31"}

## Bounding sums {#gq8/bounding-sums concepts="gq.bounding-sums gq.option-spread gq.counting-terms" source="Original notes"}

A sum of $n$ terms lies between $n$ times its smallest term and $n$ times its largest. Count the terms first: $\frac{1}{31}$ to $\frac{1}{40}$ is 10 terms, so the sum is between $0.25$ and $\frac{10}{31} \approx 0.32$.

If the two bounds straddle more than one option, split the terms into groups and bound each group.

:::example{title="Split once"}
$\frac{1}{51} + \cdots + \frac{1}{150}$: one group gives $0.67$ to $1.96$, which touches three options. Split at 100: lower $\frac{50}{100} + \frac{50}{150} \approx 0.83$, upper $\frac{50}{51} + \frac{50}{101} \approx 1.48$. One option survives.
:::

:::pitfall
A crude bound that allows an option does not make it right. Tighten until exactly one option survives.
:::

::practice{id="gq8.q32"}

## Recognise it in 5 seconds {#gq8/recognise-it-in-5-seconds concepts="gq.custom-operations gq.counting-terms gq.periodic-sequences gq.option-spread" source="Original notes"}

- A new symbol or "for all numbers $a$ and $b$": substitute literally; on must-be questions test 0, 1 and a negative.
- $f(g(\ldots))$: inside out. "$f(a) = k$": solve, do not plug in $k$.
- "Defined for how many": list denominators and even roots.
- Two equal outputs of a quadratic: average the inputs, that is the axis.
- "For all $x$ and $y$": plug in 0, equal values, then build up.
- "How many terms", "inclusive": $\frac{\text{last} - \text{first}}{\text{step}} + 1$, after finding the true first and last.
- Two terms of an arithmetic sequence: steps = difference of positions.
- Sum of an odd number of terms: count times middle term.
- "Sum of the first $n$ terms is ...": $a_n = S_n - S_{n-1}$.
- A rule using earlier terms: write the terms; look for a cycle.
- "Approaches", "in the long run": fixed point $L = rL + c$.
- "Closest to", "approximately", or options far apart: estimate, with precision set by the spread.
- A long sum of fractions with range options: bound it, split if needed.

:::key
Most wrong options in this topic are correct work on the wrong object: the neighbouring term, the other root, the per-period amount, the crude bound. Before you click, reread what is asked.
:::

## Cheat sheet {#gq8/cheat-sheet concepts="gq.arithmetic-sequences gq.arithmetic-series gq.geometric-sequences gq.geometric-series gq.steady-state gq.option-spread" source="Original notes"}

- Substitute in parentheses: $(-2)^2 = 4$.
- $f(g(x))$: $g$ first. $f(g(x)) \ne g(f(x))$ in general.
- Custom operations: no commutativity, associativity or distribution unless tested.
- Domain: denominators $\ne 0$, even roots $\ge 0$.
- Linear: slope from two points; $f(2x) = 2f(x)$ only if the intercept is 0.
- Quadratic: $f(p) = f(q)$ with $p \ne q$ means $\frac{p + q}{2} = -\frac{b}{2a}$.
- Arithmetic: $a_n = a_1 + (n - 1)d$; steps between terms = difference of positions.
- Count: $\frac{\text{last} - \text{first}}{\text{step}} + 1$. Multiples of $k$ up to $N$: $\lfloor N/k \rfloor$.
- Arithmetic sum: count $\times$ average of first and last. Odd count: count $\times$ middle term.
- $a_p + a_q = 2a_m$ when $p + q = 2m$.
- From a sum formula: $a_n = S_n - S_{n-1}$, $a_1 = S_1$.
- Geometric: $g_n = g_1 r^{n-1}$; middle term = geometric mean.
- Geometric sum: $g_1 \frac{r^n - 1}{r - 1}$; ratio 2: twice the last minus the first.
- Recursive: write terms with indices; period $p$ means use $n \bmod p$.
- Telescoping: split, track each family to its end.
- Steady state: $L = \frac{c}{1 - r}$; gap shrinks by $r$ each step.
- Estimation: options decide precision; factor out powers of ten; $\sqrt{a + b} \ne \sqrt{a} + \sqrt{b}$.
- $(1 + x)^n \approx 1 + nx + \binom{n}{2}x^2$.
- Bound sums by $n \times$ min and $n \times$ max; split if the bounds straddle options.
