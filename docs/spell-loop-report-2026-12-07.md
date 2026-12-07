# Spell loop report (2026-12-07)

_Dated report for D-131 (owner decision) and D-132 (implementation). Every number is **Experimental**. Synthetic typists are not human players; this is a measuring stick, not a prediction._

**Method:** `bun tools/spell-loop-report.ts`. The real `GameEngine` runs each apprenticeship from Learn through the Boss Examination.
- **Typist:** casts learned spells by the documented `castDecision` policy. New in D-132: when its learned bank is at most half full it **seeks**, taking a spell scroll for a spell with room if nothing else is about to land (`seekTarget` in `src/difficulty/DirectorSimulation.ts`). Each run starts with the apprenticeship's real starting bank. The D-116 controller is on, as in play.
- **Seeds:** 4 per row.
- **Baseline:** `ACADEMY_D130_RULES` (`'academy-d130'`), the Academy as merged in D-130 (bank of 8, rests stretched 2×, 0.20 drops, 0.50 before a surge).
- **Columns:**
  - a **lull** is a stretch with no pressure event, surge or climax on (calm or recovery). "Longest lulls" is the 90th percentile.
  - **Charges gained** counts scrolls that stored a charge. **Fizzled** scrolls were for a spell that was already full.
  - **Bank fill** is the charges held across learned spells as a share of what they can hold. "Time with a learned spell empty" is the share of time at least one learned spell had no charge.

## Academy apprenticeships: D-130 → D-132 (4 seeds, casting and seeking typist, controller on)

| Exam · WPM | Cleared | Minutes | Mean lull s | Longest lulls (p90) s | Time in lulls | Casts/min | Charges gained/min | Scrolls that fizzled | Mean bank fill | Time with a learned spell empty | Breaches |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 · 60 | 100% → 100% | 4.5 → 4.5 | 5.8 → 3.5 | 9.0 → 6.0 | 49% → 36% | 0.6 → 0.8 | 1.7 → 1.0 | 90% → 91% | 92% → 96% | 0% → 0% | 0.0 → 1.5 |
| 1 · 90 | 100% → 100% | 3.6 → 3.6 | 5.8 → 3.4 | 9.0 → 5.5 | 49% → 36% | 0.1 → 0.0 | 1.5 → 0.3 | 93% → 98% | 94% → 98% | 0% → 0% | 0.0 → 0.5 |
| 1 · 120 | 100% → 100% | 3.2 → 3.2 | 5.3 → 3.5 | 8.3 → 6.0 | 47% → 36% | 0.1 → 0.0 | 1.6 → 0.3 | 93% → 98% | 94% → 98% | 0% → 0% | 0.3 → 0.0 |
| 1 · 160 | 100% → 100% | 2.7 → 2.7 | 5.9 → 4.0 | 9.0 → 6.0 | 48% → 39% | 0.0 → 0.0 | 1.8 → 0.4 | 95% → 98% | 93% → 98% | 0% → 0% | 0.0 → 0.0 |
| 3 · 60 | 100% → 100% | 4.9 → 4.9 | 6.1 → 3.6 | 9.5 → 5.8 | 50% → 35% | 1.1 → 1.1 | 4.9 → 2.5 | 66% → 74% | 86% → 94% | 0% → 0% | 1.5 → 1.0 |
| 3 · 90 | 100% → 100% | 3.9 → 3.8 | 5.7 → 3.6 | 8.6 → 6.0 | 48% → 35% | 1.0 → 0.7 | 5.7 → 2.5 | 71% → 81% | 87% → 95% | 0% → 0% | 0.0 → 0.3 |
| 3 · 120 | 100% → 100% | 3.4 → 3.3 | 5.9 → 3.6 | 9.0 → 6.0 | 49% → 36% | 0.3 → 0.2 | 5.9 → 2.3 | 76% → 86% | 87% → 95% | 0% → 0% | 0.0 → 0.0 |
| 3 · 160 | 100% → 100% | 2.9 → 2.9 | 5.4 → 3.6 | 9.0 → 6.0 | 47% → 37% | 0.0 → 0.0 | 6.6 → 2.4 | 79% → 88% | 87% → 95% | 0% → 0% | 0.0 → 0.0 |
| 5 · 60 | 100% → 100% | 6.4 → 6.4 | 5.9 → 3.6 | 9.0 → 5.9 | 50% → 36% | 3.8 → 3.9 | 6.0 → 5.0 | 49% → 42% | 49% → 73% | 63% → 52% | 4.3 → 2.3 |
| 5 · 90 | 100% → 100% | 4.8 → 4.8 | 5.7 → 3.5 | 9.5 → 5.5 | 49% → 35% | 2.5 → 2.2 | 7.0 → 4.6 | 55% → 62% | 56% → 86% | 55% → 6% | 0.3 → 0.0 |
| 5 · 120 | 100% → 100% | 4.0 → 4.1 | 5.6 → 3.5 | 9.0 → 6.0 | 47% → 35% | 2.0 → 2.0 | 7.8 → 5.1 | 61% → 66% | 61% → 89% | 28% → 2% | 0.0 → 0.0 |
| 5 · 160 | 100% → 100% | 3.4 → 3.4 | 5.5 → 3.5 | 9.0 → 6.0 | 47% → 36% | 2.1 → 2.2 | 9.5 → 5.9 | 64% → 68% | 63% → 90% | 17% → 0% | 0.0 → 0.0 |
| 7 · 60 | 100% → 100% | 7.3 → 7.4 | 5.9 → 3.6 | 9.0 → 6.0 | 49% → 35% | 9.3 → 9.0 | 10.7 → 9.0 | 4% → 3% | 26% → 31% | 99% → 99% | 14.8 → 15.0 |
| 7 · 90 | 100% → 100% | 5.6 → 5.6 | 6.0 → 3.7 | 9.0 → 6.0 | 50% → 37% | 7.6 → 8.4 | 12.4 → 10.4 | 11% → 9% | 39% → 56% | 82% → 87% | 2.5 → 1.0 |
| 7 · 120 | 100% → 100% | 4.8 → 4.6 | 5.8 → 3.4 | 9.0 → 5.5 | 48% → 35% | 8.4 → 9.7 | 14.6 → 12.8 | 13% → 15% | 46% → 66% | 81% → 71% | 0.5 → 0.3 |
| 7 · 160 | 100% → 100% | 3.9 → 3.8 | 5.8 → 3.6 | 9.0 → 6.0 | 47% → 36% | 9.4 → 10.2 | 17.5 → 14.4 | 19% → 18% | 50% → 70% | 77% → 69% | 0.0 → 0.0 |
| 9 · 60 | 25% → 50% | 6.4 → 7.6 | 6.0 → 3.7 | 9.0 → 6.0 | 51% → 36% | 8.4 → 8.8 | 8.3 → 8.8 | 0% → 3% | 17% → 23% | 99% → 99% | 24.0 → 31.3 |
| 9 · 90 | 100% → 100% | 5.9 → 5.9 | 6.0 → 3.8 | 9.0 → 6.0 | 50% → 36% | 6.4 → 6.8 | 11.0 → 9.2 | 17% → 17% | 41% → 61% | 96% → 87% | 1.3 → 0.5 |
| 9 · 120 | 100% → 100% | 5.0 → 4.9 | 6.0 → 3.6 | 9.0 → 5.6 | 49% → 36% | 5.5 → 6.4 | 11.9 → 10.1 | 32% → 22% | 44% → 64% | 96% → 83% | 0.5 → 0.0 |
| 9 · 160 | 100% → 100% | 4.0 → 4.0 | 5.8 → 3.7 | 9.0 → 6.0 | 48% → 36% | 6.9 → 8.0 | 14.5 → 12.5 | 32% → 28% | 45% → 66% | 92% → 75% | 0.0 → 0.0 |

## Reference: the Academy's Endless, first 3 minutes: D-130 → D-132

| Exam · WPM | Cleared | Minutes | Mean lull s | Longest lulls (p90) s | Time in lulls | Casts/min | Charges gained/min | Scrolls that fizzled | Mean bank fill | Time with a learned spell empty | Breaches |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 · 90 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 6.7 → 5.8 | 11.5 → 7.5 | 32% → 38% | 73% → 82% | 0% → 9% | 1.0 → 1.0 |
| 3 · 120 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 1.9 → 1.6 | 8.1 → 3.6 | 65% → 76% | 85% → 94% | 0% → 0% | 0.5 → 1.3 |
| 5 · 90 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 8.7 → 8.9 | 12.5 → 10.0 | 14% → 11% | 40% → 51% | 83% → 89% | 1.0 → 1.8 |
| 5 · 120 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 6.0 → 5.6 | 12.8 → 8.9 | 33% → 33% | 59% → 74% | 58% → 48% | 0.0 → 0.5 |
| 7 · 90 | 0% → 0% | 2.9 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 48% → 47% | 12.2 → 12.3 | 14.7 → 12.2 | 5% → 5% | 20% → 28% | 99% → 99% | 4.5 → 2.8 |
| 7 · 120 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 11.6 → 10.2 | 18.9 → 12.7 | 8% → 8% | 33% → 47% | 97% → 97% | 0.3 → 1.0 |
| 9 · 90 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 13.3 → 12.9 | 15.5 → 14.8 | 3% → 4% | 19% → 32% | 98% → 98% | 4.0 → 4.5 |
| 9 · 120 | 0% → 0% | 3.0 → 3.0 | 5.5 → 5.5 | 8.0 → 8.0 | 47% → 47% | 12.0 → 12.4 | 17.6 → 14.7 | 6% → 11% | 29% → 46% | 97% → 97% | 0.3 → 1.3 |

## Reading

- **Lulls (the owner's complaint):** the mean quiet stretch falls from about 5.8 s to 3.6 s, the longest (p90) from 9 s to 6 s, and the share of a run spent in lulls from about 49 % to 36 %, in every exam and at every speed.
- **Difficulty held:** clear rates are unchanged in every row except Exam 9 at 60 WPM, where they improve (25 % → 50 %). Breaches move by about one per run or less elsewhere, and minutes to clear are unchanged. This needed slightly softer peaks than D-130 (spawn compression ×1.6, falls up to 14 % faster), because the denser timeline puts more peaks into each run.
- **Casting:** from Exam 7 the typist casts 5–20 % more often (for example Exam 9 at 160 WPM: 6.9 → 8.0 per minute), approaching the Academy Endless rate (10–13 per minute).
- **Depletion and seeking:** each spell holds 4 charges, so a few casts empty it. Scrolls are rarer while the bank is full (0.12 per spawn) and more common as it empties (up to 0.24), with at least 0.35 in the breath after a surge while any spell has room. A full spell is drawn at a fifth of its usual weight, so scrolls mostly refill what was spent. In the late exams fewer scrolls fizzle (Exam 9 at 120 WPM: 32 % → 22 %).
- **Word lengths unchanged:** the denser timeline drives arrivals, fall speed and the event shown, but word-length pressure still reads the original timeline, so lengths and the length × speed mix are identical (tested).
- **Endless:** keeps its own event timeline. Only the bank and drop rules change there; its casting rate is about the same.

## Limits

- **Early exams:** in Exams 1–3 the synthetic typist almost never needs a spell, so it barely casts and most scrolls fizzle (as in D-130). Whether human players cast there for the fun of it, and so reach the depletion and seeking half of the loop, is the main open question for playtesting (Q-38).
- **Bank fill is not a fun metric:** with only 4 charges, spells the typist never uses sit full and push the average fill up even when the spells it uses run dry.
- **Not measured:** human enjoyment, whether the seeking moment reads on screen, and whether 4 charges feels stingy in the Final Examination.
