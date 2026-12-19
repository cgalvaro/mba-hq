## What you must be able to do {#gq3/what-you-must-be-able-to-do concepts="gq.linear-systems gq.backsolving" source="Original notes"}

Algebra on the GMAT is short manipulations under time pressure. You must solve linear systems and quadratics in under a minute, find a requested expression such as $x + y$ without solving for each variable, handle inequalities and absolute values on the number line, and spot the forbidden value or the missing case before it costs you a question.

You know the mathematics. The hard items are built from traps: a root lost by dividing by $x$, an extraneous root kept after squaring, a sign not flipped, an endpoint counted, a product range read from the wrong corners.

:::key
Before you manipulate, ask two questions. What exactly is asked (a value, an expression, a count, a range)? Which values are forbidden or still possible (zero, negatives, denominators, square roots)?
:::

GMAT Ninja lessons for this topic: [Linear Algebra](https://www.youtube.com/watch?v=TqaVOzwUQGk); [Quadratics](https://www.youtube.com/watch?v=cmpDVLHzT3w); [Inequalities & Absolute Values](https://www.youtube.com/watch?v=RWJC_cV4Mlw). Estimated study time: 5 hours, about half of it on the questions and exercises.

## Linear equations and systems {#gq3/linear-equations-and-systems concepts="gq.linear-equations gq.linear-systems gq.system-solution-count gq.integer-linear-solutions" source="Original notes"}

One equation: clear fractions, expand, collect, divide. Two equations: eliminate. Scale the equations so one variable cancels, and pick the variable with the smaller common multiple of coefficients.

Two linear equations do not always fix two unknowns. For $a_1x + b_1y = c_1$ and $a_2x + b_2y = c_2$:

- $a_1b_2 - a_2b_1 \ne 0$: exactly one solution.
- Left sides proportional and constants in the same ratio: the same line, infinitely many solutions.
- Left sides proportional, constants not: parallel lines, no solution.

:::example{title="Same line or parallel?"}
$kx + 4y = 8$ and $x + ky = 4$. The determinant $k^2 - 4$ is zero at $k = \pm 2$. For $k = 2$ both equations are $x + 2y = 4$: infinitely many. For $k = -2$ they become $x - 2y = -4$ and $x - 2y = 4$: none.
:::

When the unknowns must be positive integers, one equation can have a short list of solutions. Find one by divisibility, then step: in $3x + 5y = 62$, $x$ falls by 5 while $y$ rises by 3.

:::pitfall
A zero determinant only says "not exactly one solution". Always check the constants before choosing between none and infinitely many.
:::

::practice{id="gq3.q28"}

## Find the expression, not the variables {#gq3/expressions-without-solving concepts="gq.linear-systems gq.special-products gd.combined-expressions" source="Original notes"}

When the question asks for $x + y$, $x^2 + y^2$ or a combination like $4x + 11y - 7z$, look for a direct route before solving.

- Symmetric coefficients ($3x + 2y$ and $2x + 3y$): add and subtract the equations.
- Three unknowns, two equations: find $m, n$ with $m \cdot \text{eq}_1 + n \cdot \text{eq}_2 = \text{target}$. Solve for $m$ and $n$ from two coefficients and check the third.
- Squares: $x^2 + y^2 = (x - y)^2 + 2xy$; $a^2 - b^2 = (a + b)(a - b)$.

:::example{title="Two equations, three unknowns"}
$2x + 3y - z = 9$ and $x - y + 2z = 1$. Target $4x + 11y - 7z$. From $x$: $2m + n = 4$; from $y$: $3m - n = 11$. So $m = 3$, $n = -2$, and $z$ checks: $-3 - 4 = -7$. Value $27 - 2 = 25$.
:::

:::pitfall
"It cannot be determined" is tempting whenever unknowns outnumber equations. Test whether the target is a combination of the equations first.
:::

## Quadratics {#gq3/quadratics concepts="gq.zero-product-property gq.factoring-quadratics gq.special-products gq.discriminant gq.vieta gq.quadratic-form-substitution" source="Original notes"}

Move everything to one side, factor, set each factor to zero. Never divide by a variable that can be zero: $x^2 = 5x$ has the root 0 as well as 5.

For $ax^2 + bx + c = 0$:

$$r + s = -\frac{b}{a}, \qquad rs = \frac{c}{a}, \qquad D = b^2 - 4ac$$

Vieta gives symmetric expressions without the roots: $r^2 + s^2 = (r + s)^2 - 2rs$. The discriminant counts real roots: two, one or none as $D$ is positive, zero or negative.

:::example{title="Roots without solving"}
$2x^2 - 10x + 7 = 0$: $r + s = 5$, $rs = \tfrac72$, so $r^2 + s^2 = 25 - 7 = 18$. Using $rs = 7$ (forgetting $a$) gives the trap answer 11.
:::

Quadratics in disguise: substitute. $x^4 - 13x^2 + 36 = 0$ is a quadratic in $u = x^2$. $x^2 - 5xy + 6y^2 = 0$ is a quadratic in $t = \tfrac{x}{y}$ after dividing by $y^2$. Then go back and collect every value: $x^2 = 4$ gives $\pm 2$.

:::pitfall
The root has the opposite sign to the number in the factor: $(x + 3) = 0$ gives $-3$. Trap answers on easy questions are built exactly on that flip.
:::

::practice{id="gq3.q14"}

## Extraneous roots and forbidden values {#gq3/extraneous-roots concepts="gq.extraneous-roots gq.sqrt-of-square" source="Original notes"}

Squaring both sides and multiplying by an expression in $x$ can add roots. Two habits remove the risk:

- Write the forbidden values first: zero denominators, and for $\sqrt{A} = B$ the condition $B \ge 0$.
- Check each candidate in the original equation.

$\sqrt{u^2} = |u|$, never just $u$. If $x < -2$, then $\sqrt{(x + 2)^2} = -x - 2$.

:::example{title="Nothing survives"}
$\tfrac{1}{x - 2} + \tfrac{1}{x + 2} = \tfrac{4}{x^2 - 4}$. Forbidden: $x = \pm 2$. Clearing denominators gives $2x = 4$, $x = 2$, which is forbidden. No solution.
:::

## Inequalities {#gq3/inequalities concepts="gq.linear-inequalities gq.compound-inequalities gq.quadratic-inequalities gq.rational-inequalities" source="Original notes"}

Solve like an equation, but flip the sign when you multiply or divide by a negative number. Never multiply by an expression whose sign you do not know.

- Chains: apply each operation to all three parts. $3 < 2x - 5 \le 11$ becomes $4 < x \le 8$.
- Quadratic: factor, mark the roots, read the sign. Upward parabola: negative between the roots, positive outside.
- Fraction: bring everything to one side, $\tfrac{x}{x - 1} > 2 \iff \tfrac{2 - x}{x - 1} > 0$, then a sign chart. Denominator zeros are always excluded, even with $\le$.
- $x^2 < 9$ means $-3 < x < 3$, not $x < 3$.

:::example{title="The tempting multiplication"}
$\tfrac{x - 2}{x + 3} \le 0$. Multiplying by $x + 3$ gives $x \le 2$, but $x = -4$ makes the fraction $6$. Sign chart: critical points $-3$ (excluded) and $2$ (included); the answer is $-3 < x \le 2$.
:::

:::pitfall
Integer counts depend on strictness. Plug each endpoint into the original inequality before counting it.
:::

::practice{id="gq3.q34"}

## Ranges and extreme values {#gq3/ranges-and-extremes concepts="gq.inequality-extremes gq.compound-inequalities" source="Original notes"}

Given ranges for $x$ and $y$:

- $x + y$: add the matching ends.
- $x - y$: max is $x_{\max} - y_{\min}$, min is $x_{\min} - y_{\max}$. Never subtract inequalities term by term.
- $xy$: compute all four corner products. Two negatives can give the maximum.
- $x^2$: if the range contains 0, the minimum is 0, not an endpoint squared.
- Strict inequalities: the extremes are limits that cannot be reached.

:::example{title="Corners"}
$-5 \le a \le 2$, $-3 \le b \le 4$. Corners: $15, -20, -6, 8$. So $-20 \le ab \le 15$. Taking "largest times largest" gives 8, a trap.
:::

## Absolute value {#gq3/absolute-value concepts="gq.absolute-value gq.absolute-value-inequalities gq.piecewise-absolute gq.abs-triangle-inequality" source="Original notes"}

Read $|x - a|$ as the distance from $x$ to $a$, and $|x + a|$ as the distance to $-a$.

- $|x - a| = d$: $x = a \pm d$. The two solutions sum to $2a$.
- $|x - a| < r$: $a - r < x < a + r$. $|x - a| > r$: outside.
- Any interval $p < x < q$ is $|x - \tfrac{p + q}{2}| < \tfrac{q - p}{2}$.
- $|A| = |B|$: $A = B$ or $A = -B$. $|A| = B$: also require $B \ge 0$.
- $|x - a| > |x - b|$: $x$ is closer to $b$, so the boundary is the midpoint, which itself fails a strict inequality.
- $|x - a| + |x - b|$ is at least $|a - b|$, with equality for every $x$ between $a$ and $b$.
- $|a + b| = |a| + |b| \iff ab \ge 0$; $|a - b| = |a| + |b| \iff ab \le 0$.

:::example{title="A whole interval of solutions"}
$|x + 3| + |x - 5| = 8$. The points $-3$ and $5$ are 8 apart, so every $x$ from $-3$ to $5$ works: nine integers. Solving only the outer cases finds just the two endpoints.
:::

:::pitfall
When cases are unavoidable, solve every piece, including the middle one. If the $x$ terms cancel there, the result is either true for the whole piece or for none of it.
:::

::practice{id="gq3.q26"}

## Recognise it in 5 seconds {#gq3/recognise-it-in-5-seconds concepts="gq.backsolving gq.extraneous-roots gq.absolute-value" source="Original notes"}

- "What is $x + y$" (or any combination): add, subtract or combine the equations before solving.
- "Infinitely many / no solution": ratios of coefficients, then the constants.
- "Positive integers" with one linear equation: list solutions by divisibility and stepping.
- $x^2 = kx$, $x^3 = 4x$: factor; a root 0 is hiding.
- Square root or variable in a denominator: write the forbidden values, check every root.
- Sum, product or $r^2 + s^2$ of roots: Vieta, mind $a$.
- "For every $x$" or "exactly one solution" on a quadratic: discriminant or complete the square.
- Range of $x - y$, $xy$, $x^2$: matching ends, four corners, check 0.
- $|x - a|$ anywhere: think distance on the number line first.
- Options that are ranges: test one or two values in the original and eliminate.

:::key
Most hard algebra traps are a lost case or an extra case. After solving, ask what you divided by, what you squared, and which endpoint you included.
:::

## Cheat sheet {#gq3/cheat-sheet concepts="gq.special-products gq.vieta gq.discriminant gq.system-solution-count gq.absolute-value-inequalities gq.inequality-extremes" source="Original notes"}

- Linear system: unique iff $a_1b_2 - a_2b_1 \ne 0$. Otherwise same line (constants proportional) or parallel (not).
- Target combination: $m \cdot \text{eq}_1 + n \cdot \text{eq}_2$; check every coefficient.
- Integer solutions of $ax + by = c$: one solution, then step by $\tfrac{b}{g}$ and $\tfrac{a}{g}$.
- $(a \pm b)^2 = a^2 \pm 2ab + b^2$; $a^2 - b^2 = (a + b)(a - b)$; $x^2 + \tfrac{1}{x^2} = (x + \tfrac1x)^2 - 2$.
- Roots: $r + s = -\tfrac{b}{a}$, $rs = \tfrac{c}{a}$, $D = b^2 - 4ac$.
- Double root of $x^2 + bx + k$: $k = (b/2)^2$. Always positive: $D < 0$.
- Never divide by a variable that can be 0. Never multiply an inequality by an expression of unknown sign.
- Negative multiplier: flip the inequality.
- $\sqrt{u^2} = |u|$. $\sqrt{A} = B$ needs $B \ge 0$.
- Write forbidden values before clearing denominators.
- $x^2 < k$: $|x| < \sqrt{k}$. Upward parabola negative between roots.
- Ranges: $x - y$ uses opposite ends; $xy$ needs four corners; $x^2$ has minimum 0 if 0 is in range.
- $|x - a| < r$: $(a - r, a + r)$. Interval $(p, q)$: centre $\tfrac{p + q}{2}$, radius $\tfrac{q - p}{2}$.
- $|x - a| + |x - b| = |a - b|$ for all $x$ between $a$ and $b$.
- $|a - b| = |a| + |b| \iff ab \le 0$.
