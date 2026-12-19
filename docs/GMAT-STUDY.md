---
title: GMAT as a study-icai subject
summary: Topic map, id scheme, authoring rules, engine gaps and verification log for content/gmat.
order: 50
status: draft
updated: 2026-12-17
---

# GMAT as a study-icai subject

`content/gmat/` holds the GMAT in the content format of the study-icai engine (`/home/user/study-icai`, spec in `docs/SPEC.md` §4), extended for the GMAT. The engine is ported to `study/` in this repo (schema in `study/tools/schema/content.ts`) and builds the study page `dist/gmat/index.html`, linked from the GMAT track. The build tolerates a half-written topic: a topic file with errors is left out with a warning.

Exam facts come from `gmat/overview.md` (checked on mba.com, 2026-12-17): three sections of 45 minutes, Quant 21 questions (problem solving only), Verbal 23 (Critical Reasoning and Reading Comprehension), Data Insights 20 (Data Sufficiency, Multi-Source Reasoning, Table Analysis, Graphics Interpretation, Two-Part Analysis), question-adaptive, up to three answer changes per section. Target 705, floor 695, so the material reaches the hard end.

## State

Three pilot topics are complete: gq1 number properties, gv1 Critical Reasoning structure and assumptions, gd1 Data Sufficiency. Each has notes, concepts, 40 questions, 10 worked exercises and a FAQ. The other fifteen topics have `topic.yaml`, `meta.yaml` and a one-section `notes.md` with their plan.

| Topic | Concepts | Questions (easy / medium / hard) | Exercises | FAQ |
|---|---|---|---|---|
| gq1 Number properties | 20 | 40 (11 / 14 / 15) | 10 | 6 |
| gv1 CR: structure and assumptions | 23 | 40 (12 / 13 / 15) | 10 | 6 |
| gd1 Data Sufficiency | 18 | 40 (11 / 15 / 14) | 10 | 7 |

Validate and build (from this repo; both run in `npm run check`):

```
npm run validate:gmat     # add -- without --quiet for the coverage table: npx tsx study/tools/validate/index.ts gmat --root content
npm run build:gmat        # writes dist/gmat/index.html
```

Check answers (from this repo):

```
cd /home/user/mba-hq/content/gmat/verification && python3 check_gq1.py && python3 check_gd1.py && python3 check_gv1.py
```

## Topic map and ids

Subject id and slug `gmat`. Topic ids use a section letter after `g`: `gq` Quant, `gv` Verbal, `gd` Data Insights, `gs` strategy. Folders are numbered 01 to 18 in study order; `order` in `topic.yaml` follows the folder number.

Quant (part `quant`, assessment `quant-section`):

- gq1 `01-number-properties`: divisibility, primes, remainders, odd and even, factors. Pilot.
- gq2 `02-fractions-percents-ratios`
- gq3 `03-algebra-equations-inequalities`: linear and quadratic equations, inequalities, absolute value
- gq4 `04-exponents-and-roots`
- gq5 `05-word-problems-rates-work-mixtures`: rates, work, mixtures, interest
- gq6 `06-statistics-and-sets`: mean, median, range, standard deviation, overlapping sets
- gq7 `07-counting-and-probability`
- gq8 `08-functions-sequences-estimation`

Verbal (part `verbal`, assessment `verbal-section`):

- gv1 `09-cr-structure-and-assumptions`. Pilot.
- gv2 `10-cr-strengthen-weaken-evaluate`
- gv3 `11-cr-inference-paradox-boldface-method`
- gv4 `12-rc-reading-main-idea-structure`
- gv5 `13-rc-detail-inference-purpose`

Data Insights (part `di`, assessment `di-section`):

- gd1 `14-data-sufficiency`. Pilot.
- gd2 `15-table-analysis-graphics-interpretation`
- gd3 `16-multi-source-reasoning`
- gd4 `17-two-part-analysis`

Strategy (part `strategy`, in no mock assessment): gs1 `18-exam-strategy`.

Item ids follow the study-icai rules: question `gq1.q07`, exercise `gd1.x03`, notes section `gv1/the-gap`. Concept ids use the section prefix and a slug: `gq.remainders`, `gv.negation-test`, `gd.c-trap`. A concept id is unique across the whole subject, so a later topic reuses an existing concept (for example gd2 can tag `gq.remainders`) instead of creating a duplicate. Published ids never change; retire with `retired: true`.

## Files per topic

- `topic.yaml`: `id`, `title`, `short`, `goal`, `order`. The schema allows nothing else.
- `meta.yaml`: what the schema cannot hold yet: `section`, `status` (pilot or planned), `study_hours`, `objectives`, `question_types`, `traps`, `gmat_ninja` (series, title, duration, url, copied from `gmat/gmat-ninja-course.md`; a check confirmed all 67 entries match that file). The current loader ignores this file.
- `notes.md`, `concepts.yaml`, `questions.yaml`, `exercises.yaml`, `faq.yaml`: as in study-icai.
- `content/gmat/verification/`: answer checks. `common.py` has the brute-force Data Sufficiency helper `ds()` and the five DS choices.

Study hours in `meta.yaml` add up to 108 hours of topic work. The plan in `gmat/plan.md` budgets 150 to 190 hours; the rest is official practice and mocks.

## Authoring rules

Follow these so the fifteen remaining topics match the pilots.

### Scope and tone

- English, plain and direct, short sentences, no filler, no em dashes.
- The reader is a strong-quant engineer with C1 English. Do not teach basics; teach speed, traps and recognition. Quant notes are compact; Verbal and Data Insights notes are where the depth goes.
- Every question, passage, argument and dataset is original. Never reproduce or closely paraphrase an official GMAT item or any published prep item. Invent new scenarios, names and numbers.

### Notes

- Sections in this order: "What you must be able to do" (with the GMAT Ninja lessons and study hours), teaching sections, "Recognise it in 5 seconds", "Cheat sheet" (one page, bullet list).
- Every section header carries an id, `concepts="..."` and `source="Original notes"`.
- Break text with `:::key`, `:::example` and `:::pitfall` boxes at least every 250 words. Use `::practice{id="..."}` to point at a question.
- Use `::figure{id="..."}` only for a figure that exists in the topic's `figures/` folder (see "Adding an interactive figure"); otherwise use an example box or a table.

### Concepts

- 15 to 25 per topic. Each has a one or two sentence `definition` and an `example`; add `key_points`, `tip` and `relations` where they help.
- Traps are recorded as concept `misconceptions` with a short id, the wrong belief and the fix. They are the trap vocabulary of the topic.

### Questions

- 40 per topic: about 11 easy, 15 medium, 14 hard, and never fewer than 12 hard. Hard means the level of a 700-plus test taker's hardest items: two ideas combined, a hidden constraint, or a tempting trap.
- Five options for every question, as on the exam. Exactly one `correct: true`.
- Every option carries its own `why`. For the correct option, say why it is right in one or two sentences. For each wrong option, say exactly why it fails for this question (a counterexample, the miscalculation that produces it, or the logical reason).
- Tag concepts in `concepts` (first one primary). Tag traps on wrong options with `misconception: <concept-id>#<trap-id>`, which must exist in `concepts.yaml`. In Critical Reasoning every wrong option has a trap label (out of scope, irrelevant comparison, too strong, helps but not required, weakens instead, restates a premise, and so on); `check_gv1.py` enforces it.
- `kind`: `calc` for Quant and Data Sufficiency, `case` for Verbal and business-context DS, `direct` for pure fact questions. `source: {type: gen, note: ...}`. `status: draft`. Never write `verified`; only the study-icai `compare` tool writes it.
- Option order: numeric answers in ascending order, as on the exam. Verbal options have no natural order, so the key position is spread evenly across A to E (the pilot uses position `(3 × question number) mod 5`). Do not refer to options by letter inside explanations, except the fixed DS letters.
- Text format: inline Markdown and LaTeX between `$...$`. Write a literal dollar as `\$` (the renderer treats unescaped dollar pairs as math). Question stems are rendered inline, so a line break is `<br>` (the only HTML used).

### Data Sufficiency encoding

- Preferred (new questions): `format: ds`, the stem alone in `q`, and the two statements in `statements: [..., ...]` without "(1)" and "(2)". The study engine shows them as a numbered block under the stem.
- The older form (stem, then `<br>(1) ...<br>(2) ...` in `q`) is still accepted: the engine detects it from the five standard options and splits the stem. Existing topics need no change.
- The five options are always the standard choices in the standard order and wording, stored as option text: "Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.", "Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.", "BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.", "EACH statement ALONE is sufficient.", "Statements (1) and (2) TOGETHER are NOT sufficient." Copy them from `verification/common.py` (`DS`). The validator fails a DS question whose options are not exactly these, in this order.
- Each option's `why` explains that choice for this question: the case pair that breaks a statement, or the reason it holds.
- The two statements must never contradict each other. Spread the keys roughly evenly across A to E (the pilot has 8, 8, 9, 7, 8).

### Passages, shared data and multi-part questions

Reading Comprehension, Multi-Source Reasoning, Table Analysis, Graphics Interpretation and Two-Part Analysis use the formats below (schema in `study/tools/schema/content.ts`, worked examples in `study/tests/fixtures/content/demo/topics/01-formats/`). Do not repeat a passage inside each question any more.

A shared stimulus lives in the topic's `stimuli.yaml`, with an id that starts with the topic id. Questions point at it with `stimulus:`. Questions of one stimulus stay together in quizzes and mocks, and the stimulus is shown beside the question (above it on a phone).

```yaml
# stimuli.yaml
- id: gv4.s01
  kind: passage            # passage | table | chart | tabs
  title: Urban ferries
  text: |
    Markdown paragraphs. $...$ math works.
- id: gd2.s01
  kind: table              # tables are sortable by column unless sortable: false
  title: Sales by region
  table:
    columns: [Region, Units, Share (%)]
    rows: [[North, 120, 40], [South, 95, 31.7]]
    note: Optional note under the table.
- id: gd3.s01
  kind: tabs               # Multi-Source Reasoning: two or three tabs
  tabs:
    - {label: Email 1, text: "..."}
    - {label: Schedule, table: {columns: [Day, Trucks], rows: [[Monday, 4]]}}
    - {label: Chart, chart: {type: bar, labels: [Q1, Q2], values: [12, 15], unit: "%"}}
```

Question formats (`format:` on the question; default multiple choice):

```yaml
# Two-Part Analysis: one shared option list, two columns; correct_for gives the column(s) an option answers.
- id: gd4.q01
  format: two-part
  q: Select a price and a quantity that ...
  columns: [Price, Quantity]
  options:
    - {text: "3", why: "..."}
    - {text: "5", correct_for: [2], why: "..."}
    - {text: "12", correct_for: [1], why: "..."}
    - {text: "15", why: "...", misconception: "gd.tpa#one-column"}
# Yes/No or True/False grid (Table Analysis, MSR): one row per statement; answer true = first label.
- id: gd2.q01
  format: grid
  stimulus: gd2.s01
  q: For each statement, select Yes if the table supports it.
  labels: [Yes, No]
  rows:
    - {text: North sold the most units., answer: true, why: "..."}
    - {text: West has the largest share., answer: false, why: "..."}
# Graphics Interpretation: drop-down blanks [[1]], [[2]] in the stem, one option list per blank.
- id: gd2.q02
  format: dropdown
  stimulus: gd2.s02
  q: Sales grew fastest in [[1]], when they rose by about [[2]].
  blanks:
    - options: [{text: Q2, correct: true}, {text: Q3, why: "...", misconception: "gd.graphs#axis-scale"}]
    - options: [{text: 10%}, {text: 25%, correct: true}]
```

Multi-part questions are scored all or nothing. Trap tags (`misconception`) work on two-part options and drop-down options as on ordinary options. Every other field (`id`, `concepts`, `kind`, `level`, `source`, `why`, `status`) is as for any question.

### Exercises

- 10 per topic, `type: solved`, about 3 `basic` and 7 `exam`.
- `hints` (1 or 2), `steps` labelled "Safe method, step 1: ..." and following, `result`, and `alternatives` starting "Fast method: ..." with the shortcut an expert uses and the check that makes it safe.
- Critical Reasoning exercises dissect an argument (map, gap, prediction, option labels) rather than repeat a question.

### Verification before keeping anything

- Quant and DS: every answer recomputed by a second method in a script under `verification/` that reads the topic YAML and compares with the marked option. Brute force where possible; for must/could questions test every option; for DS enumerate worlds that satisfy the stem and test each statement alone and together.
- Verbal: check that exactly one option is defensible and that each wrong option fails for a nameable reason (its trap label). Run the negation test on every necessary-assumption key and on the strongest distractor. Rewrite or delete anything that fails.
- Run the validator and the render check (all LaTeX compiles, no stray dollars) before finishing.
- Later, when questions are moved to `published`, run study-icai's `/verify-topic` blind check with `--root /home/user/mba-hq/content`.

## Engine changes needed

The study engine now lives in this repo under `study/` (ported from study-icai and extended for the GMAT); `npm run build` writes `dist/gmat/index.html`, `npm run validate:gmat` validates `content/gmat`. Done items are ticked.

- [x] 1. Topic metadata. `meta.yaml` is loaded and validated; the topic page shows study hours, objectives, question types, traps and the GMAT Ninja lessons with links (open by default on planned topics, collapsible).
- [x] 2. Data Sufficiency as a format. `format: ds` with `statements`, or the old `<br>` form detected automatically. Statements render as a numbered block; the five choices are fixed and checked by the validator. Not done: the AD / BCE grid in the feedback.
- [x] 3. Stems as blocks. Stems render with their Markdown and math; DS statements no longer need `<br>`.
- [x] 4. Shared stimulus: `stimuli.yaml` (passage, sortable table, chart, tabs), shown beside the question, kept together in quizzes and mocks.
- [x] 5. Multi-part answers: `two-part`, `grid` (yes/no, true/false) and `dropdown`, scored all or nothing. Fixture examples in `study/tests/fixtures/`.
- [x] 6. Trap tagging. The validator fails a `misconception` that does not match a concept misconception; the error log and the mock results aggregate wrong answers by trap.
- [x] 7. Mock per section. Quant 21, Verbal 23, Data Insights 20, each with its own 45-minute clock, section order chosen from the six orders, a full or half length, one section only if wanted, and the optional 10-minute break after the first or second section.
- [x] 8. Review and edit. Bookmark per question, answer required to move on, no going back, a review screen at the end of each section with at most three edited answers.
- [ ] 9. Adaptivity and scoring. Not done on purpose: the mock draws by topic emphasis and reports raw accuracy by topic, difficulty and trap, with a note that only the official practice exams predict a score. Difficulty-adaptive drawing by `level` is still open.
- [ ] 10. Calculator for Data Insights. Open.
- [x] 11. Timing per question: recorded in quizzes and mocks; mock results list questions above twice the section average.
- [x] 12. Assessment semantics. The study engine has no grade view; the `*-section` assessments only drive the mock draw.
- [x] 13. Strategy topic in mocks: gs1 is in no section assessment, so the mock never draws it.
- [x] 14. Error log (new): every wrong answer in quizzes and mocks, filterable by topic, trap, cause and status, with a redo mode; a right answer in redo closes the entry.
- [ ] 15. Open: AD / BCE helper in DS feedback; difficulty-adaptive mock draw; calculator; the blind verification tools (`export-blind`, `compare`) are not ported, so keep running them from study-icai with `--root`; a validator check that each `::figure` id has a figure file; sync of progress across devices (progress stays in the browser).

### Adding an interactive figure

A figure is a TypeScript file in the topic's `figures/` folder that default-exports `defineFigure({...})` from `@study/figure-kit` (`study/engine/src/figures/kit.ts`). It draws into an SVG with the kit's helpers (`rect`, `label`, `axes`, `line`, `legend`...) using the theme colours in `COLOR`, never touches the network or storage, and may declare `controls` (range, toggle, choice) and `steps` for an animation. The build bundles every file in `topics/*/figures/` automatically. Place it in the notes with a directive line on its own:

```
::figure{id="gq1.remainders" caption="Move the divisors and remainders."}
```

The id must match the figure's `id`. Example: `content/gmat/topics/01-number-properties/figures/remainders.ts`, shown in the Remainders section of gq1 (two remainder conditions on a grid of 1 to 84, with the common solutions every LCM). Check it with `npm run typecheck` and look at it in both themes at 390 px.

## Verification log

Run on 2026-12-17.

Validator. `npx tsx tools/validate/index.ts gmat --root /home/user/mba-hq/content` from `/home/user/study-icai`: `gmat: 0 errors, 0 warnings`. Coverage line per pilot: gq1 12 sections, 20 concepts, 40 questions (all tagged), 10 exercises; gv1 23 concepts, 40 questions, 10 exercises; gd1 18 concepts, 40 questions, 10 exercises. Planned topics show 1 section each.

Rendering. Every text field of the subject (2,125 fields: notes blocks, concepts, questions, options, exercises, FAQ) was rendered with study-icai's own `tools/lib/md.ts` (KaTeX to MathML). All LaTeX compiles and every literal dollar is escaped. The engine build itself was not run, because `tools/build` has no `--root` option and the task was not to change that repo.

gq1 number properties. 40 of 40 answer keys confirmed by `check_gq1.py`, which recomputes each answer independently (brute force over integer ranges, direct computation with `pow`, `gcd` and factorials; for the 11 "must be", "could be" and "which of the following" questions, every option is evaluated and exactly one must hold). 10 of 10 exercise results recomputed in Python. Review changes before the final run: one distractor's arithmetic was wrong (q15 said 59 for the "subtract multiples of 24" mistake; it is 74, fixed), two distractors were replaced because no plausible mistake produced them (q24, q39), and four option explanations were rewritten for precision (q18, q21, q23, q40). Discarded: 0.

gd1 Data Sufficiency. 40 of 40 keys confirmed by `check_gd1.py`. Each question is rebuilt as a set of worlds that satisfy the stem (integer ranges, rational grids in quarters, explicit irrational cases such as $\sqrt{2}$ for q37, all five-integer lists for q31, all set sizes for the overlap question); each statement alone and both together are tested and the resulting letter is compared with the marked option. Key distribution A 8, B 8, C 9, D 7, E 8. 10 of 10 exercise answers rebuilt the same way. Discarded: 0.

gv1 Critical Reasoning. 40 of 40 questions reviewed option by option: the key passes the negation test (assumption questions) or describes what the argument actually does (flaw, structure, completion), and every wrong option has a nameable reason recorded as its trap label (`check_gv1.py`: 160 of 160 wrong options labelled; out of scope 48, helps but not required 28, too strong 22, irrelevant comparison 21, real but other flaw 17, weakens instead 8, others 16). Eight questions were rewritten during review because a second option was defensible or the key was not exact: q09 (a distractor was also sufficient; replaced), q23 (a distractor described a second valid flaw; replaced), q25 (the stem gave a necessary condition, so the "follows logically" key did not guarantee the conclusion; stem rewritten as a sufficient condition), q28 (the key matched the conclusion only approximately; conclusion rewritten to "at least as many" so the key is exact), q29 (the key was not strictly necessary; replaced with a weak "at least some" assumption), q34 (a distractor was arguably necessary; replaced), q39 (a second gap from acceptance to attendance made a distractor defensible; conclusion narrowed to acceptance), q40 (a distractor was itself a necessary assumption; replaced). Exercise x10 was rewritten for the same reason. Key positions spread evenly (8 each on A to E). Discarded: 0; all problems were fixed in place. Not yet done: an independent blind solve, which the study-icai `/verify-topic` skill provides once the questions are published.

Totals: 120 questions checked (80 by script, 40 by structured review), 30 exercises checked (20 by script, 10 by review), 0 discarded, 8 Verbal questions and 1 Verbal exercise rewritten, 3 Quant distractors fixed.

gq5 word problems (rates, work, mixtures, interest), 2026-12-17. 21 concepts, 40 questions (11 easy, 14 medium, 15 hard), 10 exercises, 6 FAQ, 11 notes sections. `check_gq5.py` (run with `python3 -I`) recomputes every key by a second route (exact fractions, minute-by-minute simulation for work and chase questions, grid searches for the interest, current, overtime and meeting questions, world construction for the meeting-time question), parses all five options and requires exactly one to match: 40 of 40 confirmed. It also recomputes the arithmetic behind 77 distractors whose explanation names a specific mistake (all match) and checks that numeric options are in ascending order. 10 of 10 exercise results recomputed. Every text field rendered with `tools/lib/md.ts`: LaTeX compiles, no stray dollars, no em dashes. All 78 trap tags resolve to `concepts.yaml`. Changes before the final run: two concept examples had `\$` inside math (fixed); q32 was rewritten with new numbers (8 and 18 hours) to keep its classic meeting structure away from familiar textbook values; four option explanations were tightened (q16, q18, q25, q36). Answers corrected by the check: 0. Discarded: 0. Validator: 0 errors, 0 warnings for gq5.

gq3 algebra: equations, inequalities, absolute value (2026-12-17). 22 concepts, 40 questions (11 easy, 14 medium, 15 hard), 10 exercises, 6 FAQ, notes in 10 sections. 40 of 40 keys confirmed by `check_gq3.py`: integer and rational grids (steps of 1/12) for equations, solution sets and counts; every option evaluated and exactly one must match for the 12 questions whose options are ranges, solution sets, expressions or could-be values (q03, q04, q15, q16, q18, q19, q28, q30, q33, q34, q37, q40); a determinant and consistency test for the system questions; 61 points on the solution line for the three-unknown combination (q39), which must all give the same value. Run it as `python3 check_gq3.py` from the verification folder (it imports `common.py`). The script also recomputes all 10 exercise results. Distractor arithmetic checked by hand against the mistake each `why` names. Before the first run, q31 had a distractor (13) whose stated mistake produces a different count; it was replaced by 7, which that mistake does produce. Answers corrected by the check: 0. Discarded: 0. Validator: `gq3 sections 10, concepts 22, questions 40 (tagged 40), exercises 10`, 0 errors. All 1,112 text fields render with KaTeX through `tools/lib/md.ts`; no stray dollars.

gq2 fractions, decimals, percents and ratios (2026-12-17). 21 concepts, 40 questions (11 easy, 14 medium, 15 hard, including 5 Data Sufficiency items with keys A to E once each), 10 exercises, 7 FAQ, 12 notes sections. `check_gq2.py` (runs with `python3 -I` or plain `python3`) recomputes every key by a second route: exact `Fraction` arithmetic, integer searches for the ratio and reverse-percent questions, a simulation of each draining or sharing stage, long division for the repeating decimal, every option tested over a rational grid for the must-be question (q21), and `ds()` over enumerated worlds for the five DS items. It parses all five options and requires exactly one to match: 40 of 40 confirmed. It also confirms 42 distractor claims (the arithmetic behind each named mistake), checks that numeric option lists ascend (q05 and q30 ask for the greatest fraction and are mixed on purpose), and recomputes all 10 exercise results. Every text field (827) rendered with `tools/lib/md.ts`: LaTeX compiles, rendered dollar signs match the escaped `\$` in the source, no em dashes. All trap tags resolve to `concepts.yaml`. Changes before the final run: exercise x09 was rebuilt with new numbers so every stage is a whole number. Answers corrected by the check: 0. Discarded: 0. Validator: `gq2 sections 12, concepts 21, questions 40 (tagged 40), exercises 10`, 0 errors.

gv2 Critical Reasoning: strengthen, weaken, evaluate (2026-12-17). 22 concepts, 40 questions (11 easy, 14 medium, 15 hard; 13 strengthen, 17 weaken, 10 evaluate, of which 3 are EXCEPT variants), 10 exercises, 7 FAQ, 13 notes sections. Wrong-option trap tags reuse gv1's `gv.scope` traps where they fit. `check_gv2.py`: 40 questions, 0 problems; 160 of 160 wrong options labelled (out of scope 46, wrong direction 29, irrelevant comparison 22, different conclusion 18, same either way 12, does the job 12, marginal 8, premise only 5, does not separate 4, count for rate 3, attacks the source 1); keys 8 each on A to E by the pilot's `(3 × n) mod 5` rule. Every question was re-solved cold after writing (each option labelled S, W or N; evaluate options answered yes and no; ratio arithmetic redone for q15, q25, q38, q40). While drafting, about fifteen distractors were replaced because they could be argued to move the conclusion in the asked direction (for example a mechanism strengthener in q24, sample size in q28, rising diesel prices in q30). After writing, two questions were rewritten: q26 (the key's "fell by nearly as much" was ambiguous between weight and percent, and a control-town distractor was a second, weaker strengthener; both replaced) and q22 (a distractor about a merchant tax was relevant through a two-step chain; replaced). Exercises reviewed the same way; none rewritten. No LaTeX, no dollars, no em dashes. Discarded: 0. Validator: `gv2 sections 13, concepts 22, questions 40 (tagged 40), exercises 10`, 0 errors. Not yet done: an independent blind solve.

gs1 exam strategy (2026-12-17). 24 concepts, 38 scenario questions (10 easy, 15 medium, 13 hard), 10 worked exercises, 8 FAQ, 12 notes sections. Questions are judgement scenarios (`kind: case`); every explanation says whether the key is an official rule or recommended practice. Exam facts were checked line by line against `gmat/overview.md`, `gmat/plan.md` and `gmat/free-practice.md`; mba.com itself returned a bot wall to curl in this session, so nothing new was added from it. Left out or marked as unconfirmed: what happens if the break overruns, score cancellation rules, whether you must answer a question before moving on, and food or locker access during the break. Note for whoever edits `gmat/plan.md`: its line "early questions carry weight" sits uneasily with GMAC's myth list (an early miss does not by itself hurt); the notes follow GMAC and keep the plan's advice only as "give early questions normal care". Pacing arithmetic (checkpoints, deficits, the 23-question timing extract in x08) recomputed in Python. Keys: 2 numeric questions in ascending order, the other 36 placed by `(3 × n) mod 5` (A 7, B 8, C 8, D 7, E 8). All 102 trap tags resolve to `concepts.yaml`. All text fields render through `tools/lib/md.ts` with no stray dollars; no em dashes. Discarded: 0. Validator: `gs1 sections 12, concepts 24, questions 38 (tagged 38), exercises 10`, 0 errors and 0 warnings for gs1 (one long-text warning in the test-day section fixed with a pitfall box). gs1 is still listed in no assessment.

gq7 counting and probability (2026-12-17). 23 concepts, 40 questions (11 easy, 14 medium, 15 hard, including 3 Data Sufficiency items keyed C, A and D), 10 exercises, 6 FAQ, 12 notes sections. `check_gq7.py` (run with `python3 -I`, about 4 seconds) recomputes every key by exhaustive enumeration with `itertools` and exact fractions: every row, selection, code, route, seating (rotations removed by a canonical form), dice roll, coin sequence and draw is listed and the favourable ones counted; the machines and two-headed-coin questions are rebuilt as 1,000 equally likely parts and 16 equally likely paths; the three DS items run `ds()` over enumerated worlds (ball counts, a 0.05 grid of event probabilities, department sizes). It parses all five options, requires numeric options in ascending order and exactly one match: 40 of 40 confirmed. It also recomputes the number behind 145 distractors whose explanation names a mistake, plus the arithmetic quoted in explanations, the 23 concept examples and the worked examples in the notes, and checks that all 98 trap tags resolve. 10 of 10 exercise results recomputed the same way. Every text field (1,453) rendered with `tools/lib/md.ts`: LaTeX compiles, no stray dollars, no em dashes. Changes from the check: q20 had a distractor (15) whose stated mistake gives 6; it was replaced by 6. One tag (`gd.c-trap`) lacked its trap id and was fixed; one notes example was rewritten for precision. Answers corrected by the check: 0. Discarded: 0. Validator: `gq7 sections 12, concepts 23, questions 40 (tagged 40), exercises 10`, 0 errors for gq7.

gq8 functions, sequences and estimation (2026-12-17). 23 concepts, 40 questions (11 easy, 14 medium, 15 hard, including 5 Data Sufficiency items with keys A to E once each), 10 exercises, 6 FAQ, 12 notes sections. `check_gq8.py` (run with `python3 -I` from the verification folder) recomputes every key by a second route: direct evaluation and composition of the functions, term-by-term generation of every arithmetic, geometric, recursive and periodic sequence (exact `Fraction` arithmetic for the product cycle and the telescoping product), integer searches for inputs and roots, a month-by-month simulation for the running totals, 400 iterations for the steady state, random rational triples for the three properties of the custom operation, exact sums for the two bounding questions, nearest-option tests with a clear margin for the four estimation questions, and `ds()` over rational grids for the five DS items (the symmetry statement is tested at 52 points). It parses all five options and requires exactly one to match: 40 of 40 confirmed. It also confirms 138 distractor claims (the arithmetic behind each named mistake), checks that numeric option lists ascend, that all 72 trap tags resolve to `concepts.yaml`, and recomputes all 10 exercise results. Every text field (773) rendered with `tools/lib/md.ts`: LaTeX compiles, no stray dollars, no em dashes. Changes before the final run: q34 moved from the endpoint 50 to 40 to keep it away from a familiar competition version, and one loose trap tag was removed from q38. Answers corrected by the check: 0. Discarded: 0. Validator: `gq8 sections 12, concepts 23, questions 40 (tagged 40), exercises 10`, 0 errors.

gq6 statistics and sets (2026-12-17). 22 concepts, 40 questions (11 easy, 14 medium, 15 hard, all Problem Solving), 10 exercises, 6 FAQ, 12 notes sections. `check_gq6.py` (run with `python3 -I` from the verification folder, about 7 seconds) recomputes every key by a second route: exact `Fraction` means, medians and variances of explicit lists, integer and quarter-step searches for unknown values (all three cases of the mean-equals-median question), every partition of 70 into 7 positive parts for the unique-mode median question, every set of five different integers for the range question, explicit sets with the stated mean and SD for the SD questions, and a region-by-region enumeration of all three-set Venn worlds for the overlap and least-overlap questions. Five non-numeric questions evaluate every option: the greatest-SD set, the SD after adding values at the mean and the I/II/III question on random non-constant lists, the combined-median question by explicit constructions for the four reachable values plus 20,000 random lists bounding the median to [20, 30], and the reflected z-score. Numeric options must ascend and exactly one must match: 40 of 40 confirmed. It also confirms 120 distractor claims (the arithmetic behind each named mistake and the counterexample lists quoted in explanations) and recomputes all 10 exercise results. All 126 trap tags resolve to `concepts.yaml`. Every text field (1,479) rendered with `tools/lib/md.ts`: LaTeX compiles, no stray dollars, no em dashes. Changes from the check and review: q32 had a distractor (56) whose stated mistake gives 24; replaced by 24. Before the first run, three explanations were rewritten because their supporting arithmetic or construction was wrong: q38 (the 27.5 construction gave 22.5; new lists), q33 (the argument against a median of 15 cited a wrong bound) and q39 (a wrong figure for the added squared deviations). Answers corrected by the check: 0. Discarded: 0. Validator: `gq6 sections 12, concepts 22, questions 40 (tagged 40), exercises 10`, 0 errors.

gv3 Critical Reasoning: inference, paradox, boldface, method (2026-12-17). 21 concepts, 40 questions (11 easy, 14 medium, 15 hard; 14 inference including one could-be-true EXCEPT, 10 paradox including one EXCEPT, 8 boldface, 8 method and dialogue replies), 10 exercises, 6 FAQ, 11 notes sections. Wrong-option trap tags use this topic's concepts plus gv1's `gv.scope`, `gv.conclusion` and `gv.prephrase` traps. `check_gv3.py`: 40 questions, 0 problems; 160 of 160 wrong options labelled (wrong move 20, out of scope 17, plausible not proven 15, wrong relation 11, deepens 10, irrelevant difference 8, role reversed 8, one side only 7, too strong 6, others 58); keys 8 each on A to E by the pilot's `(3 × n) mod 5` rule; no em dashes, no dollars, no `verified` field. Every question was re-solved cold after writing: for inference, the key was proved from the passage and a consistent counter-situation was built for each other option; for paradox, each option was tested against both facts; for boldface, each argument was mapped by side and role; for method, every verb in each option was checked against the passage. The number questions were checked by hand construction (q12 overlap bounds, q14 shares, q16 revenue, q27 integer score lists summing to 2,880, q28 and q29 hidden quantities). Two questions were rewritten in review: q27 (with distinct whole-number scores, two distractors, "an eliminated score below 60" and "the top score above 80", were in fact forced; replaced by options with explicit integer counterexamples) and q29 (a patent co-filed by two engineers would break the per-patent arithmetic; the stem now says each patent has one filer). Wording fixes, not answer changes: q04 (one explanation), q11 and q39 (pronouns). While drafting, about eight distractors were dropped because they could be argued to resolve the paradox (for example a fault-rate option in q31, a pastry-sales option in q33, a study-population option in q19). Exercises reviewed the same way; x07 had a second non-explanation and was fixed. Discarded: 0. Validator: `gv3 sections 11, concepts 21, questions 40 (tagged 40), exercises 10`, 0 errors. Not yet done: an independent blind solve.

gq4 exponents and roots (2026-12-17). 22 concepts, 40 questions (11 easy, 14 medium, 15 hard, all Problem Solving), 10 exercises, 6 FAQ, 11 notes sections. `check_gq4.py` (run with `python3 -I` from the verification folder) parses every option from its LaTeX into a number or a function of the variables, so it tests what the engine shows, and recomputes each key by a second route: exact integer and `Fraction` arithmetic, integer searches for exponent equations and counts (all pairs $(x, y)$ with $x^y = 4^6$, all $n$ with $7.5 < \sqrt{n} < 8.2$), a rational grid in steps of 1/16 for the sign-condition and must-be questions, every option chain tested on 63 points of $(-1, 0)$ for the ordering question, three test points for each expression question, exact 12th powers for the root comparison, and bisection for the two exponential equations and the reciprocal-sum question. Exactly one option must match: 40 of 40 confirmed. It also confirms 112 distractor claims (the arithmetic behind each named mistake), checks that numeric option lists ascend, and recomputes all 10 exercise results. All 126 trap tags resolve to `concepts.yaml` (this topic's concepts plus `gq.sqrt-of-square`, `gq.special-products`, `gq.test-cases` and `gq.answer-the-question`). Every text field (1,542) rendered with `tools/lib/md.ts`: LaTeX compiles, no stray dollars, no em dashes. Changes from the check and review: q37 had two options out of ascending order (fixed); a notes pitfall used $2^1 + 2^1$ as a counterexample to adding exponents, which it is not (replaced by $2^1 + 2^2$); one loose trap tag was removed from q20; a square-root equation was dropped from the draft because gq3 already has one of the same shape. Answers corrected by the check: 0. Discarded: 0. Validator: `gq4 sections 11, concepts 22, questions 40 (tagged 40), exercises 10`, 0 errors.

gv2 Critical Reasoning: strengthen, weaken, evaluate (2026-12-17), independent blind solve. The export tool only exports published questions and all 40 are drafts, so the blind set was exported from a scratch copy of `content/` with the status flipped there; the real file was not touched for that. One solver (a single agent, not the two the skill asks for) solved all 40 from `blind.json` alone, without opening `questions.yaml`, `exercises.yaml` or `notes.md`, and committed its answers before reading any explanation. First pass: 40 of 40 matched the key, 39 with high confidence, 2 at medium (q12 trend strengthener, q16 loyalty-card EXCEPT), none flagged with a second defensible option. The explanation check (run by the same agent after committing) found every option explanation consistent with its own text, exactly one explanation marked correct per question, and that one agreeing with the `correct` flag in all 40. Judged ambiguous or wrong: 0; fixed: 0. Marked verified by the compare tool: 0 of 40. The compare step was not run against the real content because a single solver duplicated as "solver 2" would make the tool record `blind-2+why`, which overstates the check; the topic still needs a proper two-solver round once its questions are published. Validator: gmat 0 errors, 0 warnings.

gv3 independent blind solve (2026-12-17). One verifier solved all 40 questions from the `export-blind` set only (stems and shuffled options, no keys, explanations or notes), then ran the explanation check on `export-why` and `compare`. The questions are still `draft`, which the exporter skips, so the run used a scratch copy of the content with the topic's statuses flipped to published; nothing in the repo was published. First pass: 40 of 40 matched the key, 39 with high confidence. One question was flagged: q21 (boldface), where the closing Sunday-opening recommendation had no conclusion marker, so "the first is the main conclusion" was arguable. Fixed with the smallest edit, "So" before the last sentence; key and explanations unchanged, and the re-solve agreed. Judged wrong: 0; ambiguous and fixed: 1. Explanations: every item has exactly one option explained as correct, and each distractor's explanation addresses its own text. Unverified: all 40 remain without a `verified` field, because `compare` only writes it into the content it is pointed at (here the scratch copy) and only for published questions; the run also had one solver, not the two the skill asks for. Publish the topic and rerun `/verify-topic gmat gv3` with two fresh solvers to record `verified`. Validator: `gmat: 0 errors, 0 warnings`.

gv1 Critical Reasoning: structure and assumptions (2026-12-17), independent blind solve. All 40 questions are `draft`, which `export-blind` skips, so the blind set was exported from a scratch copy of `content/` with the statuses flipped there; nothing in the repo was published. One solver (a single agent, not the two the skill asks for) solved all 40 from `blind.json` only, without opening `questions.yaml`, `exercises.yaml` or `notes.md`, and saved its answers before reading any explanation. First pass: 40 of 40 matched the key, 34 with high confidence and 6 at medium (q03, q13, q21, q26, q32, q40); none flagged with a second defensible option. Explanation check on `why.json`: exactly one option explained as correct per question, agreeing with the key, and no explanation contradicts another. Judged ambiguous or wrong: 0; fixed: 0. Marked verified: 0 of 40. `compare` can write `verified` into draft questions, but with one solver filed twice it records `blind-2+why`, which overstates the check, so the field was left absent (`compare` was rerun with no second solver, which removes it; the file's original formatting was then restored, content unchanged). Difficulty: even the 15 hard items fell quickly to standard prephrases (alternative cause, representativeness, rate versus count, rebound effect); only q26, q32 and q40 had a second option worth a second look. Publish the topic and rerun `/verify-topic gmat gv1` with two fresh solvers to record `verified`. Validator: `gmat: 0 errors, 0 warnings`.

gv3 difficulty pass (2026-12-17). Reason: the blind solve was clean but easy for a 705 target. Rewritten: 23 questions, all 15 hard (q26 to q40) and 8 medium (q13, q15, q16, q18, q20, q23, q24, q25); easy items, q12, q14, q17, q19, q21 (with its "So" fix) and q22 kept. Ids, levels, family spread, key positions and trap labels kept. What changed: inference keys are now modest or oddly specific (q26 "some diploma holders were not composition students", q15 "some coins were placed after Brenn's reign began"), next to options that are very likely but need one unstated fact, reverse a conditional or carry "most" into a subgroup; the number questions gained hidden constraints (q27 distinct whole scores force a top score of at least 92, q28 a red/oak split, q29 pigeonhole on 25 filers); paradox items carry an option that explains one fact only and one that would resolve only with an added assumption (q18, q31, q32, q33), and q33 now blocks the familiar "waste now sold" answer in the passage; boldface items (q20, q35, q36, q37) have counter-positions, intermediate conclusions and options that differ in one label (rejects versus says unsupported, accepted evidence versus opposed position, intermediate versus main); method items ask about one sentence's job, so a second option describes a real feature done elsewhere (q23, q38, q39, q40). Each inference distractor has a counter-world in its `why`; the number worlds are checked in `verification/check_gv3_numbers.py` (16 checks, all pass). Notes: the Ostrow chaining example was updated to the new q13. Blind solver, before (earlier run): 40 right, 0 wrong, 39 sure, 0 flagged after the q21 fix. After, round 1 (fresh Opus solver, stems and options only): 40 right, 0 wrong, 0 unsure, 0 flagged; 38 sure and 2 fairly sure (q09, q13); every hard item had a named tempting option, but some were weak (q33, q34, q38 to q40), so these five were hardened again (q33 passage blocks the waste story, q34 EXCEPT answer is non-subscriber ad income, q38 adds a conversion-rate trap, q39 a wording-versus-purpose trap, q40 a single-case trap). Round 2 (second fresh solver, the five changed items only): 5 right, 0 flagged, 1 fairly sure (q33), tempting options named on four of five (none on q34). Ambiguities found and fixed: none flagged by either solver; in drafting, options were dropped or reworded where they could be argued to resolve or to follow (q13 "some high-estimate paintings had one expert", since "most" allows all; q20 "could by itself account" instead of "would cut by at least that much", which made "rejects as false" defensible; q16 a total-passes option that depends on prices; q27 and q29 options that turned out forced). `verified` not written; status stays draft. `check_gv3.py`: 0 problems. Validator: `gmat: 0 errors, 0 warnings`.

gv2 difficulty pass (2026-12-17). Trigger: the earlier blind solve got 40 of 40, 38 with full confidence, and judged the hard items to be 500 to 600 level. 25 questions rewritten: all 15 hard (q26 to q40) and 10 medium (q12, q13, q15, q17, q18, q20, q21, q22, q24, q25); easy items and q14, q16, q19 and q23 unchanged. Ids, levels (11, 14, 15), question types, key positions (8 each on A to E), trap labels and an explanation on every option are kept; all scenarios remain original. Difficulty now comes from: a second-best option that addresses the gap too weakly (q12, q24, q26, q29, q32, q34), arithmetic on shares and totals where the tempting option goes the other way once computed (q15, q25, q26, q38), correct answers that must be inferred or read like bad news (q13, q22, q28, q30, q32, q33, q37, q40), rival causes whose timing makes them strengthen (q27), scope shifts between evidence and conclusion (q21, q28), and EXCEPT items whose four weakeners or strengtheners work in different ways. Correct options were also shortened, because the old ones were the longest option in 36 of 40 questions. Blind solving: fresh Opus solvers, given only stems and shuffled options (no keys, tags or explanations), answered with a confidence and their most tempting alternative. Before (earlier run): 40 right, 0 wrong, 38 at full confidence, 0 flagged. Round 1 on the rewritten set: 40 right, 0 wrong, 0 unsure; of the 15 hard items, 10 "sure" and 5 "fairly sure"; 3 soft flags (q17, q32, q34) that each named one option as stronger. The ten hard items answered "sure" with a weak alternative were reworked where possible (q27, q28, q30, q35, q37, q40) together with q17, and a second fresh solver took those plus q32 and q34: 9 of 9 right, 6 sure and 3 fairly sure, 0 unsure, a real tempting alternative named on each (for example the mistimed rival cause in q27 and the members who could not get a session in q37); q32 and q34 flagged again only as "the other option also strengthens, but this one is stronger", which is the designed second-best, so they were kept. Ambiguity fixes: q17 (an option about spare capacity after 9 a.m. was arguable as a weak strengthener; replaced by an evening-congestion option) and q34 (the second solver showed that a distractor's "different test, one they had never taken before" contradicted its own start-and-end comparison; reworded, and a third fresh solver answered the item correctly with no flag). Honest limit: a strong solver still gets every item right, and on about half of the hard items it is sure; the hard set now reads closer to the 650 to 700 band than to the top of the scale. `check_gv2.py`: 40 questions, 0 problems. Validator: `gmat: 0 errors, 0 warnings`. No `verified` field written; status stays draft.

## Effort for the remaining fifteen topics

Based on the pilots, one complete topic (notes, about 20 concepts, 40 verified questions, 10 exercises, FAQ) is one focused agent session of roughly 2 to 3 hours.

- Quant gq2 to gq8 (7 topics): about 2 hours each, easy to verify by script. About 15 hours.
- Critical Reasoning gv2 and gv3: about 3 hours each, review-heavy. About 6 hours.
- Reading Comprehension gv4 and gv5: 8 to 10 original passages each plus questions, about 4 to 5 hours each, and best done after engine change 4 (shared stimulus). About 9 hours.
- Data Insights gd2 to gd4: original tables, charts and multi-tab sets, about 4 hours each, and blocked in practice on engine changes 4 and 5. About 12 hours.
- Strategy gs1: notes, concepts and a short scenario quiz, about 2 hours.

Total about 45 agent hours, plus a blind verification round per topic once the questions are published, and Álvaro's own spot check of the hard Verbal items. Doing Quant and Critical Reasoning first needs no engine work.
