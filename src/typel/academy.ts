/**
 * D-163 / D-164: the redesigned Academy (owner brief "Academy Redesign
 * Implementation Handoff", 2026-12-09).
 *
 * Each apprenticeship is three concentrated phases:
 *   Learn (one segment) → Master (two) → Examination (three movements:
 *   opening, escalation, climax).
 * The Grandmaster's Examination is three acts of three disciplines each.
 *
 * - Segments end at a capture target or a time cap, whichever comes first
 *   (the climax is survived). Quick hands progress sooner; nobody is held back.
 * - The Ward, score, Combo, Rush, field and charges carry through everything
 *   (RunPlan.wardCarries). Phase transitions pause the battlefield in the play
 *   scene; no simulation time passes during them.
 * - Spell drops lean to the featured spell: Learn 100 %, Master 85 %,
 *   Examination 65 % (the rest shared by the other learned spells).
 * - Each discipline shapes the battlefield through an authored EncounterShape
 *   on top of the Director and its bounded adaptation. Scoring never changes.
 * - No Armored or Double-Point scrolls (D-163 owner answer).
 *
 * The D-162 continuous apprenticeship (`apprenticeshipRun`) stays as the
 * comparison reference. Every number here is EXPERIMENTAL.
 */
import type { RunPlan, RunSegment } from '../core/GameEngine';
import type { DifficultyConfig } from '../difficulty/DifficultyConfig';
import type { EncounterShape } from '../difficulty/EncounterShape';
import type { SpellId } from '../gameplay/SpellManager';
import { ACADEMY_RULES, BOSS_LEVEL, learnedSpells, runSegmentConfig, SPELL_ORDER, TRIALS, type Line, type StartPhase } from './apprenticeship';

export type AcademyPhase = 'learn' | 'master' | 'boss';

/** EXPERIMENTAL tuning for owner playtesting (D-164). */
export const ACADEMY_REDESIGN = {
  /** Spell-scroll chance per scroll (owner candidate range 30–35 %; D-162 Academy: 26.6 %). */
  dropChance: 0.32,
  /** Just before a Director surge (D-162: 38.7 %). */
  preSurgeChance: 0.4,
  /** Share of spell drops that are the featured spell, by phase (the rest: the other learned spells, evenly). */
  featuredShare: { learn: 1, master: 0.85, boss: 0.65 } as Record<AcademyPhase, number>,
  /** Capture targets and time caps (seconds). The climax is survived. */
  learn: { quota: 58, maxSeconds: 58 },
  master: [{ quota: 40, maxSeconds: 42 }, { quota: 42, maxSeconds: 42 }],
  exam: { opening: { quota: 26, maxSeconds: 26 }, escalation: { quota: 28, maxSeconds: 26 }, climaxSeconds: 30 },
  /**
   * Spawn interval × these in Learn and Master, by apprenticeship. The first
   * ones: developing typists meet the magic before the pressure. ALTER and
   * HARVEST: their Learn drops only a spell that does not defend the Ward,
   * so that phase arrives more gently.
   */
  ease: {
    1: { learn: 1.29, master: 1.29 }, 2: { learn: 1.3, master: 1.25 }, 3: { learn: 1.18, master: 1.18 },
    4: { learn: 1.12, master: 1.12 }, 5: { learn: 1.12, master: 1.12 }, 6: { learn: 1.12, master: 1.12 },
    7: { learn: 1.7, master: 1.5 }, 8: { learn: 1.7, master: 1.5 },
  } as Partial<Record<number, { learn: number; master: number }>>,
  /** Grandmaster: three acts of three discipline segments; the last is survived. */
  grand: { segment: { quota: 28, maxSeconds: 34 }, climaxSeconds: 40 },
  /**
   * When the Ward is restored (see RunPlan.wardRestore). 'phase': at each new
   * phase only (two per apprenticeship), never between a phase's segments.
   */
  wardRestore: 'phase' as 'phase' | 'never',
  /** Phase transitions in the play scene: the recognition beat, then the countdown (milliseconds). */
  transition: { recognitionMs: 1800, countdownMs: 2400 },
  /** Which classic checkpoint each phase's supporting levers come from (D-162 levels 1–12, 13 = boss). */
  levels: { learn: 1, master: [5, 9] as const },
};

export type Movement = 'opening' | 'escalation' | 'climax';

/** One discipline's authored battlefield, per segment. */
export interface DisciplineProfile {
  learn: EncounterShape;
  master: readonly [EncounterShape, EncounterShape];
  exam: Record<Movement, EncounterShape>;
  /** Length-mix multipliers per segment kind (short, medium, long). Absent = unchanged. */
  lengthBias?: Partial<Record<'learn' | 'master' | Movement, readonly [number, number, number]>>;
  /**
   * Vocabulary shift per segment kind: the Director draws words as if this much
   * later in the journey (wider length window, more long words; short ones remain).
   */
  vocabularyShift?: Partial<Record<'learn' | 'master' | Movement, number>>;
}

export interface DisciplineText {
  /** The apprenticeship's name in the brief ("A Matter of Time"). */
  name: string;
  /** Roman numeral. */
  numeral: string;
  discipline: string;
  personality: string;
  /** The Master's acknowledgment when a phase is completed (shown during the transition). */
  ack: Record<'learn' | 'master', Line>;
  /** Spoken as each Examination movement begins. */
  movements: Record<Movement, Line>;
}

const pair = (a: EncounterShape, b: EncounterShape) => [a, b] as const;

/** EXPERIMENTAL encounter profiles (D-164). */
export const DISCIPLINES: Readonly<Record<SpellId, DisciplineProfile>> = {
  // I · Tempo management: descent quickens; then fast streams with short recoveries; then sustained rapid streams.
  slow: {
    learn: { fall: [1.3, 0.95], spawn: [1.15, 1] },
    master: pair(
      { wave: { period: 14, duty: 0.55, spawn: 0.32, fall: 0.18, extra: 1, relief: 0.7 } },
      { wave: { period: 12, duty: 0.6, spawn: 0.38, fall: 0.24, extra: 1, relief: 0.6 } },
    ),
    exam: {
      opening: { fall: [0.95, 0.86], spawn: [0.95, 0.88] },
      escalation: { fall: [0.86, 0.76], spawn: [0.88, 0.8], wave: { period: 10, duty: 0.7, spawn: 0.2, fall: 0.1, relief: 0.4 } },
      climax: { fall: [0.78, 0.66], spawn: [0.82, 0.7], extra: [1, 2] },
    },
  },
  // II · Protection and calculated risk: competing urgent scrolls, arriving in pairs (and threes) across the field.
  barrier: {
    learn: { groups: { chance: 0.35, size: [2, 2], gapMs: 0, layout: 'spread' } },
    master: pair(
      { groups: { chance: 0.5, size: [2, 2], gapMs: 0, layout: 'spread' } },
      { groups: { chance: 0.5, size: [2, 3], gapMs: 120, layout: 'spread' }, spawn: [1, 0.92] },
    ),
    exam: {
      opening: { groups: { chance: 0.5, size: [2, 2], gapMs: 0, layout: 'spread' } },
      escalation: { groups: { chance: 0.6, size: [2, 3], gapMs: 100, layout: 'spread' }, wave: { period: 13, duty: 0.5, spawn: 0.3, extra: 1 } },
      climax: { groups: { chance: 0.7, size: [2, 3], gapMs: 80, layout: 'spread' }, spawn: [0.92, 0.8], extra: [1, 2] },
    },
  },
  // III · Battlefield space: scrolls drop in deep and gather near the Ward; then the field compresses again and again.
  wind: {
    learn: { stagger: { chance: 0.4, depth: [0.25, 0.5] }, fall: [1.15, 1.08], extra: [0, 1] },
    master: pair(
      { stagger: { chance: 0.5, depth: [0.3, 0.55] }, extra: [1, 2], spawn: [0.92, 0.86] },
      { stagger: { chance: 0.45, depth: [0.3, 0.55] }, extra: [1, 2], wave: { period: 16, duty: 0.45, spawn: 0.35, extra: 2 } },
    ),
    exam: {
      opening: { stagger: { chance: 0.5, depth: [0.3, 0.55] }, extra: [1, 2] },
      escalation: { stagger: { chance: 0.55, depth: [0.3, 0.6] }, wave: { period: 14, duty: 0.5, spawn: 0.4, extra: 2 }, extra: [1, 2] },
      climax: { stagger: { chance: 0.6, depth: [0.3, 0.6] }, extra: [2, 3], spawn: [0.86, 0.76] },
    },
  },
  // IV · Sacrifice and survival: pressure accumulates; recurring surges; intense peaks that reward a timely burn.
  fire: {
    learn: { spawn: [1.05, 0.8], extra: [0, 2] },
    master: pair(
      { wave: { period: 20, duty: 0.35, spawn: 0.5, extra: 3, fall: 0.1, relief: 0.6 } },
      { wave: { period: 18, duty: 0.4, spawn: 0.52, extra: 3, fall: 0.12, relief: 0.55 } },
    ),
    exam: {
      opening: { wave: { period: 18, duty: 0.4, spawn: 0.45, extra: 2, fall: 0.08 } },
      escalation: { wave: { period: 16, duty: 0.45, spawn: 0.55, extra: 3, fall: 0.12 } },
      climax: { wave: { period: 15, duty: 0.5, spawn: 0.55, extra: 4, fall: 0.12, relief: 0.4 }, spawn: [0.92, 0.78] },
    },
  },
  // V · Precision and productive stillness: busy but readable fields; dense waves; large concentrations.
  ice: {
    learn: { extra: [1, 2], fall: [1.1, 1.05], spawn: [0.86, 0.8] },
    master: pair(
      { wave: { period: 18, duty: 0.5, spawn: 0.42, extra: 3, relief: 0.5 }, fall: [1.06, 1] },
      { wave: { period: 16, duty: 0.55, spawn: 0.45, extra: 3, relief: 0.5 }, fall: [1.04, 0.98] },
    ),
    exam: {
      opening: { extra: [2, 3], spawn: [0.82, 0.76], fall: [1.04, 1] },
      escalation: { extra: [2, 3], wave: { period: 14, duty: 0.55, spawn: 0.45, extra: 2 } },
      climax: { extra: [3, 4], spawn: [0.76, 0.66], fall: [1, 0.94] },
    },
  },
  // VI · Spatial awareness: nearby groups; scattered then clustered; dense clusters beside isolated urgent scrolls.
  shock: {
    learn: { groups: { chance: 0.35, size: [3, 3], gapMs: 550, layout: 'cluster', spread: 90 } },
    master: pair(
      { groups: { chance: 0.2, size: [2, 3], gapMs: 550, layout: 'cluster', spread: 110 } },
      { groups: { chance: 0.55, size: [3, 4], gapMs: 500, layout: 'cluster', spread: 90 } },
    ),
    exam: {
      opening: { groups: { chance: 0.45, size: [3, 4], gapMs: 520, layout: 'cluster', spread: 90 } },
      escalation: { groups: { chance: 0.55, size: [3, 4], gapMs: 480, layout: 'cluster', spread: 90 }, spawn: [0.92, 0.86] },
      climax: { groups: { chance: 0.6, size: [3, 5], gapMs: 450, layout: 'cluster', spread: 90 }, stagger: { chance: 0.25, depth: [0.25, 0.45] }, spawn: [0.88, 0.78] },
    },
  },
  // VII · Workload management: demanding words now and then; mixed lengths; concentrated groups of long words.
  alter: {
    learn: { spawn: [1.04, 0.98] },
    master: pair({ spawn: [1, 0.95] }, { wave: { period: 16, duty: 0.5, spawn: 0.3, extra: 1 } }),
    exam: {
      opening: { spawn: [1, 0.94] },
      escalation: { groups: { chance: 0.3, size: [2, 3], gapMs: 650, layout: 'cluster', spread: 120 } },
      climax: { groups: { chance: 0.4, size: [2, 3], gapMs: 600, layout: 'cluster', spread: 120 }, spawn: [0.94, 0.84] },
    },
    lengthBias: { learn: [1, 1.05, 1.4], master: [1, 1.1, 1.6], opening: [1, 1.1, 1.6], escalation: [0.95, 1.15, 1.9], climax: [0.9, 1.15, 2.1] },
    vocabularyShift: { master: 0.08, opening: 0.1, escalation: 0.15, climax: 0.2 },
  },
  // VIII · Scoring opportunity: momentum, then dense fields worth claiming; build, then reap, again and again.
  harvest: {
    learn: { spawn: [1, 0.9], extra: [0, 1] },
    master: pair(
      { wave: { period: 22, duty: 0.45, spawn: 0.35, extra: 2, relief: 0.8 } },
      { wave: { period: 20, duty: 0.5, spawn: 0.38, extra: 2, relief: 0.8 } },
    ),
    exam: {
      opening: { wave: { period: 20, duty: 0.45, spawn: 0.35, extra: 2, relief: 0.8 } },
      escalation: { wave: { period: 18, duty: 0.5, spawn: 0.4, extra: 2, relief: 0.7 } },
      climax: { extra: [1, 3], spawn: [0.88, 0.78], wave: { period: 14, duty: 0.6, spawn: 0.25, extra: 1, relief: 0.6 } },
    },
  },
};

/** PLACEHOLDER text (owner: creative details are starting points). */
export const DISCIPLINE_TEXT: Readonly<Record<SpellId, DisciplineText>> = {
  slow: {
    name: 'A Matter of Time', numeral: 'I', discipline: 'Tempo management',
    personality: 'A chronomancer who is perpetually running late.',
    ack: {
      learn: { who: 'The Chronomancer', text: 'Splendid! You found the rhythm before I found my hourglass. Now, quickly, we are behind.' },
      master: { who: 'The Chronomancer', text: 'You stretched the moment exactly enough. Which is more than I manage. Examination! Hurry!' },
    },
    movements: {
      opening: { who: 'The Chronomancer', text: 'My examination begins. Five minutes ago, technically.' },
      escalation: { who: 'The Chronomancer', text: 'Faster. The clock never waits, and neither do I. Usually.' },
      climax: { who: 'The Chronomancer', text: 'The final rush! Hold time still, apprentice, if only for a breath.' },
    },
  },
  barrier: {
    name: 'Better Safe Than Sorry', numeral: 'II', discipline: 'Protection and calculated risk',
    personality: 'An excessively cautious wizard.',
    ack: {
      learn: { who: 'Master of Wards', text: 'You raised the shield when two fell together. Good. I would have raised three. Just in case.' },
      master: { who: 'Master of Wards', text: 'You chose what to catch and what to guard. Very sensible. Possibly too brave. Onward. Carefully.' },
    },
    movements: {
      opening: { who: 'Master of Wards', text: 'My examination. I have checked it eleven times. It is perfectly dangerous.' },
      escalation: { who: 'Master of Wards', text: 'They come in twos and threes now. Anticipate. Always anticipate.' },
      climax: { who: 'Master of Wards', text: 'Everything at once! This is why one keeps a shield handy!' },
    },
  },
  wind: {
    name: 'Against the Current', numeral: 'III', discipline: 'Battlefield space',
    personality: 'A disorganized wizard whose possessions constantly blow away.',
    ack: {
      learn: { who: 'Master of Winds', text: 'You pushed them back and typed through. Have you seen my hat? It was here a moment ago.' },
      master: { who: 'Master of Winds', text: 'Room to breathe, room to type. That is all wind is for. And losing hats.' },
    },
    movements: {
      opening: { who: 'Master of Winds', text: 'My examination crowds the sky. Clear it before it lands on my notes.' },
      escalation: { who: 'Master of Winds', text: 'Closer and closer to the Ward. Push! Then type, type, type!' },
      climax: { who: 'Master of Winds', text: 'The whole storm at once. Make space, apprentice. Make lots of space.' },
    },
  },
  fire: {
    name: 'A Burning Passion', numeral: 'IV', discipline: 'Sacrifice and survival',
    personality: 'An enthusiastic pyromancer who insists everything is under control.',
    ack: {
      learn: { who: 'Master of Flame', text: 'A fine burn! Nothing important was lost. Probably. Everything is under control.' },
      master: { who: 'Master of Flame', text: 'Burn, type, burn again, and you knew when. Wonderful. The smoke is decorative.' },
    },
    movements: {
      opening: { who: 'Master of Flame', text: 'My examination is perfectly safe. The flames are part of the lesson.' },
      escalation: { who: 'Master of Flame', text: 'Hotter now! Still under control! Mostly!' },
      climax: { who: 'Master of Flame', text: 'The great blaze! Sacrifice what you must. Catch what you can.' },
    },
  },
  ice: {
    name: 'Keep Your Cool', numeral: 'V', discipline: 'Precision and productive stillness',
    personality: 'A meticulous wizard obsessed with temperature.',
    ack: {
      learn: { who: 'Master of Frost', text: 'Minus four degrees of panic, plus seven of precision. Acceptable. Proceed.' },
      master: { who: 'Master of Frost', text: 'You froze the right moment and typed it clean. The ideal temperature for an examination.' },
    },
    movements: {
      opening: { who: 'Master of Frost', text: 'My examination is calibrated to the degree. Choose your targets. Then be still.' },
      escalation: { who: 'Master of Frost', text: 'The field thickens. A cooler head counts the words before it types them.' },
      climax: { who: 'Master of Frost', text: 'Maximum density. Freeze it, and type every word perfectly. To the decimal.' },
    },
  },
  shock: {
    name: 'A Shocking Development', numeral: 'VI', discipline: 'Spatial awareness',
    personality: 'An eccentric magical inventor.',
    ack: {
      learn: { who: 'Master of Storms', text: 'The cluster conducts! Exactly as my third prototype predicted! The first two exploded.' },
      master: { who: 'Master of Storms', text: 'Scattered or crowded, you read the field. A natural tinkerer. Examination time!' },
    },
    movements: {
      opening: { who: 'Master of Storms', text: 'Behold my examination engine! It makes crowds. Crowds conduct!' },
      escalation: { who: 'Master of Storms', text: 'Bigger crowds now. Strike where they gather, type where they do not.' },
      climax: { who: 'Master of Storms', text: 'Full power! Clusters everywhere, and stragglers right at the Ward!' },
    },
  },
  alter: {
    name: 'Less Is More', numeral: 'VII', discipline: 'Workload management',
    personality: 'A wizard who believes everything can be improved by making it smaller.',
    ack: {
      learn: { who: 'Master of Ink', text: 'Shorter! Better! You see it now. Even this sentence could be smaller. Good.' },
      master: { who: 'Master of Ink', text: 'Long, short, long: you chose what to shrink. Smaller is wiser. Next.' },
    },
    movements: {
      opening: { who: 'Master of Ink', text: 'My examination. Long words. Too long. You know what to do.' },
      escalation: { who: 'Master of Ink', text: 'They arrive in bundles now. Shrink the bundle.' },
      climax: { who: 'Master of Ink', text: 'Everything enormous! Make it small!' },
    },
  },
  harvest: {
    name: 'Reaping the Rewards', numeral: 'VIII', discipline: 'Scoring opportunity',
    personality: 'A wizard who treats magical scrolls like prize-winning vegetables.',
    ack: {
      learn: { who: 'Master of Harvest', text: 'Look at that yield! Grow your momentum like a prize marrow, then reap it.' },
      master: { who: 'Master of Harvest', text: 'You let the field ripen and picked it at its best. The judges will be delighted.' },
    },
    movements: {
      opening: { who: 'Master of Harvest', text: 'Welcome to my examination, the finest field in the Academy.' },
      escalation: { who: 'Master of Harvest', text: 'Bumper crop incoming! Build your momentum, then gather it in.' },
      climax: { who: 'Master of Harvest', text: 'The great harvest! Every scroll a blue ribbon. Reap!' },
    },
  },
};

/** The Grandmaster's three acts (D-163 §10): which disciplines shape each act's segments. */
export const GRAND_ACTS: readonly { phase: AcademyPhase; title: string; spells: readonly SpellId[]; line: Line }[] = [
  { phase: 'learn', title: 'Act I · The Foundations', spells: ['slow', 'barrier', 'wind'], line: { who: 'The Grandmaster', text: 'The foundations: tempo, protection, space. Show me you remember them.' } },
  { phase: 'master', title: 'Act II · The Elements', spells: ['fire', 'ice', 'shock'], line: { who: 'The Grandmaster', text: 'The elements: flame, frost, storm. Destroy, hold still, strike where they crowd.' } },
  { phase: 'boss', title: 'Act III · The Grand Finale', spells: ['alter', 'harvest', 'harvest'], line: { who: 'The Grandmaster', text: 'The finale. Everything you are, all at once. Use every spell you know.' } },
];

export const GRAND_ACKS: Record<'learn' | 'master', Line> = {
  learn: { who: 'The Grandmaster', text: 'The foundations hold. Now the elements.' },
  master: { who: 'The Grandmaster', text: 'Fire, frost and storm obey you. One act remains.' },
};

export const PHASE_TITLE: Record<AcademyPhase, string> = { learn: 'Learn', master: 'Master', boss: 'Examination' };
export const MOVEMENT_TITLE: Record<Movement, string> = { opening: 'Opening', escalation: 'Escalation', climax: 'Climax' };

/** Featured-spell drop weights (D-163 §4). Learned spells other than the featured one share the rest evenly. */
export function featuredWeights(featured: SpellId | null, available: readonly SpellId[], phase: AcademyPhase): Partial<Record<SpellId, number>> {
  if (!featured || !available.includes(featured)) return Object.fromEntries(available.map((id) => [id, 1]));
  const others = available.filter((id) => id !== featured);
  const share = others.length > 0 ? ACADEMY_REDESIGN.featuredShare[phase] : 1;
  return Object.fromEntries([[featured, share], ...others.map((id) => [id, (1 - share) / others.length])]);
}

interface SegmentPlan {
  phase: AcademyPhase;
  movement?: string;
  level: number;
  shape: EncounterShape;
  lengthBias?: readonly [number, number, number];
  vocabularyShift?: number;
  quota: number | null;
  maxSeconds: number | null;
  survivalSeconds: number | null;
  /** Grandmaster: the discipline that shapes this segment. */
  discipline?: SpellId;
}

function apprenticeshipSegments(spell: SpellId): SegmentPlan[] {
  const d = DISCIPLINES[spell];
  const T = ACADEMY_REDESIGN;
  const [m1, m2] = T.levels.master;
  const lex = (k: 'learn' | 'master' | Movement) => ({ lengthBias: d.lengthBias?.[k], vocabularyShift: d.vocabularyShift?.[k] });
  return [
    { phase: 'learn', level: T.levels.learn, shape: d.learn, ...lex('learn'), quota: T.learn.quota, maxSeconds: T.learn.maxSeconds, survivalSeconds: null },
    { phase: 'master', level: m1, shape: d.master[0], ...lex('master'), quota: T.master[0]!.quota, maxSeconds: T.master[0]!.maxSeconds, survivalSeconds: null },
    { phase: 'master', level: m2, shape: d.master[1], ...lex('master'), quota: T.master[1]!.quota, maxSeconds: T.master[1]!.maxSeconds, survivalSeconds: null },
    { phase: 'boss', movement: 'opening', level: BOSS_LEVEL, shape: d.exam.opening, ...lex('opening'), quota: T.exam.opening.quota, maxSeconds: T.exam.opening.maxSeconds, survivalSeconds: null },
    { phase: 'boss', movement: 'escalation', level: BOSS_LEVEL, shape: d.exam.escalation, ...lex('escalation'), quota: T.exam.escalation.quota, maxSeconds: T.exam.escalation.maxSeconds, survivalSeconds: null },
    { phase: 'boss', movement: 'climax', level: BOSS_LEVEL, shape: d.exam.climax, ...lex('climax'), quota: null, maxSeconds: null, survivalSeconds: T.exam.climaxSeconds },
  ];
}

function grandSegments(): SegmentPlan[] {
  const T = ACADEMY_REDESIGN.grand;
  const out: SegmentPlan[] = [];
  GRAND_ACTS.forEach((act, a) => {
    act.spells.forEach((spell, i) => {
      const last = a === GRAND_ACTS.length - 1 && i === act.spells.length - 1;
      const d = DISCIPLINES[spell];
      // Act I takes each discipline's Learn shape, Act II its second Master shape, Act III its climax (the finale is survived).
      const shape = a === 0 ? d.learn : a === 1 ? d.master[1] : d.exam.climax;
      const kind = a === 0 ? 'learn' : a === 1 ? 'master' : 'climax';
      out.push({
        phase: act.phase, movement: spell, discipline: spell,
        level: a === 0 ? 6 : a === 1 ? 10 : BOSS_LEVEL, shape, lengthBias: d.lengthBias?.[kind], vocabularyShift: d.vocabularyShift?.[kind],
        quota: last ? null : T.segment.quota, maxSeconds: last ? null : T.segment.maxSeconds, survivalSeconds: last ? T.climaxSeconds : null,
      });
    });
  });
  return out;
}

/** The segments of an apprenticeship (1–8) or the Grandmaster's Examination (9), before configs are built. */
export function academySegmentPlans(trialIndex: number): SegmentPlan[] {
  const spell = TRIALS[trialIndex - 1]!.spell;
  return spell ? apprenticeshipSegments(spell) : grandSegments();
}

const PHASE_START: Record<StartPhase, AcademyPhase> = { learn: 'learn', master: 'master', boss: 'boss' };

/**
 * D-164 Stage D: owner playtesting overrides (Options → Academy tuning). A run
 * keeps the overrides it started with, so a resume replays it exactly.
 */
export interface AcademyTuningOverride {
  /** Spell-scroll chance per scroll (default ACADEMY_REDESIGN.dropChance). */
  dropChance?: number;
  /** Phase length: capture targets, time caps and the climax × this (default 1). */
  lengthScale?: number;
}

export const ACADEMY_TUNING_LIMITS = { dropChance: [0.2, 0.45] as const, lengthScale: [0.6, 1.5] as const };

export function cleanTuning(t: AcademyTuningOverride | null | undefined): Required<AcademyTuningOverride> {
  const clamp = (v: unknown, [lo, hi]: readonly [number, number], d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
  return {
    dropChance: clamp(t?.dropChance, ACADEMY_TUNING_LIMITS.dropChance, ACADEMY_REDESIGN.dropChance),
    lengthScale: clamp(t?.lengthScale, ACADEMY_TUNING_LIMITS.lengthScale, 1),
  };
}

/**
 * D-164: the redesigned apprenticeship as one run plan. `start` begins at a
 * phase (developer phase picker and phase retries replay from the plan's start).
 * `spells`: the run's repertoire (a replay offers every spell earned).
 */
export function academyRun(trialIndex: number, start: StartPhase = 'learn', opts: { spells?: readonly SpellId[]; tuning?: AcademyTuningOverride | null } = {}): RunPlan {
  const trial = TRIALS[trialIndex - 1]!;
  const tuning = cleanTuning(opts.tuning);
  const len = (v: number | null) => (v === null ? null : Math.max(1, Math.round(v * tuning.lengthScale)));
  const featured = trial.spell;
  const available = [...(opts.spells ?? learnedSpells(trialIndex))];
  const plans = academySegmentPlans(trialIndex);
  const from = plans.findIndex((p) => p.phase === PHASE_START[start]);
  const segments: RunSegment[] = plans.slice(Math.max(0, from)).map((p, i) => {
    const base = runSegmentConfig(ACADEMY_RULES, trialIndex, p.level);
    const director = base.director
      ? {
          ...base.director,
          ...(p.lengthBias ? { lengthBias: p.lengthBias } : {}),
          ...(p.vocabularyShift ? { vocabulary: Math.min(1, (base.director.vocabulary ?? base.director.apprenticeship) + p.vocabularyShift) } : {}),
        }
      : base.director;
    const ease = p.phase !== 'boss' ? ACADEMY_REDESIGN.ease[trialIndex]?.[p.phase] ?? 1 : 1;
    const shape: EncounterShape = ease === 1 ? p.shape : { ...p.shape, spawn: [(p.shape.spawn?.[0] ?? 1) * ease, (p.shape.spawn?.[1] ?? 1) * ease] };
    const config: DifficultyConfig = {
      ...base,
      name: `${featured ? DISCIPLINE_TEXT[featured].name : trial.title} · ${PHASE_TITLE[p.phase]}${p.movement ? ` · ${p.movement}` : ''}`,
      availableSpells: available,
      introducesSpell: featured,
      spellDropChance: tuning.dropChance,
      spellDropWeights: featuredWeights(featured, available, p.phase),
      academy: base.academy ? { ...base.academy, preSurgeDropChance: ACADEMY_REDESIGN.preSurgeChance } : base.academy,
      requiredWords: len(p.quota),
      segmentMaxMs: p.maxSeconds ? len(p.maxSeconds)! * 1000 : null,
      survivalMs: p.survivalSeconds ? len(p.survivalSeconds)! * 1000 : null,
      ramp: p.survivalSeconds ? base.ramp : null,
      openingWords: i === 0 ? base.openingWords : 0,
      encounter: shape,
      // D-163 (owner answer): no Armored or Double-Point scrolls in the Academy.
      scrollVarieties: null,
      scrollVarietyRate: null,
      director,
    };
    return { config, phase: p.phase, ...(p.movement ? { movement: p.movement } : {}) };
  });
  const levelSegments = plans.filter((p) => p.phase !== 'boss').length;
  const firstLevelIndex = Math.min(levelSegments, Math.max(0, from));
  return { segments, firstLevelIndex, levelSegments, wardRestore: ACADEMY_REDESIGN.wardRestore };
}

/** The phases a run plan passes through, in order (for the phase runes). */
export const academyPhases = (trialIndex: number): AcademyPhase[] => [...new Set(academySegmentPlans(trialIndex).map((p) => p.phase))];

/** The text the play scene shows for a trial: names, acknowledgments, movement lines, act titles. */
export function academyText(trialIndex: number): {
  name: string;
  numeral: string;
  discipline: string;
  phaseTitle: (phase: AcademyPhase) => string;
  ack: (phase: 'learn' | 'master') => Line;
  movementLine: (movement: string) => Line | null;
  movementTitle: (movement: string) => string;
} {
  const trial = TRIALS[trialIndex - 1]!;
  if (!trial.spell) {
    return {
      name: 'The Grandmaster’s Examination', numeral: 'IX', discipline: 'Every discipline',
      phaseTitle: (phase) => GRAND_ACTS.find((a) => a.phase === phase)!.title,
      ack: (phase) => GRAND_ACKS[phase],
      movementLine: (movement) => {
        const act = GRAND_ACTS.find((a) => a.spells[0] === movement);
        return act ? act.line : null;
      },
      movementTitle: (movement) => (SPELL_ORDER.includes(movement as SpellId) ? DISCIPLINE_TEXT[movement as SpellId].discipline : movement),
    };
  }
  const t = DISCIPLINE_TEXT[trial.spell];
  return {
    name: t.name, numeral: t.numeral, discipline: t.discipline,
    phaseTitle: (phase) => PHASE_TITLE[phase],
    ack: (phase) => t.ack[phase],
    movementLine: (movement) => t.movements[movement as Movement] ?? null,
    movementTitle: (movement) => MOVEMENT_TITLE[movement as Movement] ?? movement,
  };
}
