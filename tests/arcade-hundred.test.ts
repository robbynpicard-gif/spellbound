import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import {
  ARCADE_D128_TUNING, ARCADE_D138_TUNING, arcadeCurve as curveOf, arcadeLengthWeights as lengthsOf, arcadeLevelConfig as levelConfigOf, arcadeLevelFor as levelOf,
  arcadePace as paceOf, arcadeSpellWeights as spellWeightsOf, arcadeThreshold as thresholdOf, arcadeVariation, shareAtMost, type ArcadeTuning,
} from '../src/difficulty/ArcadeCurve';

/**
 * D-140 condensed the live curve to fifty levels (tests/arcade-fifty.test.ts).
 * These D-135 tests keep checking the hundred-level structure on its frozen
 * profile, which the fifty-level curve maps onto (level n = level 2n − 1).
 */
const ARCADE_TUNING = ARCADE_D138_TUNING;
const arcadeCurve = (spells: readonly SpellId[], t: ArcadeTuning = ARCADE_TUNING) => curveOf(spells, t);
const arcadeLengthWeights = (l: number, t: ArcadeTuning = ARCADE_TUNING) => lengthsOf(l, t);
const arcadeLevelConfig = (l: number, spells: readonly SpellId[], t: ArcadeTuning = ARCADE_TUNING) => levelConfigOf(l, spells, t);
const arcadeLevelFor = (score: number, t: ArcadeTuning = ARCADE_TUNING) => levelOf(score, t);
const arcadePace = (l: number, t: ArcadeTuning = ARCADE_TUNING) => paceOf(l, t);
const arcadeSpellWeights = (l: number, t: ArcadeTuning = ARCADE_TUNING) => spellWeightsOf(l, t);
const arcadeThreshold = (l: number, t: ArcadeTuning = ARCADE_TUNING) => thresholdOf(l, t);
import type { SpellId } from '../src/gameplay/SpellManager';
import { apprenticeshipEndless, SPELL_ORDER } from '../src/typel/apprenticeship';
import { arcadeLine } from '../src/typel/arcadeHud';

/** D-133 (owner brief §2) and D-135 (implementation): Casual Arcade — The Hundred Levels. Every number is Experimental. */
const app = readFileSync(new URL('../src/typel/app.ts', import.meta.url), 'utf8');
const ALL = [...SPELL_ORDER];

/** Types the lowest non-spell scroll every `every` ticks: a steady, deterministic player. */
function play(e: GameEngine, ticks: number, every = 20): void {
  for (let i = 0; i < ticks && e.status === 'playing'; i++) {
    e.step();
    const w = e.state.words.filter((x) => !x.spell).sort((p, q) => q.y - p.y)[0];
    if (w && i % every === 0) {
      e.clearInput();
      for (const c of w.text) e.typeChar(c);
      e.submit();
    }
  }
}

describe('D-135 exactly one hundred levels on cumulative score', () => {
  it('level 1 clears at 5,000 and each level asks 250 more than the one before', () => {
    expect(ARCADE_TUNING.maxLevel).toBe(100);
    expect(arcadeThreshold(2)).toBe(5000);
    for (let l = 2; l <= 100; l++) expect(arcadeThreshold(l + 1) - arcadeThreshold(l)).toBe(5000 + 250 * (l - 1));
    expect(arcadeThreshold(101)).toBe(1_737_500);
  });

  it('cumulative score maps to levels, a big gain can cross several, and nothing lies past 100', () => {
    for (let l = 1; l <= 100; l++) {
      expect(arcadeLevelFor(arcadeThreshold(l))).toBe(l);
      if (l > 1) expect(arcadeLevelFor(arcadeThreshold(l) - 1)).toBe(l - 1);
    }
    expect(arcadeLevelFor(arcadeThreshold(12) + 1) - arcadeLevelFor(arcadeThreshold(9))).toBe(3);
    expect(arcadeLevelFor(arcadeThreshold(101))).toBe(101);
    expect(arcadeLevelFor(1e12)).toBe(101);
  });
});

describe('D-135 one linear baseline across all 100 levels', () => {
  it('every lever rises linearly from level 1 to level 100, within the readability floors', () => {
    const a = arcadePace(1);
    const z = arcadePace(100);
    const m = arcadePace(50);
    expect(m.demandWpm).toBeCloseTo(a.demandWpm + ((z.demandWpm - a.demandWpm) * 49) / 99, 6);
    expect(m.fallSeconds).toBeCloseTo(a.fallSeconds + ((z.fallSeconds - a.fallSeconds) * 49) / 99, 6);
    let prev = a;
    for (let l = 2; l <= 100; l++) {
      const p = arcadePace(l);
      expect(p.demandWpm).toBeGreaterThan(prev.demandWpm);
      expect(p.fallSeconds).toBeLessThan(prev.fallSeconds);
      expect(p.maxActive).toBeGreaterThanOrEqual(prev.maxActive);
      expect(p.spawnMs).toBeGreaterThanOrEqual(ARCADE_TUNING.spawnFloorMs);
      expect(p.fallSeconds).toBeGreaterThanOrEqual(ARCADE_TUNING.fallFloorSeconds);
      prev = p;
    }
  });

  it('early levels are mostly short words; short words keep a meaningful share at level 100 (D-123)', () => {
    expect(shareAtMost(arcadeLengthWeights(1), 3)).toBeGreaterThan(0.7);
    expect(shareAtMost(arcadeLengthWeights(100), 3)).toBeGreaterThanOrEqual(0.2);
    for (let l = 2; l <= 100; l++) expect(shareAtMost(arcadeLengthWeights(l), 3)).toBeLessThanOrEqual(shareAtMost(arcadeLengthWeights(l - 1), 3) + 1e-9);
  });

  it('has no adaptation: no Director, and every player meets the same levels', () => {
    for (const l of [1, 37, 100]) {
      const c = arcadeLevelConfig(l, ALL);
      expect(c.director ?? null).toBeNull();
      expect(c.academy ?? null).toBeNull();
      expect(c).toEqual(arcadeLevelConfig(l, ALL));
    }
  });
});

describe('D-135 spells', () => {
  const share = (w: Record<SpellId, number>, id: SpellId) => w[id] / Object.values(w).reduce((a, b) => a + b, 0);

  it('all eight spells can drop from level 1, whatever the Academy progress', () => {
    expect(app).toMatch(/const spells = \[\.\.\.SPELL_ORDER\];/);
    const c = arcadeCurve(ALL).config(1);
    expect(c.availableSpells).toEqual(ALL);
    expect(c.spellDropChance).toBe(ARCADE_TUNING.spells!.dropChance);
  });

  it('matches the owner table at levels 1 and 100, interpolates linearly, and never drops a spell to zero', () => {
    const t = ARCADE_TUNING.spells!;
    const sum = (r: Record<SpellId, number>) => Object.values(r).reduce((a, b) => a + b, 0);
    for (const id of ALL) {
      expect(share(arcadeSpellWeights(1)!, id)).toBeCloseTo(t.start[id] / sum(t.start), 3);
      expect(share(arcadeSpellWeights(100)!, id)).toBeCloseTo(t.end[id] / sum(t.end), 3);
    }
    for (let l = 1; l <= 100; l++) for (const id of ALL) expect(arcadeSpellWeights(l)![id]).toBeGreaterThan(0);
    // Linear: level 50 sits on the straight line between the two tables.
    const k = 49 / 99;
    for (const id of ALL) expect(arcadeSpellWeights(50)![id]).toBeCloseTo((t.start[id] + (t.end[id] - t.start[id]) * k) / 100, 3);
    // The mix shifts toward later spells.
    expect(share(arcadeSpellWeights(100)!, 'harvest')).toBeGreaterThan(share(arcadeSpellWeights(1)!, 'harvest'));
    expect(share(arcadeSpellWeights(100)!, 'slow')).toBeLessThan(share(arcadeSpellWeights(1)!, 'slow'));
  });

  it('the engine draws scrolls from the level mix (seeded)', () => {
    const tuning: ArcadeTuning = { ...ARCADE_TUNING, spells: { ...ARCADE_TUNING.spells!, dropChance: 1 } };
    const curve = arcadeCurve(ALL, tuning);
    const e = new GameEngine({ config: { ...curve.config(1), instabilityPerMiss: 0 }, arcade: curve, words: WORDS, seed: 5, experimentalScoring: true });
    const seen: SpellId[] = [];
    e.events.on('wordSpawned', ({ word }) => word.spell && seen.push(word.spell));
    for (let i = 0; i < 60 * 600 && e.status === 'playing'; i++) e.step();
    expect(seen.length).toBeGreaterThan(80);
    const frac = (id: SpellId) => seen.filter((s) => s === id).length / seen.length;
    expect(frac('slow')).toBeGreaterThan(0.2);
    expect(frac('harvest')).toBeLessThan(0.08);
    for (const id of ALL) expect(seen).toContain(id);
  }, 60_000);
});

describe('D-135 organic variation within each level', () => {
  it('is bounded, seeded and averages out', () => {
    const v = ARCADE_TUNING.variation!;
    const xs = Array.from({ length: 2000 }, (_, i) => arcadeVariation(i * 0.25, 42));
    for (const x of xs) {
      expect(Math.abs(x.spawn - 1)).toBeLessThanOrEqual(v.spawn + 1e-9);
      expect(Math.abs(x.fall - 1)).toBeLessThanOrEqual(v.fall + 1e-9);
    }
    const mean = (k: 'spawn' | 'fall') => xs.reduce((a, x) => a + x[k], 0) / xs.length;
    expect(Math.abs(mean('spawn') - 1)).toBeLessThan(0.03);
    expect(Math.abs(mean('fall') - 1)).toBeLessThan(0.03);
    expect(Math.max(...xs.map((x) => x.spawn)) - Math.min(...xs.map((x) => x.spawn))).toBeGreaterThan(v.spawn);
    expect(arcadeVariation(17.5, 42)).toEqual(arcadeVariation(17.5, 42));
    expect(arcadeVariation(17.5, 42)).not.toEqual(arcadeVariation(17.5, 43));
  });

  it('the D-128 profile stays steady (comparison only)', () => {
    expect(arcadeVariation(10, 1, ARCADE_D128_TUNING)).toEqual({ spawn: 1, fall: 1 });
    expect(arcadeSpellWeights(1, ARCADE_D128_TUNING)).toBeNull();
  });
});

describe('D-135 the battlefield is continuous across levels, and level 100 ends in victory', () => {
  const small: ArcadeTuning = { ...ARCADE_TUNING, firstStep: 60, stepIncrement: 20, maxLevel: 6 };

  it('a level-up changes nothing on the field: scrolls, speeds, Ward, charges, Combo and Rush carry on', () => {
    const curve = arcadeCurve(ALL, small);
    const e = new GameEngine({ config: curve.config(1), arcade: curve, words: WORDS, seed: 9, experimentalScoring: true });
    let checked = 0;
    let before: { words: string; ward: number; spells: string; combo: number; rush: number } | null = null;
    const snap = () => ({ words: JSON.stringify(e.state.words.map((w) => [w.id, w.speed, w.text])), ward: e.state.instability, spells: JSON.stringify(e.state.spells), combo: e.state.combo, rush: e.volleyMultiplier });
    e.events.on('scoreChanged', () => (before = snap()));
    e.events.on('arcadeLevelChanged', () => {
      // The level changes at the start of the next tick, before anything moves or spawns.
      const now = snap();
      if (before) {
        const ids = (s: string) => (JSON.parse(s) as [number, number, string][]).map((x) => x.slice(0, 2).join(':'));
        for (const id of ids(now.words)) expect(ids(before.words)).toContain(id);
        expect(now.spells).toBe(before.spells);
        expect(now.combo).toBe(before.combo);
        checked++;
      }
    });
    play(e, 60 * 120);
    expect(checked).toBeGreaterThan(1);
  }, 60_000);

  it('clearing the last level wins the run, deterministically', () => {
    const run = () => {
      const curve = arcadeCurve(ALL, small);
      const e = new GameEngine({ config: curve.config(1), arcade: curve, words: WORDS, seed: 3, experimentalScoring: true });
      const cleared: number[] = [];
      e.events.on('arcadeCleared', ({ level }) => cleared.push(level));
      play(e, 60 * 600);
      return { status: e.status, cleared, level: e.arcadeLevel!.level, score: e.state.score, tick: e.state.tick };
    };
    const a = run();
    expect(a.status).toBe('won');
    expect(a.cleared).toEqual([6]);
    expect(a.level).toBe(6);
    expect(a.score).toBeGreaterThanOrEqual(arcadeThreshold(7, small));
    expect(run()).toEqual(a);
  }, 60_000);

  it('the HUD shows the level, the next requirement and progress toward it', () => {
    expect(arcadeLine({ level: 12, previousAt: 80_000, nextAt: 90_000, maxLevel: 100 }, 86_100)).toBe('Level 12 of 100 · 61% to 90,000');
    expect(arcadeLine({ level: 100, previousAt: 1_707_750, nextAt: 1_737_500, maxLevel: 100 }, 1_707_750)).toBe('Level 100 of 100 · 0% to victory at 1,737,500');
  });
});

describe('D-135 records and other modes', () => {
  it('records use a new table; Ranked keeps its prototype profile', () => {
    expect(app).toMatch(/'arcade:casual:fifty-6'/);
    expect(app).toMatch(/apprenticeshipEndless\('hardcore', 9, spells\)/);
    expect(app).toMatch(/'arcade:ranked:prototype-3'/); // D-160 then D-162: new tables as varieties changed
  });
});

describe('D-136: Arcade holds up to 8 charges per spell', () => {
  const all = [...SPELL_ORDER] as SpellId[];

  it('every level carries an 8-per-spell bank; the frozen D-128 profile and Ranked keep the shared pool', () => {
    const curve = arcadeCurve(all);
    for (const level of [1, 2, 37, 99, 100]) expect(curve.config(level).spellBank).toBe(8);
    expect(arcadeLevelConfig(5, all, ARCADE_D128_TUNING).spellBank ?? null).toBeNull();
    expect(apprenticeshipEndless('hardcore', 9, all).spellBank ?? null).toBeNull();
  });

  it('fills each spell to 8 independently, fizzles the ninth, and never trims on a slip', () => {
    const curve = arcadeCurve(all);
    const config = { ...curve.config(1), instabilityPerMiss: 0, availableSpells: ['slow', 'barrier'] as SpellId[], spellDropChance: 1, spellDropWeights: { slow: 1, barrier: 1 } };
    const e = new GameEngine({ config, arcade: curve, words: WORDS, seed: 7, experimentalScoring: true });
    expect(e.spellBank).toBe(8);
    let fizzles = 0;
    e.events.on('spellCollected', ({ stored }) => { if (!stored) fizzles++; });
    for (let i = 0; i < 60 * 900 && (fizzles < 4 || e.state.spells.slow < 8 || e.state.spells.barrier < 8) && e.status === 'playing'; i++) {
      e.step();
      if (i % 3) continue;
      const s = e.state;
      const t = [...s.words].sort((a, b) => b.y - a.y)[0];
      if (!t) continue;
      const ch = t.match[s.input.length];
      if (ch) e.typeChar(ch);
      if (s.input === t.match) e.submit();
    }
    expect(e.state.spells.slow).toBe(8);
    expect(e.state.spells.barrier).toBe(8);
    expect(fizzles).toBeGreaterThanOrEqual(4);
    for (const ch of 'qzqz') e.typeChar(ch);
    e.submit();
    expect(e.state.spells.slow + e.state.spells.barrier).toBe(16);
  });
});
