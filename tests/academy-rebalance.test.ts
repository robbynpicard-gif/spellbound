import { describe, expect, it } from 'vitest';
import { GameEngine, type Command, type EngineOptions } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import { ACADEMY_TUNING, academyExamProfile } from '../src/difficulty/AcademyTuning';
import { arcadeCurve } from '../src/difficulty/ArcadeCurve';
import type { DifficultyConfig } from '../src/difficulty/DifficultyConfig';
import { DifficultyDirector, type DirectorContext } from '../src/difficulty/DifficultyDirector';
import { simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { PressureController } from '../src/difficulty/PressureController';
import { SPELL_POOL_SIZE, totalCharges, type SpellId } from '../src/gameplay/SpellManager';
import {
  ACADEMY_BASELINE_RULES, ACADEMY_D130_RULES, ACADEMY_RULES, apprenticeshipEndless, apprenticeshipRun, BOSS_LEVEL, learnedSpells, openingRun, runSegmentConfig, sandboxRunConfig, trialLevel, TRIALS,
  type Rules,
} from '../src/typel/apprenticeship';
import { arcaneTrialConfig, CROSSWIND } from '../src/typel/arcaneTrials';
import { defaultSandboxSettings, sandboxPracticeConfig } from '../src/typel/practice';
import { startingBank } from '../src/typel/progression';

/**
 * D-129 (owner decision) and D-130 (implementation): the Academy rebalance. Every number is Experimental.
 * D-131/D-132 retuned the economy (bank, drops) and the rhythm's rests and gaps: claims about D-130's own
 * numbers now run against the frozen `'academy-d130'` profile; structural claims run against the live Academy.
 * The D-132 spell loop has its own tests in `tests/spell-loop.test.ts`.
 */
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** A perfect bot that also casts Slow when the field is crowded (so charges are spent and restored by replay). */
function drive(engine: GameEngine, maxTicks: number): void {
  let wait = 0;
  for (let i = 0; i < maxTicks && engine.status === 'playing'; i++) {
    engine.step();
    if (engine.status !== 'playing' || wait-- > 0) continue;
    const s = engine.state;
    if (s.input === '' && s.words.length >= 5 && s.spells.slow > 0 && s.slowStacks.length === 0) {
      for (const ch of 'slow') engine.typeChar(ch);
      engine.submit();
      wait = 6;
      continue;
    }
    const target = [...s.words].sort((a, b) => b.y - a.y || a.id - b.id)[0];
    if (!target) continue;
    // A newer scroll can become the nearest mid-word: clear the stale prefix first (as a player would).
    if (s.input && !target.match.startsWith(s.input)) {
      engine.backspace();
      wait = 1;
      continue;
    }
    const ch = target.match[s.input.length];
    if (ch) engine.typeChar(ch);
    if (s.input === target.match) {
      engine.submit();
      wait = 6;
    } else wait = 2;
  }
}

const casting = (rules: Rules, trial: number, seed: number, wpm = 120): RunReport => {
  const spells = learnedSpells(trial);
  return simulate({
    plan: apprenticeshipRun(rules, trial, 'learn', { spells }), words: WORDS, seed, typist: { ...typistAt(wpm), casts: true },
    initialSpells: startingBank(TRIALS[trial - 1]!, spells), maxSeconds: 1500, sampleEvery: 0.5,
  });
};

describe('D-130 centralized tuning flows into every Academy encounter', () => {
  it('apprenticeships and their Endless carry the rhythm, the spell rules and the richer drop chance', () => {
    for (const trial of [1, 4, 9]) {
      for (const level of [2, 8, BOSS_LEVEL]) {
        const c = runSegmentConfig(ACADEMY_RULES, trial, level);
        // D-138: each Exam plays its profile (the early ones more intense; from Exam 6 the base values).
        const exam = academyExamProfile(ACADEMY_TUNING, trial);
        expect(c.director?.rhythm).toEqual(exam.rhythm);
        expect(c.director?.pace).toEqual(exam.pace);
        expect(c.academy?.spellBank).toBe(ACADEMY_TUNING.spellBank);
        expect(c.academy?.spellReliefSeconds).toBe(ACADEMY_TUNING.adaptation.spellReliefSeconds);
        expect(c.spellDropChance).toBe(exam.dropChance);
        if (trial >= ACADEMY_TUNING.early!.fadeBy) {
          expect(c.director?.rhythm).toEqual(ACADEMY_TUNING.rhythm);
          expect(c.spellDropChance).toBe(ACADEMY_TUNING.drops.chance);
        }
      }
    }
    const endless = apprenticeshipEndless(ACADEMY_RULES, 5);
    expect(endless.academy?.spellBank).toBe(ACADEMY_TUNING.spellBank);
    expect(endless.director?.rhythm).toBeDefined();
  });

  it('shortens quotas and Boss Examinations by the central scales', () => {
    for (const trial of [1, 5, 9]) {
      const base = apprenticeshipRun(ACADEMY_BASELINE_RULES, trial);
      const now = apprenticeshipRun(ACADEMY_RULES, trial);
      const quota = (p: typeof base) => p.segments.reduce((sum, s) => sum + (s.config.requiredWords ?? 0), 0);
      expect(quota(now) / quota(base)).toBeCloseTo(ACADEMY_TUNING.encounter.quotaScale, 1);
      expect(now.segments.at(-1)!.config.survivalMs).toBe(Math.round(base.segments.at(-1)!.config.survivalMs! * ACADEMY_TUNING.encounter.bossScale));
    }
  });
});

describe('D-130 spell availability', () => {
  it('the Opening Trial stays spell-free, with the D-128 pace and no rhythm or spell rules', () => {
    for (const seg of openingRun(ACADEMY_RULES).segments) {
      expect(seg.config.availableSpells).toEqual([]);
      expect(seg.config.spellDropChance).toBe(0);
      expect(seg.config.academy ?? null).toBeNull();
      expect(seg.config.director?.rhythm).toBeUndefined();
      expect(seg.config.director?.pace).toEqual(ACADEMY_TUNING.pace);
    }
  });

  it('organic discovery is unchanged: the same spells, the same introduced spell, and no scrolls where there were none', () => {
    for (let trial = 1; trial <= 9; trial++)
      for (const level of [1, 2, 7, BOSS_LEVEL]) {
        const c = runSegmentConfig(ACADEMY_RULES, trial, level);
        const classic = trialLevel('normal', trial, level);
        expect(c.availableSpells).toEqual(learnedSpells(trial));
        expect(c.introducesSpell).toBe(TRIALS[trial - 1]!.spell);
        if (classic.spellDropChance === 0) expect(c.spellDropChance).toBe(0);
      }
  });

  it('Arcade, Arcane Trials, Practice and the classic references carry none of it', () => {
    const others: DifficultyConfig[] = [
      arcadeCurve(['slow', 'fire']).config(1), apprenticeshipEndless('hardcore', 9), arcaneTrialConfig(CROSSWIND),
      sandboxPracticeConfig(defaultSandboxSettings()), sandboxRunConfig('normal', 3), runSegmentConfig('normal', 5, 5), runSegmentConfig(ACADEMY_BASELINE_RULES, 5, 5),
      runSegmentConfig('hardcore', 5, 5),
    ];
    for (const c of others) {
      expect(c.academy ?? null).toBeNull();
      expect(c.director?.rhythm).toBeUndefined();
    }
  });

  it('spell scrolls are substantially more common, and most common just before a major peak (seeded simulation)', () => {
    for (const trial of [3, 7]) {
      // D-130's own claim, on its frozen profile (D-132 ties drops to the bank instead: tests/spell-loop.test.ts).
      const [b, a] = [ACADEMY_BASELINE_RULES, ACADEMY_D130_RULES].map((r) => [11, 22].map((seed) => casting(r, trial, seed)));
      const rate = (rs: RunReport[]) => mean(rs.map((r) => r.spellScrolls.length / (r.seconds / 60)));
      expect(rate(a!)).toBeGreaterThan(rate(b!) * 1.6);
      // The director reports surges ahead deterministically, without consuming draws.
      const spec = runSegmentConfig(ACADEMY_RULES, trial, 6).director!;
      const d = new DifficultyDirector(spec, 5, { 2: 10, 3: 10, 4: 10, 5: 10, 6: 10, 7: 10, 8: 10, 9: 10, 10: 10 });
      const ahead = Array.from({ length: 240 }, (_, s) => d.surgeAhead({ progress: 0.5, seconds: s }, ACADEMY_TUNING.drops.preSurgeSeconds));
      expect(ahead.filter(Boolean).length).toBeGreaterThan(10);
      expect(ahead).toEqual(Array.from({ length: 240 }, (_, s) => d.surgeAhead({ progress: 0.5, seconds: s }, ACADEMY_TUNING.drops.preSurgeSeconds)));
    }
  }, 120_000);
});

describe('D-130 independent charge limits', () => {
  const bankConfig = (academy: boolean): DifficultyConfig => {
    const base = runSegmentConfig(academy ? ACADEMY_RULES : ACADEMY_BASELINE_RULES, 2, 5);
    return { ...base, requiredWords: 400, availableSpells: ['slow'] as SpellId[], spellDropChance: 1 };
  };

  const B = ACADEMY_TUNING.spellBank;

  it('each learned spell holds up to its bank of charges, independently of the others', () => {
    const e = new GameEngine({ config: bankConfig(true), seed: 3, words: WORDS, experimentalScoring: true, initialSpells: { slow: 12, barrier: B, wind: B, fire: 2 } });
    expect(e.state.spells.slow).toBe(B);
    expect(e.state.spells.barrier).toBe(B);
    expect(e.state.spells.wind).toBe(B);
    expect(totalCharges(e.state.spells)).toBe(3 * B + 2);
    expect(e.spellBank).toBe(B);
    // The frozen D-130 profile still holds eight.
    expect(runSegmentConfig(ACADEMY_D130_RULES, 2, 5).academy?.spellBank).toBe(8);
  });

  it('a full spell fizzles its scroll for points, and slips never cost charges', () => {
    const e = new GameEngine({ config: bankConfig(true), seed: 4, words: WORDS, experimentalScoring: true, initialSpells: { barrier: B } });
    const results: boolean[] = [];
    e.events.on('spellCollected', ({ stored }) => results.push(stored));
    // Capture without casting until Slow is full and has fizzled a few times.
    for (let i = 0; i < 60 * 600 && results.filter((r) => !r).length < 3 && e.status === 'playing'; i++) {
      e.step();
      const s = e.state;
      const target = [...s.words].sort((a, b) => b.y - a.y)[0];
      if (!target || i % 3) continue;
      const ch = target.match[s.input.length];
      if (ch) e.typeChar(ch);
      if (s.input === target.match) e.submit();
    }
    expect(e.state.spells.slow).toBe(B);
    expect(e.state.spells.barrier).toBe(B);
    expect(results.slice(0, B).every(Boolean)).toBe(true);
    expect(results.filter((r) => !r).length).toBeGreaterThanOrEqual(3);
    // A wrong Enter (the old pool would trim here) keeps every charge.
    for (const ch of 'qzqz') e.typeChar(ch);
    e.submit();
    expect(e.state.spells.slow).toBe(B);
    expect(e.state.spells.barrier).toBe(B);
  });

  it('outside the Academy the shared pool still applies', () => {
    const e = new GameEngine({ config: bankConfig(false), seed: 3, words: WORDS, experimentalScoring: true, initialSpells: { slow: 6, barrier: 6 } });
    expect(totalCharges(e.state.spells)).toBeLessThanOrEqual(12);
    expect(e.spellBank).toBeNull();
    expect(e.poolLimit).toBe(SPELL_POOL_SIZE);
  });
});

describe('D-130 pressure rhythm', () => {
  const counts = { 2: 40, 3: 80, 4: 120, 5: 150, 6: 150, 7: 120, 8: 90, 9: 60, 10: 40, 11: 20, 12: 10 };
  const ctxs = (kind: 'run' | 'boss'): DirectorContext[] => Array.from({ length: 300 }, (_, i) => (kind === 'run'
    ? { progress: i / 300, seconds: i * 0.7, phase: 'master' as const }
    : { progress: i / 300, seconds: i * 0.25 }));

  it('word lengths never see the rhythm: pressure, mix, length window and expected length are identical', () => {
    for (const [trial, level] of [[1, 6], [5, 9], [9, BOSS_LEVEL]] as const) {
      const spec = runSegmentConfig(ACADEMY_RULES, trial, level).director!;
      const { rhythm: _r, ...plain } = spec;
      const [a, b] = [new DifficultyDirector(spec, 9, counts), new DifficultyDirector(plain, 9, counts)];
      for (const ctx of ctxs(level === BOSS_LEVEL ? 'boss' : 'run')) {
        const [x, y] = [a.envelope(ctx), b.envelope(ctx)];
        expect(x.pressure).toBe(y.pressure);
        expect(x.mix).toEqual(y.mix);
        expect(x.lengthWindow).toEqual(y.lengthWindow);
        expect(x.expectedLength).toBe(y.expectedLength);
      }
      // And the planned lengths are the same, spawn by spawn.
      const plans = (d: DifficultyDirector) => ctxs('run').slice(0, 120).map((c) => d.next(c).length);
      expect(plans(new DifficultyDirector(spec, 4, counts))).toEqual(plans(new DifficultyDirector(plain, 4, counts)));
    }
  });

  it('peaks are denser and faster, rests sparser and slower, than the shared events', () => {
    // Same event timeline on both sides (eventGap 1), so each moment compares like with like.
    const live = runSegmentConfig(ACADEMY_RULES, 6, 8).director!;
    const spec = { ...live, rhythm: { ...live.rhythm!, eventGap: 1 } };
    const { rhythm: _r, ...plain } = spec;
    const [a, b] = [new DifficultyDirector(spec, 21, counts), new DifficultyDirector(plain, 21, counts)];
    let peaks = 0;
    let rests = 0;
    for (const ctx of ctxs('run')) {
      const [x, y] = [a.envelope(ctx), b.envelope(ctx)];
      if (x.event === 'surge') {
        peaks++;
        expect(x.spawnScale).toBeLessThanOrEqual(y.spawnScale + 1e-9);
        expect(x.fallScale).toBeLessThan(1);
        expect(x.extraWords).toBeGreaterThanOrEqual(y.extraWords);
      }
      // The core of a rest (D-132's rests are shallower, so a short event overlapping its edge may net out).
      if (x.rest > 0.6) {
        rests++;
        expect(x.spawnScale).toBeGreaterThan(y.spawnScale);
        expect(x.fallScale).toBeGreaterThan(1);
      }
    }
    expect(peaks).toBeGreaterThan(10);
    expect(rests).toBeGreaterThan(10);
  });

  it('battlefield difficulty rises against the D-128 baseline, and word lengths stay put (seeded simulation)', () => {
    // D-130's claim on its frozen profile; D-132's rhythm is compared with D-130 in tests/spell-loop.test.ts.
    for (const trial of [2, 6]) {
      const [b, a] = [ACADEMY_BASELINE_RULES, ACADEMY_D130_RULES].map((r) => [11, 22].map((seed) => casting(r, trial, seed)));
      const spm = (rs: RunReport[]) => mean(rs.map((r) => r.spawns.length / (r.seconds / 60)));
      const fall = (rs: RunReport[]) => mean(rs.flatMap((r) => r.spawns.map((s) => s.fallSeconds)));
      const len = (rs: RunReport[]) => mean(rs.flatMap((r) => r.spawns.map((s) => s.length)));
      const short = (rs: RunReport[]) => mean(rs.flatMap((r) => r.spawns.map((s) => (s.length <= 3 ? 1 : 0))));
      // Arrivals per minute while the timeline shows `event` (half-second samples).
      const during = (rs: RunReport[], event: string) => mean(rs.map((r) => {
        const on = new Set(r.timeline.filter((x) => x.event === event).map((x) => Math.round(x.t * 2)));
        return r.spawns.filter((x) => on.has(Math.round(x.seconds * 2))).length / Math.max(1e-9, on.size / 120);
      }));
      // Pronounced peaks: busier surges, and a much bigger gap between a surge and the rest after it.
      expect(during(a!, 'surge')).toBeGreaterThan(during(b!, 'surge') * 1.08);
      expect(during(a!, 'surge') / during(a!, 'recovery')).toBeGreaterThan((during(b!, 'surge') / during(b!, 'recovery')) * 1.4);
      expect(fall(a!)).toBeLessThan(fall(b!));
      // The rests are real, but the average battlefield never gets lighter.
      expect(spm(a!)).toBeGreaterThan(spm(b!) * 0.95);
      expect(Math.abs(len(a!) - len(b!))).toBeLessThan(0.15);
      expect(Math.abs(short(a!) - short(b!))).toBeLessThan(0.04);
    }
  }, 120_000);
});

describe('D-130 bounded adaptation that respects spells', () => {
  it('the Academy still adapts both ways (Endless only up), within the same bounds', () => {
    expect(runSegmentConfig(ACADEMY_RULES, 4, 6).director?.adaptive).toBe('both');
    expect(apprenticeshipEndless(ACADEMY_RULES, 4).director?.adaptive).toBe('up');
    expect(runSegmentConfig(ACADEMY_RULES, 4, 6).director?.adaptiveBounds).toBeUndefined();
  });

  it('after a cast the controller adds no pressure for the Academy relief window', () => {
    const c = new PressureController('both', 'run', 0.5);
    c.noteRelief(600, ACADEMY_TUNING.adaptation.spellReliefSeconds);
    // An empty, easy field would normally raise the offset; inside the relief window it must not.
    for (let tick = 0; tick <= 600 + 60 * ACADEMY_TUNING.adaptation.spellReliefSeconds - 30; tick += 30)
      c.sample({ tick, correctChars: tick, errors: 0, missed: 0, words: [], time: { slowFactor: 1, slowStacks: 0, frozen: false } });
    expect(c.snapshot.offset).toBeLessThanOrEqual(0);
  });
});

describe('D-130 checkpoint restoration and encounter duration', () => {
  it('a checkpoint save resumes the bank, the rhythm and the field exactly', () => {
    const run = apprenticeshipRun(ACADEMY_RULES, 4);
    const opts: EngineOptions = { config: run.segments[0]!.config, run, seed: 31, words: WORDS, experimentalScoring: true, initialSpells: { slow: 4, barrier: 4, wind: 3, fire: 1 } };
    const live = new GameEngine(opts);
    let saved: { tick: number; commands: Command[]; state: string } | null = null;
    live.events.on('checkpoint', ({ segment }) => {
      if (segment === 5 && !saved) saved = { tick: live.state.tick, commands: live.commands.filter((c) => c.tick <= live.state.tick), state: JSON.stringify(live.state) };
    });
    drive(live, 60 * 60 * 4);
    expect(saved).not.toBeNull();
    expect(live.commands.some((c) => c.type === 'submit')).toBe(true);
    const resumed = GameEngine.replay(opts, saved!.commands, saved!.tick);
    expect(JSON.stringify(resumed.state)).toBe(saved!.state);
    expect(totalCharges(resumed.state.spells)).toBe(totalCharges(JSON.parse(saved!.state).spells));
    const full = GameEngine.replay(opts, live.commands, live.state.tick);
    expect(full.state).toEqual(live.state);
  });

  it('apprenticeships are clearly shorter than the D-128 baseline (seeded simulation)', () => {
    for (const trial of [1, 5, 9]) {
      const [b, a] = [ACADEMY_BASELINE_RULES, ACADEMY_RULES].map((r) => [11, 22].map((seed) => casting(r, trial, seed)));
      for (const r of [...a!, ...b!]) expect(r.status).toBe('won');
      const minutes = (rs: RunReport[]) => mean(rs.map((r) => r.seconds / 60));
      expect(minutes(a!)).toBeLessThan(minutes(b!) * 0.82);
      expect(minutes(a!)).toBeGreaterThan(minutes(b!) * 0.55);
    }
  }, 120_000);
});
