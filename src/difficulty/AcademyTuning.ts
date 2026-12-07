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
}

/** The shape every Academy tuning profile shares. */
export interface AcademyTuning {
  pace: { spawn: number; fall: number };
  rhythm: AcademyRhythm;
  drops: { chance: number; preSurgeChance: number; preSurgeSeconds: number; depletionBonus: number; postSurgeChance: number; fullSpellWeight: number };
  spellBank: number;
  encounter: { quotaScale: number; bossScale: number };
  adaptation: { spellReliefSeconds: number; spellIdlePauseMs: number };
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
 * The live Academy. D-131/D-132 turn the D-130 economy into one loop:
 * Pressure → Casting → Depletion → Seeking spell scrolls.
 *
 * - Pressure comes often: events and surges sit closer together and the rests
 *   after surges are short breaths, not lulls.
 * - Casting depletes: each spell holds fewer charges, so a few casts empty it.
 * - Seeking pays: the emptier the bank, the likelier a scroll carries a spell,
 *   and the rest after a surge is when scrolls come (the moment to go and get them).
 */
export const ACADEMY_TUNING: AcademyTuning = {
  /** D-128: Director-level pace multipliers (lower = faster). Unchanged. */
  pace: { spawn: 0.82, fall: 0.87 },
  /**
   * D-132: events and surges come closer together and the rest after a surge
   * is a short breath (no long lull). Peaks are slightly softer than D-130 so
   * the overall difficulty stays where playtesting liked it.
   */
  rhythm: {
    peakSpawn: 1.6,
    peakExtraWords: 1.5,
    peakFall: 0.14,
    restStretch: 1.25,
    restSpawn: 0.4,
    restFall: 0.12,
    restExtraWords: -1,
    eventGap: 0.7,
  },
  /**
   * D-132 spell-scroll economy. Per spawn: chance + depletionBonus × (share of
   * the learned bank that is empty): 0.12 with a full bank, 0.24 with an empty
   * one. During a surge's rest, while any learned spell has room: at least
   * postSurgeChance. Just before a surge: at least preSurgeChance (D-129).
   */
  drops: {
    chance: 0.12,
    depletionBonus: 0.12,
    postSurgeChance: 0.35,
    preSurgeChance: 0.35,
    preSurgeSeconds: 5,
    /** Scrolls mostly refill what was spent: a full spell is drawn at this share of its usual weight. */
    fullSpellWeight: 0.2,
  },
  /** D-132: each learned spell holds up to this many charges (D-130: 8). */
  spellBank: 4,
  /** D-130: shorter, more intense encounters. Unchanged. */
  encounter: { quotaScale: 0.7, bossScale: 0.8 },
  /** D-130: adaptation that never takes back what a spell gave. Unchanged. */
  adaptation: { spellReliefSeconds: 8, spellIdlePauseMs: 1600 },
};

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
  };
}

export function validateAcademyRules(raw: unknown): string[] {
  const r = raw as Record<string, unknown> | null;
  if (typeof r !== 'object' || r === null) return ['academy must be an object'];
  const pos = (k: string) => (typeof r[k] === 'number' && Number.isFinite(r[k]) && (r[k] as number) >= 0 ? [] : [`academy.${k} must be a non-negative number`]);
  const problems = [...pos('spellBank'), ...pos('preSurgeDropChance'), ...pos('preSurgeSeconds'), ...pos('spellReliefSeconds'), ...pos('spellIdlePauseMs')];
  if (typeof r.preSurgeDropChance === 'number' && r.preSurgeDropChance > 1) problems.push('academy.preSurgeDropChance must be at most 1');
  for (const k of ['depletionDropBonus', 'postSurgeDropChance', 'fullSpellWeight'])
    if (r[k] !== undefined && !(typeof r[k] === 'number' && Number.isFinite(r[k]) && (r[k] as number) >= 0 && (r[k] as number) <= 1)) problems.push(`academy.${k} must be a number from 0 to 1`);
  return problems;
}
