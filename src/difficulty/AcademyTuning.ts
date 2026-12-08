import type { AdaptationProfile } from './DifficultyDirector';

/**
 * D-129/D-130: every experimental Academy tuning value in one place.
 *
 * The Academy is the one player-facing campaign (D-127). This file holds the
 * numbers that make it feel like itself: its pace (D-128), its pressure rhythm
 * (sharper peaks, real rests), its spell economy (more scrolls, a scroll before
 * the big peaks, a per-spell bank) and its encounter lengths. D-132 shapes
 * them into the spell loop: Pressure → Casting → Depletion → Seeking.
 *
 * Word lengths are NOT here on purpose: the Academy keeps the Director's
 * word-length progression and distribution unchanged (D-129). Every value is
 * EXPERIMENTAL for owner playtesting. Arcade, Arcane Trials and Practice
 * never read this file.
 */

export interface AcademyRhythm {
  /** Peaks: event spawn compression × this (1 = the shared Director events). */
  peakSpawn: number;
  /** Peaks: extra scrolls allowed together × this. */
  peakExtraWords: number;
  /** Peaks: fall time × (1 − this · strength). */
  peakFall: number;
  /** Rests: the recovery after each surge lasts this many times longer. */
  restStretch: number;
  /** Rests: spawn interval × (1 + this · depth). */
  restSpawn: number;
  /** Rests: fall time × (1 + this · depth). */
  restFall: number;
  /** Rests: scrolls allowed together + this · depth (negative = fewer). */
  restExtraWords: number;
  /**
   * D-132: gaps between pressure events and surges in an apprenticeship (Learn,
   * Master and the Boss Examination's short events) × this. Lower = shorter
   * lulls. Endless keeps its own shrinking gaps. Absent = 1.
   */
  eventGap?: number;
}

/** Per-run spell rules carried on each Academy config (so checkpoints replay them exactly). */
export interface AcademyRules {
  /** Charges each learned spell can hold, independently of the others (no shared pool). */
  spellBank: number;
  /** Chance that a scroll spawned shortly before a major peak carries a spell. */
  preSurgeDropChance: number;
  /** How far ahead of a major peak (seconds) the higher chance applies. */
  preSurgeSeconds: number;
  /** After any cast, the adaptive controller adds no pressure for this long. */
  spellReliefSeconds: number;
  /** After any cast, an emptied field waits up to this long for its next scroll. */
  spellIdlePauseMs: number;
  /**
   * D-132 depletion → seeking: the per-spawn spell-scroll chance rises by up to
   * this as the learned spells' charges run out (chance + this × emptiness).
   * Absent = 0 (D-130).
   */
  depletionDropBonus?: number;
  /** D-132: chance that a scroll spawned during the rest after a surge carries a spell. Absent = 0 (D-130). */
  postSurgeDropChance?: number;
  /** D-132: a full spell's share of the scroll draw × this (scrolls refill what was spent). Absent = 1 (D-130). */
  fullSpellWeight?: number;
  /**
   * D-148 (owner): if none of a stage's first `guaranteeWithin − 1` scrolls carried
   * a spell, the next one does. A stage is a Learn, Master or Boss Examination
   * phase of an apprenticeship (the stage banner). Absent = no guarantee (Endless).
   */
  guaranteeWithin?: number;
}

/**
 * D-138: the early apprenticeships' own intensity. Every field is the value at
 * Exam 1; it fades linearly to the base profile (no effect) by Exam `fadeBy`.
 * Only spawn frequency, descent speed, scrolls together and how often peaks
 * come are touched, never word lengths (D-123). The spell-scroll chance starts
 * lower and rises to `drops.chance`, so supply follows the demand the battlefield
 * creates instead of filling a bank no one needs yet.
 */
export interface EarlyAcademy {
  /** The Exam at which the early profile has fully faded. */
  fadeBy: number;
  /** Director pace multipliers at Exam 1, applied on top of `pace` (lower = faster). */
  spawn: number;
  fall: number;
  /** Added to the rhythm's peaks at Exam 1. */
  peakSpawn: number;
  peakExtraWords: number;
  peakFall: number;
  /** The rhythm's event gaps × this at Exam 1 (lower = peaks come more often). */
  eventGap: number;
  /** Spell-scroll chance per spawn at Exam 1 (rises linearly to `drops.chance`). */
  dropChance: number;
  /** Adaptation's easing floor at Exam 1 (the controller's `lo`; the shared bound is −0.6). */
  easeFloor: number;
  /** Adaptive fall gain at Exam 1 (fall time × exp(−this · offset)); fades to 0. */
  adaptiveFall: number;
  /** Adaptation holds (does not ease) through authored surges while the early profile is active. */
  holdSurges: boolean;
  /** Adaptation's utilization target at Exam 1 (shared value 0.6); fades to 0.6. */
  target: number;
}

/** The shape every Academy tuning profile shares. */
export interface AcademyTuning {
  pace: { spawn: number; fall: number };
  rhythm: AcademyRhythm;
  drops: { chance: number; preSurgeChance: number; preSurgeSeconds: number; depletionBonus: number; postSurgeChance: number; fullSpellWeight: number };
  spellBank: number;
  encounter: { quotaScale: number; bossScale: number };
  adaptation: { spellReliefSeconds: number; spellIdlePauseMs: number };
  /** D-148: a spell scroll within the first this-many scrolls of every stage. Absent = none. */
  guaranteeWithin?: number;
  /** D-138: early-apprenticeship intensity. Absent = every Exam uses the base profile (D-134). */
  early?: EarlyAcademy;
}

/**
 * D-130 as merged (2026-12-05). Frozen: the comparison profile behind the
 * `'academy-d130'` rules (simulation and tests only). Never used in play.
 */
export const ACADEMY_D130_TUNING: AcademyTuning = {
  pace: { spawn: 0.82, fall: 0.87 },
  rhythm: { peakSpawn: 1.8, peakExtraWords: 1.5, peakFall: 0.18, restStretch: 2, restSpawn: 0.6, restFall: 0.22, restExtraWords: -2, eventGap: 1 },
  drops: { chance: 0.2, preSurgeChance: 0.5, preSurgeSeconds: 7, depletionBonus: 0, postSurgeChance: 0, fullSpellWeight: 1 },
  spellBank: 8,
  encounter: { quotaScale: 0.7, bossScale: 0.8 },
  adaptation: { spellReliefSeconds: 8, spellIdlePauseMs: 1600 },
};

/**
 * D-132 as first merged (2026-12-07): bank of 4 and need-driven drops. Frozen
 * for comparison only (`'academy-d132'` rules); superseded by D-134.
 */
export const ACADEMY_D132_TUNING: AcademyTuning = {
  pace: { spawn: 0.82, fall: 0.87 },
  rhythm: { peakSpawn: 1.6, peakExtraWords: 1.5, peakFall: 0.14, restStretch: 1.25, restSpawn: 0.4, restFall: 0.12, restExtraWords: -1, eventGap: 0.7 },
  drops: { chance: 0.12, depletionBonus: 0.12, postSurgeChance: 0.35, preSurgeChance: 0.35, preSurgeSeconds: 5, fullSpellWeight: 0.2 },
  spellBank: 4,
  encounter: { quotaScale: 0.7, bossScale: 0.8 },
  adaptation: { spellReliefSeconds: 8, spellIdlePauseMs: 1600 },
};

/**
 * The live Academy (D-133 owner brief, D-134 implementation). One loop:
 * Pressure → Casting → Depletion → Seeking spell scrolls → Replenishment → Pressure.
 *
 * - Pressure comes often: events and surges sit closer together, and the
 *   recovery after a surge is short and shallow. Peaks are no more intense
 *   than D-130's; relief comes from typing and spells, not long artificial rests.
 * - Casting depletes: spells are needed often, and the bank keeps D-130's
 *   capacity (8 per spell) so stockpiling can be measured (D-133).
 * - Seeking and replenishment: a steady spell-scroll supply, with only a modest
 *   rise before a surge. No emergency drops tied to an empty bank.
 */
export const ACADEMY_TUNING: AcademyTuning = {
  /** D-128: Director-level pace multipliers (lower = faster). Unchanged. */
  pace: { spawn: 0.82, fall: 0.87 },
  /** D-134: owner-proposed recovery values; events closer together; peaks no stronger than D-130. */
  rhythm: {
    peakSpawn: 1.6,
    peakExtraWords: 1.5,
    peakFall: 0.14,
    restStretch: 1,
    restSpawn: 0.25,
    restFall: 0.08,
    restExtraWords: -1,
    eventGap: 0.7,
  },
  /**
   * D-134: a steady supply. Per spawn: `chance`. In the few seconds before a
   * surge: at least `preSurgeChance` (D-129 wanted scrolls before peaks; D-133
   * wants it modest). The D-132 need-driven rules are off.
   * D-148 (owner): spell scrolls 10 % more often (0.22 → 0.242, 0.32 → 0.352).
   * D-154 (owner): 10 % more again (0.242 → 0.2662, 0.352 → 0.3872).
   */
  drops: {
    chance: 0.2662,
    depletionBonus: 0,
    postSurgeChance: 0,
    preSurgeChance: 0.3872,
    preSurgeSeconds: 5,
    fullSpellWeight: 1,
  },
  /** D-133: keep D-130's capacity initially and measure stockpiling. */
  spellBank: 8,
  /** D-130: shorter, more intense encounters. Unchanged (D-133: preserve encounter lengths). */
  encounter: { quotaScale: 0.7, bossScale: 0.8 },
  /** D-134: owner-proposed relief after a cast (4–6 s) and idle pause after a clear (0.65–0.9 s). */
  adaptation: { spellReliefSeconds: 5, spellIdlePauseMs: 800 },
  /** D-148 (owner): every stage brings a spell scroll within its first 7 scrolls. */
  guaranteeWithin: 7,
  /** D-138: the early apprenticeships' own intensity (values at Exam 1, faded out by Exam 6). */
  early: {
    fadeBy: 6,
    spawn: 1,
    fall: 0.92,
    peakSpawn: 0.8,
    peakExtraWords: 2.5,
    peakFall: 0.16,
    eventGap: 0.75,
    // D-148: +10 % (was 0.08); D-154: +10 % again (was 0.088).
    dropChance: 0.0968,
    easeFloor: -0.5,
    adaptiveFall: 0.5,
    holdSurges: true,
    target: 0.8,
  },
};

/**
 * D-136 as merged (2026-12-07), the D-134 Academy. Frozen: the comparison
 * profile behind the `'academy-d136'` rules (simulation and tests only).
 */
export const ACADEMY_D136_TUNING: AcademyTuning = {
  pace: { spawn: 0.82, fall: 0.87 },
  rhythm: { peakSpawn: 1.6, peakExtraWords: 1.5, peakFall: 0.14, restStretch: 1, restSpawn: 0.25, restFall: 0.08, restExtraWords: -1, eventGap: 0.7 },
  drops: { chance: 0.22, depletionBonus: 0, postSurgeChance: 0, preSurgeChance: 0.32, preSurgeSeconds: 5, fullSpellWeight: 1 },
  spellBank: 8,
  encounter: { quotaScale: 0.7, bossScale: 0.8 },
  adaptation: { spellReliefSeconds: 5, spellIdlePauseMs: 800 },
};

/** What one apprenticeship plays with: the base profile with the early intensity faded in by Exam. */
export interface AcademyExamProfile {
  pace: { spawn: number; fall: number };
  rhythm: AcademyRhythm;
  dropChance: number;
  /** D-138 adaptation profile for the Director (null = the shared behaviour). */
  adaptation: AdaptationProfile | null;
  /** Pre-surge spell-scroll chance (scaled with `dropChance` while the early profile is active). */
  preSurgeChance: number;
}

/** D-138: the profile for Exam `trialIndex` (1–9). Without `early`, the base profile unchanged. */
export function academyExamProfile(T: AcademyTuning, trialIndex: number): AcademyExamProfile {
  const e = T.early;
  if (!e) return { pace: { ...T.pace }, rhythm: { ...T.rhythm }, dropChance: T.drops.chance, adaptation: null, preSurgeChance: T.drops.preSurgeChance };
  // 1 at Exam 1, 0 from Exam `fadeBy` on.
  const w = Math.min(1, Math.max(0, (e.fadeBy - trialIndex) / Math.max(1, e.fadeBy - 1)));
  const mix = (a: number, b: number) => a + (b - a) * w;
  return {
    pace: { spawn: T.pace.spawn * mix(1, e.spawn), fall: T.pace.fall * mix(1, e.fall) },
    rhythm: {
      ...T.rhythm,
      peakSpawn: T.rhythm.peakSpawn + e.peakSpawn * w,
      peakExtraWords: T.rhythm.peakExtraWords + e.peakExtraWords * w,
      peakFall: T.rhythm.peakFall + e.peakFall * w,
      eventGap: (T.rhythm.eventGap ?? 1) * mix(1, e.eventGap),
    },
    dropChance: mix(T.drops.chance, e.dropChance),
    adaptation: w > 0 ? { easeFloor: mix(-0.6, e.easeFloor), fallGain: e.adaptiveFall * w, holdSurges: e.holdSurges, target: mix(0.6, e.target) } : null,
    // The rise before a surge keeps the same proportion to the base chance.
    preSurgeChance: T.drops.preSurgeChance * (mix(T.drops.chance, e.dropChance) / T.drops.chance),
  };
}

/** The per-run rules every Academy apprenticeship and its Endless carry. */
export function academyRules(T: AcademyTuning = ACADEMY_TUNING): AcademyRules {
  return {
    spellBank: T.spellBank,
    preSurgeDropChance: T.drops.preSurgeChance,
    preSurgeSeconds: T.drops.preSurgeSeconds,
    spellReliefSeconds: T.adaptation.spellReliefSeconds,
    spellIdlePauseMs: T.adaptation.spellIdlePauseMs,
    ...(T.drops.depletionBonus > 0 ? { depletionDropBonus: T.drops.depletionBonus } : {}),
    ...(T.drops.postSurgeChance > 0 ? { postSurgeDropChance: T.drops.postSurgeChance } : {}),
    ...(T.drops.fullSpellWeight !== 1 ? { fullSpellWeight: T.drops.fullSpellWeight } : {}),
    ...(T.guaranteeWithin ? { guaranteeWithin: T.guaranteeWithin } : {}),
  };
}

export function validateAcademyRules(raw: unknown): string[] {
  const r = raw as Record<string, unknown> | null;
  if (typeof r !== 'object' || r === null) return ['academy must be an object'];
  const pos = (k: string) => (typeof r[k] === 'number' && Number.isFinite(r[k]) && (r[k] as number) >= 0 ? [] : [`academy.${k} must be a non-negative number`]);
  const problems = [...pos('spellBank'), ...pos('preSurgeDropChance'), ...pos('preSurgeSeconds'), ...pos('spellReliefSeconds'), ...pos('spellIdlePauseMs')];
  if (typeof r.preSurgeDropChance === 'number' && r.preSurgeDropChance > 1) problems.push('academy.preSurgeDropChance must be at most 1');
  if (r.guaranteeWithin !== undefined && !(typeof r.guaranteeWithin === 'number' && Number.isInteger(r.guaranteeWithin) && r.guaranteeWithin >= 1)) problems.push('academy.guaranteeWithin must be a whole number ≥ 1');
  for (const k of ['depletionDropBonus', 'postSurgeDropChance', 'fullSpellWeight'])
    if (r[k] !== undefined && !(typeof r[k] === 'number' && Number.isFinite(r[k]) && (r[k] as number) >= 0 && (r[k] as number) <= 1)) problems.push(`academy.${k} must be a number from 0 to 1`);
  return problems;
}
