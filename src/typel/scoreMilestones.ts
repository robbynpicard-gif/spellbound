/**
 * Score milestones for the rare milestone ring (D-144, AUD-SCR-003).
 *
 * Audio only: nothing here changes scoring. The ladder runs 25k, 50k, 100k,
 * 250k, 500k, 1M, 2.5M, 5M, 10M… (a 1–2.5–5 step per decade), so the ring
 * gets rarer as the run grows. Values are Proposed and tunable.
 */
export const SCORE_MILESTONES: readonly number[] = (() => {
  const out: number[] = [];
  for (let decade = 10_000; decade <= 1_000_000_000; decade *= 10)
    for (const step of [1, 2.5, 5]) {
      const m = decade * step;
      if (m >= 25_000) out.push(m);
    }
  return out;
})();

/**
 * The highest milestone passed when the run score moves from `previous`
 * (exclusive) to `next` (inclusive), or null when none is passed. A big jump
 * across several milestones (a Harvest cash-out) still rings once.
 */
export function milestoneCrossed(previous: number, next: number): number | null {
  let hit: number | null = null;
  for (const m of SCORE_MILESTONES) {
    if (m > next) break;
    if (m > previous) hit = m;
  }
  return hit;
}
