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

/** How often each variety appears, as a fraction of the spell-scroll rate (a number = the same for each). */
export type ScrollVarietyShares = number | Readonly<Partial<Record<ScrollVarietyId, number>>>;

/**
 * Each variety's frequency in play, as a fraction of the mode's spell-scroll rate,
 * measured over all scrolls. Varieties only go on scrolls without a spell, so the chance
 * per such scroll is share × p / (1 − p), where p is the spell-scroll chance.
 * - D-159 (owner): 80 % each.
 * - D-161 (owner): Armored to 20 % of that (16 %), Double-Point to 10 % of it (8 %).
 */
export const MODE_VARIETY_SHARE: Readonly<Record<ScrollVarietyId, number>> = { armored: 0.8 * 0.2, double: 0.8 * 0.1 };

const shareOf = (shares: ScrollVarietyShares, id: ScrollVarietyId): number => (typeof shares === 'number' ? shares : shares[id] ?? 0);

/**
 * D-160/D-162: per-variety chances (on scrolls without a spell) that make each variety's share of
 * all scrolls its `shares` entry × the spell-scroll chance `spellRate`. Each is capped at
 * 1 / (number of varieties), so together they never take more than every spell-less scroll.
 * No spells (p = 0) → no varieties; p = 1 → no room.
 */
export function varietyChancesFromSpellRate(spellRate: number, shares: ScrollVarietyShares): ScrollVarietyChances | null {
  if (!(spellRate > 0) || spellRate >= 1) return null;
  const cap = 1 / SCROLL_VARIETY_ORDER.length;
  const out = Object.fromEntries(SCROLL_VARIETY_ORDER.map((id) => [id, Math.min(cap, (Math.max(0, shareOf(shares, id)) * spellRate) / (1 - spellRate))]));
  return anyScrollVariety(out) ? out : null;
}

/** Problems with a shares value (empty = valid): each 0–1. */
export function scrollVarietyShareProblems(shares: unknown): string[] {
  if (shares === undefined || shares === null) return [];
  const ok = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
  if (typeof shares === 'number') return ok(shares) ? [] : ['scrollVarietyRate must be between 0 and 1'];
  if (typeof shares !== 'object') return ['scrollVarietyRate must be a number or an object'];
  return Object.entries(shares as Record<string, unknown>).flatMap(([id, v]) =>
    !isScrollVarietyId(id) ? [`unknown scroll variety "${id}"`] : ok(v) ? [] : [`scrollVarietyRate.${id} must be between 0 and 1`]);
}

/** Share of the standard base value the scroll's next submission pays (1 for a standard scroll). */
export const submissionShare = (word: Pick<WordState, 'variety'>): number =>
  word.variety ? SCROLL_VARIETIES[word.variety].baseShare : 1;

/** Correct submissions still needed to capture the scroll (1 for a standard scroll). */
export const submissionsLeft = (word: Pick<WordState, 'armor'>): number => 1 + Math.max(0, word.armor ?? 0);

/** Armor layers a new scroll of this variety starts with (submissions − 1). */
export const startingArmor = (id: ScrollVarietyId): number => SCROLL_VARIETIES[id].submissions - 1;
