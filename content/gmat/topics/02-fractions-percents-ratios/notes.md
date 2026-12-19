## What you must be able to do {#gq2/what-you-must-be-able-to-do concepts="gq.fdp-conversions gq.successive-percent gq.ratio-basics" source="Original notes"}

This topic is the arithmetic layer under most of Quant and Data Insights. You must move between fractions, decimals and percents without writing, chain percent changes as multipliers, find an original value from a final one, keep percent and percentage points apart, and handle part-to-part and part-to-whole ratios, combined ratios and changing ratios at speed.

Nothing here is new mathematics. The hard questions are built from one trap: the right arithmetic on the wrong base. The work is to name the base of every percent before you touch a number.

:::key
Every percent is a multiplier on a named base. Up 20% is $\times 1.2$, down 20% is $\times 0.8$, and changes in a row multiply. Say what the base is (before, whom, which price) and the trap options stop working.
:::

GMAT Ninja lessons for this topic: [Arithmetic](https://www.youtube.com/watch?v=DfoK59HOI2s); [Ratios](https://www.youtube.com/watch?v=Y7GOAuc9Kp8); [Percentages](https://www.youtube.com/watch?v=3ikJ9r6j1uI). Estimated study time: 4 hours, about half of it on the questions and exercises.

## Conversions and benchmarks {#gq2/conversions-and-benchmarks concepts="gq.fdp-conversions gq.decimal-place-value gq.repeating-decimals" source="Original notes"}

Know these cold, in both directions:

- Eighths: $12.5\%$, $37.5\%$, $62.5\%$, $87.5\%$.
- Sixths and thirds: $16\frac23\%$, $33\frac13\%$, $66\frac23\%$, $83\frac13\%$.
- $\frac17 \approx 14.29\%$, $\frac19 \approx 11.1\%$, $\frac{1}{11} \approx 9.09\%$, $\frac{1}{12} \approx 8.33\%$, $\frac{1}{16} = 6.25\%$.

Build the rest from unit fractions: $\frac37 \approx 3 \times 14.29 = 42.9\%$.

For decimal arithmetic, write each number as digits times a power of ten and work with the integers. $\frac{0.003 \times 0.02}{0.0006} = \frac{6 \times 10^{-5}}{6 \times 10^{-4}} = 0.1$.

A repeating block of $k$ digits sits over $k$ nines: $0.\overline{36} = \frac{36}{99} = \frac{4}{11}$. If the repeat starts later, take all digits through the first block minus the non-repeating digits, over nines then zeros: $0.2\overline{45} = \frac{245 - 2}{990} = \frac{27}{110}$.

:::pitfall
Decimal options differ by a power of ten, and repeating-decimal options differ by 99 versus 90 versus 100 in the denominator. Estimate the size first, then count the repeating digits.
:::

::practice{id="gq2.q22"}

## Comparing and estimating fractions {#gq2/comparing-and-estimating-fractions concepts="gq.comparing-fractions gq.fraction-behaviour" source="Original notes"}

For two positive fractions, $\frac{a}{b} > \frac{c}{d}$ exactly when $ad > bc$. For five options, do not convert all of them: find a benchmark that separates most of them ($\frac12$, $\frac34$, 1), then cross-multiply only the close pair.

When all options sit just below 1, compare what each misses. The smallest gap is the largest fraction.

:::example{title="Five fractions near 0.74"}
$\frac{17}{23}, \frac{19}{26}, \frac{23}{31}, \frac{29}{39}, \frac{31}{42}$ miss $\frac{6}{23}, \frac{7}{26}, \frac{8}{31}, \frac{10}{39}, \frac{11}{42}$. Roughly a quarter each; $\frac{10}{39}$ and $\frac{8}{31}$ are the smallest. Cross-multiply: $23 \times 39 = 897 < 899 = 29 \times 31$, so $\frac{29}{39}$ is the greatest.
:::

How a fraction moves: adding the same positive amount to both terms pulls it toward 1, from either side. Multiplying both terms leaves it unchanged. Squaring a fraction between 0 and 1 shrinks it.

:::pitfall
Larger terms do not mean a larger fraction. $\frac{31}{42}$ has the biggest numbers in the list above and is not the biggest value.
:::

::practice{id="gq2.q30"}

## Fractions of what remains {#gq2/fractions-of-what-remains concepts="gq.fraction-of-remainder gq.smart-numbers" source="Original notes"}

When each step takes a fraction of what is left, multiply what each step leaves. Take $\frac25$, then $\frac13$ of the rest, then $\frac14$ of the rest: $\frac35 \times \frac23 \times \frac34 = \frac{3}{10}$ remains. Never subtract the fractions from 1.

To work backwards, divide by the same product: 60 left means $60 / \frac{3}{10} = 200$ at the start.

:::example{title="Partners"}
Ana takes $\frac14$, Bruno $\frac25$ of the rest, Carmen the rest. With a profit of 20 units: Ana 5, Bruno $\frac25 \times 15 = 6$, Carmen 9. Every share is now a plain number of twentieths, and any condition such as "Carmen gets 2,700 more than Ana" fixes one twentieth.
:::

:::pitfall
Wrong options are the intermediate amounts: the share spent instead of the share left, the amount before the last stage, one partner's share instead of the total. Reread the question before you click.
:::

## Percents as multipliers {#gq2/percents-as-multipliers concepts="gq.percent-of gq.percent-more-less gq.smart-numbers" source="Original notes"}

$p\%$ of $x$ is $\frac{p}{100}x$, and a percent of a percent multiplies: 40% of 25% is 10%. You may swap: $p\%$ of $x$ equals $x\%$ of $p$, so 18% of 50 is 9.

"$A$ is $p\%$ more than $B$" uses $B$ as the base. The reverse uses $A$, so the percent changes:

- $p\%$ more reverses to $\frac{100p}{100 + p}\%$ less: 25% more is 20% less; 50% more is $33\frac13\%$ less; 100% more is 50% less.
- $p\%$ less reverses to $\frac{100p}{100 - p}\%$ more: 20% less is 25% more.

:::example{title="Smart number 100"}
Ana earns 60% more than Ben, Carla 20% less than Ana. Ben 100, Ana 160, Carla 128. Carla earns 28% more than Ben. No algebra and no base confusion.
:::

:::pitfall
"128% of" and "28% more than" are the same statement. Options at 128% or 80% are the ratio dressed up as the change.
:::

## Percent change, successive changes and the original value {#gq2/percent-change-and-successive-changes concepts="gq.percent-change gq.successive-percent gq.reverse-percent gq.compound-growth" source="Original notes"}

Percent change is change over the original. From 80 to 92 is $\frac{12}{80} = 15\%$; from 92 back to 80 is $\frac{12}{92} \approx 13\%$.

Successive changes multiply, in any order. Two changes $a$ and $b$ combine to $a + b + ab$. Up $r$ and down $r$ always leave $1 - r^2$: up 30% then down 30% is $0.91$, a 9% loss.

To find the original, divide by the multiplier. After a 20% discount to 96, the original is $96 / 0.8 = 120$, not $96 \times 1.2$.

:::example{title="Undo two changes"}
Raised 25%, then cut 10%, ending at 54. The net multiplier is $1.25 \times 0.9 = 1.125$, so the start was $54 / 1.125 = 48$. Check forward: $48 \to 60 \to 54$.
:::

A constant rate equal to several changes is a geometric mean: up 10% then 20% is $1.32$, and $(1 + r)^2 = 1.32$ gives $r \approx 14.9\%$, just below the simple average of 15%. Bracket it: $1.15^2 = 1.3225$.

:::pitfall
Three traps in one family: adding the percents, using the new value as the base, and applying the percent to the final value to undo it. Each produces an option on every hard percent question.
:::

::practice{id="gq2.q26"}

## Percentage points, profit and discounts {#gq2/percentage-points-profit-and-discounts concepts="gq.percentage-points gq.profit-markup-discount gq.inverse-proportion" source="Original notes"}

A move from 4% to 5% is 1 percentage point and a 25% increase. When a rate and its base both change, work in counts: count = rate times base, so multiply the two multipliers. Unemployment from 8% to 6% ($\times 0.75$) while the labour force grows 10% ($\times 1.1$) gives $0.825$: 17.5% fewer unemployed.

A share is count over total. It rises only if the count grows faster than the total, which is why "the number rose 10%" never settles whether the share rose.

Markups and profit are percents of cost unless stated; discounts are percents of the marked price; commissions are often percents of the sale price. Set cost to 100 and chain: mark up 40%, cut 20%, pay 5% of the sale price: $140 \to 112$, commission $5.60$, profit $6.40$, so 6.4% of cost.

When a product must stay fixed (revenue = price times quantity), offsetting multipliers are reciprocals: price $\times 0.75$ needs quantity $\times \frac43$, up $33\frac13\%$.

:::pitfall
Adding 25% to 6 percentage points, or subtracting a 5% commission from a 12% profit, mixes bases. Convert everything to multiples of one base before combining.
:::

::practice{id="gq2.q29"}

## Ratios: parts, multiplier and chains {#gq2/ratios-parts-and-chains concepts="gq.ratio-basics gq.combining-ratios" source="Original notes"}

A ratio $a : b$ means the counts are $ak$ and $bk$. Part-to-whole is part over the sum of the parts: red to blue 3 : 5 makes red $\frac38$ of the bag, not $\frac35$.

To chain ratios through a shared term, scale both so the shared term matches, usually to its LCM. $a : b = 3 : 4$ and $b : c = 6 : 5$ become $9 : 12$ and $12 : 10$, so $a : b : c = 9 : 12 : 10$. For one pair only, multiply: $\frac{a}{c} = \frac{a}{b} \cdot \frac{b}{c}$.

Nested ratios multiply as fractions of their own wholes: 7 : 2 passed to failed and 3 : 4 distinctions to ordinary passes give $\frac79 \times \frac37 = \frac13$ of all students with a distinction.

:::example{title="Integer check"}
Counts must be whole. If a ratio of 3 : 5 sits on 48 marbles, $k = 6$. An option of 28.8 marbles is dead on sight.
:::

:::pitfall
Joining $3 : 4$ and $6 : 5$ into $3 : 4 : 5$ ignores that 4 and 6 are the same quantity in different units. Always match the shared term first.
:::

## Changing ratios and weighted averages {#gq2/changing-ratios-and-weighted-averages concepts="gq.changing-ratios gq.weighted-percent" source="Original notes"}

When counts change, write the originals as $ak$ and $bk$, apply the changes, and solve the new ratio for $k$. Red to green 4 : 7, remove 9 red, add 3 green, new ratio 1 : 3: $3(4k - 9) = 7k + 3$, so $k = 6$.

Shortcuts:

- If one quantity does not change, keep its parts fixed. Boys 5 : 3 girls, 8 girls join, 5 : 4: girls gained one part, so a part is 8.
- If the same amount is added to both, the difference does not change. 3 : 5 becoming 2 : 3: the gap is 2 parts before and 1 part after.

Combining groups gives a weighted average of their percents, closer to the larger group. The sizes are in the inverse ratio of the distances: 52% from groups at 70% and 40% sits 18 and 12 points away, so the sizes are $12 : 18 = 2 : 3$.

:::example{title="Profit and loss mix"}
200 items, some at 30% profit and the rest at 10% loss, 12% overall. Distances: 18 to the profit rate, 22 to the loss rate. Profit items to loss items $= 22 : 18$, so 110 at a profit.
:::

:::pitfall
The simple average and the swapped weights are always among the options. The combined value lies nearer the bigger group; check that before you choose.
:::

::practice{id="gq2.q37"}

## Ratios in Data Sufficiency {#gq2/ratios-in-data-sufficiency concepts="gq.ratio-vs-absolute gq.smart-numbers" source="Original notes"}

A ratio fixes proportions, never sizes. Before reading the statements, ask what the question wants:

- A ratio, fraction or percent: ratio information can be sufficient alone. A count adds nothing.
- A count: you need the ratio and one actual number (a count, a total or a difference), or the count directly.
- "Did the share rise": compare the growth of the part with the growth of the whole.

:::example
"What percent are women? (2) Women are 25% of men." $w = 0.25m$ gives 20% for every $m$. Sufficient alone. Choosing "both together" here is the classic ratio trap.
:::

Smart numbers are legal only for one free quantity. If the stem fixes a value, use it; derive every linked value from the one you pick.

::practice{id="gq2.q31"}

## Recognise it in 5 seconds {#gq2/recognise-it-in-5-seconds concepts="gq.successive-percent gq.ratio-basics gq.percentage-points" source="Original notes"}

- "Percent change", "increase from ... to": change over the before value.
- Two or more changes in a row: multiply multipliers. "Original price" or "before": divide the final by the multiplier.
- "Percent more than $B$" or "less than $A$": the base follows "than".
- Two rates, or "percentage points": convert to counts if a base also changes.
- "Of what remains", "of the rest": multiply what each step leaves.
- Two ratios sharing a letter: match the shared term.
- "After $x$ are added", "the ratio becomes": $ak$, $bk$, apply changes, solve for $k$.
- Two groups and a combined percent: weighted average, distances in inverse ratio.
- Only percents or ratios in the stem, no values: pick 100 or the LCM.
- DS asking for a ratio or percent: a ratio statement may be enough on its own.

:::key
Before you compute, name the base and name the quantity asked for. Almost every wrong option is a correct calculation with the wrong base or a correct intermediate value.
:::

## Cheat sheet {#gq2/cheat-sheet concepts="gq.fdp-conversions gq.successive-percent gq.reverse-percent gq.combining-ratios gq.weighted-percent" source="Original notes"}

- $\frac18 = 12.5\%$, $\frac16 = 16\frac23\%$, $\frac17 \approx 14.29\%$, $\frac19 \approx 11.1\%$, $\frac{1}{11} \approx 9.09\%$, $\frac{1}{12} \approx 8.33\%$.
- Repeating block of $k$ digits: over $k$ nines. Delayed repeat: nines then zeros.
- $\frac{a}{b} > \frac{c}{d}$ iff $ad > bc$ (positive terms). Near 1: compare gaps.
- Same amount added to both terms: fraction moves toward 1.
- Fractions of the rest: multiply what remains.
- $p\%$ of $q\%$ of $x$: multiply. $p\%$ of $x = x\%$ of $p$.
- Percent change = (new $-$ old) / old.
- Successive: $(1 + a)(1 + b) = 1 + a + b + ab$. Up $r$, down $r$: $1 - r^2$.
- Original = final / multiplier. Never apply the percent to the final.
- $p\%$ more reverses to $\frac{100p}{100 + p}\%$ less. Pairs: 25/20, 50/$33\frac13$, 100/50.
- Points = difference of rates. Percent = difference over old rate.
- Count = rate $\times$ base; share rises iff part grows faster than total.
- Profit on cost; discount on marked price; set cost to 100.
- Fixed product: offsetting multipliers are reciprocals.
- Ratio $a : b$: counts $ak$, $bk$; part-to-whole $\frac{a}{a + b}$.
- Chain ratios through the LCM of the shared term.
- Weighted average: nearer the bigger group; sizes in inverse ratio of distances.
- Constant rate: $(1 + r)^n$ = product of multipliers; slightly below the simple average.
- DS: ratio questions need ratios; count questions need one real number.
