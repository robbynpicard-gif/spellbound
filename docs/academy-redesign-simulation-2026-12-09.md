# Academy redesign — seeded simulation comparison (2026-12-09)

**Reference — dated report, accurate for its scope.** Compares the redesigned
Academy (D-163 owner brief, D-164 implementation; `academyRun`) with the D-162
continuous apprenticeship it replaces (`apprenticeshipRun(ACADEMY_RULES, …)`),
using the repository's synthetic typist (`typistAt(wpm)`, casting and seeking
scrolls). Three seeds (11, 22, 33) per row. Regenerate with
`bun tools/academy-redesign-report.ts`.

The synthetic typist is a heuristic. It casts conservatively and uses Alter and
Harvest poorly as defence, so treat clear rates as relative signals, not
predictions of real play.

## Columns

- **Minutes:** active play, with no transition time: the transitions pause the battlefield.
- **Learn / Master / Exam s:** time in each phase. For the Grandmaster these are Act I, II and III.
- **Longest gap:** the longest stretch without a milestone. A milestone is the start, a phase change, a movement, or the end.
- **Casts/min:** spells cast per minute of play.

## Findings

- **Length.** Apprenticeships take 2.5–3.7 minutes of active play, against 3.2–6.8 for D-162. The Grandmaster takes 3.9–4.9 minutes. Phase lengths sit near the targets: Learn about 40–58 s, Master 50–84 s, the Examination 55–82 s. At 120 WPM some phases end just under their target range, because capture targets end them early.
- **Milestones.** The longest stretch without one is 58 s or less everywhere. D-162 went up to 80 s.
- **70–120 WPM, apprenticeships I–VI.** Clear rates match or beat D-162: every run in this grid cleared. Breaches are sometimes higher at 70 WPM, for example 15 against 8 in II. The Ward now carries within a phase.
- **VII (Alter) and VIII (Harvest).** These remain harder than before at 70–90 WPM: 33 % and 67 % cleared, against D-162's 67–100 %. Their Learn phase drops only a spell that does not defend the Ward. Both have extra easing (`ACADEMY_REDESIGN.ease`) and are the first playtesting priority.
- **50 WPM.** Mostly fails in both builds. It fails earlier in the redesign, because the Ward is no longer restored at twelve checkpoints.
- **Scores.** Lower overall, because the runs are shorter.
- **Casting.** Rates are similar, and rise in Fire, Shock and the Grandmaster's Examination. The typist's heuristic casts less than the owner's target of one cast every 10–15 s.

## Table

| Trial | WPM | Build | Cleared | Minutes | Learn s | Master s | Exam s | Longest gap s | Casts/min | Breaches | Score |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 50 | D-162 | 67% | 5.7 | 91 | 205 | 47 | 47 | 4.7 | 30.0 | 49,020 |
| 1 | 50 | D-164 | 0% | 2.8 | 58 | 75 | 34 | 58 | 4.0 | 17.3 | 26,314 |
| 1 | 70 | D-162 | 100% | 4.3 | 70 | 143 | 48 | 48 | 1.5 | 5.7 | 141,180 |
| 1 | 70 | D-164 | 100% | 3.4 | 53 | 74 | 78 | 53 | 2.8 | 6.0 | 89,550 |
| 1 | 90 | D-162 | 100% | 3.7 | 58 | 115 | 48 | 48 | 1.9 | 2.7 | 220,311 |
| 1 | 90 | D-164 | 100% | 2.9 | 45 | 60 | 70 | 45 | 2.6 | 6.0 | 85,595 |
| 1 | 120 | D-162 | 100% | 3.2 | 51 | 94 | 48 | 48 | 1.9 | 1.7 | 293,743 |
| 1 | 120 | D-164 | 100% | 2.5 | 41 | 48 | 62 | 41 | 1.1 | 0.7 | 207,704 |
| 2 | 50 | D-162 | 33% | 4.7 | 90 | 164 | 30 | 40 | 2.5 | 24.0 | 56,784 |
| 2 | 50 | D-164 | 0% | 1.7 | 58 | 41 | 0 | 58 | 0.4 | 17.3 | 15,481 |
| 2 | 70 | D-162 | 100% | 4.5 | 69 | 150 | 52 | 52 | 2.0 | 8.0 | 122,102 |
| 2 | 70 | D-164 | 100% | 3.5 | 52 | 80 | 80 | 52 | 2.4 | 15.0 | 67,977 |
| 2 | 90 | D-162 | 67% | 2.9 | 57 | 81 | 35 | 40 | 1.5 | 6.0 | 149,197 |
| 2 | 90 | D-164 | 100% | 2.9 | 42 | 62 | 71 | 42 | 1.4 | 5.0 | 107,008 |
| 2 | 120 | D-162 | 100% | 3.3 | 49 | 97 | 52 | 52 | 0.9 | 0.3 | 380,332 |
| 2 | 120 | D-164 | 100% | 2.5 | 38 | 50 | 64 | 38 | 0.8 | 0.7 | 216,719 |
| 3 | 50 | D-162 | 0% | 5.9 | 96 | 227 | 33 | 45 | 4.9 | 31.7 | 48,569 |
| 3 | 50 | D-164 | 0% | 2.5 | 58 | 69 | 22 | 58 | 3.5 | 13.3 | 19,800 |
| 3 | 70 | D-162 | 100% | 4.7 | 73 | 154 | 56 | 56 | 2.3 | 1.3 | 216,313 |
| 3 | 70 | D-164 | 100% | 3.7 | 56 | 82 | 81 | 56 | 2.8 | 9.3 | 59,568 |
| 3 | 90 | D-162 | 100% | 3.9 | 57 | 123 | 56 | 56 | 1.9 | 2.7 | 252,745 |
| 3 | 90 | D-164 | 100% | 3.1 | 46 | 67 | 75 | 46 | 1.8 | 3.7 | 120,524 |
| 3 | 120 | D-162 | 100% | 3.4 | 49 | 99 | 56 | 56 | 1.2 | 0.3 | 388,023 |
| 3 | 120 | D-164 | 100% | 2.7 | 41 | 56 | 67 | 41 | 1.2 | 1.3 | 178,827 |
| 4 | 50 | D-162 | 100% | 6.8 | 109 | 242 | 60 | 60 | 4.9 | 4.7 | 172,922 |
| 4 | 50 | D-164 | 100% | 3.7 | 58 | 84 | 82 | 58 | 5.0 | 0.3 | 79,744 |
| 4 | 70 | D-162 | 100% | 5.5 | 84 | 183 | 60 | 60 | 4.8 | 0.0 | 306,205 |
| 4 | 70 | D-164 | 100% | 3.7 | 58 | 84 | 82 | 58 | 4.5 | 0.0 | 157,197 |
| 4 | 90 | D-162 | 100% | 4.5 | 65 | 144 | 60 | 60 | 4.9 | 0.0 | 352,764 |
| 4 | 90 | D-164 | 100% | 3.5 | 49 | 79 | 81 | 49 | 4.6 | 0.0 | 230,293 |
| 4 | 120 | D-162 | 100% | 3.8 | 53 | 117 | 60 | 60 | 5.2 | 0.0 | 443,596 |
| 4 | 120 | D-164 | 100% | 3.0 | 43 | 64 | 72 | 43 | 4.7 | 0.0 | 287,560 |
| 5 | 50 | D-162 | 0% | 3.2 | 134 | 58 | 0 | 41 | 4.1 | 16.0 | 23,144 |
| 5 | 50 | D-164 | 33% | 2.8 | 58 | 74 | 36 | 58 | 3.1 | 10.7 | 27,425 |
| 5 | 70 | D-162 | 67% | 5.0 | 97 | 159 | 43 | 53 | 3.4 | 6.7 | 115,113 |
| 5 | 70 | D-164 | 100% | 3.7 | 58 | 84 | 82 | 58 | 2.9 | 2.7 | 100,963 |
| 5 | 90 | D-162 | 100% | 4.9 | 75 | 155 | 64 | 64 | 3.1 | 1.0 | 259,382 |
| 5 | 90 | D-164 | 100% | 3.7 | 57 | 81 | 82 | 57 | 2.3 | 0.0 | 323,218 |
| 5 | 120 | D-162 | 100% | 4.2 | 60 | 126 | 64 | 64 | 3.1 | 0.0 | 518,385 |
| 5 | 120 | D-164 | 100% | 3.2 | 46 | 70 | 76 | 46 | 2.4 | 0.3 | 400,366 |
| 6 | 50 | D-162 | 0% | 7.5 | 141 | 268 | 43 | 48 | 6.3 | 35.3 | 30,193 |
| 6 | 50 | D-164 | 0% | 2.4 | 58 | 65 | 20 | 58 | 5.5 | 14.3 | 11,939 |
| 6 | 70 | D-162 | 100% | 6.6 | 109 | 216 | 68 | 68 | 5.3 | 5.7 | 117,092 |
| 6 | 70 | D-164 | 100% | 3.7 | 58 | 84 | 82 | 58 | 4.6 | 9.3 | 42,653 |
| 6 | 90 | D-162 | 100% | 5.4 | 83 | 174 | 68 | 68 | 3.1 | 1.3 | 251,534 |
| 6 | 90 | D-164 | 100% | 3.7 | 58 | 80 | 82 | 58 | 2.9 | 2.3 | 89,729 |
| 6 | 120 | D-162 | 100% | 4.6 | 69 | 141 | 68 | 68 | 2.4 | 0.3 | 416,693 |
| 6 | 120 | D-164 | 100% | 3.3 | 51 | 73 | 75 | 51 | 1.7 | 0.0 | 277,116 |
| 7 | 50 | D-162 | 0% | 1.9 | 81 | 33 | 0 | 38 | 4.8 | 17.0 | 6,716 |
| 7 | 50 | D-164 | 0% | 1.8 | 58 | 52 | 0 | 58 | 6.0 | 11.0 | 7,991 |
| 7 | 70 | D-162 | 67% | 5.8 | 107 | 194 | 48 | 58 | 9.4 | 12.7 | 88,101 |
| 7 | 70 | D-164 | 33% | 2.3 | 58 | 52 | 27 | 58 | 8.8 | 10.0 | 22,605 |
| 7 | 90 | D-162 | 100% | 5.6 | 88 | 175 | 72 | 72 | 8.0 | 3.7 | 169,761 |
| 7 | 90 | D-164 | 67% | 3.2 | 58 | 80 | 55 | 58 | 11.0 | 9.3 | 44,513 |
| 7 | 120 | D-162 | 100% | 4.8 | 76 | 139 | 72 | 72 | 7.9 | 0.7 | 523,723 |
| 7 | 120 | D-164 | 100% | 3.7 | 58 | 81 | 81 | 58 | 14.5 | 5.0 | 112,663 |
| 8 | 50 | D-162 | 0% | 0.6 | 38 | 0 | 0 | 38 | 4.3 | 8.0 | 1,727 |
| 8 | 50 | D-164 | 0% | 1.6 | 58 | 40 | 0 | 58 | 0.6 | 12.3 | 5,591 |
| 8 | 70 | D-162 | 33% | 6.1 | 120 | 200 | 45 | 55 | 7.6 | 14.0 | 94,696 |
| 8 | 70 | D-164 | 33% | 2.3 | 58 | 53 | 27 | 58 | 2.3 | 9.0 | 29,400 |
| 8 | 90 | D-162 | 100% | 5.8 | 98 | 176 | 76 | 76 | 6.7 | 2.0 | 264,313 |
| 8 | 90 | D-164 | 67% | 3.5 | 58 | 82 | 70 | 58 | 3.2 | 6.0 | 104,372 |
| 8 | 120 | D-162 | 100% | 4.9 | 77 | 139 | 76 | 76 | 5.9 | 0.3 | 492,704 |
| 8 | 120 | D-164 | 100% | 3.5 | 56 | 80 | 76 | 56 | 2.8 | 2.7 | 215,726 |
| 9 | 50 | D-162 | 0% | 2.4 | 98 | 44 | 0 | 46 | 6.0 | 20.0 | 13,882 |
| 9 | 50 | D-164 | 0% | 1.4 | 79 | 5 | 0 | 34 | 5.6 | 10.0 | 7,358 |
| 9 | 70 | D-162 | 0% | 5.0 | 115 | 157 | 26 | 52 | 6.8 | 23.3 | 53,194 |
| 9 | 70 | D-164 | 33% | 3.9 | 102 | 64 | 70 | 38 | 9.3 | 9.0 | 87,581 |
| 9 | 90 | D-162 | 100% | 6.1 | 101 | 186 | 80 | 80 | 8.1 | 5.0 | 268,502 |
| 9 | 90 | D-164 | 100% | 4.9 | 98 | 95 | 104 | 40 | 9.4 | 5.0 | 213,525 |
| 9 | 120 | D-162 | 100% | 5.1 | 78 | 147 | 80 | 80 | 5.8 | 0.7 | 470,629 |
| 9 | 120 | D-164 | 100% | 4.3 | 84 | 79 | 93 | 40 | 7.5 | 0.0 | 413,946 |
