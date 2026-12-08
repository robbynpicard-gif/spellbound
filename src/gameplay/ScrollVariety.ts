/**
 * D-156 / D-157: non-spell scroll varieties.
 *
 * A variety is a property of one falling scroll, independent of its word, its
 * spell (varieties only appear on scrolls without a spell), where and how it
 * falls, adaptive difficulty and the scoring multipliers. It says only:
 *
 * - how many correct submissions capture the scroll (`submissions`), and
 * - what share of the standard base value (letters × 10) each submission pays
 *   (`baseShare`), before Combo and Arcane Rush.
 *
 * Adding a variety means adding an entry here, a spawn chance in the config
 * and its look in the renderer. Compound varieties are not supported (D-156).
 */
import type { WordState } from './Word';

export type ScrollVarietyId = 'armored' | 'double';

export interface ScrollVarietyDef {
  readonly id: ScrollVarietyId;
  /** Correct submissions that capture the scroll (1 = a standard scroll). */
  readonly submissions: number;
  /** Share of the standard base value paid by each submission. */
  readonly baseShare: number;
}

/** Owner-approved values (D-156): Armored 75 % + 75 %; Double-Point 200 %. */
export const SCROLL_VARIETIES: Readonly<Record<ScrollVarietyId, ScrollVarietyDef>> = {
  armored: { id: 'armored', submissions: 2, baseShare: 0.75 },
  double: { id: 'double', submissions: 1, baseShare: 2 },
};

/** Draw order (fixed, so a seed always gives the same varieties). */
export const SCROLL_VARIETY_ORDER: readonly ScrollVarietyId[] = ['armored', 'double'];

/** Chance (0–1) per non-spell scroll of each variety. Absent or 0 = never. */
export type ScrollVarietyChances = Readonly<Partial<Record<ScrollVarietyId, number>>>;

export const isScrollVarietyId = (v: unknown): v is ScrollVarietyId => typeof v === 'string' && v in SCROLL_VARIETIES;

/** Problems with a chances table (empty = valid): each 0–1, and together at most 1. */
export function scrollVarietyProblems(chances: unknown): string[] {
  if (chances === undefined || chances === null) return [];
  if (typeof chances !== 'object') return ['scrollVarieties must be an object'];
  const out: string[] = [];
  let total = 0;
  for (const [id, v] of Object.entries(chances as Record<string, unknown>)) {
    if (!isScrollVarietyId(id)) out.push(`unknown scroll variety "${id}"`);
    else if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1) out.push(`scrollVarieties.${id} must be between 0 and 1`);
    else total += v;
  }
  if (total > 1 + 1e-9) out.push('scrollVarieties must add up to at most 1');
  return out;
}

/** True when any variety can appear. */
export const anyScrollVariety = (chances: ScrollVarietyChances | null | undefined): boolean =>
  !!chances && SCROLL_VARIETY_ORDER.some((id) => (chances[id] ?? 0) > 0);

/**
 * One uniform draw `r` in [0, 1) picks at most one variety: the chances are
 * laid end to end in SCROLL_VARIETY_ORDER. So isolating one variety is just
 * setting the others to 0.
 */
export function pickScrollVariety(chances: ScrollVarietyChances, r: number): ScrollVarietyId | null {
  let edge = 0;
  for (const id of SCROLL_VARIETY_ORDER) {
    edge += chances[id] ?? 0;
    if (r < edge) return id;
  }
  return null;
}

/**
 * D-159 (owner): in play, each variety appears at 80 % of the mode's spell-scroll rate,
 * measured over all scrolls. Varieties only go on scrolls without a spell, so the chance
 * per such scroll is share × p / (1 − p), where p is the spell-scroll chance.
 */
export const MODE_VARIETY_SHARE = 0.8;

/**
 * D-160: per-variety chances (on scrolls without a spell) that make each variety's share of all
 * scrolls `share` × the spell-scroll chance `spellRate`. Capped so the varieties never take more
 * than every spell-less scroll between them. No spells (p = 0) → no varieties; p = 1 → no room.
 */
export function varietyChancesFromSpellRate(spellRate: number, share: number): ScrollVarietyChances | null {
  if (!(share > 0) || !(spellRate > 0) || spellRate >= 1) return null;
  const each = Math.min(1 / SCROLL_VARIETY_ORDER.length, (share * spellRate) / (1 - spellRate));
  return Object.fromEntries(SCROLL_VARIETY_ORDER.map((id) => [id, each]));
}

/** Share of the standard base value the scroll's next submission pays (1 for a standard scroll). */
export const submissionShare = (word: Pick<WordState, 'variety'>): number =>
  word.variety ? SCROLL_VARIETIES[word.variety].baseShare : 1;

/** Correct submissions still needed to capture the scroll (1 for a standard scroll). */
export const submissionsLeft = (word: Pick<WordState, 'armor'>): number => 1 + Math.max(0, word.armor ?? 0);

/** Armor layers a new scroll of this variety starts with (submissions − 1). */
export const startingArmor = (id: ScrollVarietyId): number => SCROLL_VARIETIES[id].submissions - 1;
