# Unified Academy pace and Casual Arcade curve — simulation report (2026-12-04)

Dated report for D-128 (implementing the owner's D-127). Branch `dev/unified-difficulty-20261204`.
Regenerate with `bun tools/unified-difficulty-report.ts`.

**Status:** Implemented; Verified by tests and seeded simulation only. Every value is **Experimental**. Synthetic typists are not human players: these numbers check that the tuning does what D-127 asks, not that it feels right. Owner playtesting decides.

**What it shows**

- **Academy:** the unified campaign's scrolls per minute and mean fall time match the former Hardcore across the Opening Trial and all nine apprenticeships, while word length matches Normal. The pressure controller is off here, so the authored pace is measured; in play it adapts within its D-116 bounds as before.
- **Casual Arcade:** the curve is the same for everyone and rises with every level. Thresholds space levels about 15–30 seconds apart at first and further apart later. How far a run gets tracks typing skill: 40 WPM typists reach about level 10, and 140 WPM typists about level 28.

## Academy pace (160 WPM typist, 4 seeds, controller off)

| Exam | Normal scrolls/min | Hardcore scrolls/min | Unified scrolls/min | Normal fall s | Hardcore fall s | Unified fall s | Normal len | Unified len |
|---|---|---|---|---|---|---|---|---|
| Opening | 75.5 | 105.8 | 104.7 | 13.46 | 11.79 | 11.78 | 2.88 | 2.86 |
| 1 | 48.4 | 70.3 | 70.1 | 14.52 | 12.70 | 12.63 | 2.71 | 2.70 |
| 2 | 47.1 | 65.6 | 65.9 | 14.42 | 12.59 | 12.56 | 2.90 | 2.92 |
| 3 | 52.2 | 72.8 | 70.5 | 14.12 | 12.38 | 12.35 | 3.26 | 3.26 |
| 4 | 47.7 | 67.6 | 64.8 | 13.84 | 12.04 | 11.93 | 3.84 | 3.83 |
| 5 | 52.3 | 72.1 | 71.4 | 13.48 | 11.67 | 11.54 | 4.68 | 4.66 |
| 6 | 48.2 | 67.7 | 67.1 | 12.86 | 11.23 | 11.24 | 5.55 | 5.52 |
| 7 | 54.8 | 75.6 | 76.6 | 12.52 | 10.95 | 10.95 | 6.10 | 6.10 |
| 8 | 54.9 | 75.1 | 75.7 | 12.21 | 10.69 | 10.81 | 6.67 | 6.63 |
| 9 | 60.1 | 74.8 | 75.5 | 12.10 | 10.60 | 10.75 | 7.05 | 7.09 |

## Casual Arcade curve

| Level | Score to reach | Demand WPM | Spawn ms | Fall s | Max on field | Mean length | Words ≤ 3 letters |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 28 | 1674 | 14.0 | 5 | 2.91 | 78% |
| 2 | 1,200 | 31 | 1541 | 13.7 | 5 | 3.00 | 76% |
| 5 | 5,570 | 41 | 1266 | 12.9 | 6 | 3.29 | 70% |
| 10 | 16,300 | 57 | 1010 | 11.5 | 8 | 3.76 | 59% |
| 15 | 33,570 | 72 | 864 | 10.1 | 9 | 4.21 | 49% |
| 20 | 61,390 | 88 | 768 | 8.8 | 11 | 4.65 | 40% |
| 25 | 106,200 | 104 | 701 | 7.4 | 12 | 5.08 | 30% |
| 30 | 178,360 | 120 | 649 | 6.0 | 14 | 5.49 | 21% |
| 35 | 294,570 | 132 | 588 | 5.4 | 14 | 5.49 | 21% |
| 40 | 481,740 | 146 | 533 | 4.9 | 14 | 5.49 | 21% |

## Casual Arcade runs (all eight spells, 4 seeds each)

| Typist | Final level (median) | Minutes (mean) | Reached level 2 (s) | Reached level 5 (s) | Reached level 10 (s) |
|---|---|---|---|---|---|
| 40 WPM | 10 | 4.1 | 30 | 86 | 219 (2/4 runs) |
| 70 WPM | 15 | 5.4 | 18 | 63 | 140 |
| 100 WPM | 21 | 6.9 | 17 | 58 | 117 |
| 140 WPM | 28 | 9.8 | 15 | 52 | 99 |
