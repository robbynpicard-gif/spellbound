import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import { ACADEMY_D130_TUNING, ACADEMY_TUNING, validateAcademyRules } from '../src/difficulty/AcademyTuning';
import type { DifficultyConfig } from '../src/difficulty/DifficultyConfig';
import { DifficultyDirector, type DirectorContext } from '../src/difficulty/DifficultyDirector';
import type { SpellId } from '../src/gameplay/SpellManager';
import { ACADEMY_D130_RULES, ACADEMY_RULES, apprenticeshipEndless, openingRun, runSegmentConfig } from '../src/typel/apprenticeship';
import { lulls, runLoop, summarizeLoop } from '../tools/spell-loop-report';

/**
 * D-131 (owner decision) and D-132 (implementation): the spell loop
 * Pressure → Casting → Depletion → Seeking spell scrolls. Every number is Experimental.
 */
const counts = { 2: 40, 3: 80, 4: 120, 5: 150, 6: 150, 7: 120, 8: 90, 9: 60, 10: 40, 11: 20, 12: 10 };

describe('D-132 tuning flows into the Academy and nowhere else', () => {
  it('apprenticeships and their Endless carry the loop rules; the frozen D-130 profile does not', () => {
    for (const c of [runSegmentConfig(ACADEMY_RULES, 4, 6), runSegmentConfig(ACADEMY_RULES, 9, 13), apprenticeshipEndless(ACADEMY_RULES, 5)]) {
      expect(c.academy?.spellBank).toBe(ACADEMY_TUNING.spellBank);
      expect(c.academy?.depletionDropBonus).toBe(ACADEMY_TUNING.drops.depletionBonus);
      expect(c.academy?.postSurgeDropChance).toBe(ACADEMY_TUNING.drops.postSurgeChance);
      expect(c.academy?.fullSpellWeight).toBe(ACADEMY_TUNING.drops.fullSpellWeight);
      expect(c.director?.rhythm?.eventGap).toBe(ACADEMY_TUNING.rhythm.eventGap);
      expect(validateAcademyRules(c.academy)).toEqual([]);
    }
    const old = runSegmentConfig(ACADEMY_D130_RULES, 4, 6);
    expect(old.academy?.spellBank).toBe(ACADEMY_D130_TUNING.spellBank);
    expect(old.academy?.depletionDropBonus).toBeUndefined();
    expect(old.academy?.postSurgeDropChance).toBeUndefined();
    expect(old.academy?.fullSpellWeight).toBeUndefined();
    expect(openingRun(ACADEMY_RULES).segments.every((s) => (s.config.academy ?? null) === null && s.config.director?.rhythm === undefined)).toBe(true);
  });

  it('a smaller bank than D-130, so a few casts empty a spell', () => {
    expect(ACADEMY_TUNING.spellBank).toBeLessThan(ACADEMY_D130_TUNING.spellBank);
    expect(ACADEMY_TUNING.spellBank).toBeGreaterThanOrEqual(3);
  });

  it('rejects out-of-range loop rules', () => {
    const rules = runSegmentConfig(ACADEMY_RULES, 4, 6).academy!;
    expect(validateAcademyRules({ ...rules, depletionDropBonus: 1.5 })).not.toEqual([]);
    expect(validateAcademyRules({ ...rules, fullSpellWeight: -1 })).not.toEqual([]);
  });
});

describe('D-132 pressure: shorter lulls, same word lengths', () => {
  const ctxs = (): DirectorContext[] => Array.from({ length: 600 }, (_, i) => ({ progress: i / 600, seconds: i * 0.5, phase: 'master' as const }));
  const quiet = (d: DifficultyDirector) => ctxs().filter((c) => ['calm', 'recovery'].includes(d.envelope(c).event)).length;

  it('events and surges come closer together, so less of a run is quiet', () => {
    const live = runSegmentConfig(ACADEMY_RULES, 5, 7).director!;
    const wide = { ...live, rhythm: { ...live.rhythm!, eventGap: 1 } };
    const [a, b] = [new DifficultyDirector(live, 13, counts), new DifficultyDirector(wide, 13, counts)];
    expect(quiet(a)).toBeLessThan(quiet(b) * 0.85);
    const surges = (d: DifficultyDirector) => ctxs().filter((c, i, all) => d.envelope(c).event === 'surge' && (i === 0 || d.envelope(all[i - 1]!).event !== 'surge')).length;
    expect(surges(a)).toBeGreaterThan(surges(b));
  });

  it('the denser timeline never reaches word-length pressure', () => {
    const live = runSegmentConfig(ACADEMY_RULES, 5, 7).director!;
    const wide = { ...live, rhythm: { ...live.rhythm!, eventGap: 1 } };
    const [a, b] = [new DifficultyDirector(live, 13, counts), new DifficultyDirector(wide, 13, counts)];
    for (const c of ctxs()) {
      expect(a.envelope(c).pressure).toBe(b.envelope(c).pressure);
      expect(a.envelope(c).mix).toEqual(b.envelope(c).mix);
    }
    const plans = (d: DifficultyDirector) => ctxs().slice(0, 150).map((c) => d.next(c).length);
    expect(plans(new DifficultyDirector(live, 2, counts))).toEqual(plans(new DifficultyDirector(wide, 2, counts)));
  });

  it('Endless keeps its own timeline (the reference the owner enjoys)', () => {
    const live = apprenticeshipEndless(ACADEMY_RULES, 6).director!;
    const wide = { ...live, rhythm: { ...live.rhythm!, eventGap: 1 } };
    const [a, b] = [new DifficultyDirector(live, 13, counts), new DifficultyDirector(wide, 13, counts)];
    for (let s = 0; s < 240; s += 0.5) expect(a.envelope({ progress: 0, seconds: s, endlessSeconds: s }).event).toBe(b.envelope({ progress: 0, seconds: s, endlessSeconds: s }).event);
  });
});

describe('D-132 depletion → seeking: the scroll economy follows the bank', () => {
  const spells: SpellId[] = ['slow', 'fire', 'ice'];
  /** A battlefield nobody types on, with no Ward damage, so it runs long enough to count scrolls. */
  const field = (): DifficultyConfig => ({ ...runSegmentConfig(ACADEMY_RULES, 3, 6), requiredWords: 100_000, instabilityPerMiss: 0, availableSpells: spells, introducesSpell: null });
  const scrolls = (initial: Partial<Record<SpellId, number>>, seed: number) => {
    const e = new GameEngine({ config: field(), seed, words: WORDS, experimentalScoring: true, initialSpells: initial });
    const carried: (SpellId | null)[] = [];
    e.events.on('wordSpawned', ({ word }) => carried.push(word.spell));
    for (let i = 0; i < 60 * 240 && e.status === 'playing'; i++) e.step();
    return carried;
  };
  const B = ACADEMY_TUNING.spellBank;

  it('an empty bank sees clearly more spell scrolls than a full one', () => {
    const share = (xs: (SpellId | null)[]) => xs.filter(Boolean).length / Math.max(1, xs.length);
    const empty = [5, 6, 7].map((seed) => share(scrolls({}, seed)));
    const full = [5, 6, 7].map((seed) => share(scrolls({ slow: B, fire: B, ice: B }, seed)));
    const m = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(m(empty)).toBeGreaterThan(m(full) * 1.4);
  });

  it('scrolls mostly refill what was spent: a full spell is rarely drawn', () => {
    const carried = [5, 6, 7].flatMap((seed) => scrolls({ slow: B, fire: B }, seed)).filter((s): s is SpellId => s !== null);
    expect(carried.length).toBeGreaterThan(20);
    expect(carried.filter((s) => s === 'ice').length / carried.length).toBeGreaterThan(0.6);
  });

  it('stays deterministic: the same seed and bank give the same scrolls', () => {
    expect(scrolls({ fire: 2 }, 9)).toEqual(scrolls({ fire: 2 }, 9));
  });
});

describe('D-132 the loop in seeded simulation (casting and seeking typist)', () => {
  it('lulls are much shorter than D-130, clears are unchanged and the typist casts at least as much', () => {
    for (const [trial, wpm] of [[5, 90], [7, 120]] as const) {
      const [b, a] = [ACADEMY_D130_RULES, ACADEMY_RULES].map((r) => summarizeLoop([11, 22].map((seed) => runLoop(r, trial, wpm, seed))));
      expect(a!.meanLull).toBeLessThan(b!.meanLull * 0.75);
      expect(a!.p90Lull).toBeLessThan(b!.p90Lull);
      expect(a!.cleared).toBe(b!.cleared);
      expect(a!.castsPerMin).toBeGreaterThan(b!.castsPerMin * 0.9);
      expect(a!.breaches).toBeLessThanOrEqual(b!.breaches + 2);
    }
  }, 120_000);

  it('lull lengths are measured from the timeline', () => {
    const r = runLoop(ACADEMY_RULES, 2, 90, 11);
    expect(lulls(r).length).toBeGreaterThan(5);
    expect(lulls(r).every((x) => x > 0)).toBe(true);
  }, 60_000);
});
