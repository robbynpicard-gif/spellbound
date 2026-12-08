# Core gameplay refinement report (2026-12-07)

_Dated report for D-137 (owner brief) and D-138 (implementation). Every number is **Experimental**. **Automated verification only:** synthetic typists are not human players. Their casting and seeking are simple documented heuristics, and passing simulations do not mean the experience is balanced. Human playtesting is the next check (Q-41)._

## Method

- **Tool:** `bun tools/core-refinement-report.ts` (`--academy`, `--arcade`, `--quick`; `EXAMS`, `WPM`, `AWPM`, `SEEDS` override the grid). The real `GameEngine` runs every encounter with 4 deterministic seeds.
- **Baseline:** the D-136 state, frozen as `ACADEMY_D136_TUNING` (rules `'academy-d136'`) and `ARCADE_D136_TUNING`. These are used only by simulations and tests.
- **Typists:** `typistAt(wpm)` (reaction, switching and typos that scale with speed). They cast by the documented `castDecision` policy and seek spell scrolls when their bank is at most half full (`seekTarget`). The "Do spells matter?" table runs the same typist with casting off.
- **Academy:** each apprenticeship runs from Learn through the Boss Examination with its real starting bank, with the D-116 controller on, as in play.
- **Arcade:** The Hundred Levels with all eight spells, no adaptation and a 90-minute cap.
- **Pressure** is measured from the typist's side. **Load** is the letter rate needed to clear the field before anything lands, divided by the typist's own rate.
  - **Peak:** a stretch of at least 1 s at load ≥ 0.75. Its intensity is the mean load, capped at 2.
  - **Low-pressure stretch:** load < 0.3.
- **Inventory:**
  - **Bank fill** is charges held across the learned spells as a share of 8 each.
  - **"Learned spells empty"** is the mean share of learned spells at zero.
  - **"Claimed for a full spell"** counts claimed scrolls that fizzled, which is wasted supply.

## Academy apprenticeships: D-136 → current (4 seeds, casting and seeking typist, controller on)

| Exam · WPM | Cleared | Breaches | Minutes | Captures/min | Peaks/min | Peak s | Peak load | Time in peaks | Low-pressure mean / p90 s | Time low | First cast s | Casts/min | Scrolls claimed/min | Claimed for a full spell | Bank ≥ 75 % | Bank ≤ 25 % | Learned spells empty |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 · 60 | 100% → 100% | 2.0 → 6.0 | 4.5 → 4.7 | 63 → 61 | 1.0 → 2.7 | 7.6 → 9.9 | 1.10 → 1.05 | 13% → 44% | 12.9 / 35.1 → 5.1 / 12.8 | 53% → 16% | 114 → 41 | 1.0 → 3.1 | 15.4 → 5.2 | 86% → 27% | 88% → 65% | 0% → 4% | 0% → 0% |
| 1 · 90 | 100% → 100% | 0.5 → 1.0 | 3.6 → 3.6 | 84 → 84 | 0.3 → 1.7 | 2.5 → 7.8 | 1.09 → 1.02 | 1% → 22% | 15.6 / 42.3 → 9.2 / 21.0 | 63% → 40% | 198 → 31 | 0.1 → 2.0 | 19.4 → 7.0 | 92% → 52% | 90% → 81% | 0% → 0% | 0% → 0% |
| 1 · 120 | 100% → 100% | 0.0 → 0.3 | 3.2 → 3.2 | 102 → 101 | 0.0 → 1.4 | 0.0 → 5.0 | 0.00 → 1.05 | 0% → 12% | 18.7 / 43.5 → 12.2 / 25.8 | 67% → 56% | – → 40 | 0.0 → 1.2 | 23.3 → 8.6 | 93% → 68% | 89% → 87% | 0% → 0% | 0% → 0% |
| 1 · 160 | 100% → 100% | 0.0 → 0.3 | 2.7 → 2.7 | 127 → 126 | 0.0 → 1.2 | 0.0 → 3.4 | 0.00 → 0.97 | 0% → 7% | 10.9 / 39.7 → 10.3 / 24.8 | 75% → 62% | – → 61 | 0.0 → 1.0 | 30.6 → 11.1 | 94% → 72% | 88% → 86% | 0% → 0% | 0% → 0% |
| 2 · 60 | 100% → 100% | 1.8 → 7.0 | 4.7 → 4.8 | 60 → 58 | 1.2 → 1.7 | 5.7 → 10.9 | 1.03 → 1.11 | 11% → 30% | 10.6 / 32.3 → 5.0 / 15.2 | 50% → 18% | 88 → 42 | 1.0 → 2.2 | 14.2 → 7.4 | 75% → 53% | 81% → 11% | 2% → 2% | 0% → 11% |
| 2 · 90 | 100% → 100% | 1.0 → 2.5 | 3.7 → 3.7 | 81 → 81 | 0.5 → 1.3 | 2.2 → 7.5 | 1.09 → 1.07 | 2% → 17% | 10.7 / 39.8 → 11.1 / 28.0 | 62% → 47% | 177 → 60 | 0.3 → 1.4 | 19.8 → 9.8 | 82% → 58% | 85% → 56% | 2% → 3% | 0% → 1% |
| 2 · 120 | 100% → 100% | 0.0 → 0.0 | 3.3 → 3.2 | 97 → 97 | 0.0 → 0.9 | 0.0 → 7.2 | 0.00 → 0.98 | 0% → 10% | 18.3 / 42.8 → 11.8 / 27.2 | 66% → 58% | – → 85 | 0.0 → 0.9 | 24.0 → 13.2 | 84% → 66% | 83% → 65% | 3% → 3% | 0% → 1% |
| 2 · 160 | 100% → 100% | 0.0 → 0.0 | 2.8 → 2.8 | 122 → 119 | 0.0 → 0.7 | 0.0 → 3.4 | 0.00 → 0.88 | 0% → 4% | 10.2 / 35.6 → 16.5 / 36.5 | 71% → 67% | – → 91 | 0.0 → 0.5 | 30.5 → 14.6 | 86% → 67% | 82% → 74% | 3% → 3% | 0% → 0% |
| 3 · 60 | 100% → 100% | 0.8 → 3.5 | 4.9 → 5.0 | 55 → 54 | 1.5 → 2.4 | 5.7 → 8.3 | 0.95 → 1.06 | 15% → 34% | 8.3 / 31.5 → 5.7 / 12.5 | 43% → 17% | 37 → 22 | 1.2 → 3.0 | 12.1 → 8.6 | 60% → 31% | 70% → 53% | 3% → 5% | 1% → 4% |
| 3 · 90 | 100% → 100% | 0.0 → 0.5 | 3.8 → 3.9 | 76 → 75 | 0.6 → 1.9 | 5.3 → 6.1 | 0.91 → 0.97 | 5% → 19% | 9.9 / 31.4 → 12.0 / 26.5 | 51% → 41% | 85 → 63 | 0.5 → 1.8 | 18.2 → 11.7 | 70% → 45% | 78% → 66% | 3% → 4% | 0% → 0% |
| 3 · 120 | 100% → 100% | 0.3 → 0.3 | 3.3 → 3.3 | 91 → 91 | 0.4 → 1.3 | 2.0 → 5.9 | 0.99 → 0.93 | 1% → 13% | 21.0 / 43.7 → 9.6 / 28.4 | 63% → 53% | 193 → 62 | 0.3 → 1.3 | 21.5 → 13.7 | 72% → 49% | 78% → 72% | 4% → 4% | 0% → 0% |
| 3 · 160 | 100% → 100% | 0.0 → 0.0 | 2.9 → 2.8 | 117 → 116 | 0.0 → 0.6 | 0.0 → 3.3 | 0.00 → 0.91 | 0% → 3% | 9.8 / 25.5 → 19.0 / 35.1 | 64% → 70% | – → 139 | 0.0 → 0.4 | 29.3 → 19.7 | 77% → 64% | 78% → 76% | 4% → 5% | 0% → 0% |
| 4 · 60 | 100% → 100% | 0.5 → 0.3 | 5.6 → 5.7 | 48 → 46 | 1.3 → 2.2 | 3.3 → 4.9 | 0.96 → 1.03 | 7% → 18% | 6.4 / 18.2 → 4.7 / 12.5 | 46% → 32% | 16 → 13 | 2.4 → 4.4 | 12.3 → 9.1 | 43% → 13% | 72% → 37% | 4% → 4% | 0% → 1% |
| 4 · 90 | 100% → 100% | 0.0 → 0.0 | 4.3 → 4.4 | 66 → 64 | 0.6 → 2.4 | 3.4 → 4.3 | 0.90 → 1.05 | 3% → 17% | 8.3 / 20.9 → 7.6 / 15.8 | 58% → 48% | 36 → 35 | 2.3 → 5.2 | 16.3 → 12.8 | 51% → 26% | 69% → 35% | 4% → 4% | 0% → 0% |
| 4 · 120 | 100% → 100% | 0.0 → 0.0 | 3.7 → 3.7 | 81 → 80 | 0.3 → 1.9 | 2.4 → 3.3 | 0.81 → 0.92 | 1% → 11% | 11.3 / 21.5 → 8.9 / 18.1 | 66% → 58% | 49 → 39 | 2.4 → 4.6 | 19.9 → 16.1 | 54% → 32% | 70% → 58% | 5% → 5% | 0% → 0% |
| 4 · 160 | 100% → 100% | 0.0 → 0.0 | 3.1 → 3.1 | 105 → 102 | 0.0 → 0.9 | 0.0 → 2.1 | 0.00 → 0.83 | 0% → 3% | 11.9 / 22.4 → 10.4 / 19.7 | 70% → 67% | 52 → 45 | 2.6 → 3.7 | 26.1 → 20.6 | 60% → 45% | 73% → 67% | 5% → 6% | 0% → 0% |
| 5 · 60 | 100% → 100% | 4.5 → 11.5 | 6.4 → 6.6 | 40 → 39 | 2.3 → 2.7 | 8.1 → 12.1 | 1.14 → 1.19 | 31% → 54% | 3.1 / 9.9 → 3.5 / 8.1 | 15% → 10% | 9 → 9 | 3.8 → 5.1 | 9.9 → 8.9 | 38% → 32% | 0% → 0% | 5% → 13% | 18% → 33% |
| 5 · 90 | 100% → 100% | 0.0 → 0.8 | 4.7 → 4.8 | 59 → 58 | 0.8 → 1.6 | 5.7 → 6.6 | 0.97 → 1.02 | 8% → 17% | 6.6 / 16.6 → 5.8 / 15.9 | 46% → 37% | 17 → 17 | 2.1 → 2.9 | 15.6 → 13.7 | 57% → 49% | 12% → 2% | 4% → 4% | 8% → 16% |
| 5 · 120 | 100% → 100% | 0.0 → 0.3 | 4.1 → 4.1 | 72 → 72 | 0.7 → 1.8 | 3.5 → 4.9 | 0.84 → 0.93 | 4% → 15% | 11.1 / 27.6 → 8.1 / 21.5 | 61% → 55% | 43 → 36 | 1.8 → 3.1 | 17.1 → 16.1 | 54% → 47% | 18% → 8% | 4% → 4% | 7% → 10% |
| 5 · 160 | 100% → 100% | 0.0 → 0.0 | 3.4 → 3.4 | 93 → 94 | 0.0 → 1.2 | 0.0 → 2.7 | 0.00 → 0.82 | 0% → 5% | 9.2 / 20.0 → 11.4 / 19.4 | 65% → 62% | 42 → 40 | 2.1 → 3.2 | 23.7 → 21.8 | 61% → 54% | 19% → 24% | 5% → 5% | 6% → 6% |
| 7 · 60 | 100% → 100% | 18.0 → 18.0 | 7.3 → 7.3 | 34 → 34 | 3.7 → 3.7 | 8.5 → 8.5 | 1.23 → 1.23 | 52% → 52% | 3.6 / 8.2 → 3.6 / 8.2 | 12% → 12% | 4 → 4 | 9.3 → 9.3 | 10.2 → 10.2 | 2% → 2% | 0% → 0% | 74% → 74% | 47% → 47% |
| 7 · 90 | 100% → 100% | 1.3 → 1.3 | 5.4 → 5.4 | 50 → 50 | 1.5 → 1.5 | 4.7 → 4.7 | 1.09 → 1.09 | 11% → 11% | 3.9 / 11.0 → 3.9 / 11.0 | 35% → 35% | 5 → 5 | 6.9 → 6.9 | 12.6 → 12.6 | 11% → 11% | 0% → 0% | 26% → 26% | 21% → 21% |
| 7 · 120 | 100% → 100% | 0.3 → 0.3 | 4.7 → 4.7 | 62 → 62 | 0.6 → 0.6 | 5.6 → 5.6 | 0.94 → 0.94 | 6% → 6% | 5.6 / 14.9 → 5.6 / 14.9 | 56% → 56% | 10 → 10 | 7.4 → 7.4 | 15.4 → 15.4 | 15% → 15% | 0% → 0% | 16% → 16% | 18% → 18% |
| 7 · 160 | 100% → 100% | 0.0 → 0.0 | 3.9 → 3.9 | 80 → 80 | 0.5 → 0.5 | 3.8 → 3.8 | 0.83 → 0.83 | 3% → 3% | 10.2 / 20.7 → 10.2 / 20.7 | 73% → 73% | 23 → 23 | 9.1 → 9.1 | 21.1 → 21.1 | 19% → 19% | 2% → 2% | 13% → 13% | 14% → 14% |
| 9 · 60 | 75% → 75% | 24.8 → 24.8 | 7.5 → 7.5 | 28 → 28 | 2.9 → 2.9 | 14.1 → 14.1 | 1.35 → 1.35 | 69% → 69% | 4.2 / 8.9 → 4.2 / 8.9 | 7% → 7% | 3 → 3 | 8.1 → 8.1 | 8.6 → 8.6 | 0% → 0% | 0% → 0% | 98% → 98% | 57% → 57% |
| 9 · 90 | 100% → 100% | 2.0 → 2.0 | 5.8 → 5.8 | 43 → 43 | 2.6 → 2.6 | 6.4 → 6.4 | 1.19 → 1.19 | 28% → 28% | 4.2 / 11.5 → 4.2 / 11.5 | 32% → 32% | 4 → 4 | 7.6 → 7.6 | 12.8 → 12.8 | 15% → 15% | 0% → 0% | 21% → 21% | 28% → 28% |
| 9 · 120 | 100% → 100% | 0.8 → 0.8 | 4.9 → 4.9 | 55 → 55 | 1.3 → 1.3 | 4.7 → 4.7 | 1.04 → 1.04 | 10% → 10% | 4.9 / 13.9 → 4.9 / 13.9 | 51% → 51% | 6 → 6 | 5.5 → 5.5 | 15.5 → 15.5 | 22% → 22% | 0% → 0% | 16% → 16% | 23% → 23% |
| 9 · 160 | 100% → 100% | 0.0 → 0.0 | 4.0 → 4.0 | 73 → 73 | 0.9 → 0.9 | 3.8 → 3.8 | 0.93 → 0.93 | 6% → 6% | 8.1 / 20.0 → 8.1 / 20.0 | 69% → 69% | 16 → 16 | 6.7 → 6.7 | 21.8 → 21.8 | 29% → 29% | 0% → 0% | 17% → 17% | 19% → 19% |

## Do spells matter? Exams 1–4, the same typist with and without casting (4 seeds)

| Exam · WPM | D-136: cleared, breaches (no casting → casting) | Current: cleared, breaches (no casting → casting) |
|---|---|---|
| 1 · 60 | 100%, 2.0 → 100%, 2.0 | 100%, 17.3 → 100%, 6.0 |
| 1 · 90 | 100%, 0.5 → 100%, 0.5 | 100%, 11.3 → 100%, 1.0 |
| 1 · 120 | 100%, 0.0 → 100%, 0.0 | 100%, 7.8 → 100%, 0.3 |
| 2 · 60 | 100%, 5.5 → 100%, 1.8 | 100%, 14.8 → 100%, 7.0 |
| 2 · 90 | 100%, 0.5 → 100%, 1.0 | 100%, 11.8 → 100%, 2.5 |
| 2 · 120 | 100%, 0.0 → 100%, 0.0 | 100%, 7.5 → 100%, 0.0 |
| 3 · 60 | 100%, 5.3 → 100%, 0.8 | 100%, 18.5 → 100%, 3.5 |
| 3 · 90 | 100%, 2.0 → 100%, 0.0 | 100%, 6.3 → 100%, 0.5 |
| 3 · 120 | 100%, 0.3 → 100%, 0.3 | 100%, 6.8 → 100%, 0.3 |
| 4 · 60 | 100%, 8.0 → 100%, 0.5 | 50%, 19.8 → 100%, 0.3 |
| 4 · 90 | 100%, 3.8 → 100%, 0.0 | 100%, 5.5 → 100%, 0.0 |
| 4 · 120 | 100%, 1.3 → 100%, 0.0 | 100%, 5.5 → 100%, 0.0 |

### Reading: Academy

- **Spells now matter early** (Priority 1).
  - **Without casting:** in Exams 1–4 the same typist suffers 5.5–20 breaches per run (D-136: 0–8).
  - **With casting:** 0–7 breaches. At D-136, casting saved at most a few breaches; now it saves about 5–20 at every speed. Exam 4 at 60 WPM clears only half the time without spells, and every time with them.
- **Cadence:**
  - **Exams 1–3:** casts per minute rise from 0–1.2 to 0.4–3.1, and the first useful cast comes in 22–139 s instead of 37–198 s or never.
  - **Exams 4–5:** 2.9–5.2 casts per minute (one every 12–21 s; was 1.8–3.8).
  - **Exams 7 and 9:** unchanged (5.5–9.3), as intended.
- **Pressure:**
  - **Peaks:** in Exams 1–5, peaks come 0.6–2.7 times a minute (was 0–2.3) and last 2–12 s.
  - **Low pressure:** the share of time at low pressure falls in most early rows (for example, Exam 1 at 60 WPM: 53 % → 16 %). The longest low stretches (p90) shrink by a sixth to two-thirds at 60–120 WPM.
  - **Typing:** word lengths are untouched (tested spawn by spawn); captures per minute and apprenticeship length are unchanged.
- **Economy:**
  - **Waste:** claimed scrolls wasted on a full spell fall from 75–94 % to 27–72 % in Exams 1–2, and from 43–77 % to 13–64 % in Exams 3–4.
  - **Stockpiling:** time with the bank at least 75 % full falls in most early rows (Exam 2 at 60 WPM: 81 % → 11 %; Exam 4 at 90 WPM: 69 % → 35 %).
  - **Supply:** follows the lower early chance (5–15 claimed per minute in Exams 1–2, was 14–31).
- **Survival:** every early apprenticeship is still cleared by every typist, but slow typists feel it.
  - **With casting:** Exams 1–2 at 60 WPM average 6–7 breaches (was about 2), and Exam 5 at 60 WPM 11.5 (was 4.5).
  - **Without casting:** they suffer 15–17.

## Arcade — The Hundred Levels

### D-136 → current (4 seeds, casting and seeking typist, 90-minute cap)

| WPM | Level reached (mean · best) | Cleared 100 | Minutes survived | Minutes per level 1–10 / 11–30 / 31+ | Casts/min | Scrolls claimed/min | Claimed for a full spell | Bank ≤ 25 % | Spells empty |
|---|---|---|---|---|---|---|---|---|---|
| 60 | 34 · 35 → 22 · 25 | 0 → 0 of 4 | 46.9 → 25.0 | 0.88 / 1.67 / 1.31 → 0.92 / 1.42 / 0.00 | 2.6 → 3.5 | 7.9 → 8.4 | 60% → 47% | 6% → 8% | 32% → 40% |
| 90 | 56 · 61 → 45 · 48 | 0 → 0 of 4 | 59.8 → 41.3 | 0.64 / 1.00 / 1.35 → 0.57 / 0.96 / 1.14 | 4.0 → 4.6 | 10.2 → 10.2 | 58% → 51% | 4% → 6% | 29% → 35% |
| 120 | 69 · 74 → 56 · 58 | 0 → 0 of 4 | 54.7 → 37.7 | 0.53 / 0.63 / 0.96 → 0.40 / 0.66 / 0.81 | 4.5 → 4.3 | 12.2 → 10.6 | 61% → 55% | 5% → 5% | 27% → 32% |
| 160 | 86 · 88 → 70 · 72 | 0 → 0 of 4 | 47.7 → 32.1 | 0.50 / 0.41 / 0.63 → 0.35 / 0.37 / 0.52 | 5.8 → 4.5 | 14.6 → 12.2 | 58% → 59% | 5% → 6% | 22% → 29% |
| 200 | 98 · cleared → 84 · 88 | 2 → 0 of 4 | 33.5 → 23.6 | 0.38 / 0.32 / 0.34 → 0.26 / 0.26 / 0.30 | 6.0 → 5.0 | 16.9 → 12.8 | 60% → 56% | 7% → 8% | 17% → 24% |
| 240 | 101 · cleared → 93 · 96 | 4 → 0 of 4 | 32.7 → 25.0 | 0.38 / 0.32 / 0.32 → 0.26 / 0.25 / 0.28 | 4.7 → 4.7 | 17.6 → 12.9 | 67% → 59% | 8% → 7% | 12% → 22% |

### The first five minutes (same runs)

| WPM | Level at 3 / 5 min | Captures/min | Peaks/min | Time in peaks | Time low | First Combo ×2 s | First Arcane Rush s | First cast s | Casts/min | Scrolls claimed/min | Breaches (whole run) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 60 | 4.0 / 6.8 → 4.8 / 7.0 | 44 → 56 | 0.0 → 0.3 | 0% → 2% | 100% → 74% | 38 → 29 | 3 → 3 | – → 124 | 0.0 → 1.1 | 7.3 → 8.9 | 9.0 → 9.0 |
| 90 | 4.8 / 8.3 → 6.8 / 9.3 | 45 → 65 | 0.0 → 0.0 | 0% → 0% | 100% → 96% | 38 → 28 | 2 → 2 | – → 215 | 0.0 → 0.9 | 7.2 → 11.9 | 9.0 → 9.0 |
| 120 | 5.8 / 9.8 → 8.0 / 12.0 | 47 → 71 | 0.0 → 0.0 | 0% → 0% | 100% → 100% | 38 → 28 | 2 → 2 | – → 176 | 0.0 → 0.8 | 7.2 → 12.1 | 9.0 → 9.0 |
| 160 | 6.0 / 10.5 → 9.0 / 14.0 | 49 → 75 | 0.0 → 0.0 | 0% → 0% | 100% → 100% | 29 → 22 | 1 → 1 | – → 246 | 0.0 → 0.6 | 7.3 → 12.4 | 9.0 → 9.0 |
| 200 | 8.0 / 15.3 → 12.8 / 20.0 | 53 → 84 | 0.0 → 0.0 | 0% → 0% | 100% → 100% | 22 → 17 | 1 → 1 | – → 276 | 0.0 → 0.1 | 8.0 → 13.6 | 5.8 → 9.0 |
| 240 | 8.3 / 15.3 → 13.0 / 20.5 | 53 → 85 | 0.0 → 0.0 | 0% → 0% | 100% → 100% | 22 → 17 | 1 → 1 | – → 272 | 0.0 → 0.1 | 7.9 → 13.4 | 0.0 → 9.0 |

### Accuracy probe (one seed, casting and seeking typist, current curve)

| Typist | Result |
|---|---|
| 160 WPM, 0.5 % typos | Lost at level 83 after 9.5 min (max Combo 287) |
| 200 WPM, 0.5 % typos | **Cleared level 100 after 8.8 min** (max Combo 428) |
| 200 WPM, 0.2 % typos | **Cleared level 100 after 6.9 min** |
| Perfect bot (240 WPM, no reaction, no errors, no casting) | Cleared level 100 after 2.9 min (D-136: 3.7 min) |

### Reading: Arcade

- **Opening minutes** (Priority 2):
  - **Captures:** 56–85 per minute (was 44–53).
  - **Combo ×2:** first reached at 17–29 s (was 22–38 s).
  - **Arcane Rush:** within 1–3 s, as before.
  - **First spell:** cast after 2–4.6 minutes; at D-136 no spell was cast in the first five minutes at any speed.
  - **Low pressure:** for 60 WPM it falls to 74 % of the first five minutes (was 100 %). From 90 WPM up it stays 96–100 %, because a universal, non-adaptive level 1 must suit beginners. Fast typists instead climb faster (level 9–20 at five minutes, was 8–15).
- **Every level breathes:**
  - **In-level variation:** wider (arrivals ±25 %, was ±18 %).
  - **Swells:** every 14–24 s a seeded swell of about 8 s brings arrivals up to 2.9× faster, falls 25 % faster and 3 more scrolls together. The 260 ms spawn floor and 3 s fall floor always hold (tested).
- **Escalation:** still one straight line over 100 levels. Arcade runs are shorter and denser:
  - 60 WPM reaches level 22 in 25 min (was 34 in 47);
  - 90 WPM reaches 45 in 41 min (was 56 in 60);
  - 120 WPM reaches 56 in 38 min (was 69 in 55).
- **Level 100:**
  - **Realistic typists** (`typistAt` error rates) no longer clear it: 200 WPM averages level 84 (best 88; D-136 cleared 2 of 4), and 240 WPM averages 93 (best 96; D-136 cleared 4 of 4).
  - **Accurate typists:** see the probe above and the first unresolved concern.
- **Economy** (Priority 3):
  - **Casting:** whole-run casting is 3.5–5.0 per minute (one every 12–17 s), within the reference cadence.
  - **Waste:** wasted claims fall from 58–67 % to 47–59 %, and time with at least one spell empty rises (22–40 %, was 12–32 %).
  - **Supply:** scrolls drop at 0.16 per spawn at level 1, falling linearly to 0.04 at level 100.

## Unresolved balancing concerns

1. **Accuracy beats the Level 100 guarantee** (owner decision needed).
   - **Probe:** a 99.5 %-accurate 200 WPM typist clears all 100 levels in under 9 minutes, about 5 s per level. Unbroken Combo and Arcane Rush multiply score far faster than the linear thresholds (5,000 + 250 per level, 1.74 M in all) expect.
   - **Not new:** this already held at D-136 (the perfect bot cleared there too). It was hidden because earlier simulations used 1.5–5 % typo rates.
   - **Thresholds unchanged:** the owner set them and asked to keep them unless testing shows a material problem, and choosing their new shape is a design decision.
   - **Recommended — not approved:** recalibrate thresholds against score at high accuracy, for example steps that grow geometrically, or a score requirement tied to the level's own scoring rate. Keep the battlefield, not combo streaks alone, as what stops the climb.
2. **Strong typists in the early Academy.** From 120 WPM up, Exams 1–3 are still mostly low pressure (53–70 % of the time), and half to three-quarters of claimed scrolls are wasted.
   - **Why:** supply follows captures, and the synthetic Slow/Barrier/Wind policies only cast when overwhelmed.
   - **Not done:** stronger early pressure would overwhelm 60 WPM typists. Adaptation is the intended bridge; it now holds through surges and quickens descent, but within its bounds.
3. **Slow typists feel the early peaks.** 60 WPM averages 6–7 breaches in Exams 1–2 and 11.5 in Exam 5, with casting, and always clears. Is that exciting or frustrating for a real beginner?
4. **Arcade runs are shorter.** Typical typists' runs fall from 47–60 to 25–41 minutes. That suits arcade play, but casual players reach fewer levels.
5. **Arcade's first minutes for fast typists:** still low pressure by the load measure (see above).
6. **Synthetic policy limits:** the typist casts Slow only when nearly overwhelmed, and never casts for score. Humans likely cast more freely, so human cadence may be higher.

## Recommended human playtesting

- **Academy Exams 1–3 at a comfortable pace:**
  - Do the surges feel like the moment for the spell being taught?
  - Is recovering through Slow, Barrier and Wind satisfying?
  - Does the shelf run low enough to make scrolls worth chasing?
- **The same apprenticeships with no spells at all:** how much worse is it? It should be clearly harder, never hopeless.
- **A slower typist (about 50–60 WPM) in Exams 1, 2 and 5:** are 6–12 breaches per run tense or demoralising?
- **A fast typist (120+ WPM) in Exams 1–3:** is it still too relaxed? Are claimed scrolls mostly fizzling?
- **Arcade, the first five minutes, at three speeds:**
  - Do the swells read as exciting surges and invite a spell?
  - How quickly do Combo and Arcane Rush come?
- **Arcade with your most accurate typist:** how far can a near-flawless run go, and how long does each level last? This informs concern 1.
- **Arcade levels 60–100:** readability under swells at 3 s falls with 16 scrolls, and whether scarcer spell scrolls make charges feel precious.
