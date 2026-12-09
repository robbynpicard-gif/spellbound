import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import { ACADEMY_D136_TUNING, ACADEMY_TUNING, academyExamProfile } from '../src/difficulty/AcademyTuning';
import { ARCADE_D138_TUNING, ARCADE_TUNING, arcadeCurve } from '../src/difficulty/ArcadeCurve';
import { CAST_WORD_LIST } from '../src/gameplay/SpellManager';
import { ACADEMY_RULES, apprenticeshipEndless, apprenticeshipRun, BOSS_LEVEL, learnedSpells, openingRun, runSegmentConfig, SPELL_ORDER, type StartPhase } from '../src/typel/apprenticeship';
import { arcaneTrialConfig, CROSSWIND } from '../src/typel/arcaneTrials';
import { RUN_RULESET } from '../src/typel/runSave';

/** D-147 (owner request) and D-148 (implementation): +10 % spell scrolls; a spell scroll in every Academy stage's first 7.
 * D-153/D-154: +10 % again, so 1.1 × 1.1 = 1.21 × the D-136/D-138 values. */
const BUFF = 1.1 * 1.1;

describe('D-148/D-154 spell scrolls are 10 % more common, twice', () => {
  it('in the Academy: the base, the pre-surge rise and the early-apprenticeship chance', () => {
    expect(ACADEMY_TUNING.drops.chance).toBeCloseTo(ACADEMY_D136_TUNING.drops.chance * BUFF, 9);
    expect(ACADEMY_TUNING.drops.preSurgeChance).toBeCloseTo(ACADEMY_D136_TUNING.drops.preSurgeChance * BUFF, 9);
    expect(ACADEMY_TUNING.early!.dropChance).toBeCloseTo(0.08 * BUFF, 9);
    for (const exam of [1, 3, 6, 9]) expect(runSegmentConfig(ACADEMY_RULES, exam, 6).spellDropChance).toBeCloseTo(academyExamProfile(ACADEMY_TUNING, exam).dropChance, 9);
    expect(runSegmentConfig(ACADEMY_RULES, 9, 6).spellDropChance).toBeCloseTo(0.2662, 9);
  });

  it('in Casual Arcade at every level; Ranked and the Arcane Trial are unchanged', () => {
    expect(ARCADE_TUNING.spells!.dropChance).toBeCloseTo(ARCADE_D138_TUNING.spells!.dropChance * BUFF, 9);
    expect(ARCADE_TUNING.spells!.dropChanceEnd!).toBeCloseTo(ARCADE_D138_TUNING.spells!.dropChanceEnd! * BUFF, 9);
    const curve = arcadeCurve([...SPELL_ORDER]);
    expect(curve.config(1).spellDropChance).toBeCloseTo(0.1936, 9);
    expect(curve.config(50).spellDropChance).toBeCloseTo(0.0484, 9);
    expect(apprenticeshipEndless('hardcore', 9).spellDropChance).toBe(0.144);
    expect(arcaneTrialConfig(CROSSWIND).academy ?? null).toBeNull();
    expect(RUN_RULESET).toBe('run-17'); // D-152, D-154, D-160, D-162, then D-164 moved it on from run-12
  });
});

describe('D-148 every Academy stage brings a spell scroll within its first 7 scrolls', () => {
  it('is a rule of apprenticeship stages only: not Endless, the Opening Trial, Arcade or the Arcane Trial', () => {
    for (const exam of [1, 5, 9]) {
      for (const level of [1, 7, BOSS_LEVEL]) expect(runSegmentConfig(ACADEMY_RULES, exam, level).academy?.guaranteeWithin).toBe(7);
      expect(apprenticeshipEndless(ACADEMY_RULES, exam).academy?.guaranteeWithin).toBeUndefined();
    }
    for (const seg of openingRun(ACADEMY_RULES).segments) expect(seg.config.academy ?? null).toBeNull();
    expect(arcadeCurve([...SPELL_ORDER]).config(1).academy ?? null).toBeNull();
  });

  /** Plays a run with a steady bot; returns the spell flags of the scrolls spawned in each stage, in order. */
  function stages(exam: number, start: StartPhase, seed: number, maxSeconds: number): Record<string, boolean[]> {
    const spells = learnedSpells(exam);
    const run = apprenticeshipRun(ACADEMY_RULES, exam, start, { spells });
    const e = new GameEngine({ config: run.segments[0]!.config, run, seed, words: WORDS, experimentalScoring: true, initialSpells: {} });
    let phase: string = run.segments[0]!.phase;
    const seen: Record<string, boolean[]> = { [phase]: [] };
    e.events.on('checkpoint', ({ phase: p }) => {
      if (p !== phase) seen[(phase = p)] = [];
    });
    e.events.on('wordSpawned', ({ word }) => seen[phase]!.push(!!word.spell));
    for (let i = 0; i < 60 * maxSeconds && e.status === 'playing'; i++) {
      e.step();
      if (i % 3) continue;
      const s = e.state;
      const t = [...s.words].sort((a, b) => b.y - a.y || a.id - b.id)[0];
      if (!t) continue;
      if (s.input && !t.match.startsWith(s.input)) {
        e.backspace();
        continue;
      }
      const ch = t.match[s.input.length];
      if (ch) e.typeChar(ch);
      if (s.input === t.match) e.submit();
    }
    return seen;
  }

  it('in Learn, Master and the Boss Examination, for every apprenticeship and several seeds (Exam 1 included)', () => {
    let checked = 0;
    for (const exam of [1, 2, 4, 7, 9])
      for (const seed of [3, 17, 29]) {
        for (const start of ['learn', 'master', 'boss'] as const) {
          const first = stages(exam, start, seed, 25)[start]!;
          expect(first.length).toBeGreaterThanOrEqual(7);
          expect(first.slice(0, 7).some(Boolean)).toBe(true);
          checked++;
        }
      }
    expect(checked).toBe(45);
  }, 120_000);

  it('the count restarts at each new stage of one continuous run (Learn → Master → Boss)', () => {
    const seen = stages(1, 'learn', 5, 600);
    expect(Object.keys(seen)).toEqual(expect.arrayContaining(['learn', 'master', 'boss']));
    for (const p of ['learn', 'master', 'boss']) expect(seen[p]!.slice(0, 7).some(Boolean)).toBe(true);
  }, 120_000);

  it('is deterministic: the same seed and keystrokes give the same scrolls (replays and saved runs line up)', () => {
    const a = stages(2, 'learn', 11, 30);
    const b = stages(2, 'learn', 11, 30);
    expect(a).toEqual(b);
    expect(CAST_WORD_LIST).toContain('block');
  });
});
