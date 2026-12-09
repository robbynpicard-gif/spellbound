import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import {
  ARCADE_D138_TUNING, ARCADE_TUNING, arcadeCurve, arcadeDropChance, arcadeLengthWeights, arcadeLevelFor, arcadePace, arcadeSpellWeights, arcadeThreshold,
} from '../src/difficulty/ArcadeCurve';
import { ACADEMY_RULES, apprenticeshipRun, SPELL_ORDER, TRIALS } from '../src/typel/apprenticeship';
import { ArcadeLevelTracker, levelCompleteTitle, type LevelSnapshot } from '../src/typel/arcadeLevelBreak';
import { CROSSWIND } from '../src/typel/arcaneTrials';
import { startingBank } from '../src/typel/progression';
import { REMARK_FIELD_RIGHT, REMARK_PAD, REMARK_TAIL, REMARK_WRAP, remarkAnchor } from '../src/typel/render/remark';
import { RUN_RULESET } from '../src/typel/runSave';

/** D-139 (owner requests) and D-140 (implementation). */
const app = readFileSync(new URL('../src/typel/app.ts', import.meta.url), 'utf8');
const scene = readFileSync(new URL('../src/typel/render/PlayScene.ts', import.meta.url), 'utf8');
const ALL = [...SPELL_ORDER];

describe('D-140 the Grand Wizard never speaks over the battlefield', () => {
  it('his bubble, tail included, sits right of the field, near the top-right plaque, inside the frame', () => {
    for (const w of [80, 160, REMARK_WRAP + REMARK_PAD]) {
      for (const h of [40, 80, 130]) {
        const at = remarkAnchor(w, h);
        expect(at.x - w / 2 - REMARK_TAIL).toBeGreaterThanOrEqual(REMARK_FIELD_RIGHT);
        expect(at.x + w / 2).toBeLessThanOrEqual(1920);
        expect(at.y - h / 2).toBeGreaterThanOrEqual(0);
        expect(at.y + h / 2).toBeLessThan(200); // the top of the right-hand column, by the TYPEL plaque
      }
    }
    expect(REMARK_WRAP).toBeGreaterThan(200);
  });
});

describe('D-140 Arcade: the same climb in fifty levels', () => {
  it('has exactly fifty levels: the same start, the same top, linear between, and the same score at each point', () => {
    expect(ARCADE_TUNING.maxLevel).toBe(50);
    // The battlefield: level 1 and level 50 are the hundred-level curve's level 1 and level 100, with a straight line between.
    const ends: [number, number][] = [[1, 1], [50, 100]];
    for (const [n, old] of ends) {
      expect(arcadePace(n)).toEqual(arcadePace(old, ARCADE_D138_TUNING));
      expect(arcadeLengthWeights(n)).toEqual(arcadeLengthWeights(old, ARCADE_D138_TUNING));
      expect(arcadeSpellWeights(n)).toEqual(arcadeSpellWeights(old, ARCADE_D138_TUNING));
      // D-148, D-154: spell scrolls are 10 % more common, twice (×1.21), than on the frozen D-138 profile.
      expect(arcadeDropChance(n)).toBeCloseTo(arcadeDropChance(old, ARCADE_D138_TUNING) * 1.1 * 1.1, 9);
    }
    for (let n = 2; n < 50; n++) {
      const k = (n - 1) / 49;
      const [a, z] = [arcadePace(1), arcadePace(50)];
      expect(arcadePace(n).demandWpm).toBeCloseTo(a.demandWpm + (z.demandWpm - a.demandWpm) * k, 9);
      expect(arcadePace(n).fallSeconds).toBeCloseTo(a.fallSeconds + (z.fallSeconds - a.fallSeconds) * k, 9);
      // Within 1 % of the old level 2n − 1 (the two curves sample the same line at slightly different points).
      expect(Math.abs(arcadePace(n).demandWpm / arcadePace(2 * n - 1, ARCADE_D138_TUNING).demandWpm - 1)).toBeLessThan(0.01);
    }
    // The score: reaching level n takes exactly what reaching the old level 2n − 1 took.
    for (let n = 1; n <= 51; n++) expect(arcadeThreshold(n)).toBe(arcadeThreshold(2 * n - 1, ARCADE_D138_TUNING));
    expect(arcadeThreshold(51)).toBe(1_737_500);
    expect(arcadeLevelFor(arcadeThreshold(51))).toBe(51);
    expect(arcadeLevelFor(arcadeThreshold(51) - 1)).toBe(50);
    expect(arcadeThreshold(2)).toBe(10_250);
    expect(arcadeThreshold(3) - arcadeThreshold(2)).toBe(11_250);
  });

  it('keeps the swells, the bank of 8 and all eight spells from level 1; records use a new table', () => {
    expect(ARCADE_TUNING.swells).toEqual(ARCADE_D138_TUNING.swells);
    expect(ARCADE_TUNING.variation).toEqual(ARCADE_D138_TUNING.variation);
    const c = arcadeCurve(ALL).config(1);
    expect(c.availableSpells).toEqual(ALL);
    expect(c.spellBank).toBe(8);
    expect(app).toMatch(/'arcade:casual:fifty-6'/);
    expect(app).toMatch(/The Fifty Levels/);
  });
});

describe('D-140 every run starts with an empty spell bank', () => {
  it('Academy apprenticeships (first attempt and replay) and Arcane Trials start with no charges', () => {
    for (const trial of TRIALS) {
      expect(startingBank(trial, ALL)).toEqual({});
      expect(startingBank(trial, [])).toEqual({});
    }
    expect(CROSSWIND.startingBank).toEqual({});
    // Arcade and the Opening Trial pass {} directly; only the Practice Sandbox has its own (settings-driven) charges.
    const sources = [...app.matchAll(/initialSpells: (.*),$/gm)].map((m) => m[1]!.trim());
    for (const src of sources) expect(['{}', 'startingBank(trial, run.spells)', '{ ...t.startingBank }', 'sandboxStartingBank(st)']).toContain(src);
    expect(RUN_RULESET).toBe('run-17');
  });

  it('an engine started the way the Academy starts holds no charges', () => {
    const run = apprenticeshipRun(ACADEMY_RULES, 3, 'learn', { spells: ['slow', 'barrier', 'wind'] });
    const e = new GameEngine({ config: run.segments[0]!.config, run, seed: 3, words: WORDS, experimentalScoring: true, initialSpells: startingBank(TRIALS[2]!, ['slow', 'barrier', 'wind']) });
    expect(Object.values(e.state.spells).every((n) => n === 0)).toBe(true);
  });
});

describe('D-140 Arcade level-complete box', () => {
  const snap = (o: Partial<LevelSnapshot>): LevelSnapshot => ({ tick: 0, score: 0, completed: 0, missed: 0, correctChars: 0, errors: 0, ...o });

  it('summarises one level: time, points, captures, breaches, accuracy, WPM, Combo, Rush, spells', () => {
    const t = new ArcadeLevelTracker(3, snap({ tick: 600, score: 20_000, completed: 40, missed: 1, correctChars: 300, errors: 10 }));
    t.capture(12, 1.5);
    t.capture(18, 2.25);
    t.cast();
    t.claim();
    t.claim();
    const s = t.summary(4, snap({ tick: 600 + 60 * 30, score: 32_500, completed: 70, missed: 3, correctChars: 450, errors: 15 }), 56_250, 50);
    expect(s).toMatchObject({ from: 3, to: 3, nextLevel: 4, maxLevel: 50, nextAt: 56_250, seconds: 30, points: 12_500, totalScore: 32_500, captured: 30, breaches: 2, bestCombo: 18, peakRush: 2.25, spellsCast: 1, scrollsClaimed: 2 });
    expect(s.accuracy).toBeCloseTo(150 / 155, 9);
    expect(s.wpm).toBeCloseTo(150 / 5 / 0.5, 9);
    expect(levelCompleteTitle(s)).toBe('Level 3 complete');
    // One big score can clear several levels at once.
    expect(levelCompleteTitle(t.summary(7, snap({ tick: 700 }), 0, 50))).toBe('Levels 3–6 complete');
    // A new level starts a fresh tally.
    t.begin(4, snap({ tick: 2400, score: 32_500 }));
    const fresh = t.summary(5, snap({ tick: 2460, score: 33_000 }), 0, 50);
    expect(fresh).toMatchObject({ from: 4, points: 500, bestCombo: 0, peakRush: 1, spellsCast: 0, scrollsClaimed: 0, accuracy: 1 });
  });

  it('matches what the engine reports across a real level', () => {
    const curve = arcadeCurve(ALL, { ...ARCADE_TUNING, firstStep: 400, stepIncrement: 0 });
    const e = new GameEngine({ config: curve.config(1), arcade: curve, words: WORDS, seed: 9, experimentalScoring: true });
    const at = (): LevelSnapshot => ({ tick: e.state.tick, score: e.state.score, completed: e.state.completed, missed: e.state.missed, correctChars: e.state.correctChars, errors: e.state.errors });
    const t = new ArcadeLevelTracker(1, at());
    let summary: ReturnType<ArcadeLevelTracker['summary']> | null = null;
    e.events.on('wordCompleted', ({ combo, volley }) => t.capture(combo, volley ?? 1));
    e.events.on('arcadeLevelChanged', ({ level, nextAt }) => (summary ??= t.summary(level, at(), nextAt, curve.maxLevel ?? null)));
    for (let i = 0; i < 60 * 120 && !summary && e.status === 'playing'; i++) {
      e.step();
      const w = e.state.words.filter((x) => !x.spell).sort((p, q) => q.y - p.y)[0];
      if (w && i % 20 === 0) {
        e.clearInput();
        for (const c of w.text) e.typeChar(c);
        e.submit();
      }
    }
    expect(summary).not.toBeNull();
    expect(summary!.from).toBe(1);
    expect(summary!.totalScore).toBe(e.state.score);
    expect(summary!.points).toBe(e.state.score);
    expect(summary!.captured).toBe(e.state.completed);
    expect(summary!.nextAt).toBe(curve.threshold(summary!.nextLevel + 1));
  });

  it('is wired for Casual Arcade only, pauses stepping at once, and gets the player ready before resuming', () => {
    // Only Casual (the curve) passes a level-complete handler; Ranked and the Academy do not.
    expect(app).toMatch(/\.\.\.\(curve \? \{ onLevelComplete:/);
    expect(app.match(/onLevelComplete/g)!.length).toBe(1);
    // The scene stops stepping mid-frame when a level ends, ignores typing while paused, and resumes after the get-ready moment.
    expect(scene).toMatch(/while \(this\.acc >= SIMULATION_STEP_MS && this\.engine\.status === 'playing' && !this\.paused\)/);
    expect(scene).toMatch(/if \(this\.paused \|\| this\.ended \|\| e\.ctrlKey/);
    expect(scene).toMatch(/this\.time\.delayedCall\(ARCADE_BREAK\.readyMs/);
  });
});
