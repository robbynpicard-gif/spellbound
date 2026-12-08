/**
 * D-140 Casual Arcade level breaks (owner request): when a level is cleared the
 * game pauses and shows a "level complete" box with that level's statistics.
 * After Continue, a short get-ready moment shows the next level over the frozen
 * field before play resumes.
 *
 * The pause lives in the play scene, not the engine: no simulation tick passes
 * while the box is open, so scores, replays and saved runs are unaffected.
 * This module only does the per-level bookkeeping (pure, testable).
 */

/** EXPERIMENTAL: how long the get-ready moment lasts after Continue (milliseconds). */
export const ARCADE_BREAK = { readyMs: 3000 } as const;

/** The engine figures a level summary is measured from. */
export interface LevelSnapshot {
  tick: number;
  score: number;
  completed: number;
  missed: number;
  correctChars: number;
  errors: number;
}

export interface ArcadeLevelSummary {
  /** First and last level cleared (a big score can clear several at once). */
  from: number;
  to: number;
  /** The level about to begin, and the last level (null = no end). */
  nextLevel: number;
  maxLevel: number | null;
  /** Score needed to clear `nextLevel`. */
  nextAt: number;
  seconds: number;
  points: number;
  totalScore: number;
  captured: number;
  breaches: number;
  /** 0–1; 1 when nothing was typed. */
  accuracy: number;
  wpm: number;
  bestCombo: number;
  peakRush: number;
  spellsCast: number;
  scrollsClaimed: number;
}

const TICKS_PER_SECOND = 60;

export class ArcadeLevelTracker {
  private start: LevelSnapshot;
  private level: number;
  private bestCombo = 0;
  private peakRush = 1;
  private casts = 0;
  private claims = 0;

  constructor(level: number, snapshot: LevelSnapshot) {
    this.level = level;
    this.start = { ...snapshot };
  }

  /** A new level begins (after the get-ready moment, or at the run's start). */
  begin(level: number, snapshot: LevelSnapshot): void {
    this.level = level;
    this.start = { ...snapshot };
    this.bestCombo = 0;
    this.peakRush = 1;
    this.casts = 0;
    this.claims = 0;
  }

  capture(combo: number, rush: number): void {
    this.bestCombo = Math.max(this.bestCombo, combo);
    this.peakRush = Math.max(this.peakRush, rush);
  }

  cast(): void {
    this.casts++;
  }

  claim(): void {
    this.claims++;
  }

  /** The summary for the level(s) just cleared, now that `reached` has begun. */
  summary(reached: number, now: LevelSnapshot, nextAt: number, maxLevel: number | null): ArcadeLevelSummary {
    const s = this.start;
    const seconds = Math.max(0, (now.tick - s.tick) / TICKS_PER_SECOND);
    const correct = Math.max(0, now.correctChars - s.correctChars);
    const errors = Math.max(0, now.errors - s.errors);
    return {
      from: this.level,
      to: Math.max(this.level, reached - 1),
      nextLevel: reached,
      maxLevel,
      nextAt,
      seconds,
      points: now.score - s.score,
      totalScore: now.score,
      captured: now.completed - s.completed,
      breaches: now.missed - s.missed,
      accuracy: correct + errors > 0 ? correct / (correct + errors) : 1,
      wpm: seconds > 0 ? correct / 5 / (seconds / 60) : 0,
      bestCombo: this.bestCombo,
      peakRush: this.peakRush,
      spellsCast: this.casts,
      scrollsClaimed: this.claims,
    };
  }
}

/** The box's heading: "Level 7 complete", or "Levels 7–8 complete" when one score cleared several. */
export function levelCompleteTitle(s: Pick<ArcadeLevelSummary, 'from' | 'to'>): string {
  return s.to > s.from ? `Levels ${s.from}–${s.to} complete` : `Level ${s.from} complete`;
}
