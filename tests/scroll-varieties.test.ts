import { describe, expect, it } from 'vitest';
import { FIELD } from '../src/core/GameConfig';
import { GameEngine, type EngineOptions } from '../src/core/GameEngine';
import type { DifficultyConfig } from '../src/difficulty/DifficultyConfig';
import { validateLevels } from '../src/difficulty/DifficultyConfig';
import { arcadeCurve } from '../src/difficulty/ArcadeCurve';
import { precisionComboMultiplier } from '../src/gameplay/PrecisionComboPrototype';
import { MODE_VARIETY_SHARE, pickScrollVariety, SCROLL_VARIETIES, scrollVarietyProblems, varietyChancesFromSpellRate } from '../src/gameplay/ScrollVariety';
import { arcaneTrialConfig, CROSSWIND } from '../src/typel/arcaneTrials';
import { CAST_WORDS } from '../src/gameplay/SpellManager';
import { arcaneScore } from '../src/gameplay/WardScar';
import type { WordState } from '../src/gameplay/Word';
import { ACADEMY_RULES, apprenticeshipEndless, openingRun, runSegmentConfig, SPELL_ORDER } from '../src/typel/apprenticeship';
import { cleanSandboxSettings, cleanVarieties, defaultSandboxSettings, sandboxPracticeConfig } from '../src/typel/practice';

/**
 * D-156 (owner brief) / D-157 (implementation): Armored and Double-Point scrolls.
 * Armored: two correct submissions, 75 % of the base each. Double-Point: one, 200 %.
 */
const WORDS = ['ember', 'frost', 'wand', 'rune', 'owl', 'gale', 'quill', 'mist', 'labyrinth', 'phantasmal', 'yew', 'orb', 'elk', 'lantern'];
const CONFIG: DifficultyConfig = {
  speedVariance: 0, speedRamp: 0, level: 0, name: 'Varieties', requiredWords: null, initialFallSpeed: 30, spawnInterval: 300,
  maxActiveWords: 6, minWordLength: 3, maxWordLength: 10, modifierProbabilities: {}, instabilityPerMiss: 10,
  errorAcceleration: 0, availableSpells: [], spellDropChance: 0,
};
const mk = (cfg: Partial<DifficultyConfig> = {}, extra: Partial<EngineOptions> = {}) =>
  new GameEngine({ config: { ...CONFIG, ...cfg }, seed: 11, words: WORDS, experimentalScoring: true, ...extra });
const fill = (e: GameEngine, n: number) => {
  for (let i = 0; i < 20_000 && e.state.words.length < n; i++) e.step();
  expect(e.state.words.length).toBeGreaterThanOrEqual(n);
};
const lowest = (e: GameEngine) => [...e.state.words].sort((a, b) => b.y - a.y)[0]!;
const submit = (e: GameEngine, w: WordState) => { for (const c of w.match) e.typeChar(c); e.submit(); };
const cast = (e: GameEngine, spell: keyof typeof CAST_WORDS) => { e.clearInput(); for (const c of CAST_WORDS[spell]) e.typeChar(c); e.submit(); };
const ARMORED = { scrollVarieties: { armored: 1 } };
const DOUBLE = { scrollVarieties: { double: 1 } };
const base = (w: WordState) => (w.originalLength ?? w.text.length) * 10;

describe('D-157 the variety model', () => {
  it('holds the owner-approved values: Armored 2 × 75 %, Double-Point 1 × 200 %', () => {
    expect(SCROLL_VARIETIES.armored).toMatchObject({ submissions: 2, baseShare: 0.75 });
    expect(SCROLL_VARIETIES.double).toMatchObject({ submissions: 1, baseShare: 2 });
  });

  it('one draw picks at most one variety; chances are validated', () => {
    expect(pickScrollVariety({ armored: 0.3, double: 0.2 }, 0.1)).toBe('armored');
    expect(pickScrollVariety({ armored: 0.3, double: 0.2 }, 0.4)).toBe('double');
    expect(pickScrollVariety({ armored: 0.3, double: 0.2 }, 0.6)).toBeNull();
    expect(pickScrollVariety({ double: 0.5 }, 0.1)).toBe('double');
    expect(scrollVarietyProblems({ armored: 0.6, double: 0.6 })).not.toEqual([]);
    expect(scrollVarietyProblems({ golden: 0.1 })).not.toEqual([]);
    expect(() => validateLevels([{ ...CONFIG, scrollVarieties: { armored: 2 } }])).toThrow(/scrollVarieties/);
    expect(scrollVarietyProblems({ armored: 0.2, double: 0.1 })).toEqual([]);
  });
});

describe('D-157 spawning', () => {
  it('varieties appear only on scrolls without a spell', () => {
    const e = mk({ ...ARMORED, availableSpells: ['slow'], spellDropChance: 0.5 });
    fill(e, 6);
    const spelled = e.state.words.filter((w) => w.spell);
    const plain = e.state.words.filter((w) => !w.spell);
    expect(spelled.length).toBeGreaterThan(0);
    expect(plain.length).toBeGreaterThan(0);
    for (const w of spelled) expect(w.variety).toBeUndefined();
    for (const w of plain) expect(w).toMatchObject({ variety: 'armored', armor: 1 });
  });

  it('each variety has its own chance, and 0 isolates the other', () => {
    const count = (cfg: Partial<DifficultyConfig>) => {
      const e = mk({ ...cfg, maxActiveWords: 1, initialFallSpeed: 900 });
      const seen = { armored: 0, double: 0, plain: 0 };
      e.events.on('wordSpawned', ({ word }) => void seen[word.variety ?? 'plain']++);
      for (let i = 0; i < 60 * 120; i++) e.step();
      return seen;
    };
    const only = count({ scrollVarieties: { armored: 0.5, double: 0 } });
    expect(only.double).toBe(0);
    expect(only.armored).toBeGreaterThan(0);
    expect(only.plain).toBeGreaterThan(0);
    const both = count({ scrollVarieties: { armored: 0.3, double: 0.3 } });
    expect(both.armored).toBeGreaterThan(0);
    expect(both.double).toBeGreaterThan(0);
  });

  it('turning varieties on changes nothing else: same words, lanes, speeds and spells (own random stream)', () => {
    const sky = (cfg: Partial<DifficultyConfig>) => {
      const e = mk({ ...cfg, availableSpells: ['slow', 'fire'], spellDropChance: 0.3 });
      const out: string[] = [];
      e.events.on('wordSpawned', ({ word }) => void out.push(`${word.match}@${word.x}/${word.speed}/${word.spell}`));
      for (let i = 0; i < 60 * 30; i++) e.step();
      return out;
    };
    expect(sky({ scrollVarieties: { armored: 0.4, double: 0.4 } })).toEqual(sky({}));
  });

  it('D-162: Armored at 16 % and Double-Point at 8 % of the spell-scroll rate in the Academy, Endless and both Arcades; not in the Opening or Arcane Trials', () => {
    // D-161: 20 % and 10 % of D-159's 80 %
    expect(MODE_VARIETY_SHARE.armored).toBeCloseTo(0.16, 12);
    expect(MODE_VARIETY_SHARE.double).toBeCloseTo(0.08, 12);
    expect(runSegmentConfig(ACADEMY_RULES, 3, 6).scrollVarietyRate).toEqual(MODE_VARIETY_SHARE);
    expect(arcadeCurve([...SPELL_ORDER]).config(10).scrollVarietyRate).toEqual(MODE_VARIETY_SHARE);
    expect(apprenticeshipEndless('hardcore', 9).scrollVarietyRate).toEqual(MODE_VARIETY_SHARE);
    expect(apprenticeshipEndless(ACADEMY_RULES, 4).scrollVarietyRate).toEqual(MODE_VARIETY_SHARE);
    // the spell-free Opening has no spell scrolls, so a share of nothing
    expect(openingRun(ACADEMY_RULES).segments.every((s) => s.config.spellDropChance === 0)).toBe(true);
    expect(arcaneTrialConfig(CROSSWIND).scrollVarietyRate).toBeNull();
    // the Sandbox keeps explicit sliders, starting from its own spell rate (14.4 %): Armored 3 %, Double-Point 1 %
    expect(defaultSandboxSettings().varieties).toEqual({ armored: 3, double: 1 });
    expect(sandboxPracticeConfig(defaultSandboxSettings()).scrollVarieties).toEqual({ armored: 0.03, double: 0.01 });
  });

  it('D-160: the chance per spell-less scroll is 0.8 p / (1 − p), capped so the two never exceed every spell-less scroll', () => {
    const c = varietyChancesFromSpellRate(0.2662, 0.8)!;
    expect(c.armored).toBeCloseTo((0.8 * 0.2662) / (1 - 0.2662), 12);
    expect(c.double).toBe(c.armored);
    // share of all scrolls = (1 − p) × chance = 0.8 p
    expect((1 - 0.2662) * c.armored!).toBeCloseTo(0.8 * 0.2662, 12);
    expect(varietyChancesFromSpellRate(0.45, 0.8)).toEqual({ armored: 0.5, double: 0.5 });
    expect(varietyChancesFromSpellRate(0, 0.8)).toBeNull();
    expect(varietyChancesFromSpellRate(1, 0.8)).toBeNull();
    // D-162: one share per variety
    const d = varietyChancesFromSpellRate(0.2662, MODE_VARIETY_SHARE)!;
    expect((1 - 0.2662) * d.armored!).toBeCloseTo(0.16 * 0.2662, 12);
    expect((1 - 0.2662) * d.double!).toBeCloseTo(0.08 * 0.2662, 12);
    expect(varietyChancesFromSpellRate(0.3, { armored: 0.2 })).toEqual({ armored: (0.2 * 0.3) / 0.7, double: 0 });
    expect(varietyChancesFromSpellRate(0.3, { armored: 0, double: 0 })).toBeNull();
    expect(() => validateLevels([{ ...CONFIG, scrollVarietyRate: { armored: 2 } }])).toThrow(/scrollVarietyRate/);
  });

  it('D-162: in play Armored turns up about 16 % and Double-Point about 8 % as often as spell scrolls', () => {
    const e = mk({ scrollVarietyRate: MODE_VARIETY_SHARE, availableSpells: ['slow', 'fire'], spellDropChance: 0.25, maxActiveWords: 1, initialFallSpeed: 20 });
    const seen = { spell: 0, armored: 0, double: 0, all: 0 };
    e.events.on('wordSpawned', ({ word }) => {
      seen.all++;
      if (word.spell) seen.spell++;
      else if (word.variety) seen[word.variety]++;
    });
    // capture every scroll as it lands on the field (armored ones twice), so the run never ends
    for (let i = 0; i < 60 * 60 * 20; i++) {
      e.step();
      const w = e.state.words[0];
      if (w) submit(e, w);
    }
    expect(seen.all).toBeGreaterThan(2000);
    expect(seen.spell).toBeGreaterThan(600);
    expect(seen.armored / seen.spell).toBeGreaterThan(0.12);
    expect(seen.armored / seen.spell).toBeLessThan(0.2);
    expect(seen.double / seen.spell).toBeGreaterThan(0.05);
    expect(seen.double / seen.spell).toBeLessThan(0.11);
  });
});

describe('D-157 Armored scroll', () => {
  it('the first correct submission breaks the armor: 75 % of the base, the scroll keeps falling where it was', () => {
    const e = mk(ARMORED);
    fill(e, 2);
    const w = lowest(e);
    const { y, speed } = w;
    const broke: { points: number; base: number }[] = [];
    e.events.on('armorBroken', (ev) => void broke.push(ev));
    submit(e, w);
    expect(e.state.words).toContain(w);
    expect(w.armor).toBe(0);
    expect(w.y).toBe(y);
    expect(w.speed).toBe(speed);
    expect(e.state.completed).toBe(0);
    expect(e.state.armorBroken).toBe(1);
    expect(e.state.combo).toBe(1);
    expect(broke).toHaveLength(1);
    expect(broke[0]!.base).toBe(base(w) * 0.75);
    expect(broke[0]!.points).toBe(arcaneScore(base(w) * 0.75, precisionComboMultiplier(1), 1, 1));
    expect(e.state.input).toBe('');
    expect(e.state.targetId).toBeNull();
  });

  it('the second captures it for another 75 % (150 % in all), each scored at the multipliers of its moment', () => {
    const e = mk(ARMORED);
    fill(e, 2);
    const w = lowest(e);
    const paid: { base: number; points: number; volley: number; combo: number }[] = [];
    e.events.on('armorBroken', (ev) => void paid.push(ev));
    e.events.on('wordCompleted', (ev) => void paid.push({ base: ev.base!, points: ev.points, volley: ev.volley!, combo: ev.combo }));
    const before = e.state.score;
    submit(e, w);
    submit(e, w);
    expect(e.state.words).not.toContain(w);
    expect(e.state.completed).toBe(1);
    expect(e.state.combo).toBe(2);
    expect(paid.map((p) => p.base)).toEqual([base(w) * 0.75, base(w) * 0.75]);
    for (const p of paid) expect(p.points).toBe(arcaneScore(p.base, precisionComboMultiplier(p.combo), p.volley, 1));
    // both timely, perfect submissions count for Arcane Rush: the second one starts it (×1.2)
    expect(paid[1]!.volley).toBe(1.2);
    expect(e.state.score - before).toBeGreaterThanOrEqual(paid[0]!.points + paid[1]!.points);
  });

  it('typing it back after the break targets the same scroll; each submission is judged on its own', () => {
    const e = mk(ARMORED);
    fill(e, 2);
    const w = lowest(e);
    e.typeChar(w.match[0]!); e.typeChar('z'); e.backspace();
    for (const c of w.match.slice(1)) e.typeChar(c);
    e.submit();
    expect(w.armor).toBe(0);
    e.typeChar(w.match[0]!);
    expect(e.state.targetId).toBe(w.id);
    const perfect: boolean[] = [];
    e.events.on('wordCompleted', (ev) => void perfect.push(ev.perfect === true));
    for (const c of w.match.slice(1)) e.typeChar(c);
    e.submit();
    expect(perfect).toEqual([true]);
  });

  it('a wrong submission costs Combo as usual and leaves the armor', () => {
    const e = mk(ARMORED, { initialCombo: 9 });
    fill(e, 2);
    const w = lowest(e);
    for (const c of w.match.slice(0, 2)) e.typeChar(c);
    e.submit();
    expect(e.state.combo).toBe(0);
    expect(w.armor).toBe(1);
  });

  it('missed, intact or broken, it has the normal missed-scroll consequences', () => {
    for (const breakFirst of [false, true]) {
      const e = mk({ ...ARMORED, maxActiveWords: 1 }, { initialCombo: 5 });
      fill(e, 1);
      const w = e.state.words[0]!;
      if (breakFirst) submit(e, w);
      const ward = e.wardInfo;
      for (let i = 0; i < 60 * 30 && e.state.words.includes(w); i++) e.step();
      expect(e.state.missed).toBe(1);
      expect(e.state.combo).toBe(0);
      expect(e.wardInfo).not.toEqual(ward);
    }
  });
});

describe('D-157 Double-Point scroll', () => {
  it('one submission, 200 % of the base, multipliers as normal; falls like any scroll', () => {
    const plain = mk({}, { initialCombo: 14 });
    const gold = mk(DOUBLE, { initialCombo: 14 });
    fill(plain, 2); fill(gold, 2);
    const a = lowest(plain);
    const b = lowest(gold);
    expect(b.variety).toBe('double');
    expect(b.match).toBe(a.match);
    expect(b.speed).toBe(a.speed);
    expect(b.armor ?? 0).toBe(0);
    const got: { base: number; points: number }[] = [];
    gold.events.on('wordCompleted', (ev) => void got.push({ base: ev.base!, points: ev.points }));
    submit(gold, b);
    expect(gold.state.words).not.toContain(b);
    expect(got[0]!.base).toBe(base(b) * 2);
    expect(got[0]!.points).toBe(arcaneScore(base(b) * 2, precisionComboMultiplier(15), 1, 1));
    expect(gold.state.combo).toBe(15);
  });
});

describe('D-157 spell interactions', () => {
  const one = (cfg: Partial<DifficultyConfig>, spells: Partial<Record<string, number>> = {}, combo = 0) => {
    const e = mk({ ...cfg, maxActiveWords: 1, initialFallSpeed: 20 }, { initialSpells: spells, initialCombo: combo });
    fill(e, 1);
    return e;
  };

  it('Fire destroys an armored or double scroll for nothing, as any scroll', () => {
    for (const cfg of [ARMORED, DOUBLE]) {
      const e = one(cfg, { fire: 1 });
      const w = e.state.words[0]!;
      for (let i = 0; i < 60 * 60 && w.y < FIELD.height * 0.6; i++) e.step();
      const before = e.state.score;
      cast(e, 'fire');
      expect(e.state.words).not.toContain(w);
      expect(e.state.score - before).toBe(0);
      expect(e.state.completed).toBe(0);
    }
  });

  it('Shock claims the scroll whole, paying what is left in it: 150 % intact, 75 % broken, 200 % double (provisional, Q-47)', () => {
    const shock = (cfg: Partial<DifficultyConfig>, breakFirst: boolean) => {
      const e = one(cfg, { shock: 1 }, 20);
      const w = e.state.words[0]!;
      if (breakFirst) submit(e, w);
      const combo = e.state.combo;
      const before = e.state.score - (e.stats().runePoints ?? 0);
      cast(e, 'shock');
      expect(e.state.words).not.toContain(w);
      return { gained: e.state.score - (e.stats().runePoints ?? 0) - before, w, combo };
    };
    for (const [cfg, broken, share] of [[ARMORED, false, 1.5], [ARMORED, true, 0.75], [DOUBLE, false, 2]] as const) {
      const r = shock(cfg, broken);
      expect(r.gained).toBe(arcaneScore(Math.round(base(r.w) * share), precisionComboMultiplier(r.combo), 1, 1));
    }
  });

  it('Harvest claims the scroll whole at its remaining value × Combo × Rush (provisional, Q-47)', () => {
    for (const [cfg, share] of [[ARMORED, 1.5], [DOUBLE, 2]] as const) {
      const e = one(cfg, { harvest: 1 }, 20);
      const w = e.state.words[0]!;
      const before = e.state.score - (e.stats().runePoints ?? 0);
      cast(e, 'harvest');
      expect(e.state.words).not.toContain(w);
      expect(e.state.score - (e.stats().runePoints ?? 0) - before).toBe(arcaneScore(base(w) * share, precisionComboMultiplier(20), 1, 1));
    }
  });

  it('Alter rewrites a long armored or double scroll but keeps its variety, armor and original base', () => {
    for (const cfg of [ARMORED, DOUBLE]) {
      const e = mk({ ...cfg, minWordLength: 9, maxWordLength: 10, maxActiveWords: 1 }, { initialSpells: { alter: 1 } });
      fill(e, 1);
      const w = e.state.words[0]!;
      const { variety, armor } = w;
      const letters = w.text.length;
      cast(e, 'alter');
      expect(w.text.length).toBeLessThan(letters);
      expect(w.originalLength).toBe(letters);
      expect(w.variety).toBe(variety);
      expect(w.armor).toBe(armor);
      const got: number[] = [];
      e.events.on(variety === 'armored' ? 'armorBroken' : 'wordCompleted', (ev) => void got.push(ev.base!));
      submit(e, w);
      expect(got[0]).toBe(letters * 10 * SCROLL_VARIETIES[variety!].baseShare);
    }
  });

  it('Slow, Ice, Wind and Block keep their utility and leave the variety alone', () => {
    const e = mk({ ...ARMORED, initialFallSpeed: 120 }, { initialSpells: { slow: 1, ice: 1, wind: 1 } });
    fill(e, 3);
    const w = lowest(e);
    const ys = e.state.words.map((x) => x.y);
    cast(e, 'wind');
    expect(e.state.words.some((x, i) => x.y < ys[i]!)).toBe(true);
    cast(e, 'slow');
    cast(e, 'ice');
    expect(e.state.freezeTicks).toBeGreaterThan(0);
    expect(w).toMatchObject({ variety: 'armored', armor: 1 });
    // Block stops an armored scroll at the Ward like any other
    const b = mk({ ...ARMORED, maxActiveWords: 1, initialFallSpeed: 120 }, { initialSpells: { barrier: 1 } });
    fill(b, 1);
    const v = b.state.words[0]!;
    for (let i = 0; i < 60 * 60 && v.y < FIELD.height * 0.8; i++) b.step();
    cast(b, 'barrier');
    for (let i = 0; i < 60 * 30 && b.state.words.includes(v); i++) b.step();
    expect(b.state.blocked).toBe(1);
    expect(b.state.missed).toBe(0);
  });
});

describe('D-157 determinism and the Sandbox controls', () => {
  it('replays identically, armor breaks included', () => {
    const opts = { config: { ...CONFIG, scrollVarieties: { armored: 0.4, double: 0.3 } }, seed: 23, words: WORDS, experimentalScoring: true };
    const e = new GameEngine(opts);
    for (let k = 0; k < 6; k++) {
      fill(e, 2);
      submit(e, lowest(e));
      for (let i = 0; i < 40; i++) e.step();
    }
    expect(e.state.armorBroken + e.state.completed).toBeGreaterThan(0);
    expect(GameEngine.replay(opts, e.commands, e.state.tick).state).toEqual(e.state);
  });

  it('Sandbox chances are independent, capped at 100 % together, and isolate cleanly', () => {
    expect(cleanVarieties({ armored: 70, double: 50 }, 'armored')).toEqual({ armored: 70, double: 30 });
    expect(cleanVarieties({ armored: 70, double: 50 }, 'double')).toEqual({ armored: 50, double: 50 });
    expect(cleanVarieties(undefined)).toEqual({ armored: 0, double: 0 });
    const s = cleanSandboxSettings({ ...defaultSandboxSettings(), varieties: { armored: 0, double: 35 } });
    expect(sandboxPracticeConfig(s).scrollVarieties).toEqual({ armored: 0, double: 0.35 });
    // an older settings object without varieties still works
    const old = { ...defaultSandboxSettings() } as Partial<ReturnType<typeof defaultSandboxSettings>>;
    delete old.varieties;
    expect(cleanSandboxSettings(old as ReturnType<typeof defaultSandboxSettings>).varieties).toEqual({ armored: 0, double: 0 }); // an old object without the field: none
  });
});
