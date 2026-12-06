/**
 * D-129/D-130: every experimental Academy tuning value in one place.
 *
 * The Academy is the one player-facing campaign (D-127). This file holds the
 * numbers that make it feel like itself: its pace (D-128), its pressure rhythm
 * (sharper peaks, real rests), its spell economy (more scrolls, a scroll before
 * the big peaks, eight charges per spell) and its encounter lengths.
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
}

export const ACADEMY_TUNING = {
  /**
   * D-128: Director-level pace multipliers (lower = faster), calibrated so the
   * campaign tracks the former Hardcore spawn rate and descent speed.
   */
  pace: { spawn: 0.82, fall: 0.87 },
  /** D-130: pronounced peaks and meaningful recoveries (spawn, fall and count only). */
  rhythm: {
    peakSpawn: 1.8,
    peakExtraWords: 1.5,
    peakFall: 0.18,
    restStretch: 2,
    restSpawn: 0.6,
    restFall: 0.22,
    restExtraWords: -2,
  } satisfies AcademyRhythm,
  /** D-130: spell-scroll economy. Classic levels use 0.144 per spawn. */
  drops: {
    chance: 0.2,
    preSurgeChance: 0.5,
    preSurgeSeconds: 7,
  },
  /** D-130: each learned spell holds up to this many charges. */
  spellBank: 8,
  /** D-130: shorter, more intense encounters. */
  encounter: {
    /** Learn + Master quota × this. */
    quotaScale: 0.7,
    /** Boss Examination timer × this. */
    bossScale: 0.8,
  },
  /** D-130: adaptation that never takes back what a spell gave. */
  adaptation: {
    spellReliefSeconds: 8,
    spellIdlePauseMs: 1600,
  },
} as const;

/** The per-run rules every Academy apprenticeship and its Endless carry. */
export function academyRules(): AcademyRules {
  const T = ACADEMY_TUNING;
  return {
    spellBank: T.spellBank,
    preSurgeDropChance: T.drops.preSurgeChance,
    preSurgeSeconds: T.drops.preSurgeSeconds,
    spellReliefSeconds: T.adaptation.spellReliefSeconds,
    spellIdlePauseMs: T.adaptation.spellIdlePauseMs,
  };
}

export function validateAcademyRules(raw: unknown): string[] {
  const r = raw as Record<string, unknown> | null;
  if (typeof r !== 'object' || r === null) return ['academy must be an object'];
  const pos = (k: string) => (typeof r[k] === 'number' && Number.isFinite(r[k]) && (r[k] as number) >= 0 ? [] : [`academy.${k} must be a non-negative number`]);
  const problems = [...pos('spellBank'), ...pos('preSurgeDropChance'), ...pos('preSurgeSeconds'), ...pos('spellReliefSeconds'), ...pos('spellIdlePauseMs')];
  if (typeof r.preSurgeDropChance === 'number' && r.preSurgeDropChance > 1) problems.push('academy.preSurgeDropChance must be at most 1');
  return problems;
}
