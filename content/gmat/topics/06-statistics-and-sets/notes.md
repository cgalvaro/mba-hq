## What you must be able to do {#gq6/what-you-must-be-able-to-do concepts="gq.mean-sum-count gq.standard-deviation gq.two-set-overlap" source="Original notes"}

Statistics questions test concepts, not formulas. You must move between means and sums without thinking, find a median in a list you were not given sorted, say how the standard deviation moves without computing it, and count overlapping groups without double counting. On the hard end, the stem adds a case split (an unknown that can sit anywhere in the list), a construction (make one value as large as possible) or a statistic of a statistic (the median of a frequency table).

Overlapping sets are bookkeeping: one formula for two groups, one for three, and a matrix when the groups split everyone two ways.

:::key
Means live on sums. Medians live on order. Standard deviations live on gaps. Overlaps live on how many times each person is counted.
:::

GMAT Ninja lessons for this topic: [Overlapping Sets](https://www.youtube.com/watch?v=TRlVgm7RdmE); [Statistics Part I](https://www.youtube.com/watch?v=zp4axuvNEcU); [Statistics Part II](https://www.youtube.com/watch?v=RAVTJPmkGSA). Estimated study time: 4 hours, about half of it on the questions and exercises.

## Mean through the sum {#gq6/mean-through-the-sum concepts="gq.mean-sum-count gq.change-in-mean gq.mean-deviations" source="Original notes"}

Turn every mean into a sum the moment you read it: $\text{sum} = \text{mean} \times n$. Values added, removed or replaced are differences of sums.

- Added value $= \text{old mean} + (n + 1) \times \text{rise}$. The new value lifts itself and the $n$ old ones.
- Replacement: new $-$ old $= n \times \Delta\text{mean}$, with $n$ unchanged.
- Overlapping sub-lists (first three, last three) count the shared value twice: shared $= \text{sum}_1 + \text{sum}_2 - \text{total}$.
- Deviations from the mean add to zero. Pick a base near the middle and average the deviations to get a mean fast.

:::example{title="Unknown count"}
A list has mean 18. Adding 32 raises it to 20. The 32 is 14 above the old mean and lifts every value by 2, so there are $14 / 2 = 7$ values after the addition and 6 before.
:::

:::pitfall
A value equal to the mean leaves the mean unchanged. If the mean moved, the added or removed value is not the old mean or the new one, and the hard options always include both.
:::

::practice{id="gq6.q32"}

## Weighted mean {#gq6/weighted-mean concepts="gq.weighted-mean gq.double-set-matrix" source="Original notes"}

The combined mean of two groups is their means weighted by size. It lies between them, closer to the larger group. The see-saw gives sizes without algebra: $\frac{n_1}{n_2} = \frac{m_2 - m}{m - m_1}$. This is the mixture rule of gq5 applied to people.

- Percent weights (20% homework, 50% final) are sizes that add to 100.
- Rates in subgroups (40% of sales staff are remote) combine by the subgroup shares.
- Reversing the question (what share of the remote staff is in sales) needs counts, not rates. Build them per 100.

:::example{title="See-saw"}
Engineers average 47, analysts 37, the department 41. Distances 6 and 4, so engineers : analysts $= 4 : 6 = 2 : 3$. With 12 more analysts, one part is 12 and the department has 60 people.
:::

:::pitfall
The plain average of two group means is right only when the groups are the same size. Before computing, decide which side the answer must lean toward.
:::

::practice{id="gq6.q20"}

## Median, mode and range {#gq6/median-mode-range concepts="gq.median gq.mode gq.range gq.mean-vs-median gq.frequency-tables" source="Original notes"}

Median: sort, then take the middle value (odd count) or the mean of the two middle values (even count). Mode: the most frequent value; "the mode is 4" means 4 strictly beats every other value. Range: largest minus smallest.

- The median ignores the size of extreme values. Raising the maximum moves the mean, never the median.
- An unknown in a list can be the median or sit on either side. "Mean equals median" with one unknown has up to three cases; keep each root that falls in its own range.
- A frequency table: total count, median position, then walk the cumulative counts. Never take statistics of the frequency column.
- A new value changes the range only if it falls outside the old extremes.

:::example{title="Three cases"}
3, 6, 8, 11, $x$ with mean $=$ median. Median 6 gives $x = 2$; median $x$ gives $x = 7$; median 8 gives $x = 12$. All three are valid.
:::

:::pitfall
The middle of the list as printed is not the median. Sorting takes five seconds and is the whole question on the easy items.
:::

::practice{id="gq6.q26"}

## Evenly spaced sets {#gq6/evenly-spaced-sets concepts="gq.evenly-spaced-sets gq.median" source="Original notes"}

Consecutive integers, consecutive multiples and any list with a constant gap have mean $=$ median $= \frac{\text{first} + \text{last}}{2}$.

- Count $= \frac{\text{last} - \text{first}}{\text{gap}} + 1$. The $+1$ is the classic slip.
- Sum $=$ count × mean.
- A symmetric slice of an evenly spaced set (the five largest of nine) is evenly spaced too, with its own middle term as mean.

:::example{title="Sum of evens"}
Even integers from 24 to 86: count $\frac{62}{2} + 1 = 32$, mean 55, sum 1,760.
:::

## Building extreme lists {#gq6/building-extreme-lists concepts="gq.extreme-value-construction gq.mode gq.range" source="Original notes"}

To make one value as large as possible, make every other value as small as the conditions allow, and give the leftover sum to the target. To make it small, do the opposite.

1. Fix the sum from the mean.
2. Write sorted slots $a_1 \le \dots \le a_n$ and mark the median slot.
3. Fill the slots on the other side of the target with their minimum: 1 if positive integers, consecutive values if different, the median itself if repeats are allowed.
4. Check every condition on the final list.

:::example{title="Five different integers"}
Mean 12, median 13, different positive integers: 1, 2, 13, 14 and $60 - 30 = 30$. Greatest range 29.
:::

:::pitfall
A unique mode limits repeats of other values, but it does not forbid them. With three 4s, other values may appear twice, and that can free room for a larger median than an all-different list.
:::

::practice{id="gq6.q33"}

## Standard deviation {#gq6/standard-deviation concepts="gq.standard-deviation gq.sd-transformations gq.sd-comparison gq.z-score" source="Original notes"}

SD measures how far values typically sit from their mean: $\sigma = \sqrt{\frac{\sum (x_i - \bar{x})^2}{n}}$. It depends only on the gaps. You almost never compute it; you compare or track changes.

- Add a constant to every value: SD unchanged. Multiply by $k$: SD times $|k|$, variance times $k^2$.
- $y = ax + b$ keeps each value's distance in SDs, $z = \frac{x - \bar{x}}{\sigma}$, and flips its sign when $a < 0$.
- Compare sets by removing the shift and the common gap. 14, 18, ..., 30 and 101, ..., 105 are the same pattern at scales 4 and 1.
- A bigger range does not guarantee a bigger SD. Values pushed to both ends beat values clustered in the middle with one outlier.

:::example{title="Reflected and halved"}
Mean 50, SD 8, each $x$ replaced by $100 - \frac{x}{2}$. New mean 75, new SD 4. A value 1.5 SDs above the old mean ends 1.5 SDs below the new one.
:::

:::pitfall
SD is never negative and is 0 only when all values are equal. "Not all equal" in a stem is there to rule out the case SD $= 0$.
:::

::practice{id="gq6.q40"}

## Adding values and combining groups {#gq6/adding-values concepts="gq.sd-adding-values gq.variance" source="Original notes"}

Work with the sum of squared deviations, $S = n\sigma^2$, then divide by the new count.

- A value at the mean adds 0 to $S$ and 1 to the count: the SD falls.
- A pair $m \pm d$ keeps the mean and adds $2d^2$. It keeps the SD exactly when $d = \sigma$, lowers it when $d < \sigma$, raises it when $d > \sigma$.
- If the added values move the mean by $h$, the old values' $S$ grows by $nh^2$. Recompute around the new mean.
- Two groups: combined variance $=$ weighted mean of the group variances $+$ weighted variance of the group means about the overall mean.

:::example{title="Mean shifts by 1"}
10 numbers, mean 40, SD 6 ($S = 360$). Add 40 and 52: new mean 41. $S = 360 + 10 \times 1^2 + 1 + 121 = 492$, variance 41.
:::

:::pitfall
SDs never average like means. Combine squared deviations, divide, then take the root.
:::

::practice{id="gq6.q39"}

## Two overlapping sets {#gq6/two-overlapping-sets concepts="gq.two-set-overlap gq.double-set-matrix gq.overlap-bounds" source="Original notes"}

$$T = A + B - \text{both} + \text{neither}$$

- Write all four terms every time; "neither" is the term most often lost.
- "A only" $= A - \text{both}$.
- When everyone is split two ways (sales or not, remote or not), use a 2 by 2 matrix with totals. Any five filled cells fix the rest. Percents or fractions of a row go inside that row.
- Bounds: both $\le \min(A, B)$ and both $\ge \max(0, A + B - T)$.

:::example{title="Matrix"}
240 attendees, 90 first-timers of whom 30 are students, 150 others of whom 30 are students. Half of the 60 students are first-timers, although only $\frac{3}{8}$ of attendees are.
:::

:::pitfall
"What fraction of the students" puts students in the denominator. Name the denominator before dividing.
:::

::practice{id="gq6.q19"}

## Three overlapping sets {#gq6/three-overlapping-sets concepts="gq.three-set-overlap gq.exactly-two gq.overlap-bounds" source="Original notes"}

Two formulas, depending on what the stem gives.

- Pairwise overlaps (each including the centre): $T = A + B + C - (AB + AC + BC) + ABC + N$.
- Exactly-two counts: $T = A + B + C - E_2 - 2E_3 + N$, from the identity $A + B + C = E_1 + 2E_2 + 3E_3$.
- Least number in all three: $A + B + C - 2T$ (or 0). Think of absences: $T - A$, $T - B$, $T - C$ people miss each group, and at most that many people miss anything.

:::example{title="Exactly two"}
120 employees, each in at least one of three courses with 60, 50 and 45 enrolments, 8 in all three. Extra enrolments $155 - 120 = 35 = E_2 + 2 \times 8$, so 19 took exactly two.
:::

:::pitfall
"Both A and B" includes the centre; "exactly two" excludes it. Using the wrong formula gives a clean number that is always among the options.
:::

::practice{id="gq6.q27"}

## Recognise it in 5 seconds {#gq6/recognise-it-in-5-seconds concepts="gq.mean-sum-count gq.median gq.sd-transformations gq.exactly-two gq.extreme-value-construction" source="Original notes"}

- "The mean of ... is ... ; one value is added / removed / replaced": sums.
- Two group means and an overall mean: see-saw.
- A list not in order and "median": sort first.
- An unknown in a list with a median condition: cases by position.
- "Consecutive", "multiples of", "increases by": first plus last over 2.
- "Greatest possible", "least possible" with a mean and a median: build the extreme list.
- "Each value increased by / multiplied by": SD unchanged / times $|k|$.
- "Which set has the greatest SD": strip shifts and scale, compare gaps.
- Values added "equal to the mean" or "$m \pm d$": sum of squared deviations.
- "Neither": two-set formula with all four terms. Two yes/no splits of everyone: matrix.
- "Exactly two": $E_2 + 2E_3$ formula. "Both" with three groups: pairwise formula.
- "At least how many in all three": absences.

:::key
Before computing, write the statistic the question asks for and one bound (between the group means, at most 30, below the old SD). The bound alone often removes two options.
:::

## Cheat sheet {#gq6/cheat-sheet concepts="gq.mean-sum-count gq.weighted-mean gq.median gq.standard-deviation gq.two-set-overlap gq.three-set-overlap" source="Original notes"}

- Sum $=$ mean × $n$. Added value $=$ old mean $+ (n + 1) \times$ rise. Replacement: $\Delta$value $= n \times \Delta$mean.
- Shared value of two overlapping sub-lists $= \text{sum}_1 + \text{sum}_2 - \text{total}$.
- Weighted mean $= \frac{\sum n_i m_i}{\sum n_i}$. See-saw: $\frac{n_1}{n_2} = \frac{m_2 - m}{m - m_1}$.
- Median: sort; even count, average the two middle values. Frequency table: walk cumulative counts.
- Unknown in a list: one case per position of the unknown.
- Evenly spaced: mean $=$ median $= \frac{\text{first} + \text{last}}{2}$; count $= \frac{\text{last} - \text{first}}{\text{gap}} + 1$.
- Extreme value: fix the sum, push the others to their limits, check every condition.
- SD: $\sqrt{\frac{\sum (x - \bar{x})^2}{n}}$. Shift: no change. Scale by $k$: times $|k|$. Variance: times $k^2$.
- $z = \frac{x - \bar{x}}{\sigma}$; under $ax + b$ the size is kept and the sign flips if $a < 0$.
- Adding values: $S = n\sigma^2$, add the new squared deviations, add $nh^2$ if the mean moves by $h$, divide by the new count.
- A value at the mean lowers the SD. A pair $m \pm \sigma$ keeps it.
- Two sets: $T = A + B - \text{both} + N$. Overlap between $\max(0, A + B - T)$ and $\min(A, B)$.
- Three sets, pairwise: $T = A + B + C - \text{pairs} + ABC + N$.
- Three sets, exactly: $A + B + C = E_1 + 2E_2 + 3E_3$.
- Least in all three: $A + B + C - 2T$.
- Reread the question: median or mean, SD or variance, both or only, of the students or of everyone.
