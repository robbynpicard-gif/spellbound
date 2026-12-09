import { ACADEMY_TUNING, academyExamProfile } from '../src/difficulty/AcademyTuning';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import {
  ARCADE_TUNING, arcadeCurve, arcadeLengthWeights, arcadeLevelConfig, arcadeLevelFor, arcadePace, arcadeThreshold, meanLength, shareAtMost,
} from '../src/difficulty/ArcadeCurve';
import { simulate, typistAt } from '../src/difficulty/DirectorSimulation';
import {
  ACADEMY_BASELINE_RULES, ACADEMY_PACE, ACADEMY_RULES, apprenticeshipEndless, apprenticeshipRun, openingRun, runSegmentConfig, SPELL_ORDER, trialLevel,
} from '../src/typel/apprenticeship';
import { arcaneTrialConfig, CROSSWIND } from '../src/typel/arcaneTrials';
import { TRIUMPHS } from '../src/typel/triumphs';

/** D-127 (owner decision) and D-128 (implementation): one Academy campaign, and a universal Casual Arcade curve. */
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const app = readFileSync('src/typel/app.ts', 'utf8');

describe('Unified Academy (D-127/D-128)', () => {
  it('the player-facing Academy offers no Hardcore variant', () => {
    expect(app).not.toMatch(/btn\('Hardcore'/);
    expect(app).not.toMatch(/hardcoreSeed/);
    // D-164: apprenticeships use the redesigned plan, which builds on ACADEMY_RULES segment configs.
    expect(app).toMatch(/academyRun\(run\.trial/);
    expect(app).toMatch(/openingRun\(ACADEMY_RULES\)/);
    expect(app).toMatch(/apprenticeshipEndless\(ACADEMY_RULES/);
    expect(TRIUMPHS.some((t) => t.id === 'hardened')).toBe(false);
  });

  it('keeps Normal rules (Ward damage, adaptation, no Hardcore scoring) with Hardcore arrival and descent levers', () => {
    for (const trial of [1, 5, 9]) {
      for (const level of [1, 8, 13]) {
        const a = runSegmentConfig(ACADEMY_RULES, trial, level);
        const n = trialLevel('normal', trial, level);
        const h = trialLevel('hardcore', trial, level);
        expect(a.director?.mode).toBe('normal');
        expect(a.director?.adaptive).toBe('both');
        // D-128's pace is the base; D-138 makes Exams 1–5 a little faster on top of it.
        expect(a.director?.pace).toEqual(academyExamProfile(ACADEMY_TUNING, trial).pace);
        if (trial >= 6) expect(a.director?.pace).toEqual(ACADEMY_PACE);
        expect(a.instabilityPerMiss).toBe(n.instabilityPerMiss);
        expect(a.errorAcceleration).toBe(n.errorAcceleration);
        expect(a.spawnInterval).toBe(h.spawnInterval);
        expect(a.maxActiveWords).toBe(h.maxActiveWords);
        // D-130 shortened the Academy's quotas; the D-128 baseline keeps Hardcore's.
        expect(runSegmentConfig(ACADEMY_BASELINE_RULES, trial, level).requiredWords).toBe(h.requiredWords);
        if (h.requiredWords) expect(a.requiredWords).toBe(Math.max(8, Math.round(h.requiredWords * 0.7)));
      }
    }
    expect(apprenticeshipEndless(ACADEMY_RULES, 4).director?.adaptive).toBe('up');
    expect(openingRun(ACADEMY_RULES).segments.every((s) => s.config.availableSpells.length === 0)).toBe(true);
  });

  it('runs at about the former Hardcore spawn rate and fall time, with Normal word lengths (seeded simulation)', () => {
    const typist = typistAt(160);
    for (const trial of [1, 5, 9]) {
      // D-128's calibration claim is about the base pace, so it is measured on the D-128 baseline (D-130 adds a rhythm on top).
      const stat = (rules: 'normal' | 'hardcore' | 'academy-d128') => {
        const sp: number[] = [], fall: number[] = [], len: number[] = [];
        for (const seed of [11, 22]) {
          const r = simulate({ varieties: false /* D-160: pace comparison predates varieties */, plan: apprenticeshipRun(rules, trial), words: WORDS, seed, typist, hardcore: rules === 'hardcore', pressureControl: false, maxSeconds: 600 });
          sp.push(r.spawns.length / (r.seconds / 60));
          fall.push(mean(r.spawns.map((s) => s.fallSeconds)));
          len.push(mean(r.spawns.map((s) => s.length)));
        }
        return { sp: mean(sp), fall: mean(fall), len: mean(len) };
      };
      const [n, h, a] = [stat('normal'), stat('hardcore'), stat('academy-d128')];
      expect(Math.abs(a.sp / h.sp - 1)).toBeLessThan(0.08);
      expect(Math.abs(a.fall / h.fall - 1)).toBeLessThan(0.06);
      expect(Math.abs(a.len - n.len)).toBeLessThan(0.15);
      expect(a.sp).toBeGreaterThan(n.sp * 1.15); // clearly busier than the old Normal
    }
  }, 120_000);

  it('is deterministic: the same seed and play replay identically', () => {
    const plan = apprenticeshipRun(ACADEMY_RULES, 3);
    const run = () => simulate({ plan, words: WORDS, seed: 99, typist: typistAt(90), maxSeconds: 240 });
    const [x, y] = [run(), run()];
    expect(x.score).toBe(y.score);
    expect(x.spawns.map((s) => s.length)).toEqual(y.spawns.map((s) => s.length));
  }, 60_000);

  it('leaves the Arcane Trials untouched', () => {
    const c = arcaneTrialConfig(CROSSWIND);
    expect(c.director?.pace).toBeUndefined();
    expect(c.director?.kind).toBe('trial');
  });
});

describe('Casual Arcade universal curve (D-127/D-128; now The Hundred Levels, D-135)', () => {
  it('cumulative score thresholds rise and map back to levels', () => {
    expect(arcadeThreshold(1)).toBe(0);
    expect(arcadeThreshold(2)).toBe(ARCADE_TUNING.firstStep);
    let prevStep = 0;
    for (let l = 2; l <= 50; l++) {
      const step = arcadeThreshold(l + 1) - arcadeThreshold(l);
      expect(step).toBeGreaterThanOrEqual(prevStep);
      prevStep = step;
      expect(arcadeLevelFor(arcadeThreshold(l))).toBe(l);
      expect(arcadeLevelFor(arcadeThreshold(l) - 1)).toBe(l - 1);
    }
  });

  it('pressure only ever increases with level, and never past the readability floors', () => {
    let prev = arcadePace(1);
    for (let l = 2; l <= (ARCADE_TUNING.maxLevel ?? 120); l++) {
      const p = arcadePace(l);
      expect(p.demandWpm).toBeGreaterThan(prev.demandWpm);
      expect(p.fallSeconds).toBeLessThanOrEqual(prev.fallSeconds);
      expect(p.maxActive).toBeGreaterThanOrEqual(prev.maxActive);
      expect(p.spawnMs).toBeGreaterThanOrEqual(ARCADE_TUNING.spawnFloorMs);
      expect(p.fallSeconds).toBeGreaterThanOrEqual(ARCADE_TUNING.fallFloorSeconds);
      prev = p;
    }
    expect(arcadePace(1).fallSeconds).toBeGreaterThan(arcadePace(ARCADE_TUNING.rampLevels).fallSeconds);
  });

  it('word lengths move linearly toward longer words while short words stay meaningful', () => {
    const mid = Math.round((1 + ARCADE_TUNING.rampLevels) / 2);
    const k = (mid - 1) / (ARCADE_TUNING.rampLevels - 1);
    const w = arcadeLengthWeights(mid);
    for (const len of [2, 5, 8]) {
      const want = (ARCADE_TUNING.lengths.start[len] ?? 0) + ((ARCADE_TUNING.lengths.end[len] ?? 0) - (ARCADE_TUNING.lengths.start[len] ?? 0)) * k;
      expect(w[len]).toBeCloseTo(want, 2);
    }
    let prevMean = 0;
    for (let l = 1; l <= 60; l++) {
      const weights = arcadeLengthWeights(l);
      expect(meanLength(weights)).toBeGreaterThanOrEqual(prevMean - 1e-9);
      prevMean = meanLength(weights);
      expect(shareAtMost(weights, 3)).toBeGreaterThanOrEqual(0.2);
    }
    expect(shareAtMost(arcadeLengthWeights(1), 3)).toBeGreaterThan(0.7);
  });

  it('has no adaptation: no Director, and the same curve for every player', () => {
    const a = arcadeLevelConfig(7, []);
    const b = arcadeLevelConfig(7, [...SPELL_ORDER]);
    expect(a.director ?? null).toBeNull();
    expect({ ...a, availableSpells: [], spellDropChance: 0 }).toEqual({ ...b, availableSpells: [], spellDropChance: 0 });
    expect(() => new GameEngine({ config: apprenticeshipEndless('normal', 2), words: WORDS, seed: 1, arcade: arcadeCurve([]) })).toThrow();
  });

  it('the engine climbs a level when the score crosses its threshold, deterministically', () => {
    // No last level here: this checks climbing alone (D-140's fifty levels would end this fast run in victory).
    const tuning = { ...ARCADE_TUNING, firstStep: 40, stepGrowth: 1.1, stepIncrement: 0, maxLevel: null };
    const play = () => {
      const curve = arcadeCurve([], tuning);
      const e = new GameEngine({ config: curve.config(1), arcade: curve, words: WORDS, seed: 7, experimentalScoring: true });
      const levels: number[] = [];
      e.events.on('arcadeLevelChanged', ({ level, previous, nextAt }) => {
        expect(level).toBeGreaterThan(previous);
        expect(nextAt).toBe(curve.threshold(level + 1));
        expect(e.state.score).toBeGreaterThanOrEqual(curve.threshold(level));
        levels.push(level);
      });
      for (let i = 0; i < 60 * 90 && e.status === 'playing'; i++) {
        e.step();
        const w = e.state.words.filter((x) => !x.spell).sort((p, q) => q.y - p.y)[0];
        if (w && i % 20 === 0) {
          e.clearInput();
          for (const c of w.text) e.typeChar(c);
          e.submit();
        }
      }
      return { levels, score: e.state.score, level: e.arcadeLevel!, spawn: e.config.spawnInterval };
    };
    const x = play();
    expect(x.levels.length).toBeGreaterThan(2);
    expect(x.level.level).toBe(x.levels.at(-1));
    expect(x.level.nextAt).toBeGreaterThan(x.score);
    expect(x.spawn).toBe(arcadeLevelConfig(x.level.level, [], tuning).spawnInterval);
    expect(play()).toEqual(x);
  }, 60_000);

  it('Casual uses the curve; Ranked keeps its prototype profile', () => {
    expect(app).toMatch(/arcadeCurve\(spells\)/);
    expect(app).toMatch(/apprenticeshipEndless\('hardcore', 9, spells\)/);
    expect(app).toMatch(/'arcade:ranked:prototype-3'/); // D-160 then D-162: new tables as varieties changed
  });
});
