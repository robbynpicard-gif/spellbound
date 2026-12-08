import { describe, expect, it } from 'vitest';
import { SCORE_MILESTONES, milestoneCrossed } from '../src/typel/scoreMilestones';

describe('score milestone ring (D-144)', () => {
  it('climbs 25k, 50k, 100k, 250k, 500k, 1M… in 1–2.5–5 steps', () => {
    expect(SCORE_MILESTONES.slice(0, 8)).toEqual([25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000]);
    for (let i = 1; i < SCORE_MILESTONES.length; i++) expect(SCORE_MILESTONES[i]!).toBeGreaterThan(SCORE_MILESTONES[i - 1]!);
  });

  it('rings only when a milestone is passed', () => {
    expect(milestoneCrossed(0, 24_999)).toBeNull();
    expect(milestoneCrossed(24_999, 25_000)).toBe(25_000);
    expect(milestoneCrossed(25_000, 49_000)).toBeNull();
  });

  it('rings once for a jump across several milestones', () => {
    expect(milestoneCrossed(20_000, 260_000)).toBe(250_000);
  });

  it('is rare: a 1.7M-point run passes only six milestones', () => {
    expect(SCORE_MILESTONES.filter((m) => m <= 1_737_500)).toHaveLength(6);
  });
});
