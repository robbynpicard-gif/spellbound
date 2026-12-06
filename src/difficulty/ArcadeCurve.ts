import { FIELD } from '../core/GameConfig';
import type { SpellId } from '../gameplay/SpellManager';
import { validateLevels, type DifficultyConfig } from './DifficultyConfig';
import { SPELL_DROP_CHANCE } from './Stages';

/**
 * D-127/D-128 Casual Arcade: one universal difficulty curve, with Typing
 * Maniac as the reference for level progression. Cumulative score thresholds
 * advance the level; each level raises the arrival rate, shortens the fall and
 * allows more scrolls at once, and the word-length weights move linearly toward
 * longer words while 2–3-letter words always keep a meaningful share.
 *
 * There is no adaptation: every player meets the same curve, and only their own
 * score moves them along it. The engine advances the level inside its fixed
 * tick (`EngineOptions.arcade`), so a run stays deterministic and replayable.
 *
 * Every value below is EXPERIMENTAL, for owner playtesting.
 */
export interface ArcadeTuning {
  /** Score needed to leave level 1. */
  firstStep: number;
  /** Each level's score step is the previous step × this (Typing Maniac-like rising thresholds). */
  stepGrowth: number;
  /** Levels over which the linear ramps run from their start to their end values. */
  rampLevels: number;
  /** Arrival pace as typing demand: TypeL gameplay WPM (letters + Enter ÷ 5 per minute), level 1 → rampLevels. */
  demandWpm: readonly [number, number];
  /** Seconds a scroll takes to fall the whole sky, level 1 → rampLevels. */
  fallSeconds: readonly [number, number];
  /** Scrolls allowed on the field at once, level 1 → rampLevels. */
  maxActive: readonly [number, number];
  /** Past rampLevels the curve keeps rising: demand × (1 + this) per level, fall time ÷ (1 + this). */
  beyondGrowth: number;
  /** Hard limits (readability): never faster than these. */
  spawnFloorMs: number;
  fallFloorSeconds: number;
  /** Word-length weights at level 1 and at rampLevels; levels between interpolate linearly. */
  lengths: { readonly start: Readonly<Record<number, number>>; readonly end: Readonly<Record<number, number>> };
  /** Scrolls already falling when the run opens. */
  openingWords: number;
}

export const ARCADE_TUNING: ArcadeTuning = {
  firstStep: 1200,
  stepGrowth: 1.1,
  rampLevels: 30,
  demandWpm: [28, 120],
  fallSeconds: [14, 6],
  maxActive: [5, 14],
  beyondGrowth: 0.02,
  spawnFloorMs: 260,
  fallFloorSeconds: 3,
  lengths: {
    start: { 2: 5, 3: 5, 4: 2, 5: 0.6, 6: 0.2 },
    end: { 2: 1.2, 3: 1.8, 4: 2, 5: 2.2, 6: 2.2, 7: 1.8, 8: 1.4, 9: 0.9, 10: 0.5 },
  },
  openingWords: 3,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (level: number, t: ArcadeTuning) => Math.min(1, Math.max(0, (level - 1) / Math.max(1, t.rampLevels - 1)));

/** Cumulative score needed to reach `level` (level 1 needs 0). */
export function arcadeThreshold(level: number, t: ArcadeTuning = ARCADE_TUNING): number {
  const n = Math.max(0, Math.floor(level) - 1);
  if (n === 0) return 0;
  // Geometric series: firstStep · (g^n − 1) / (g − 1), rounded to a readable 10.
  const g = t.stepGrowth;
  const total = g === 1 ? t.firstStep * n : (t.firstStep * (Math.pow(g, n) - 1)) / (g - 1);
  return Math.round(total / 10) * 10;
}

/** The level a cumulative score has reached (≥ 1, unbounded). */
export function arcadeLevelFor(score: number, t: ArcadeTuning = ARCADE_TUNING): number {
  let level = 1;
  while (score >= arcadeThreshold(level + 1, t)) level++;
  return level;
}

/** Word-length weights at a level: linear from `start` to `end`, then held. */
export function arcadeLengthWeights(level: number, t: ArcadeTuning = ARCADE_TUNING): Record<number, number> {
  const k = ramp(level, t);
  const out: Record<number, number> = {};
  const lengths = new Set([...Object.keys(t.lengths.start), ...Object.keys(t.lengths.end)].map(Number));
  for (const len of [...lengths].sort((a, b) => a - b)) {
    const w = lerp(t.lengths.start[len] ?? 0, t.lengths.end[len] ?? 0, k);
    if (w > 0) out[len] = Math.round(w * 1000) / 1000;
  }
  return out;
}

/** Share of words at or below `maxLen` letters for a weight table. */
export function shareAtMost(weights: Readonly<Record<number, number>>, maxLen: number): number {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const short = Object.entries(weights).filter(([l]) => Number(l) <= maxLen).reduce((a, [, w]) => a + w, 0);
  return total > 0 ? short / total : 0;
}

export function meanLength(weights: Readonly<Record<number, number>>): number {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  return Object.entries(weights).reduce((a, [l, w]) => a + Number(l) * w, 0) / Math.max(1e-9, total);
}

export interface ArcadePace { demandWpm: number; spawnMs: number; fallSeconds: number; maxActive: number }

/** The battlefield pace of a level. */
export function arcadePace(level: number, t: ArcadeTuning = ARCADE_TUNING): ArcadePace {
  const k = ramp(level, t);
  const beyond = Math.max(0, Math.floor(level) - t.rampLevels);
  const demandWpm = lerp(t.demandWpm[0], t.demandWpm[1], k) * Math.pow(1 + t.beyondGrowth, beyond);
  const len = meanLength(arcadeLengthWeights(level, t));
  // Letters plus Enter per scroll; 5 characters per word.
  const spawnMs = Math.max(t.spawnFloorMs, Math.round((60000 * (len + 1)) / (demandWpm * 5)));
  const fallSeconds = Math.max(t.fallFloorSeconds, lerp(t.fallSeconds[0], t.fallSeconds[1], k) / Math.pow(1 + t.beyondGrowth, beyond));
  const maxActive = Math.round(lerp(t.maxActive[0], t.maxActive[1], k));
  return { demandWpm, spawnMs, fallSeconds, maxActive };
}

/** The classic-pace config (no Director) for one Arcade level. */
export function arcadeLevelConfig(level: number, spells: readonly SpellId[], t: ArcadeTuning = ARCADE_TUNING): DifficultyConfig {
  const pace = arcadePace(level, t);
  const weights = arcadeLengthWeights(level, t);
  const lengths = Object.keys(weights).map(Number);
  // validateLevels numbers a list from 1, so validate this one level as level 1.
  const [config] = validateLevels([{
    level: 1,
    name: `Arcade · Level ${level}`,
    requiredWords: null,
    survivalMs: null,
    initialFallSpeed: Math.round(FIELD.height / pace.fallSeconds),
    spawnInterval: pace.spawnMs,
    maxActiveWords: pace.maxActive,
    minWordLength: Math.min(...lengths),
    maxWordLength: Math.max(...lengths),
    wordLengthWeights: weights,
    modifierProbabilities: {},
    instabilityPerMiss: 12,
    errorAcceleration: 14,
    availableSpells: [...spells],
    spellDropChance: spells.length > 0 ? SPELL_DROP_CHANCE : 0,
    maxComplexity: null,
    introducesSpell: null,
    openingWords: level === 1 ? t.openingWords : 0,
    surges: [],
    escalation: null,
  }]);
  return { ...config!, level };
}

/** What the engine needs to run the curve. */
export interface ArcadeCurve {
  levelFor(score: number): number;
  config(level: number): DifficultyConfig;
  threshold(level: number): number;
}

export function arcadeCurve(spells: readonly SpellId[], t: ArcadeTuning = ARCADE_TUNING): ArcadeCurve {
  return {
    levelFor: (score) => arcadeLevelFor(score, t),
    config: (level) => arcadeLevelConfig(level, spells, t),
    threshold: (level) => arcadeThreshold(level, t),
  };
}
