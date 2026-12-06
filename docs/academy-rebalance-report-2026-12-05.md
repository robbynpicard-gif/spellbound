# Academy rebalance report (2026-12-05)

_Dated report for D-129 (owner decision) and D-130 (implementation). Every number is **Experimental**. Synthetic typists are not human players; this is a measuring stick, not a prediction._

**Method:** `bun tools/academy-rebalance-report.ts`. The real `GameEngine` runs each apprenticeship from Learn through the Boss Examination.
- **Typist:** the simulation typist casts learned spells by the documented `castDecision` policy. Each run starts with the apprenticeship's real starting bank, and the D-116 controller is on, as in play.
- **Seeds:** 4 per row.
- **Baseline:** `ACADEMY_BASELINE_RULES` (`'academy-d128'`), the Academy as merged in D-128: same pace, shared events, shared charge pool, 0.144 drops, full quotas and boss timers.
- **Columns:**
  - "Arrivals/min peak/rest" counts scrolls spawned while a surge (or the boss climax) is on, and during the rest after it.
  - "Spell scrolls before a surge" is the share of spell scrolls that appeared in the 7 s before a surge began.

## Academy: D-128 baseline → D-130 (4 seeds, casting typist, controller on)

| Exam | WPM | Cleared | Minutes to clear | Scrolls/min | Mean fall s | Arrivals/min peak/rest | Fall s peak/rest | Breaches | Spell scrolls/min | Casts/min | Spell scrolls before a surge | Mean length | Words ≤ 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 60 | 100% → 100% | 6.3 → 4.6 | 63.5 → 64.4 | 12.80 → 12.18 | 74/51 → 92/33 | 12.4/13.0 → 11.3/14.6 | 0.8 → 0.5 | 9.5 → 16.3 | 0.9 → 0.9 | 26% → 41% | 2.70 → 2.72 | 91% → 90% |
| 1 | 90 | 100% → 100% | 4.9 → 3.6 | 86.5 → 84.6 | 12.63 → 12.12 | 102/71 → 109/40 | 12.3/12.8 → 11.1/14.3 | 0.3 → 0.0 | 12.1 → 21.9 | 0.0 → 0.1 | 24% → 41% | 2.71 → 2.73 | 90% → 89% |
| 1 | 120 | 100% → 100% | 4.3 → 3.2 | 104.9 → 102.2 | 12.61 → 12.06 | 120/87 → 134/53 | 12.3/13.3 → 11.1/15.4 | 0.0 → 0.3 | 15.3 → 25.5 | 0.0 → 0.1 | 22% → 47% | 2.72 → 2.75 | 90% → 89% |
| 1 | 160 | 100% → 100% | 3.6 → 2.7 | 132.8 → 131.3 | 12.51 → 11.95 | 145/108 → 167/72 | 12.2/12.9 → 11.0/14.5 | 0.0 → 0.0 | 16.7 → 34.6 | 0.0 → 0.0 | 26% → 46% | 2.75 → 2.77 | 89% → 88% |
| 3 | 60 | 100% → 100% | 6.8 → 4.9 | 56.6 → 56.6 | 12.51 → 11.92 | 68/43 → 83/29 | 12.1/12.8 → 10.9/14.1 | 1.8 → 0.5 | 9.0 → 14.8 | 0.4 → 0.8 | 24% → 38% | 3.25 → 3.27 | 70% → 69% |
| 3 | 90 | 100% → 100% | 5.3 → 3.9 | 76.7 → 75.3 | 12.31 → 11.74 | 92/50 → 108/33 | 11.9/13.1 → 10.5/14.2 | 0.3 → 0.3 | 11.5 → 20.7 | 0.2 → 0.7 | 19% → 43% | 3.26 → 3.31 | 70% → 67% |
| 3 | 120 | 100% → 100% | 4.6 → 3.4 | 94.5 → 90.8 | 12.29 → 11.78 | 111/74 → 128/40 | 11.9/12.7 → 10.8/14.0 | 0.0 → 0.0 | 13.8 → 25.4 | 0.1 → 0.3 | 26% → 44% | 3.27 → 3.33 | 68% → 66% |
| 3 | 160 | 100% → 100% | 3.9 → 2.9 | 121.6 → 117.5 | 12.20 → 11.63 | 136/87 → 145/48 | 11.9/12.3 → 10.7/14.8 | 0.0 → 0.0 | 18.7 → 32.0 | 0.0 → 0.0 | 25% → 45% | 3.30 → 3.33 | 66% → 65% |
| 5 | 60 | 100% → 100% | 8.6 → 6.4 | 44.6 → 48.2 | 11.98 → 11.17 | 55/34 → 83/17 | 11.5/12.0 → 10.3/14.2 | 5.0 → 1.5 | 6.3 → 13.1 | 0.6 → 3.6 | 18% → 35% | 4.62 → 4.63 | 13% → 13% |
| 5 | 90 | 100% → 100% | 6.6 → 4.9 | 60.7 → 66.8 | 11.74 → 10.94 | 77/46 → 113/20 | 11.3/11.9 → 9.8/13.8 | 0.8 → 0.0 | 9.1 → 18.3 | 0.6 → 2.7 | 20% → 38% | 4.64 → 4.68 | 13% → 12% |
| 5 | 120 | 100% → 100% | 5.5 → 4.1 | 76.8 → 83.8 | 11.67 → 10.90 | 96/50 → 134/31 | 11.3/12.0 → 9.9/14.2 | 0.0 → 0.0 | 10.5 → 23.0 | 0.4 → 2.5 | 18% → 40% | 4.67 → 4.71 | 13% → 12% |
| 5 | 160 | 100% → 100% | 4.6 → 3.4 | 99.8 → 111.3 | 11.56 → 10.89 | 117/69 → 155/52 | 11.4/12.0 → 10.1/12.6 | 0.0 → 0.0 | 15.9 → 30.8 | 0.2 → 2.1 | 18% → 46% | 4.69 → 4.71 | 13% → 13% |
| 7 | 60 | 100% → 100% | 10.5 → 7.2 | 39.7 → 43.2 | 11.15 → 10.33 | 52/23 → 80/9 | 10.8/11.5 → 9.4/13.0 | 21.8 → 9.8 | 5.8 → 11.0 | 4.0 → 8.6 | 20% → 40% | 6.03 → 6.09 | 8% → 8% |
| 7 | 90 | 100% → 100% | 7.8 → 5.5 | 52.1 → 57.3 | 11.12 → 10.25 | 69/36 → 102/16 | 10.5/12.0 → 9.4/12.3 | 2.5 → 2.3 | 7.6 → 14.6 | 1.8 → 7.2 | 21% → 38% | 6.06 → 6.09 | 8% → 8% |
| 7 | 120 | 100% → 100% | 6.6 → 4.7 | 63.1 → 72.3 | 11.06 → 10.29 | 83/43 → 118/21 | 10.7/11.1 → 9.3/12.4 | 0.5 → 0.0 | 9.3 → 19.5 | 1.4 → 7.8 | 20% → 39% | 6.09 → 6.11 | 8% → 8% |
| 7 | 160 | 100% → 100% | 5.3 → 3.9 | 84.4 → 95.7 | 10.93 → 10.17 | 109/52 → 147/31 | 10.5/11.5 → 9.3/11.6 | 0.0 → 0.0 | 12.7 → 25.9 | 1.4 → 9.2 | 21% → 42% | 6.14 → 6.15 | 8% → 8% |
| 9 | 60 | 25% → 50% | 12.1 → 8.4 | 38.9 → 42.7 | 10.97 → 10.06 | 53/22 → 80/9 | 10.8/12.2 → 9.4/12.8 | 30.3 → 23.3 | 6.1 → 11.3 | 3.8 → 8.1 | 22% → 37% | 7.05 → 7.06 | 3% → 3% |
| 9 | 90 | 100% → 100% | 8.5 → 5.9 | 47.1 → 54.0 | 10.88 → 10.00 | 63/26 → 93/14 | 10.8/11.4 → 9.3/12.7 | 5.0 → 0.8 | 6.5 → 14.5 | 1.6 → 5.6 | 21% → 34% | 7.01 → 7.04 | 4% → 4% |
| 9 | 120 | 100% → 100% | 7.1 → 5.0 | 58.4 → 67.2 | 10.74 → 9.98 | 78/35 → 114/23 | 10.3/11.3 → 9.0/12.1 | 0.3 → 0.0 | 8.0 → 18.2 | 1.5 → 5.1 | 22% → 39% | 7.05 → 7.07 | 4% → 4% |
| 9 | 160 | 100% → 100% | 5.7 → 4.0 | 77.3 → 90.9 | 10.67 → 9.77 | 100/41 → 144/34 | 10.4/11.4 → 8.9/12.2 | 0.0 → 0.0 | 11.0 → 24.7 | 1.0 → 6.1 | 19% → 39% | 7.07 → 7.08 | 4% → 4% |

## Without spells: the same typist never casts (4 seeds)

| Exam | WPM | Cleared | Breaches per run | With spells: breaches per run |
|---|---|---|---|---|
| 3 | 60 | 100% → 100% | 5.3 → 6.8 | 1.8 → 0.5 |
| 3 | 90 | 100% → 100% | 1.3 → 4.0 | 0.3 → 0.3 |
| 5 | 60 | 100% → 50% | 9.3 → 23.8 | 5.0 → 1.5 |
| 5 | 90 | 100% → 100% | 4.8 → 8.3 | 0.8 → 0.0 |
| 7 | 60 | 0% → 0% | 25.5 → 23.3 | 21.8 → 9.8 |
| 7 | 90 | 100% → 0% | 5.0 → 19.0 | 2.5 → 2.3 |
| 9 | 60 | 0% → 0% | 12.8 → 8.0 | 30.3 → 23.3 |
| 9 | 90 | 75% → 0% | 13.5 → 34.0 | 5.0 → 0.8 |

## Reading

- **Shorter, more intense:** clears take about 25–33 % less time. Surges bring 7–55 % more scrolls per minute, falling about 1.2 s faster; rests bring 17–61 % fewer (least for the fastest typists), falling 0.6–2.2 s slower. Overall scrolls per minute stay within −4 % to +18 %.
- **Spells needed and rewarding:**
  - **Supply:** spell scrolls appear about 1.6–2.3× as often, and about 40 % of them in the 7 s before a surge (about 20 % before).
  - **Use:** the casting typist casts several times more (up to 10×).
  - **Without spells:** a typist who never casts suffers many more breaches than before (for example, Exam 7 at 90 WPM: 5 → 19 per run, no longer clearing).
  - **With spells:** breaches mostly fall (Exam 7 at 60 WPM: 21.8 → 9.8).
- **Word lengths preserved:** the mean length moves by at most 0.06 letters and the share of words of 3 letters or fewer by at most 3 points. The Director's length choice ignores the rhythm by construction, so the small residue comes from different timing and adaptation.
- **Not measured:** human enjoyment, readability at real speed, and whether 8 charges per spell makes late apprenticeships too easy for a careful hoarder. The owner's playtest is the next check (Q-37).
