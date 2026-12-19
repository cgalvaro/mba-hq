## What you must be able to do {#gq7/what-you-must-be-able-to-do concepts="gq.order-matters gq.multiplication-principle gq.at-least-one" source="Original notes"}

Counting and probability is one or two Quant questions per test, but they sit at the hard end and they reward a method more than any other topic. You must decide in seconds whether order matters, turn every restriction (together, apart, not first, identical, round table) into a standard move, and compute a probability by counting, by multiplying stages, or by the complement.

The formulas are few. The errors are not: an order counted twice, a factorial missing from the denominator, an overlap added twice, a draw treated as replaced. Every hard question here is built on one of them.

:::key
Before any formula, answer two questions. What is one outcome (a row, a group, a code, a sequence of draws)? Would swapping two chosen items give a different outcome? The answers pick the method.
:::

GMAT Ninja lessons for this topic: [Counting & Sequences](https://www.youtube.com/watch?v=7x8fZ2wXZjI); [Probability](https://www.youtube.com/watch?v=pLLhBZbS6eo); [Combinations & Permutations](https://www.youtube.com/watch?v=HgLtEfiKfm4). Estimated study time: 5 hours, about half of it on the questions and exercises.

## Stages and cases {#gq7/stages-and-cases concepts="gq.multiplication-principle gq.addition-principle gq.restricted-positions" source="Original notes"}

Draw one slot per stage, write the number of options above each slot, multiply. Use cases, and add them, only when the outcomes split into groups that need different slot counts.

- "And then": multiply. "Or" between separate cases: add.
- Fill the most restricted slot first. If two restrictions interact, split into cases.
- Repeats allowed: the count stays the same in every slot. Repeats forbidden: it drops by one per slot.

:::example{title="Slots"}
A code is one letter followed by three different digits: $26 \cdot 10 \cdot 9 \cdot 8 = 18{,}720$. Even three-digit numbers with different digits: the last digit is 0 ($9 \cdot 8 = 72$) or one of 2, 4, 6, 8 ($4 \cdot 8 \cdot 8 = 256$), so 328. One formula for all of them fails, because 0 is both even and barred from the front.
:::

:::pitfall
Filling the free slots first and then giving the restricted slot its full count. If an earlier slot may have used an allowed value, the count for the restricted slot is wrong.
:::

::practice{id="gq7.q19"}

## Order or no order {#gq7/order-or-no-order concepts="gq.order-matters gq.factorial-arrangements gq.permutations gq.combinations" source="Original notes"}

- $n$ different items in a row: $n!$.
- $r$ of $n$ with order (roles, ranks, positions): $_nP_r = n(n - 1)\cdots(n - r + 1)$.
- $r$ of $n$ without order (teams, hands, pairs): $\binom{n}{r} = \dfrac{_nP_r}{r!}$.
- From several groups: choose from each group and multiply, $\binom{6}{2}\binom{4}{2}$.

The swap test decides: swap two chosen items; if the outcome changes, order matters.

:::example{title="Same people, different questions"}
12 finalists. Three identical prizes: $\binom{12}{3} = 220$. Gold, silver and bronze: $12 \cdot 11 \cdot 10 = 1320 = 220 \cdot 3!$. Every group of three can be given the medals in $3! = 6$ ways.
:::

Slots that are already different (bread, filling, sauce; a letter then a digit) need no extra $r!$; the product already counts each outcome once.

:::pitfall
Dividing by 2 or by $r$ instead of $r!$. Three chosen people can be ordered in 6 ways, not 3.
:::

::practice{id="gq7.q07"}

## Identical items, grids and shares {#gq7/identical-items-grids-and-shares concepts="gq.identical-items gq.grid-paths gq.stars-and-bars" source="Original notes"}

Identical items reduce the count. Three patterns cover the exam:

- Arrangements of a multiset: $\dfrac{n!}{a!\,b!\cdots}$, one factorial per group of identical items.
- Shortest grid routes with $a$ steps east and $b$ north: $\binom{a + b}{a}$. Through a checkpoint, multiply the two legs.
- $n$ identical items to $k$ different people: $\binom{n + k - 1}{k - 1}$ if some may get none, $\binom{n - 1}{k - 1}$ if each gets at least one. A minimum $m$ each: hand out $mk$ first.

:::example{title="Three identical-item counts"}
The letters of COCOA: $\dfrac{5!}{2!\,2!} = 30$. Routes 4 east and 3 north: $\binom73 = 35$. Nonnegative solutions of $a + b + c + d = 6$: $\binom{9}{3} = 84$.
:::

Digit-sum questions are shares in disguise: the integers below 1,000 with digit sum 4 are the solutions of $a + b + c = 4$ in digits 0 to 9, $\binom62 = 15$.

:::pitfall
Dividing by only the largest group's factorial, or using $k^n$ (which treats the items as different) when the items are identical.
:::

::practice{id="gq7.q30"}

## Together, apart and round tables {#gq7/together-apart-round-tables concepts="gq.together-block gq.apart-gaps gq.circular-arrangements" source="Original notes"}

- Together: glue the $k$ items into a block, arrange $n - k + 1$ units, multiply by $k!$ inside the block (by 1 if the items in it are identical).
- Two items apart: all minus together.
- Several items all apart: place the others, then use the gaps. $m$ placed items leave $m + 1$ gaps.
- Round table, rotations the same: fix one person, arrange the other $n - 1$ in a row, $(n - 1)!$. Divide by 2 only if mirror images are also the same.

:::example{title="Gaps"}
4 boys and 3 girls in a row with no two girls adjacent. Boys: $4! = 24$. They leave 5 gaps, and the 3 different girls take 3 of them in order: $_5P_3 = 60$. Total $1440$ of $7! = 5040$.
:::

:::example{title="Round"}
7 people at a round table: $6! = 720$. With two of them adjacent: $2 \cdot 5! = 240$. On a key ring, where flipping is allowed, 7 different keys give $\dfrac{720}{2} = 360$.
:::

:::pitfall
Two given items are adjacent in only $\dfrac{2}{n}$ of the arrangements of a row of $n$. 'Half' is never the answer for together or apart.
:::

::practice{id="gq7.q22"}

## Complement and splitting into groups {#gq7/complement-and-groups concepts="gq.complement-counting gq.group-division" source="Original notes"}

Count the complement when the condition says "at least one", "not all", "not next to" or "at least two the same". Answer = total $-$ bad.

:::example{title="At least one 5"}
Three-digit integers with at least one digit 5: $900 - 8 \cdot 9 \cdot 9 = 900 - 648 = 252$. Choosing "the 5" first and then filling the other places freely counts 515 twice and 555 three times.
:::

Unnamed groups of equal size: choose them one after another, then divide by $k!$ for $k$ such groups. Groups of different sizes, or groups with names, need no division.

:::example{title="Pairs"}
10 people into 5 pairs: $\dfrac{\binom{10}{2}\binom82\binom62\binom42\binom22}{5!} = \dfrac{113{,}400}{120} = 945$. Quick check: the first person's partner can be chosen in 9 ways, the next unpaired person's in 7, and so on: $9 \cdot 7 \cdot 5 \cdot 3 \cdot 1 = 945$.
:::

::practice{id="gq7.q26"}

## Probability by counting and by symmetry {#gq7/probability-by-counting concepts="gq.probability-basics gq.symmetry-probability" source="Original notes"}

$P = \dfrac{\text{favourable}}{\text{all}}$ when outcomes are equally likely. Count both with the same method: both ordered or both as combinations.

- Dice and coins: use ordered outcomes. Two dice have 36, and (3,4) differs from (4,3).
- Random selection of a group: $\dfrac{\binom{\cdot}{\cdot}\binom{\cdot}{\cdot}}{\binom{n}{r}}$.
- Symmetry: among $k$ given items in a random order, each is first with probability $\dfrac1k$, and any fixed order of them has probability $\dfrac{1}{k!}$.

:::example{title="Symmetry beats counting"}
8 runners finish in random order. P(Ana beats both Bo and Cy) $= \dfrac13$. P(Ana, Bo and Cy finish in that order, not necessarily together) $= \dfrac{1}{3!} = \dfrac16$. Neither needs the other five runners.
:::

:::pitfall
Listing unordered results (sum 8: {2,6}, {3,5}, {4,4}) as equally likely. (2,6) and (6,2) are two outcomes; (4,4) is one.
:::

::practice{id="gq7.q39"}

## And, or, at least one {#gq7/and-or-at-least-one concepts="gq.independent-events gq.without-replacement gq.or-rule gq.at-least-one gq.binomial-probability" source="Original notes"}

- And, independent: $P(A)P(B)$.
- And, without replacement: multiply the changing fractions. For a mixed result, count every order, or use combinations.
- Or: $P(A) + P(B) - P(A \text{ and } B)$. Exclusive events have overlap 0; independent ones have overlap $P(A)P(B)$. These are different properties.
- At least one: $1 - P(\text{none})$. With $n$ independent trials: $1 - (1 - p)^n$.
- Exactly $k$ of $n$: $\binom{n}{k}p^k(1 - p)^{n - k}$.

:::example{title="One of each"}
5 red and 3 blue balls, two drawn without replacement. Red then blue: $\dfrac58 \cdot \dfrac37 = \dfrac{15}{56}$. Blue then red is the same. Total $\dfrac{30}{56} = \dfrac{15}{28}$. With combinations: $\dfrac{5 \cdot 3}{\binom82} = \dfrac{15}{28}$.
:::

:::example{title="Redundancy"}
Three independent alarms each fail with probability 0.1. P(at least one works) $= 1 - 0.1^3 = 0.999$. Exactly two of six fair tosses are heads: $\dfrac{\binom62}{2^6} = \dfrac{15}{64}$.
:::

:::pitfall
$n \cdot p$ is not the probability of at least one success. It counts overlaps several times and passes 1 for large $n$.
:::

::practice{id="gq7.q28"}

## Conditional probability {#gq7/conditional-probability concepts="gq.conditional-probability" source="Original notes"}

"Given that" shrinks the sample space. Keep only the outcomes where the condition holds and count inside them. For two-stage set-ups (a source, then a result), imagine a round number of items and count.

:::example{title="1,000 people"}
2% of people have a condition. A test flags 90% of those who have it and 5% of those who do not. Of 1,000 people, 20 have it and 18 are flagged; 980 do not and 49 are flagged. P(has it, given flagged) $= \dfrac{18}{18 + 49} = \dfrac{18}{67} \approx 0.27$.
:::

:::pitfall
Reading $P(\text{flagged} \mid \text{has it}) = 0.9$ as the answer. The question asks the reverse, and the rare base rate drags it down.
:::

::practice{id="gq7.q29"}

## Probability in Data Sufficiency {#gq7/probability-in-ds concepts="gq.without-replacement gq.or-rule gd.sufficiency" source="Original notes"}

Probability DS questions test what the answer depends on.

- One draw: the share is enough. Two or more draws without replacement: the counts are needed, not only the share.
- $P(A \text{ or } B)$: either $P(\text{neither})$, or both probabilities plus the overlap.
- A count such as $\binom{n}{2}$: anything that fixes $n$ is sufficient, including $_nP_2$ or the change when one more member joins.

:::example{title="Share versus counts"}
Red share $\dfrac12$. With 2 of 4 balls red, P(two red without replacement) $= \dfrac24 \cdot \dfrac13 = \dfrac16$. With 10 of 20 red, it is $\dfrac{10}{20} \cdot \dfrac{9}{19} = \dfrac{9}{38}$. The share alone is not sufficient.
:::

::practice{id="gq7.q32"}

## Recognise it in 5 seconds {#gq7/recognise-it-in-5-seconds concepts="gq.order-matters gq.complement-counting gq.at-least-one" source="Original notes"}

- Roles, ranks, positions, codes: order matters, $_nP_r$ or slots.
- Team, committee, hand, pair, handshake: $\binom{n}{r}$.
- Identical letters, flags, tiles: divide by each group's factorial.
- "Must be together": block. "Not next to": all minus together, or gaps.
- Round table: $(n - 1)!$. Mirror images the same: also divide by 2.
- "Teams with no names": divide by $k!$.
- Identical items shared out, or digits with a fixed sum: stars and bars.
- "At least one", "at least two the same": complement.
- "Given that": shrink the sample space; two-stage set-up, imagine 1,000.
- "Before", "to the left of", "first among": symmetry.
- Smallest $n$ with P(at least one) above a level: $(1 - p)^n$ below the complement level, by table of powers.

:::key
If a hard counting answer looks too big, look for something counted twice (groups without names, identical items, at least one). If it looks too small, look for a forgotten order (inside a block, both orders of a mixed draw).
:::

## Cheat sheet {#gq7/cheat-sheet concepts="gq.permutations gq.combinations gq.identical-items gq.stars-and-bars gq.circular-arrangements gq.or-rule gq.at-least-one gq.conditional-probability" source="Original notes"}

- Stages: multiply. Separate cases: add. Restricted slot first.
- $n!$; $_nP_r = \dfrac{n!}{(n - r)!}$; $\binom{n}{r} = \dfrac{_nP_r}{r!}$; $\binom{n}{r} = \binom{n}{n - r}$.
- $4! = 24$, $5! = 120$, $6! = 720$, $7! = 5040$. $\binom{n}{2} = \dfrac{n(n - 1)}{2}$.
- Identical items: $\dfrac{n!}{a!\,b!\cdots}$. Grid: $\binom{a + b}{a}$, multiply legs through a point.
- Shares of $n$ identical items among $k$: $\binom{n + k - 1}{k - 1}$; at least one each: $\binom{n - 1}{k - 1}$.
- Together: $(n - k + 1)! \cdot k!$. Apart (two items): $n! - 2(n - 1)!$. Several apart: gaps.
- Round table: $(n - 1)!$; flips also the same: $\dfrac{(n - 1)!}{2}$.
- $k$ unnamed equal groups: divide by $k!$.
- At least one: total $-$ none; $1 - P(\text{none})$.
- $P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)$. Exclusive: overlap 0. Independent: overlap $P(A)P(B)$.
- Without replacement: lower the counts each draw; mixed result: all orders, or combinations.
- Exactly $k$ of $n$: $\binom{n}{k}p^k(1 - p)^{n - k}$.
- $P(A \mid B) = \dfrac{P(A \text{ and } B)}{P(B)}$; count inside the condition.
- Symmetry: first among $k$ items $\dfrac1k$; a fixed order of $k$ items $\dfrac{1}{k!}$.
- $\left(\dfrac56\right)^n$: 0.83, 0.69, 0.58, 0.48, 0.40, 0.33, 0.28, 0.23.
