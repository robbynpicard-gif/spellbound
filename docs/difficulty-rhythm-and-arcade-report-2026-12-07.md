# Difficulty rhythm and Arcade — The Hundred Levels: report (2026-12-07)

_Dated report for D-133 (owner brief), D-134 (Academy) and D-135 (Arcade). Every number is **Experimental**. **Automated verification only:** synthetic typists are not human players, and passing simulations do not mean the experience is balanced. Human playtesting has not been done._

## Method

- **Academy:** `bun tools/spell-loop-report.ts`. The real engine runs each apprenticeship from Learn through the Boss Examination with its real starting bank, the D-116 controller on.
  - **Typist:** casts by the documented `castDecision` policy and seeks spell scrolls when its bank is at most half full (`seekTarget`).
  - **Comparison:** 4 seeds per row against the D-130 Academy (`'academy-d130'`).
  - **Columns:** a lull is a stretch with no pressure event, surge or climax on. "Claimed for a full spell" counts fizzled scrolls, a wasted opportunity, as does "spell scrolls lost". "Time bank ≥ 75 %" measures stockpiling.
- **Arcade:** `bun tools/arcade-hundred-report.ts`. The real engine runs The Hundred Levels with typists from 60 to 240 WPM who cast by the same policy, 4 seeds each, with a 90-minute cap.

## Academy (D-134)

## Academy apprenticeships: D-130 → current (4 seeds, casting and seeking typist, controller on)

| Exam · WPM | Cleared | Minutes | Lulls/min | Mean lull s | p90 lull s | Time in lulls | Captures/min | Casts/min | Scrolls claimed/min | Claimed for a full spell | Spell scrolls lost/min | Time a learned spell is empty | Time bank ≤ 25 % | Time bank ≥ 75 % | Breaches |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 · 60 | 100% → 100% | 4.5 → 4.5 | 5.1 → 6.2 | 5.8 → 3.5 | 9.0 → 6.0 | 49% → 36% | 63 → 63 | 0.6 → 1.0 | 16.8 → 15.4 | 90% → 86% | 0.0 → 0.2 | 0% → 0% | 0% → 0% | 88% → 88% | 0.0 → 2.0 |
| 1 · 90 | 100% → 100% | 3.6 → 3.6 | 5.0 → 6.4 | 5.8 → 3.4 | 9.0 → 5.5 | 49% → 36% | 84 → 84 | 0.1 → 0.1 | 21.8 → 19.4 | 93% → 92% | 0.0 → 0.0 | 0% → 0% | 0% → 0% | 91% → 90% | 0.0 → 0.5 |
| 1 · 120 | 100% → 100% | 3.2 → 3.2 | 5.3 → 6.1 | 5.3 → 3.5 | 8.3 → 6.0 | 47% → 36% | 100 → 102 | 0.1 → 0.0 | 25.1 → 23.3 | 93% → 93% | 0.0 → 0.0 | 0% → 0% | 0% → 0% | 90% → 89% | 0.3 → 0.0 |
| 1 · 160 | 100% → 100% | 2.7 → 2.7 | 4.9 → 5.9 | 5.9 → 4.0 | 9.0 → 6.0 | 48% → 39% | 127 → 127 | 0.0 → 0.0 | 33.9 → 30.6 | 95% → 94% | 0.0 → 0.0 | 0% → 0% | 0% → 0% | 90% → 88% | 0.0 → 0.0 |
| 3 · 60 | 100% → 100% | 4.9 → 4.9 | 4.9 → 6.0 | 6.1 → 3.6 | 9.5 → 6.0 | 50% → 36% | 55 → 55 | 1.1 → 1.2 | 14.6 → 12.1 | 66% → 60% | 0.0 → 0.1 | 0% → 4% | 2% → 3% | 78% → 70% | 1.5 → 0.8 |
| 3 · 90 | 100% → 100% | 3.9 → 3.8 | 5.1 → 6.0 | 5.7 → 3.5 | 8.6 → 6.0 | 48% → 35% | 74 → 76 | 1.0 → 0.5 | 20.4 → 18.2 | 71% → 70% | 0.0 → 0.0 | 0% → 0% | 3% → 3% | 81% → 78% | 0.0 → 0.0 |
| 3 · 120 | 100% → 100% | 3.4 → 3.3 | 5.0 → 6.0 | 5.9 → 3.6 | 9.0 → 6.0 | 49% → 36% | 90 → 91 | 0.3 → 0.3 | 25.1 → 21.5 | 76% → 72% | 0.0 → 0.0 | 0% → 0% | 3% → 4% | 79% → 78% | 0.0 → 0.3 |
| 3 · 160 | 100% → 100% | 2.9 → 2.9 | 5.2 → 6.1 | 5.4 → 3.7 | 9.0 → 6.0 | 47% → 37% | 116 → 117 | 0.0 → 0.0 | 31.6 → 29.3 | 79% → 77% | 0.0 → 0.0 | 0% → 0% | 3% → 4% | 78% → 78% | 0.0 → 0.0 |
| 5 · 60 | 100% → 100% | 6.4 → 6.4 | 5.0 → 5.9 | 5.9 → 3.6 | 9.0 → 6.0 | 50% → 36% | 40 → 40 | 3.8 → 3.8 | 11.8 → 9.9 | 49% → 38% | 0.2 → 0.1 | 63% → 65% | 5% → 5% | 0% → 0% | 4.3 → 4.5 |
| 5 · 90 | 100% → 100% | 4.8 → 4.7 | 5.1 → 6.1 | 5.7 → 3.5 | 9.5 → 5.8 | 49% → 35% | 57 → 59 | 2.5 → 2.1 | 15.6 → 15.6 | 55% → 57% | 0.0 → 0.0 | 55% → 39% | 4% → 4% | 9% → 12% | 0.3 → 0.0 |
| 5 · 120 | 100% → 100% | 4.0 → 4.1 | 5.1 → 6.0 | 5.6 → 3.5 | 9.0 → 6.0 | 47% → 35% | 72 → 72 | 2.0 → 1.8 | 19.9 → 17.1 | 61% → 54% | 0.0 → 0.0 | 28% → 36% | 4% → 4% | 21% → 18% | 0.0 → 0.0 |
| 5 · 160 | 100% → 100% | 3.4 → 3.4 | 5.1 → 6.1 | 5.5 → 3.6 | 9.0 → 6.0 | 47% → 37% | 92 → 93 | 2.1 → 2.1 | 26.7 → 23.7 | 64% → 61% | 0.0 → 0.0 | 17% → 31% | 5% → 5% | 37% → 19% | 0.0 → 0.0 |
| 7 · 60 | 100% → 100% | 7.3 → 7.3 | 5.0 → 5.9 | 5.9 → 3.5 | 9.0 → 5.5 | 49% → 35% | 36 → 36 | 9.3 → 9.3 | 11.2 → 10.2 | 4% → 2% | 0.3 → 0.2 | 99% → 99% | 51% → 74% | 0% → 0% | 14.8 → 18.0 |
| 7 · 90 | 100% → 100% | 5.6 → 5.4 | 5.0 → 5.9 | 6.0 → 3.7 | 9.0 → 6.0 | 50% → 36% | 50 → 51 | 7.6 → 6.9 | 14.1 → 12.6 | 11% → 11% | 0.0 → 0.0 | 82% → 90% | 31% → 26% | 0% → 0% | 2.5 → 1.3 |
| 7 · 120 | 100% → 100% | 4.8 → 4.7 | 5.0 → 6.1 | 5.8 → 3.5 | 9.0 → 6.0 | 48% → 35% | 61 → 62 | 8.4 → 7.4 | 16.9 → 15.4 | 13% → 15% | 0.1 → 0.0 | 81% → 87% | 16% → 16% | 1% → 0% | 0.5 → 0.3 |
| 7 · 160 | 100% → 100% | 3.9 → 3.9 | 4.9 → 6.1 | 5.8 → 3.5 | 9.0 → 6.0 | 47% → 36% | 80 → 80 | 9.4 → 9.1 | 21.9 → 21.1 | 19% → 19% | 0.0 → 0.0 | 77% → 74% | 11% → 13% | 5% → 2% | 0.0 → 0.0 |
| 9 · 60 | 25% → 75% | 6.4 → 7.5 | 5.0 → 5.8 | 6.0 → 3.7 | 9.0 → 5.5 | 51% → 35% | 31 → 32 | 8.4 → 8.1 | 8.3 → 8.6 | 0% → 0% | 0.7 → 0.6 | 99% → 99% | 91% → 98% | 0% → 0% | 24.0 → 24.8 |
| 9 · 90 | 100% → 100% | 5.9 → 5.8 | 5.0 → 5.7 | 6.0 → 3.7 | 9.0 → 6.0 | 50% → 36% | 47 → 49 | 6.4 → 7.6 | 13.3 → 12.8 | 17% → 15% | 0.0 → 0.0 | 96% → 99% | 15% → 21% | 0% → 0% | 1.3 → 2.0 |
| 9 · 120 | 100% → 100% | 5.0 → 4.9 | 4.8 → 5.8 | 6.0 → 3.6 | 9.0 → 5.8 | 49% → 35% | 61 → 61 | 5.5 → 5.5 | 17.4 → 15.5 | 32% → 22% | 0.0 → 0.0 | 96% → 96% | 14% → 16% | 0% → 0% | 0.5 → 0.8 |
| 9 · 160 | 100% → 100% | 4.0 → 4.0 | 4.9 → 5.9 | 5.8 → 3.6 | 9.0 → 6.0 | 48% → 36% | 80 → 85 | 6.9 → 6.7 | 21.5 → 21.8 | 32% → 29% | 0.0 → 0.0 | 92% → 87% | 15% → 17% | 0% → 0% | 0.0 → 0.0 |

## Reference: the Academy's Endless, first 3 minutes: D-130 → current

| Exam · WPM | Cleared | Minutes | Lulls/min | Mean lull s | p90 lull s | Time in lulls | Captures/min | Casts/min | Scrolls claimed/min | Claimed for a full spell | Spell scrolls lost/min | Time a learned spell is empty | Time bank ≤ 25 % | Time bank ≥ 75 % | Breaches |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 · 90 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 67 → 68 | 6.7 → 5.9 | 17.2 → 15.4 | 32% → 25% | 0.2 → 0.2 | 0% → 0% | 3% → 3% | 60% → 53% | 1.0 → 0.8 |
| 3 · 120 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 89 → 89 | 1.9 → 1.8 | 23.0 → 20.1 | 65% → 61% | 0.1 → 0.0 | 0% → 0% | 3% → 3% | 81% → 77% | 0.5 → 0.8 |
| 5 · 90 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 51 → 51 | 8.7 → 7.8 | 14.7 → 13.2 | 14% → 11% | 0.2 → 0.1 | 83% → 92% | 14% → 16% | 0% → 0% | 1.0 → 1.8 |
| 5 · 120 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 67 → 68 | 6.0 → 5.6 | 19.3 → 17.1 | 33% → 30% | 0.0 → 0.0 | 58% → 74% | 6% → 6% | 17% → 14% | 0.0 → 0.0 |
| 7 · 90 | 0% → 0% | 2.9 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 48% → 47% | 50 → 47 | 12.2 → 11.4 | 15.4 → 12.9 | 5% → 3% | 0.3 → 0.3 | 99% → 99% | 72% → 98% | 0% → 0% | 4.5 → 4.3 |
| 7 · 120 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 62 → 59 | 11.6 → 9.8 | 20.6 → 16.2 | 8% → 5% | 0.0 → 0.1 | 97% → 97% | 37% → 45% | 0% → 0% | 0.3 → 0.5 |
| 9 · 90 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 51 → 51 | 13.3 → 12.3 | 16.0 → 14.6 | 3% → 3% | 0.3 → 0.5 | 98% → 98% | 87% → 99% | 0% → 0% | 4.0 → 3.8 |
| 9 · 120 | 0% → 0% | 3.0 → 3.0 | 5.2 → 5.2 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 63 → 66 | 12.0 → 12.0 | 18.8 → 19.7 | 6% → 7% | 0.0 → 0.0 | 97% → 98% | 38% → 37% | 0% → 0% | 0.3 → 0.5 |

### Reading

- **Low-pressure periods:** shorter in every row. Mean lull 5.8 → 3.6 s, longest (p90) 9 → 6 s, time in lulls 49 % → 36 %. Lulls are slightly more frequent (about 5 → 6 per minute) because peaks come more often.
- **Difficulty and length preserved:**
  - Clear rates are unchanged or better in every row; the slowest Exam 9 typist improves from 25 % to 75 %.
  - Minutes per apprenticeship and captures per minute are unchanged.
  - Breaches change by about 1 per run or less, except Exam 7 at 60 WPM (14.8 → 18.0, still clearing).
  - Word lengths are identical by construction (tested).
- **Casting cadence (target: about one cast every 10–15 s, 4–6 per minute):**
  - **Met from Exam 7:** 5.5–9 casts per minute, one every 7–11 s.
  - **Not met in Exams 1–5:** 0–4 per minute. There the synthetic typist rarely meets a moment its cautious policy treats as needing a spell.
- **Depletion and stockpiling:**
  - **Late exams:** from Exam 7 a learned spell is empty 74–99 % of the time and the bank is almost never ≥ 75 % full.
  - **Exams 1–3:** the bank sits ≥ 75 % full 70–90 % of the time, and 60–94 % of claimed scrolls fizzle for a full spell.
  - **Verdict:** with the 8-charge bank kept as D-133 asked, **stockpiling undermines the loop in the early apprenticeships** for this typist. Whether it does for human players, who may cast more freely, is the main playtest question (Q-39).
- **Supply:** steadier than D-130. The base chance rises 0.20 → 0.22 and the pre-surge rise shrinks (0.50 for 7 s → 0.32 for 5 s). No emergency drops: the D-132 need-driven rules are off. Spell scrolls lost to the Ward stay near zero except for the slowest typists.
- **Endless:** keeps its own timeline; only the relief and idle values changed there. Casting stays at about 6–13 per minute.

## Arcade — The Hundred Levels (D-135)

## The curve (authored values)

| Level | Score to reach | Step | Demand (gameplay WPM) | Spawn ms | Fall s | Max on field | Mean length | Words ≤ 3 letters | Spell mix: SLOW / BARRIER / WIND / FIRE / ICE / SHOCK / ALTER / HARVEST |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 5,000 | 28 | 1674 | 14.0 | 5 | 2.91 | 78% | 30 / 25 / 20 / 9 / 7 / 4 / 3 / 2 |
| 10 | 54,000 | 7,250 | 51 | 981 | 13.0 | 6 | 3.16 | 73% | 28 / 24 / 19 / 9 / 8 / 5 / 4 / 3 |
| 20 | 137,750 | 9,750 | 76 | 698 | 11.9 | 7 | 3.44 | 66% | 26 / 22 / 18 / 10 / 8 / 6 / 5 / 5 |
| 30 | 246,500 | 12,250 | 102 | 555 | 10.8 | 8 | 3.71 | 60% | 24 / 20 / 17 / 10 / 9 / 7 / 6 / 7 |
| 40 | 380,250 | 14,750 | 127 | 470 | 9.7 | 9 | 3.98 | 55% | 22 / 19 / 16 / 10 / 9 / 8 / 7 / 8 |
| 50 | 539,000 | 17,250 | 153 | 412 | 8.6 | 10 | 4.24 | 49% | 20 / 17 / 15 / 10 / 10 / 9 / 8 / 10 |
| 60 | 722,750 | 19,750 | 178 | 371 | 7.4 | 12 | 4.50 | 43% | 17 / 15 / 14 / 11 / 11 / 11 / 10 / 12 |
| 70 | 931,500 | 22,250 | 204 | 339 | 6.3 | 13 | 4.76 | 38% | 15 / 14 / 13 / 11 / 11 / 12 / 11 / 13 |
| 80 | 1,165,250 | 24,750 | 229 | 315 | 5.2 | 14 | 5.01 | 32% | 13 / 12 / 12 / 11 / 12 / 13 / 12 / 15 |
| 90 | 1,424,000 | 27,250 | 255 | 295 | 4.1 | 15 | 5.25 | 27% | 11 / 11 / 11 / 12 / 12 / 14 / 13 / 16 |
| 100 | 1,707,750 | 29,750 | 280 | 278 | 3.0 | 16 | 5.49 | 21% | 9 / 9 / 10 / 12 / 13 / 15 / 14 / 18 |

Clearing level 100 takes 1,737,500 points in all.

## Runs (4 seeds, casting typist, 90-minute cap)

| Typist WPM | Level reached (mean · best) | Cleared 100 | Minutes survived | Points/min | Captures/min | Casts/min | Spell scrolls claimed/min | Breaches | Minutes per level, levels 1–10 / 11–30 / 31+ |
|---|---|---|---|---|---|---|---|---|---|
| 60 | 29 · 33 | 0 of 4 | 37.3 | 6538 | 53 | 0.7 | 8.1 | 9.0 | 0.85 / 1.53 / 1.29 |
| 90 | 43 · 44 | 0 of 4 | 44.1 | 9650 | 67 | 0.7 | 9.8 | 9.0 | 0.64 / 1.02 / 1.44 |
| 120 | 55 · 62 | 0 of 4 | 42.6 | 15142 | 79 | 1.4 | 11.5 | 9.0 | 0.53 / 0.64 / 0.96 |
| 160 | 67 · 71 | 0 of 4 | 33.6 | 25948 | 93 | 1.5 | 13.7 | 9.0 | 0.48 / 0.41 / 0.57 |
| 200 | 85 · 93 | 0 of 4 | 27.2 | 48791 | 109 | 2.3 | 15.7 | 9.0 | 0.37 / 0.32 / 0.31 |
| 240 | 92 · 95 | 0 of 4 | 29.0 | 51901 | 120 | 2.2 | 17.7 | 9.0 | 0.37 / 0.31 / 0.31 |

## Spell scrolls that actually fell, by level band (all runs)

| Levels | Scrolls | SLOW | BARRIER | WIND | FIRE | ICE | SHOCK | ALTER | HARVEST |
|---|---|---|---|---|---|---|---|---|---|
| 1–10 | 1000 | 31% | 26% | 15% | 6% | 8% | 4% | 6% | 3% |
| 11–25 | 2755 | 25% | 23% | 20% | 9% | 9% | 5% | 4% | 6% |
| 26–50 | 3769 | 22% | 18% | 17% | 10% | 10% | 9% | 6% | 8% |
| 51–75 | 2366 | 16% | 15% | 15% | 11% | 11% | 11% | 10% | 11% |
| 76–100 | 820 | 13% | 13% | 14% | 11% | 11% | 12% | 13% | 14% |

### Reading

- **Escalation:** one straight line across all 100 levels.
  - Demand rises from 28 to 280 gameplay WPM and fall time from 14 s to 3 s; at most 16 scrolls on the field. The spawn floor (260 ms) and fall floor (3 s) are never crossed.
  - Spawn interval and fall time each swing by up to ±18 % and ±10 % within a level (seeded).
- **Level 100 is out of reach:** no simulated typist cleared it. A tireless, near-perfect 240 WPM synthetic typist averages Level 92 (best 95), and a 200 WPM one averages 85. The first calibration (top demand 230) let a 220 WPM typist clear it in about 32 minutes, so the top end was raised.
- **Where typists land and how fast:**
  - **Level reached:** 60 WPM ≈ Level 29, 90 ≈ 43, 120 ≈ 55, 160 ≈ 67.
  - **Time per level:** about 0.4–0.9 min in levels 1–10, about 1–1.5 min mid-run for typical typists, and about 0.3 min for the fastest.
  - **Run length:** 27–44 minutes before the Ward falls.
- **Score thresholds:** the owner's starting values (5,000, +250 per level) fit the actual scoring.
  - Strong typists pass several hundred points per capture with Combo and Rush, so later levels go by at about the pace of the early ones.
  - Multi-level jumps happen occasionally (for example after a Harvest). They are fair because the field carries on unchanged.
- **Spell distribution:** the scrolls that actually fell follow the authored mix. Levels 1–10: Slow 31 %, Barrier 26 %, Wind 15 %, Harvest 3 %. Levels 76–100: every spell 11–14 %. Every spell appears in every band.
- **Casting in Arcade** is low for this typist (0.7–2.3 per minute). The shared 8 → 12 charge pool and the cautious cast policy both cap it. Human casting cadence is a playtest question (Q-40).

## Not measured

Human enjoyment; whether lulls now feel right; whether stockpiling happens in human play; readability at Arcade levels 80–100; how long human Arcade runs last; and whether the score thresholds feel fair to humans.
