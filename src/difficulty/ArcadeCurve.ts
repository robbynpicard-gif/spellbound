import { FIELD } from '../core/GameConfig';
import { MODE_VARIETY_SHARE } from '../gameplay/ScrollVariety';
import type { SpellId } from '../gameplay/SpellManager';
import { SeededRandom } from '../core/Random';
import { validateLevels, type DifficultyConfig } from './DifficultyConfig';
import { SPELL_DROP_CHANCE } from './Stages';

/**
 * D-135 Casual Arcade — The Hundred Levels (owner brief D-133, §2). Exactly 100
 * levels on one linear baseline; all eight spells from level 1, with the scroll
 * mix shifting toward later spells; linearly rising score steps; bounded,
 * seeded variation of arrivals and descent within each level; clearing level
 * 100 wins. Continuous battlefield, no adaptation. `ARCADE_D128_TUNING` keeps
 * the earlier 30-level curve for comparison only.
 *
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
  /** D-135: the last level; clearing it wins the run. Null = no end (D-128). */
  maxLevel: number | null;
  /** Score needed to leave level 1. */
  firstStep: number;
  /** Each level's score step is the previous step × this (Typing Maniac-like rising thresholds). */
  stepGrowth: number;
  /** D-135: and + this many points per level (linear steps: 5,000, 5,250, 5,500, …). */
  stepIncrement: number;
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
  /**
   * D-135: bounded, seeded variation within each level. Spawn interval and
   * fall time each swing by up to ± their amplitude, as two slow seeded waves
   * (periods in seconds). Null = steady (D-128).
   */
  variation: { spawn: number; fall: number; periods: readonly [number, number] } | null;
  /**
   * D-135: spell scrolls. `dropChance` is the overall chance per scroll; `start`
   * and `end` are each spell's share at level 1 and at the last ramp level
   * (interpolated linearly, all nonzero). Null = the classic weights and chance (D-128).
   */
  spells: {
    dropChance: number;
    /** D-138: the chance at the last ramp level (linear from `dropChance`). Absent = `dropChance` throughout. */
    dropChanceEnd?: number;
    start: Readonly<Record<SpellId, number>>;
    end: Readonly<Record<SpellId, number>>;
  } | null;
  /** D-136: charges each spell may hold on its own (owner: 8 per spell). Null = the shared pool (D-128 profile). */
  spellBank?: number | null;
  /**
   * D-138: seeded swells inside every level, on top of `variation`: every
   * `every[0]`–`every[1]` seconds a swell of `length` seconds rises and falls
   * smoothly; at its height the spawn interval × `spawn`, fall time × `fall`,
   * and `extraWords` more scrolls may share the field. Null = none (D-136).
   */
  swells?: { every: readonly [number, number]; length: number; spawn: number; fall: number; extraWords: number } | null;
}

/** D-128 as merged (2026-12-04): 30-level ramp, then +2 % per level, no end. Frozen for comparison only. */
export const ARCADE_D128_TUNING: ArcadeTuning = {
  maxLevel: null,
  firstStep: 1200,
  stepGrowth: 1.1,
  stepIncrement: 0,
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
  variation: null,
  spells: null,
};

/** D-136 as merged (2026-12-07): The Hundred Levels before the core refinement. Frozen for comparison only (D-138). */
export const ARCADE_D136_TUNING: ArcadeTuning = {
  maxLevel: 100,
  firstStep: 5000,
  stepGrowth: 1,
  stepIncrement: 250,
  rampLevels: 100,
  demandWpm: [28, 280],
  fallSeconds: [14, 3.0],
  maxActive: [5, 16],
  beyondGrowth: 0,
  spawnFloorMs: 260,
  fallFloorSeconds: 3,
  lengths: {
    start: { 2: 5, 3: 5, 4: 2, 5: 0.6, 6: 0.2 },
    end: { 2: 1.2, 3: 1.8, 4: 2, 5: 2.2, 6: 2.2, 7: 1.8, 8: 1.4, 9: 0.9, 10: 0.5 },
  },
  openingWords: 3,
  variation: { spawn: 0.18, fall: 0.1, periods: [23, 9] },
  spellBank: 8,
  spells: {
    dropChance: 0.144,
    start: { slow: 30, barrier: 25, wind: 20, fire: 9, ice: 7, shock: 4, alter: 3, harvest: 2 },
    end: { slow: 9, barrier: 9, wind: 10, fire: 12, ice: 13, shock: 15, alter: 14, harvest: 18 },
  },
};

/** D-138 as merged (2026-12-07): The Hundred Levels after the core refinement. Frozen for comparison only (D-140). */
export const ARCADE_D138_TUNING: ArcadeTuning = {
  maxLevel: 100,
  // Level 1 clears at 5,000; each level asks 250 more than the one before (D-133).
  firstStep: 5000,
  stepGrowth: 1,
  stepIncrement: 250,
  // One linear baseline across all 100 levels (no ramp-then-escalate).
  rampLevels: 100,
  // D-138: a slightly livelier start (32 WPM, 13 s falls); the same top (280 WPM, 3 s, 16).
  demandWpm: [32, 280],
  fallSeconds: [13, 3.0],
  maxActive: [5, 16],
  beyondGrowth: 0,
  spawnFloorMs: 260,
  fallFloorSeconds: 3,
  // D-123: mostly 2–3-letter words at first; longer words grow linearly; short words keep about a fifth at level 100.
  lengths: {
    start: { 2: 5, 3: 5, 4: 2, 5: 0.6, 6: 0.2 },
    end: { 2: 1.2, 3: 1.8, 4: 2, 5: 2.2, 6: 2.2, 7: 1.8, 8: 1.4, 9: 0.9, 10: 0.5 },
  },
  openingWords: 3,
  // D-138: stronger breathing within each level, plus swells every 18–30 s.
  variation: { spawn: 0.25, fall: 0.12, periods: [23, 9] },
  swells: { every: [14, 24], length: 8, spawn: 0.35, fall: 0.75, extraWords: 3 },
  spellBank: 8,
  spells: {
    // D-138: plentiful at first (spells from the opening minutes), scarcer at the top (charges are worth weighing).
    dropChance: 0.16,
    dropChanceEnd: 0.04,
    // Owner-proposed shares (D-133), in the canonical Academy order.
    start: { slow: 30, barrier: 25, wind: 20, fire: 9, ice: 7, shock: 4, alter: 3, harvest: 2 },
    end: { slow: 9, barrier: 9, wind: 10, fire: 12, ice: 13, shock: 15, alter: 14, harvest: 18 },
  },
};

/** D-135: The Hundred Levels. Every value EXPERIMENTAL (owner brief D-133 starting points, calibrated in the D-135 report). */
export const ARCADE_TUNING: ArcadeTuning = {
  // D-140: the same climb condensed into fifty levels. Level n plays and scores
  // like the hundred-level curve's level 2n − 1: the steps double (10,250, then
  // +1,000 each), so clearing level 50 still takes 1,737,500 points in all.
  maxLevel: 50,
  firstStep: 10250,
  stepGrowth: 1,
  stepIncrement: 1000,
  // One linear baseline across all 50 levels (no ramp-then-escalate).
  rampLevels: 50,
  // D-138: a slightly livelier start (32 WPM, 13 s falls); the same top (280 WPM, 3 s, 16).
  demandWpm: [32, 280],
  fallSeconds: [13, 3.0],
  maxActive: [5, 16],
  beyondGrowth: 0,
  spawnFloorMs: 260,
  fallFloorSeconds: 3,
  // D-123: mostly 2–3-letter words at first; longer words grow linearly; short words keep about a fifth at level 100.
  lengths: {
    start: { 2: 5, 3: 5, 4: 2, 5: 0.6, 6: 0.2 },
    end: { 2: 1.2, 3: 1.8, 4: 2, 5: 2.2, 6: 2.2, 7: 1.8, 8: 1.4, 9: 0.9, 10: 0.5 },
  },
  openingWords: 3,
  // D-138: stronger breathing within each level, plus swells every 18–30 s.
  variation: { spawn: 0.25, fall: 0.12, periods: [23, 9] },
  swells: { every: [14, 24], length: 8, spawn: 0.35, fall: 0.75, extraWords: 3 },
  spellBank: 8,
  spells: {
    // D-138: plentiful at first (spells from the opening minutes), scarcer at the top (charges are worth weighing).
    // D-148 (owner): +10 % (was 0.16 → 0.04); D-154 (owner): +10 % again (was 0.176 → 0.044).
    dropChance: 0.1936,
    dropChanceEnd: 0.0484,
    // Owner-proposed shares (D-133), in the canonical Academy order.
    start: { slow: 30, barrier: 25, wind: 20, fire: 9, ice: 7, shock: 4, alter: 3, harvest: 2 },
    end: { slow: 9, barrier: 9, wind: 10, fire: 12, ice: 13, shock: 15, alter: 14, harvest: 18 },
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (level: number, t: ArcadeTuning) => Math.min(1, Math.max(0, (level - 1) / Math.max(1, t.rampLevels - 1)));

/** Cumulative score needed to reach `level` (level 1 needs 0; `maxLevel + 1` = clearing the last level). */
export function arcadeThreshold(level: number, t: ArcadeTuning = ARCADE_TUNING): number {
  const n = Math.max(0, Math.floor(level) - 1);
  if (n === 0) return 0;
  // Step k (k = 0 … n−1): firstStep · g^k + stepIncrement · k. Rounded to a readable 10.
  const g = t.stepGrowth;
  const geometric = g === 1 ? t.firstStep * n : (t.firstStep * (Math.pow(g, n) - 1)) / (g - 1);
  const linear = (t.stepIncrement * n * (n - 1)) / 2;
  return Math.round((geometric + linear) / 10) * 10;
}

/**
 * The level a cumulative score has reached (≥ 1). With a `maxLevel`, a score
 * that clears the last level returns `maxLevel + 1` (the run is won).
 */
export function arcadeLevelFor(score: number, t: ArcadeTuning = ARCADE_TUNING): number {
  const cap = t.maxLevel === null ? Infinity : t.maxLevel + 1;
  let level = 1;
  while (level < cap && score >= arcadeThreshold(level + 1, t)) level++;
  return level;
}

/** D-135: each spell's share of spell scrolls at a level (linear from `start` to `end`; every spell stays above zero). */
export function arcadeSpellWeights(level: number, t: ArcadeTuning = ARCADE_TUNING): Record<SpellId, number> | null {
  if (!t.spells) return null;
  const k = ramp(level, t);
  const out = {} as Record<SpellId, number>;
  for (const id of Object.keys(t.spells.start) as SpellId[]) out[id] = Math.max(1e-3, lerp(t.spells.start[id], t.spells.end[id] ?? t.spells.start[id], k));
  const total = Object.values(out).reduce((a, b) => a + b, 0);
  for (const id of Object.keys(out) as SpellId[]) out[id] = Math.round((out[id] / total) * 10000) / 10000;
  return out;
}

/**
 * D-135: the bounded in-level variation at a moment, as multipliers on the
 * spawn interval and the fall time (1 = the level's baseline). Two seeded slow
 * waves, so arrivals breathe organically and every replay with the seed matches.
 */
export function arcadeVariation(seconds: number, seed: number, t: ArcadeTuning = ARCADE_TUNING): { spawn: number; fall: number } {
  if (!t.variation) return { spawn: 1, fall: 1 };
  const r = new SeededRandom((seed ^ 0xa4cade01) >>> 0);
  const [p1, p2] = t.variation.periods;
  const wave = (phaseA: number, phaseB: number) => 0.6 * Math.sin((2 * Math.PI * seconds) / p1 + phaseA * 2 * Math.PI) + 0.4 * Math.sin((2 * Math.PI * seconds) / p2 + phaseB * 2 * Math.PI);
  const a = r.next(), b = r.next(), c = r.next(), d = r.next();
  return { spawn: 1 + t.variation.spawn * wave(a, b), fall: 1 + t.variation.fall * wave(c, d) };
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
    spellDropChance: spells.length > 0 ? arcadeDropChance(level, t) : 0,
    maxComplexity: null,
    introducesSpell: null,
    openingWords: level === 1 ? t.openingWords : 0,
    surges: [],
    escalation: null,
  }]);
  const weights2 = arcadeSpellWeights(level, t);
  // D-159/D-160: Armored and Double-Point scrolls, each at 80 % of the level's spell-scroll rate.
  return { ...config!, level, scrollVarietyRate: MODE_VARIETY_SHARE, ...(weights2 ? { spellDropWeights: weights2 } : {}), ...(t.spellBank ? { spellBank: t.spellBank } : {}) };
}

/** D-138: the spell-scroll chance at a level (linear from `dropChance` to `dropChanceEnd`). */
export function arcadeDropChance(level: number, t: ArcadeTuning = ARCADE_TUNING): number {
  if (!t.spells) return SPELL_DROP_CHANCE;
  return lerp(t.spells.dropChance, t.spells.dropChanceEnd ?? t.spells.dropChance, ramp(level, t));
}

/**
 * D-138: the swell strength (0–1) at a moment for a seed: a seeded schedule of
 * smooth rises and falls. Pure and cached per seed, so replays match.
 */
const swellCache = new Map<string, number[]>();
export function arcadeSwell(seconds: number, seed: number, t: ArcadeTuning = ARCADE_TUNING): number {
  const sw = t.swells;
  if (!sw || seconds < 0) return 0;
  const key = `${seed}:${sw.every[0]}:${sw.every[1]}:${sw.length}`;
  let starts = swellCache.get(key);
  if (!starts) {
    starts = [];
    swellCache.set(key, starts);
  }
  if (starts.length === 0 || starts[starts.length - 1]! < seconds + sw.length) {
    // Regenerate deterministically from the seed up to the needed time.
    const r = new SeededRandom((seed ^ 0x5e11a7c) >>> 0);
    starts.length = 0;
    let at = sw.every[0] * 0.5 + r.next() * (sw.every[1] - sw.every[0]) * 0.5;
    while (at < seconds + sw.length * 2 + sw.every[1]) {
      starts.push(at);
      at += sw.every[0] + r.next() * (sw.every[1] - sw.every[0]);
    }
  }
  for (const s of starts) {
    if (s > seconds) break;
    if (seconds < s + sw.length) return Math.sin((Math.PI * (seconds - s)) / sw.length) ** 2;
  }
  return 0;
}

/** What the engine needs to run the curve. */
export interface ArcadeCurve {
  levelFor(score: number): number;
  config(level: number): DifficultyConfig;
  threshold(level: number): number;
  /** D-135: the last level (clearing it wins); null = no end. */
  maxLevel?: number | null;
  /** D-135: in-level variation multipliers at a moment for a seed (absent = steady). D-138: `extra` scrolls during a swell. */
  variation?(seconds: number, seed: number): { spawn: number; fall: number; extra?: number };
  /** D-138: arrivals are never faster than this, swells included. */
  spawnFloorMs?: number;
  /** D-138: with swells, no scroll falls faster than this (readability). Absent = no extra floor (D-136). */
  fallFloorSeconds?: number;
}

export function arcadeCurve(spells: readonly SpellId[], t: ArcadeTuning = ARCADE_TUNING): ArcadeCurve {
  return {
    levelFor: (score) => arcadeLevelFor(score, t),
    config: (level) => arcadeLevelConfig(level, spells, t),
    threshold: (level) => arcadeThreshold(level, t),
    maxLevel: t.maxLevel,
    spawnFloorMs: t.spawnFloorMs,
    ...(t.swells ? { fallFloorSeconds: t.fallFloorSeconds } : {}),
    ...(t.variation || t.swells
      ? {
          variation: (seconds: number, seed: number) => {
            const v = arcadeVariation(seconds, seed, t);
            const sw = t.swells;
            if (!sw) return v;
            const k = arcadeSwell(seconds, seed, t);
            return { spawn: v.spawn * (1 - (1 - sw.spawn) * k), fall: v.fall * (1 - (1 - sw.fall) * k), extra: Math.round(sw.extraWords * k) };
          },
        }
      : {}),
  };
}
