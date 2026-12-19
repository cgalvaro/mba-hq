## What you must be able to do {#gd1/what-you-must-be-able-to-do concepts="gd.answer-choices gd.sufficiency" source="Original notes"}

Data Sufficiency asks whether the information is enough to answer a question, not what the answer is. On the current exam it lives in the Data Insights section, about a quarter of its 20 questions (an estimate), and it covers both mathematics and business scenarios. The on-screen calculator is available, but DS rarely needs it.

Strong-quant candidates lose DS points in three ways: they solve instead of deciding, they carry information from one statement into the other, and they assume constraints that are not there. This topic trains the opposite habits: rephrase, judge each statement alone, and break statements with awkward cases.

:::key
Decide, do not solve. The moment you know there is exactly one answer, stop.
:::

GMAT Ninja lessons for this topic: [How to Approach GMAT Data Insights](https://www.youtube.com/watch?v=aojSKyvjVHs); [How to Approach Data Sufficiency](https://www.youtube.com/watch?v=YPb38wBdhJM); [Don't Forget to Wash Your Brain on Data Sufficiency](https://www.youtube.com/watch?v=ub9Ebot7pBE); [Don't Get Intimidated by Data Insights](https://www.youtube.com/watch?v=aMGy-kDNo78). Estimated study time: 10 hours, about half of it on the questions and exercises.

## The five answer choices {#gd1/the-five-answer-choices concepts="gd.answer-choices gd.ad-bce-grid" source="Original notes"}

Every DS question uses these choices, in this order:

- (A) Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.
- (B) Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.
- (C) BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.
- (D) EACH statement ALONE is sufficient.
- (E) Statements (1) and (2) TOGETHER are NOT sufficient.

The AD / BCE grid turns this into two decisions. If (1) is sufficient, the answer is A or D, and (2) decides which. If (1) is not, the answer is B, C or E: (2) sufficient gives B; otherwise combine for C or E.

:::example{title="Reading the grid"}
(1) sufficient, (2) not: A. Both sufficient: D. (1) not, (2) sufficient: B. Neither alone, together yes: C. Neither alone, together no: E.
:::

:::pitfall
Combine only when both statements fail alone. Answering (C) because the statements fit together neatly is the most common DS error.
:::

## What sufficient means {#gd1/what-sufficient-means concepts="gd.sufficiency gd.value-vs-yes-no" source="Original notes"}

Information is sufficient when it allows exactly one answer to the question asked.

- **Value question** ("What is $x$?"): one value. $x^2 = 25$ is not enough; $3x + 2 = 17$ is.
- **Yes/no question** ("Is $x > 0$?"): always yes or always no. The underlying values can stay unknown: $x^3 > 0$ answers yes for every possible $x$.

:::key
A definite "no" is sufficient. "Is the final price higher?" with "the price rose and fell by the same percent" gives always no, so the statement is sufficient.
:::

:::example{title="Same statement, two questions"}
Statement: $x^2 = 16$. "What is $x$?" Not sufficient (4 or $-4$). "Is $|x| = 4$?" Sufficient, always yes.
:::

## Rephrase before you read the statements {#gd1/rephrase-before-you-read-the-statements concepts="gd.rephrase gd.combined-expressions" source="Original notes"}

Most hard DS questions become easy once the question is simplified:

- "Is $xy > 0$?" becomes "are $x$ and $y$ nonzero with the same sign?"
- "Is $x^2 > x$?" becomes "is $x < 0$ or $x > 1$?"
- "Is $\tfrac1x > x$?" becomes "is $x < -1$ or $0 < x < 1$?"
- "What is the remainder of $x$ on 6?" becomes "what are the remainders on 2 and 3?"
- "What is $\tfrac{3x + 2y}{y}$?" becomes "what is $\tfrac{x}{y}$?"

When the question asks for an expression ($x + y$, a ratio, a mean), a statement can be sufficient even though the separate variables remain unknown. $3a + 3b = 21$ answers "what is $a + b$?" at once.

:::example
"What fraction of employees are engineers?" (1) 3 engineers for every 5 others. That is $\tfrac38$: sufficient, though the headcount is unknown.
:::

## Judge each statement alone {#gd1/judge-each-statement-alone concepts="gd.independence gd.c-trap" source="Original notes"}

When you judge statement (2), forget statement (1) entirely. GMAT Ninja calls this washing your brain. The information meets only in the combined step.

:::pitfall
(1) $x > 0$. (2) $x^2 = 9$. Many candidates mark (2) sufficient because they still "know" $x$ is positive. Alone, (2) allows $-3$.
:::

The stem counts in every step. Pumps that together take 4 hours plus "Q alone takes 12 hours" fixes P's time; so does "P is twice as fast as Q". Each statement adds one relation to the stem's one equation, so each is sufficient: (D), not (C).

::practice{id="gd1.q19"}

## Testing cases {#gd1/testing-cases concepts="gd.test-cases gd.yes-no-strategy gd.hidden-constraints" source="Original notes"}

To prove a statement is not sufficient, find two cases that satisfy the stem and the statement but give different answers. To trust that it is sufficient, try hard to break it, then find the reason it holds.

Test in this order: a simple positive integer, 0, a negative, a fraction between 0 and 1, equal values, the boundary. Every case must obey the stem: integers if it says integers, positive if it says positive.

:::example{title="A yes/no question with two cases"}
"Is $x^2 > x$?" with $x > \tfrac12$.
$x = 2$: yes. $x = \tfrac34$: $\tfrac{9}{16} < \tfrac34$, no. Two cases, different answers: not sufficient.
:::

:::pitfall
Two traps pull in opposite directions. Inventing a constraint ("$z$ is surely rational", "everyone uses at least one facility") makes weak statements look sufficient. Ignoring a real one (positive integers, $x > y$) makes strong statements look weak. Read the stem word by word.
:::

## Equations, unknowns and the E trap {#gd1/equations-unknowns-and-the-e-trap concepts="gd.equations-count gd.e-trap" source="Original notes"}

Two distinct linear equations in two unknowns usually give one solution. Check before you count:

- One equation can be a multiple of the other: $4n + 2p = 10$ and $2n + p = 5$ are the same.
- Nonlinear equations split: $x^2 = 25$ gives two roots, $xy = 0$ gives two families.
- With integer constraints, one equation can be enough: $x^2 - y^2 = 13$ with positive integers forces $x = 7$, $y = 6$.

:::example{title="Overlapping sets"}
100 employees, 60 use the gym, 70 the canteen. Both $= 130 - (\text{at least one})$, and "at least one" can be 70 to 100. Without the number who use neither, the overlap is anything from 30 to 60: (E).
:::

## Number properties, inequalities and statistics in DS {#gd1/number-properties-inequalities-and-statistics-in-ds concepts="gd.number-properties-ds gd.inequalities-ds gd.statistics-ds" source="Original notes"}

**Number properties**: list the numbers each statement allows. "$n^2$ leaves 4 on 5" allows $n \equiv 2$ or 3; "$2n$ leaves 1 on 5" allows only 3. Turn divisibility into prime factors: $72 \mid n^2$ means $12 \mid n$.

**Inequalities**: draw the regions on a number line. $x^3 < x$ is $x < -1$ or $0 < x < 1$; $x^3 < x^2$ is $x < 1$, $x \ne 0$. Their overlap still holds both signs, so "is $x < 0$?" is (E). Squares compare sizes: $x^2 > y^2$ means $|x| > |y|$.

**Statistics**: a median needs only the order; a mean needs the sum and the count; standard deviation is zero exactly when all values are equal. A value added at the mean lowers the standard deviation; a value far outside the range raises it.

:::example
Median of $x$, 3, 7, 9, 12: $x > 9$ gives 9 and $x < 7$ gives 7. Each statement alone fixes the median: (D).
:::

## Business and word-problem DS {#gd1/business-and-word-problem-ds concepts="gd.word-ds gd.e-trap" source="Original notes"}

Data Insights adds DS questions about revenue, costs, prices, surveys and rates. Translate to variables, count the independent relations, and watch for signs and missing categories.

:::example{title="Revenue and costs both up 10 percent"}
Profit becomes $1.1R - 1.1C = 1.1(R - C)$. Up if the company made a profit, down if it made a loss. Without the sign: (E). If instead revenue rose and costs fell, profit rises whatever its sign: (C).
:::

:::pitfall
Average speed over a round trip is not the average of the two speeds. 40 and 60 give $\tfrac{2}{1/40 + 1/60} = 48$.
:::

## Recognise it in 5 seconds {#gd1/recognise-it-in-5-seconds concepts="gd.rephrase gd.c-trap gd.e-trap gd.hidden-constraints" source="Original notes"}

- Two statements that look like a pair of equations: suspect the C trap; check each alone, and check that they are not the same equation.
- A square, an absolute value or a product equal to zero: expect two cases.
- "Integer", "positive", "$x > y$" in the stem: a hidden constraint may make one equation enough.
- Overlapping groups with no "neither" number: expect (E).
- Revenue and costs moving together, or percent changes: check the sign of profit and the base.
- A yes/no question about an inequality: rephrase to regions, then compare.
- A ratio or expression asked for: you may not need the separate values.

:::key
Finish every DS question with the consistency check: the two statements are always true together. If your reading makes them contradict, you made an error.
:::

## Cheat sheet {#gd1/cheat-sheet concepts="gd.answer-choices gd.ad-bce-grid gd.sufficiency gd.independence gd.test-cases" source="Original notes"}

- A: (1) only. B: (2) only. C: together only. D: each. E: not even together.
- (1) sufficient: A or D. (1) not: B, C or E.
- Sufficient means one answer: one value, or always yes, or always no.
- Rephrase first; expression questions may not need each variable.
- Judge (2) with (1) forgotten. The stem counts in every step.
- Not sufficient: two legal cases, two answers. Test 0, negatives, fractions, equal values, boundaries.
- Do not invent constraints; do not ignore real ones.
- Same equation twice is one equation. Squares and products give two cases.
- Overlapping sets need the "neither" count.
- Profit from revenue and costs: watch the sign.
- The statements never contradict each other.
