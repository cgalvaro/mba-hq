## What you must be able to do {#gq5/what-you-must-be-able-to-do concepts="gq.word-translation gq.answer-the-question" source="Original notes"}

Word problems test setup, not algebra. A long stem about trains, pumps, coffee blends or deposits hides one or two equations, and the work is to find them in under a minute, solve with the least arithmetic, and answer the quantity actually asked. On the hard end, the stem adds a stage (someone joins late), a twist on the base (profit on cost, not on price) or an intermediate value placed among the options.

Four families cover almost everything: rates (distance and speed), work (jobs, pumps, machines), mixtures and weighted averages, and money (profit, discounts, interest). They share one structure: amount = rate × time, or total = sum of weighted parts.

:::key
Every family reduces to a short table. One row per mover, worker, solution or period; columns for rate, time and amount; the equation comes from how the rows are linked.
:::

GMAT Ninja lessons for this topic: [Word Problems](https://www.youtube.com/watch?v=rskGgtKWeTA); [Conversions & Rates I](https://www.youtube.com/watch?v=bGI8xQhpEsY); [Rates II](https://www.youtube.com/watch?v=erk_2Wng0fE); [Why Long GMAT Quant Questions Are Easier Than They Look](https://www.youtube.com/watch?v=sQAoNVcd07c). Estimated study time: 5 hours, about half of it on the questions and exercises.

## Translating words into one equation {#gq5/translating-words concepts="gq.word-translation gq.answer-the-question gq.convenient-totals" source="Original notes"}

Read the last sentence first and write the target at the top of your scratch work. Then translate sentence by sentence: one letter per unknown, units beside every number.

- "Twice", "1.5 times", "4 more than" go next to the right letter. Read your equation back aloud and check it says the same thing.
- If the question asks for A, make A the variable when it costs nothing.
- A quadratic from a story often has a root that breaks the story: a negative time, or a slow machine that would be faster than the pair. Reject it explicitly.
- When a total is never given (job size, distance, price), pick a convenient one: the LCM of the times, or 100 for money.

:::example{title="Overtime"}
Pay is \$x for 40 hours and $1.5x$ above that. 46 hours earn \$1,176. Six overtime hours count as 9 regular hours, so $49x = 1{,}176$ and $x = 24$.
:::

:::pitfall
The hard options are built from your intermediate results: Ben's age when the question asks for Ana's, $c^2$ instead of $c$, the time after someone joins instead of the total. Reread the question before you click.
:::

::practice{id="gq5.q09"}

## Distance, rate and time {#gq5/distance-rate-time concepts="gq.rate-equation gq.rate-table gq.unit-conversion" source="Original notes"}

$d = rt$ for every leg at constant speed. Build a rate table with one row per leg or per mover, put the single variable in the most natural cell, and get the equation from the link between rows: same distance, same time, times that differ by 1, distances that add up.

Units cause half the errors. Convert once, in a single chain where units cancel:

- 20 minutes is $\frac{1}{3}$ h; 1 h 20 min is $\frac{4}{3}$ h, not 1.2 h.
- 1 m/s $= 3.6$ km/h; 1 km/h $= \frac{5}{18}$ m/s.
- A day has 86,400 seconds.

:::example{title="One hour saved"}
240 km at $v$; at $v + 20$ the trip is 1 hour shorter. $\frac{240}{v} - \frac{240}{v + 20} = 1$ gives $v(v + 20) = 4{,}800 = 60 \times 80$, so $v = 60$. With options, test them: $4 - 3 = 1$.
:::

:::pitfall
When the options are speeds or times, plugging them into the link equation is often faster than solving a quadratic, and it removes the extraneous root automatically.
:::

::practice{id="gq5.q35"}

## Average speed {#gq5/average-speed concepts="gq.average-speed" source="Original notes"}

Average speed is total distance over total time. It is a weighted mean of the speeds, weighted by time, so it sits closer to the speed held longer.

- Equal distances at $a$ and $b$: $\frac{2ab}{a + b}$, always below the plain mean.
- Equal times: the plain mean $\frac{a + b}{2}$.
- An average that must be hit: fix a convenient distance, compute the total time allowed, subtract the time already used.

:::example{title="Reverse average"}
Out at 40 km/h, back at $v$, average 48. Take 240 km each way: the round trip at 48 takes 10 hours, the outbound leg 6, so the return takes 4 and $v = 60$. Not 56.
:::

:::pitfall
The see-saw on speeds gives time shares, not distance shares. At 30 and 60 km/h with average 48, time splits $2 : 3$, so distances split $60 : 180$, a quarter at 30 km/h. Answering $\frac{2}{5}$ is the trap.
:::

::practice{id="gq5.q30"}

## Relative speed {#gq5/relative-speed concepts="gq.relative-speed gq.current-and-wind" source="Original notes"}

Two movers on one line: the gap changes at the sum of the speeds when they approach or separate, and at the difference when one chases the other. Then use $t = \text{gap} / \text{closing speed}$.

- Catch-up: head start first (slower speed × head-start time), then divide by the difference.
- Loop track, same direction: the first pass is when the faster gains one full lap.
- Trains passing: the distance is the sum of the lengths (a pole or person has length 0).
- Current or wind: downstream $b + c$, upstream $b - c$. The still-water speed is the midpoint, the current half the gap.
- After a head-on meeting, if the movers need $t_1$ and $t_2$ more hours to finish, they met after $\sqrt{t_1 t_2}$ hours.

:::example{title="Catch-up"}
Truck at 60 from 9:00, car at 90 from 10:30. Head start $60 \times 1.5 = 90$ km, closing at 30 km/h: 3 hours, so 13:30. Check: both have driven 270 km.
:::

:::pitfall
Ask "does the gap close from both ends or from one?" before choosing plus or minus. The wrong sign gives a clean number that is always among the options.
:::

::practice{id="gq5.q39"}

## Work and combined rates {#gq5/work-and-combined-rates concepts="gq.combined-work gq.pipes-and-drains gq.work-in-stages gq.work-units gq.proportional-rates" source="Original notes"}

A job done in $t$ hours is a rate of $\frac{1}{t}$ job per hour. Rates add; times never add, subtract or average. A drain or a saboteur is a negative rate.

$$\frac{1}{T} = \frac{1}{a} + \frac{1}{b} \qquad T = \frac{ab}{a + b}$$

- Missing worker: $\frac{1}{x} = \frac{1}{T} - \frac{1}{a}$.
- Sanity bounds: the joint time is below the fastest single time.
- Three pair times known: the three-worker rate is half the sum of the pair rates.
- Workers join or leave: split into stages, compute the fraction of the job done in each.
- Identical workers: measure the job in worker-days. Workers × days is constant for one job and scales with the number of jobs.

:::example{title="Convenient total"}
A in 12 h, B in 20 h, drain C in 15 h. Make the tank 60 L: $+5$, $+3$, $-4$ per hour. All three for 6 h fill 24 L; then A and B fill the other 36 L at 8 per hour in 4.5 h. Total 10.5 h.
:::

:::pitfall
Fewer workers means more days. Before multiplying by a ratio, decide whether the answer should go up or down, then pick $\frac{6}{4}$ or $\frac{4}{6}$ to match.
:::

::practice{id="gq5.q36"}

## Mixtures and weighted averages {#gq5/mixtures concepts="gq.mixture-weighted-average gq.alligation gq.replacement-mixture" source="Original notes"}

Track the pure ingredient. The mixture's concentration is the amount-weighted average of the parts, so it lies between them and closer to the larger part.

The see-saw (alligation) gives the ratio without algebra: the amounts are inversely proportional to the distances from the target. Target 20% from 10% and 40%: distances 10 and 20, so weak : strong $= 2 : 1$. The same see-saw works for prices, salaries and speeds over time.

Replacement is multiplicative. Draining $x$ of a well-mixed $V$ and refilling keeps $1 - \frac{x}{V}$ of the original substance, every round. Drying and evaporation work the other way round: anchor on the part that does not leave.

:::example{title="Drying"}
50 kg of tomatoes, 90% water, dried to 75% water. Solids stay at 5 kg and become 25% of the weight, so the batch weighs 20 kg.
:::

:::pitfall
On prices, remove the profit margin before using the see-saw. A blend sold at \$19.80 with a 20% profit on cost costs $19.80 / 1.2 = 16.50$, not $0.8 \times 19.80$.
:::

::practice{id="gq5.q28"}

## Profit, markup and discount {#gq5/profit-markup-discount concepts="gq.cost-revenue-profit gq.markup-and-discount gq.convenient-totals" source="Original notes"}

Profit = revenue − cost = volume × unit margin − fixed cost. Profit percent is on cost unless the stem names another base. Set the cost to 100.

Percent changes are factors: up 50% is $\times 1.5$, 20% off is $\times 0.8$, and successive changes multiply. A list price that leaves a 26% profit after a 10% discount is $\frac{1.26}{0.9} = 1.4$ times cost.

:::example{title="Price up, volume down"}
300 coffees at \$2.50 with \$1 unit cost and \$270 fixed: profit 180. At \$3.00 sales fall 20% to 240: profit $240 \times 2 - 270 = 210$. The 20% price rise and 20% volume fall do not cancel, because profit runs on the margin, which rose by a third.
:::

:::pitfall
Revenue change is not profit change when volume moves: the variable cost moves too.
:::

## Simple and compound interest {#gq5/interest concepts="gq.simple-interest gq.compound-interest" source="Original notes"}

Simple: $I = Prt$, the same interest every year. Compound: $A = P(1 + \frac{r}{n})^{nt}$, with the annual rate divided by the number of periods and the years multiplied by it.

- 2 years: compound minus simple $= Pr^2$. 3 years: $P(3r^2 + r^3)$.
- Effective annual rate of $r$ compounded $n$ times: $(1 + \frac{r}{n})^n - 1$. 6% semiannual is 6.09%.
- Know $1.1^2 = 1.21$, $1.1^3 = 1.331$, $1.05^2 = 1.1025$, $1.02^2 = 1.0404$, $1.03^2 = 1.0609$.

:::example{title="Two facts, two unknowns"}
Simple interest of \$1,200 in 3 years means $Pr = 400$. Compound interest of \$832 in 2 years is $2Pr + Pr^2 = 800 + Pr^2$, so $Pr^2 = 32$, $r = 8\%$, $P = 5{,}000$.
:::

:::pitfall
Check what is asked: interest or balance, annual rate or total growth. Both versions are always among the options.
:::

::practice{id="gq5.q37"}

## Recognise it in 5 seconds {#gq5/recognise-it-in-5-seconds concepts="gq.rate-table gq.combined-work gq.alligation gq.compound-interest" source="Original notes"}

- Two legs and "average speed": total distance over total time; never the mean of the speeds.
- "Toward each other" or "opposite directions": add speeds. "Catch up", "overtake", "same direction": subtract.
- "Alone in $a$ hours, together in ...": rates $\frac{1}{a}$, add or subtract rates.
- "Drain", "leak", "empties": a negative rate.
- "Joins after", "leaves after": stages.
- "Workers ... days ... walls": worker-days.
- Two concentrations or two prices and a target: see-saw.
- "Drawn off and replaced": multiply by $1 - \frac{x}{V}$ each time.
- "Water content falls": anchor on the dry matter.
- "Compounded quarterly": divide the rate by 4, multiply the periods by 4.
- Missing totals: pick the LCM or 100.

:::key
Before solving, write the target quantity and one sanity bound (between the two speeds, below the fastest worker's time, between the two concentrations). The bound alone often removes two options.
:::

## Cheat sheet {#gq5/cheat-sheet concepts="gq.rate-equation gq.average-speed gq.relative-speed gq.combined-work gq.alligation gq.compound-interest" source="Original notes"}

- $d = rt$, $W = rt$. Write units on every number.
- 1 h 20 min $= \frac{4}{3}$ h. 1 m/s $= 3.6$ km/h. 86,400 s a day.
- Average speed $= \frac{\sum d}{\sum t}$. Equal distances: $\frac{2ab}{a + b}$. Equal times: $\frac{a + b}{2}$.
- See-saw on speeds gives time shares.
- Approach: $v_1 + v_2$. Chase: $v_1 - v_2$. Loop pass: one lap gained. Trains passing: sum of lengths.
- Current: $b \pm c$; $b$ is the midpoint, $c$ half the gap. Meeting time after head-on: $\sqrt{t_1 t_2}$.
- Work: rates add. $T = \frac{ab}{a + b}$. Missing worker: $\frac{1}{T} - \frac{1}{a}$. Drains negative.
- Three pairs known: all three rate $= \frac{1}{2}$ (sum of pair rates).
- Stages: fraction done per stage, then the rest.
- Worker-days: $\frac{W_1 D_1}{J_1} = \frac{W_2 D_2}{J_2}$.
- Mixture $= \frac{\sum c_i q_i}{\sum q_i}$. See-saw: $\frac{q_1}{q_2} = \frac{c_2 - c}{c - c_1}$.
- Replacement: $Q_n = Q_0 (1 - \frac{x}{V})^n$. Drying: keep the dry matter fixed.
- Profit $=$ volume × margin − fixed. Percent on cost unless told otherwise.
- Successive changes multiply: $1.5 \times 0.8 = 1.2$; up 20% then down 20% is 0.96.
- Simple $Prt$. Compound $P(1 + \frac{r}{n})^{nt}$. Gap: $Pr^2$ for 2 years, $P(3r^2 + r^3)$ for 3.
- Reread the question: total or remaining, interest or balance, which person.
