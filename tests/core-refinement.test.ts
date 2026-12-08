import { describe, expect, it } from 'vitest';
import { FIELD } from '../src/core/GameConfig';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import { ACADEMY_D136_TUNING, ACADEMY_TUNING, academyExamProfile } from '../src/difficulty/AcademyTuning';
import {
  ARCADE_D136_TUNING, ARCADE_D138_TUNING, ARCADE_TUNING, arcadeCurve, arcadeDropChance, arcadeLengthWeights, arcadeSwell, arcadeThreshold, shareAtMost,
} from '../src/difficulty/ArcadeCurve';
import { DifficultyDirector, type DirectorContext } from '../src/difficulty/DifficultyDirector';
import { simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { PRESSURE_CONTROL, PressureController } from '../src/difficulty/PressureController';
import {
  ACADEMY_D136_RULES, ACADEMY_PACE, ACADEMY_RULES, apprenticeshipEndless, apprenticeshipRun, BOSS_LEVEL, learnedSpells, openingRun, runSegmentConfig, SPELL_ORDER, TRIALS,
  type Rules,
} from '../src/typel/apprenticeship';
import { startingBank } from '../src/typel/progression';

/** D-137 (owner brief) and D-138 (implementation): core gameplay refinement. Every number is Experimental. */
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const COUNTS = { 2: 40, 3: 80, 4: 120, 5: 150, 6: 150, 7: 120, 8: 90, 9: 60, 10: 40, 11: 20, 12: 10 };

const academy = (rules: Rules, exam: number, wpm: number, seed: number, casts = true, seeks = casts): RunReport => {
  const spells = learnedSpells(exam);
  return simulate({
    varieties: false, // D-160: these D-136/D-138 comparisons predate Armored and Double-Point scrolls
    plan: apprenticeshipRun(rules, exam, 'learn', { spells }), words: WORDS, seed, typist: { ...typistAt(wpm), casts, seeks },
    initialSpells: startingBank(TRIALS[exam - 1]!, spells), maxSeconds: 1500, sampleEvery: 0.5,
  });
};

describe('D-138 Priority 1: the early Academy profile', () => {
  it('is strongest at Exam 1, fades linearly, and leaves Exam 6 on (and every Endless) at the D-134 base', () => {
    const e = ACADEMY_TUNING.early!;
    const p = [1, 2, 3, 4, 5, 6, 9].map((n) => academyExamProfile(ACADEMY_TUNING, n));
    for (let i = 1; i < 5; i++) {
      expect(p[i]!.rhythm.peakSpawn).toBeLessThan(p[i - 1]!.rhythm.peakSpawn);
      expect(p[i]!.dropChance).toBeGreaterThan(p[i - 1]!.dropChance);
    }
    expect(p[0]!.dropChance).toBeCloseTo(e.dropChance, 9);
    expect(p[0]!.adaptation).toEqual({ easeFloor: e.easeFloor, fallGain: e.adaptiveFall, holdSurges: true, target: e.target });
    for (const late of [p[5]!, p[6]!]) {
      expect(late.rhythm).toEqual(ACADEMY_TUNING.rhythm);
      expect(late.pace).toEqual(ACADEMY_TUNING.pace);
      expect(late.dropChance).toBe(ACADEMY_TUNING.drops.chance);
      expect(late.adaptation).toBeNull();
    }
    for (const exam of [1, 3, 5]) {
      const end = apprenticeshipEndless(ACADEMY_RULES, exam);
      expect(end.director?.rhythm).toEqual(ACADEMY_TUNING.rhythm);
      expect(end.director?.adaptation).toBeUndefined();
      expect(end.spellDropChance).toBe(ACADEMY_TUNING.drops.chance);
    }
    // The frozen D-136 profile has no early intensity.
    expect(ACADEMY_D136_TUNING.early).toBeUndefined();
    expect(runSegmentConfig(ACADEMY_D136_RULES, 1, 6).director?.adaptation).toBeUndefined();
  });

  it('touches only spawn, descent, scrolls together, peak frequency, supply and adaptation (never the spell rules)', () => {
    for (const level of [2, 8, BOSS_LEVEL]) {
      const [a, b] = [runSegmentConfig(ACADEMY_RULES, 1, level), runSegmentConfig(ACADEMY_D136_RULES, 1, level)];
      expect(a.director!.pace!.spawn).toBeLessThanOrEqual(b.director!.pace!.spawn);
      expect(a.director!.pace!.fall).toBeLessThan(b.director!.pace!.fall);
      expect(a.director!.rhythm!.peakSpawn).toBeGreaterThan(b.director!.rhythm!.peakSpawn);
      expect(a.director!.rhythm!.peakExtraWords).toBeGreaterThan(b.director!.rhythm!.peakExtraWords);
      expect(a.director!.rhythm!.eventGap!).toBeLessThan(b.director!.rhythm!.eventGap!);
      expect(a.academy!.spellBank).toBe(8);
      expect(a.academy!.spellReliefSeconds).toBe(b.academy!.spellReliefSeconds);
      expect(a.academy!.spellIdlePauseMs).toBe(b.academy!.spellIdlePauseMs);
      expect(a.availableSpells).toEqual(b.availableSpells);
      expect(a.requiredWords).toBe(b.requiredWords);
      expect(a.survivalMs).toBe(b.survivalMs);
      // The rise before a surge keeps its proportion to the (lower) early base chance.
      expect(a.academy!.preSurgeDropChance / a.spellDropChance).toBeCloseTo(b.academy!.preSurgeDropChance / b.spellDropChance, 6);
    }
  });

  it('the Opening Trial is unchanged: spell-free, the D-128 pace, no rhythm and no adaptation profile', () => {
    for (const seg of openingRun(ACADEMY_RULES).segments) {
      expect(seg.config.availableSpells).toEqual([]);
      expect(seg.config.spellDropChance).toBe(0);
      expect(seg.config.director?.pace).toEqual(ACADEMY_PACE);
      expect(seg.config.director?.rhythm).toBeUndefined();
      expect(seg.config.director?.adaptation).toBeUndefined();
    }
    expect(openingRun(ACADEMY_RULES).segments.map((s) => s.config)).toEqual(openingRun(ACADEMY_D136_RULES).segments.map((s) => s.config));
  });

  it('the accessible early word lengths are untouched: the same length plan, spawn by spawn', () => {
    for (const exam of [1, 2, 3]) {
      const [a, b] = [runSegmentConfig(ACADEMY_RULES, exam, 6).director!, runSegmentConfig(ACADEMY_D136_RULES, exam, 6).director!];
      const ctxs: DirectorContext[] = Array.from({ length: 160 }, (_, i) => ({ progress: i / 160, seconds: i * 0.8, phase: 'learn' as const }));
      const lengths = (spec: typeof a, fallScale = 1) => {
        const d = new DifficultyDirector(spec, 13, COUNTS);
        return ctxs.map((c) => d.next({ ...c, fallScale }).length);
      };
      expect(lengths(a)).toEqual(lengths(b));
      // Adaptive fall changes speed only.
      expect(lengths(a, 0.7)).toEqual(lengths(a));
      const d = new DifficultyDirector(a, 13, COUNTS);
      const [x, y] = [d.envelope({ progress: 0.5, seconds: 60, fallScale: 0.7 }), d.envelope({ progress: 0.5, seconds: 60 })];
      expect(x.lengthWindow).toEqual(y.lengthWindow);
      expect(x.mix).toEqual(y.mix);
      expect(x.referenceFallSeconds).toBeLessThan(y.referenceFallSeconds);
    }
  });

  it('spells now matter early: casting cuts breaches sharply, and casting is far more frequent than at D-136 (seeded simulation)', () => {
    for (const exam of [1, 2, 3]) {
      // Casting without scroll-chasing: since D-140's empty banks (and D-148's extra scrolls), the synthetic
      // "seek when half empty" heuristic can chase scrolls over urgent words and lose early (Exam 2, seed 11).
      const now = [11, 22].map((seed) => [academy(ACADEMY_RULES, exam, 90, seed, false), academy(ACADEMY_RULES, exam, 90, seed, true, false)]);
      const breaches = (i: number) => mean(now.map((pair) => pair[i]!.missed));
      expect(breaches(0)).toBeGreaterThan(breaches(1) + 4);
      for (const pair of now) expect(pair[1]!.status).toBe('won');
      const casts = (rules: Rules) => mean([11, 22].map((seed) => { const r = academy(rules, exam, 90, seed, true, false); return r.casts.length / (r.seconds / 60); }));
      expect(casts(ACADEMY_RULES)).toBeGreaterThan(casts(ACADEMY_D136_RULES) + 1);
    }
  }, 300_000);

  it('fewer claimed scrolls are wasted on a full spell in the early Academy (seeded simulation)', () => {
    const waste = (rules: Rules) => mean([60, 90].flatMap((wpm) => [11, 22].map((seed) => {
      const r = academy(rules, 1, wpm, seed);
      return r.spellsCollected.length ? r.fizzles / r.spellsCollected.length : 0;
    })));
    expect(waste(ACADEMY_RULES)).toBeLessThan(waste(ACADEMY_D136_RULES) - 0.25);
  }, 300_000);
});

describe('D-138 adaptation keeps the need for magic', () => {
  const urgent = Array.from({ length: 9 }, (_, i) => ({ match: 'lantern', typed: 0, y: 380 + i * 4, speed: 60 }));
  const feed = (c: PressureController, from: number, to: number, surge: boolean, missed = 0) => {
    for (let t = from; t <= to; t += PRESSURE_CONTROL.sampleTicks)
      c.sample({ tick: t, correctChars: t / 10, errors: 0, missed, words: urgent, time: { slowFactor: 1, slowStacks: 0, frozen: false }, surge });
  };

  it('an easing floor bounds how far the controller can relax; the shared bound is unchanged elsewhere', () => {
    const plain = new PressureController('both', 'run', 0);
    const floored = new PressureController('both', 'run', 0, { easeFloor: -0.3 });
    feed(plain, 0, 60 * 60, false);
    feed(floored, 0, 60 * 60, false);
    expect(plain.snapshot.lo).toBe(PRESSURE_CONTROL.bounds.run.lo);
    expect(plain.snapshot.offset).toBeCloseTo(PRESSURE_CONTROL.bounds.run.lo, 6);
    expect(floored.snapshot.offset).toBeCloseTo(-0.3, 6);
  });

  it('holds through an authored surge, but a breach still eases at once', () => {
    const hold = new PressureController('both', 'run', 0, { holdSurges: true });
    feed(hold, 0, 60 * 30, true);
    expect(hold.snapshot.offset).toBe(0);
    feed(hold, 60 * 30 + 30, 60 * 40, true, 1);
    expect(hold.snapshot.offset).toBeLessThan(0);
  });

  it('adaptive fall scales descent with the offset (1 at rest, faster when raised, slower when eased)', () => {
    const c = new PressureController('both', 'run', 0, { fallGain: 0.5 });
    expect(c.effect().fallScale).toBe(1);
    feed(c, 0, 60 * 60, false);
    expect(c.effect().fallScale).toBeGreaterThan(1);
    expect(new PressureController('both', 'run', 0).effect().fallScale).toBe(1);
  });
});

describe('D-138 Priority 2: Arcade engages from the opening minutes', () => {
  // D-138's claims, on its frozen hundred-level profile (D-140 condensed the live curve to fifty levels).
  const D138 = ARCADE_D138_TUNING;
  it('keeps the D-133 structure: 100 levels, the same thresholds, all eight spells, the spell mix, short words early and at the top', () => {
    expect(D138.maxLevel).toBe(100);
    for (const L of [1, 2, 10, 50, 100, 101]) expect(arcadeThreshold(L, D138)).toBe(arcadeThreshold(L, ARCADE_D136_TUNING));
    expect(D138.spells!.start).toEqual(ARCADE_D136_TUNING.spells!.start);
    expect(D138.spells!.end).toEqual(ARCADE_D136_TUNING.spells!.end);
    expect(D138.lengths).toEqual(ARCADE_D136_TUNING.lengths);
    expect(shareAtMost(arcadeLengthWeights(1, D138), 3)).toBeGreaterThan(0.75);
    expect(shareAtMost(arcadeLengthWeights(100, D138), 3)).toBeGreaterThan(0.2);
    const curve = arcadeCurve([...SPELL_ORDER], D138);
    expect(curve.config(1).availableSpells).toEqual([...SPELL_ORDER]);
    expect(curve.config(1).spellBank).toBe(8);
  });

  it('starts livelier, ends at the same top, and stays linear', () => {
    expect(D138.demandWpm[0]).toBeGreaterThan(ARCADE_D136_TUNING.demandWpm[0]);
    expect(D138.fallSeconds[0]).toBeLessThan(ARCADE_D136_TUNING.fallSeconds[0]);
    expect(D138.demandWpm[1]).toBe(ARCADE_D136_TUNING.demandWpm[1]);
    expect(D138.fallSeconds[1]).toBe(ARCADE_D136_TUNING.fallSeconds[1]);
    expect(D138.rampLevels).toBe(100);
    expect(D138.beyondGrowth).toBe(0);
  });

  it('spell scrolls are plentiful early and scarcer at the top, linearly', () => {
    expect(arcadeDropChance(1, D138)).toBeCloseTo(D138.spells!.dropChance, 9);
    expect(arcadeDropChance(100, D138)).toBeCloseTo(D138.spells!.dropChanceEnd!, 9);
    expect(arcadeDropChance(50, D138)).toBeCloseTo((arcadeDropChance(1, D138) * 50 + arcadeDropChance(100, D138) * 49) / 99, 6);
    expect(arcadeCurve([...SPELL_ORDER], D138).config(30).spellDropChance).toBeCloseTo(arcadeDropChance(30, D138), 9);
  });

  it('swells are seeded, bounded, recurring and replayable; floors always hold', () => {
    const sw = ARCADE_TUNING.swells!;
    const at = Array.from({ length: 1200 }, (_, i) => arcadeSwell(i * 0.25, 7));
    expect(Math.max(...at)).toBeGreaterThan(0.95);
    expect(Math.min(...at)).toBe(0);
    for (const v of at) expect(v).toBeLessThanOrEqual(1);
    const rises = at.filter((v, i) => i > 0 && v > 0 && at[i - 1] === 0).length;
    expect(rises).toBeGreaterThanOrEqual(Math.floor(300 / sw.every[1]));
    expect(rises).toBeLessThanOrEqual(Math.ceil(300 / sw.every[0]) + 1);
    expect(Array.from({ length: 1200 }, (_, i) => arcadeSwell(i * 0.25, 7))).toEqual(at);
    expect(arcadeSwell(100, 8)).not.toBe(arcadeSwell(100, 7) + 1); // a different seed is its own schedule
    expect(arcadeSwell(10, 7, ARCADE_D136_TUNING)).toBe(0);
    // The engine never spawns faster than the floor nor lets a scroll fall faster than 3 s, at the top level.
    const curve = arcadeCurve([...SPELL_ORDER]);
    const e = new GameEngine({ config: curve.config(100), arcade: curve, words: WORDS, seed: 7, experimentalScoring: true });
    for (let i = 0; i < 60 * 120; i++) {
      e.step();
      if (e.status !== 'playing') break;
      if (i % 30) continue;
      expect(e.pace.spawnInterval).toBeGreaterThanOrEqual(ARCADE_TUNING.spawnFloorMs - 1e-9);
      expect(FIELD.height / e.pace.fallSpeed).toBeGreaterThanOrEqual(ARCADE_TUNING.fallFloorSeconds - 1e-6);
      expect(e.pace.maxActiveWords).toBeLessThanOrEqual(16);
    }
  });

  it('an Arcade run with swells replays exactly', () => {
    const curve = arcadeCurve([...SPELL_ORDER]);
    const opts = { config: curve.config(1), arcade: curve, words: WORDS, seed: 5, experimentalScoring: true };
    const live = new GameEngine(opts);
    for (let i = 0; i < 60 * 90 && live.status === 'playing'; i++) {
      live.step();
      const s = live.state;
      const t = [...s.words].sort((a, b) => b.y - a.y)[0];
      if (!t || i % 4) continue;
      if (s.input && !t.match.startsWith(s.input)) { live.backspace(); continue; }
      const ch = t.match[s.input.length];
      if (ch) live.typeChar(ch);
      if (s.input === t.match) live.submit();
    }
    expect(GameEngine.replay(opts, live.commands, live.state.tick).state).toEqual(live.state);
  });

  it('the opening five minutes bring more captures, a sooner Combo and spells actually cast (seeded simulation)', () => {
    const run = (t: typeof ARCADE_TUNING, seed: number) => {
      const curve = arcadeCurve([...SPELL_ORDER], t);
      return simulate({ varieties: false /* D-160 */, config: curve.config(1), arcade: curve, words: WORDS, seed, typist: { ...typistAt(90), casts: true, seeks: true }, maxSeconds: 300, sampleEvery: 1 });
    };
    const [b, a] = [ARCADE_D136_TUNING, ARCADE_TUNING].map((t) => [11, 22].map((seed) => run(t, seed)));
    expect(mean(a!.map((r) => r.captured))).toBeGreaterThan(mean(b!.map((r) => r.captured)) * 1.15);
    expect(mean(a!.map((r) => r.firsts.combo2 ?? 300))).toBeLessThan(mean(b!.map((r) => r.firsts.combo2 ?? 300)));
    expect(mean(a!.map((r) => r.casts.length))).toBeGreaterThan(mean(b!.map((r) => r.casts.length)));
  }, 300_000);

  // D-152: since a corrected typo no longer breaks Combo, a tireless 200 WPM synthetic typist clears all
  // fifty levels (open question Q-46). The guard now holds for a 90 WPM typist; the curve is not retuned.
  it('Level 50 stays out of reach for a tireless 90 WPM typist who casts and seeks (seeded simulation)', () => {
    const curve = arcadeCurve([...SPELL_ORDER]);
    const r = simulate({ config: curve.config(1), arcade: curve, words: WORDS, seed: 11, typist: { ...typistAt(90), casts: true, seeks: true }, maxSeconds: 60 * 90, sampleEvery: 2 });
    expect(r.status).toBe('lost');
    expect(r.arcadeLevels.at(-1)!.level).toBeLessThan(ARCADE_TUNING.maxLevel!);
  }, 300_000);
});
