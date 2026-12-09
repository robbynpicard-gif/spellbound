import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameEngine, type RunPlan } from '../src/core/GameEngine';
import { WORDS } from '../src/data/wordList';
import { validateLevels } from '../src/difficulty/DifficultyConfig';
import { EncounterSampler, encounterShapeProblems, shapeAt } from '../src/difficulty/EncounterShape';
import { simulate, typistAt } from '../src/difficulty/DirectorSimulation';
import type { SpellId } from '../src/gameplay/SpellManager';
import {
  ACADEMY_REDESIGN, academyPhases, academyRun, academyText, cleanTuning, DISCIPLINE_TEXT, DISCIPLINES, featuredWeights, GRAND_ACTS,
} from '../src/typel/academy';
import { ACADEMY_RULES, BOSS_LEVEL, learnedSpells, runSegmentConfig, SPELL_ORDER, TRIALS } from '../src/typel/apprenticeship';
import { DISCIPLINE_IDENTITY } from '../src/typel/disciplines';
import { phaseTimes } from '../tools/academy-redesign-report';

/**
 * D-163 (owner brief, Academy Redesign) / D-164 (implementation).
 */
const app = readFileSync('src/typel/app.ts', 'utf8');
const engineFor = (plan: RunPlan, seed = 7, noDefeat = false) =>
  new GameEngine({ config: plan.segments[0]!.config, run: plan, seed, words: WORDS, experimentalScoring: true, ...(noDefeat ? { practice: { noDefeat: true } } : {}) });

describe('D-164 structure', () => {
  it('each apprenticeship is Learn (1 segment), Master (2) and an Examination in three movements', () => {
    for (let t = 1; t <= 8; t++) {
      const plan = academyRun(t);
      expect(plan.segments.map((s) => s.phase)).toEqual(['learn', 'master', 'master', 'boss', 'boss', 'boss']);
      expect(plan.segments.slice(3).map((s) => s.movement)).toEqual(['opening', 'escalation', 'climax']);
      expect(plan.wardRestore).toBe('phase');
      expect(academyPhases(t)).toEqual(['learn', 'master', 'boss']);
      // every segment ends at a quota or a time cap; the climax is survived
      for (const s of plan.segments.slice(0, 5)) expect(s.config.requiredWords! > 0 && s.config.segmentMaxMs! > 0).toBe(true);
      expect(plan.segments[5]!.config.survivalMs).toBe(ACADEMY_REDESIGN.exam.climaxSeconds * 1000);
      for (const s of plan.segments) expect(() => validateLevels([{ ...s.config, level: 1 }])).not.toThrow();
    }
  });

  it('the Grandmaster’s Examination is three acts of three disciplines, the finale survived', () => {
    const plan = academyRun(9);
    expect(plan.segments).toHaveLength(9);
    expect(plan.segments.map((s) => s.phase)).toEqual(['learn', 'learn', 'learn', 'master', 'master', 'master', 'boss', 'boss', 'boss']);
    expect(plan.segments.map((s) => s.movement)).toEqual(GRAND_ACTS.flatMap((a) => a.spells));
    expect(plan.segments[8]!.config.survivalMs).toBe(ACADEMY_REDESIGN.grand.climaxSeconds * 1000);
    expect(plan.segments.every((s) => s.config.availableSpells.length === 8)).toBe(true);
    expect(academyText(9).phaseTitle('master')).toMatch(/Act II/);
  });

  it('the canonical order and names are kept; the Opening Trial and Endless are untouched', () => {
    expect(SPELL_ORDER).toEqual(['slow', 'barrier', 'wind', 'fire', 'ice', 'shock', 'alter', 'harvest']);
    expect(SPELL_ORDER.map((s) => DISCIPLINE_TEXT[s].name)).toEqual([
      'A Matter of Time', 'Better Safe Than Sorry', 'Against the Current', 'A Burning Passion',
      'Keep Your Cool', 'A Shocking Development', 'Less Is More', 'Reaping the Rewards',
    ]);
    expect(app).toMatch(/openingRun\(ACADEMY_RULES\)/);
    expect(app).toMatch(/apprenticeshipEndless\(ACADEMY_RULES/);
  });

  it('no Armored or Double-Point scrolls in the Academy (D-163 owner answer)', () => {
    for (let t = 1; t <= 9; t++) for (const s of academyRun(t).segments) {
      expect(s.config.scrollVarieties).toBeNull();
      expect(s.config.scrollVarietyRate).toBeNull();
    }
  });
});

describe('D-164 featured-spell economy', () => {
  it('Learn drops only the featured spell; Master 85 %; the Examination 65 %; the rest shared evenly', () => {
    const spells = learnedSpells(4);
    expect(featuredWeights('fire', spells, 'learn')).toEqual({ fire: 1, slow: 0, barrier: 0, wind: 0 });
    const m = featuredWeights('fire', spells, 'master');
    expect(m.fire).toBeCloseTo(0.85, 12);
    for (const id of ['slow', 'barrier', 'wind'] as const) expect(m[id]).toBeCloseTo(0.05, 12);
    expect(featuredWeights('fire', spells, 'boss').fire).toBeCloseTo(0.65, 12);
    // the first apprenticeship: every drop is SLOW
    expect(featuredWeights('slow', ['slow'], 'boss')).toEqual({ slow: 1 });
    const plan = academyRun(4);
    expect(plan.segments.map((s) => s.config.spellDropWeights?.fire)).toEqual([1, 0.85, 0.85, 0.65, 0.65, 0.65].map((v) => expect.closeTo(v, 12)));
  });

  it('a higher spell-scroll chance (32 %), the early guarantee and the eight-charge bank are kept; banks start empty', () => {
    for (const s of academyRun(2).segments) {
      expect(s.config.spellDropChance).toBe(0.32);
      expect(s.config.academy?.guaranteeWithin).toBe(7);
      expect(s.config.academy?.spellBank).toBe(8);
    }
    expect(app).toMatch(/initialSpells: startingBank\(trial, run\.spells\)/);
  });

  it('in play, Learn brings only the featured spell and casting is frequent (seeded simulation)', () => {
    const plan = academyRun(5, 'learn', { spells: learnedSpells(5) });
    const e = engineFor(plan, 21);
    const learnSpells = new Set<string>();
    e.events.on('wordSpawned', ({ word }) => { if (word.spell && e.runInfo?.phase === 'learn') learnSpells.add(word.spell); });
    for (let i = 0; i < 60 * 50; i++) e.step();
    expect([...learnSpells]).toEqual(['ice']);
    const r = simulate({ plan, words: WORDS, seed: 21, typist: { ...typistAt(90), casts: true, seeks: true }, maxSeconds: 600 });
    expect(r.casts.length).toBeGreaterThan(3);
    // over the whole apprenticeship most spell scrolls are the featured spell (100 / 85 / 65 %)
    const all = engineFor(plan, 21, true);
    const drops: string[] = [];
    all.events.on('wordSpawned', ({ word }) => void (word.spell && drops.push(word.spell)));
    for (let i = 0; i < 60 * 200; i++) {
      all.step();
      const w = [...all.state.words].sort((a, b) => b.y - a.y)[0];
      if (w && i % 12 === 0) { for (const c of w.match) all.typeChar(c); all.submit(); }
    }
    expect(drops.filter((s) => s === 'ice').length / drops.length).toBeGreaterThan(0.7);
  });

  it('owner tuning overrides are clamped and replayable', () => {
    expect(cleanTuning(undefined)).toEqual({ dropChance: 0.32, lengthScale: 1 });
    expect(cleanTuning({ dropChance: 0.9, lengthScale: 0.1 })).toEqual({ dropChance: 0.45, lengthScale: 0.6 });
    const short = academyRun(1, 'learn', { tuning: { dropChance: 0.35, lengthScale: 0.5 } });
    expect(short.segments[0]!.config.spellDropChance).toBe(0.35);
    expect(short.segments[0]!.config.segmentMaxMs).toBe(Math.round(ACADEMY_REDESIGN.learn.maxSeconds * 0.6) * 1000);
  });
});

describe('D-164 segments, movements and the Ward', () => {
  it('a segment ends at its time cap if its quota is not met, and the next begins on the same tick', () => {
    const plan = academyRun(1);
    const e = engineFor(plan, 7, true);
    const marks: number[] = [];
    e.events.on('checkpoint', () => marks.push(e.state.tick));
    // nobody types: the Learn segment ends on time
    for (let i = 0; i < 60 * 70 && marks.length === 0 && e.status === 'playing'; i++) e.step();
    expect(marks[0]).toBe(ACADEMY_REDESIGN.learn.maxSeconds * 60);
  });

  it('the Ward carries within a phase and is restored when a new phase begins', () => {
    const base = academyRun(2);
    // short segments so breaches happen without the Ward falling
    const plan = { ...base, segments: base.segments.map((s, i) => ({ ...s, config: { ...s.config, segmentMaxMs: i === 0 ? 9_500 : 6_000, requiredWords: 999 } })) };
    const e = engineFor(plan, 5);
    const seen: { phase: string; stability: number }[] = [];
    e.events.on('checkpoint', ({ phase }) => seen.push({ phase, stability: e.wardInfo.stability }));
    for (let i = 0; i < 60 * 200 && seen.length < 3 && e.status === 'playing'; i++) e.step();
    // nobody types, so scrolls breach: Learn's damage is gone when Master begins; Master's second segment keeps Master's first's
    const [toMaster, toMaster2] = seen;
    expect(e.state.missed).toBeGreaterThan(3);
    expect(toMaster!.phase).toBe('master');
    expect(toMaster!.stability).toBe(100);
    expect(toMaster2!.phase).toBe('master');
    expect(toMaster2!.stability).toBeLessThan(100);
  });

  it('runs replay exactly (shapes, groups and stagger draw on their own streams)', () => {
    const plan = academyRun(6, 'learn', { spells: learnedSpells(6) });
    const opts = { config: plan.segments[0]!.config, run: plan, seed: 31, words: WORDS, experimentalScoring: true };
    const e = new GameEngine(opts);
    for (let i = 0; i < 60 * 40; i++) {
      e.step();
      const w = [...e.state.words].sort((a, b) => b.y - a.y)[0];
      if (w && i % 9 === 0) { for (const c of w.match) e.typeChar(c); e.submit(); }
    }
    expect(GameEngine.replay(opts, e.commands, e.state.tick).state).toEqual(e.state);
  });

  it('a phase retry restores the phase-entry state exactly: no points or charges carry from the failed attempt', () => {
    const plan = academyRun(3, 'learn', { spells: learnedSpells(3) });
    const opts = { config: plan.segments[0]!.config, run: plan, seed: 9, words: WORDS, experimentalScoring: true };
    const e = new GameEngine(opts);
    let entry: { tick: number; score: number; spells: string } | null = null;
    e.events.on('checkpoint', ({ phase, previousPhase }) => {
      if (phase !== previousPhase && !entry) entry = { tick: e.state.tick, score: e.state.score, spells: JSON.stringify(e.state.spells) };
    });
    for (let i = 0; i < 60 * 120; i++) {
      e.step();
      const w = [...e.state.words].sort((a, b) => b.y - a.y)[0];
      if (w && i % 7 === 0) { for (const c of w.match) e.typeChar(c); e.submit(); }
    }
    expect(entry).not.toBeNull();
    expect(e.state.score).toBeGreaterThan(entry!.score);
    const retry = GameEngine.replay(opts, e.commands.filter((c) => c.tick <= entry!.tick), entry!.tick);
    expect(retry.state.score).toBe(entry!.score);
    expect(JSON.stringify(retry.state.spells)).toBe(entry!.spells);
  });

  it('the app saves at phase entry only, and only uninterrupted runs from Learn set records', () => {
    expect(app).toMatch(/if \(cp\.phase === savedPhase\) return;/);
    expect(app).toMatch(/const uninterrupted = run\.start === 'learn' && !run\.assisted;/);
    expect(app).toMatch(/const isBest = uninterrupted && stats\.score > best;/);
    expect(app).toMatch(/assisted: true, tuning: saved\.tuning/);
  });
});

describe('D-164 encounter shapes', () => {
  it('every authored shape is valid, and each discipline differs from the others', () => {
    for (const id of SPELL_ORDER) {
      const d = DISCIPLINES[id];
      for (const s of [d.learn, ...d.master, d.exam.opening, d.exam.escalation, d.exam.climax]) expect(encounterShapeProblems(s)).toEqual([]);
      expect(DISCIPLINE_IDENTITY[id].hue).toBeGreaterThan(0);
    }
    const signatures = SPELL_ORDER.map((id) => JSON.stringify(DISCIPLINES[id]));
    expect(new Set(signatures).size).toBe(8);
  });

  it('ramps across the segment, and waves alternate streams and recoveries', () => {
    expect(shapeAt({ fall: [1.2, 0.8] }, 0, 0).fall).toBeCloseTo(1.2, 12);
    expect(shapeAt({ fall: [1.2, 0.8] }, 1, 0).fall).toBeCloseTo(0.8, 12);
    const w = { wave: { period: 10, duty: 0.5, spawn: 0.4, extra: 2, relief: 0.5 } };
    expect(shapeAt(w, 0, 2)).toMatchObject({ stream: true, extra: 2 });
    expect(shapeAt(w, 0, 2).spawn).toBeCloseTo(0.6, 12);
    expect(shapeAt(w, 0, 7)).toMatchObject({ stream: false, extra: -1 });
    expect(shapeAt(w, 0, 7).spawn).toBeCloseTo(1.2, 12);
    expect(shapeAt(null, 0.5, 3)).toEqual({ spawn: 1, fall: 1, extra: 0, stream: false });
  });

  it('groups: Barrier’s competing pairs land on opposite sides near-together; Shock’s clusters gather', () => {
    const pairsOf = (spell: SpellId, segment: number) => {
      const plan = academyRun(SPELL_ORDER.indexOf(spell) + 1);
      const seg = plan.segments[segment]!;
      const one = { ...plan, segments: [{ ...seg, config: { ...seg.config, encounter: { ...seg.config.encounter!, groups: { ...seg.config.encounter!.groups!, chance: 1 } } } }] };
      const e = engineFor(one, 3, true);
      const spawns: { x: number; tick: number; land: number }[] = [];
      e.events.on('wordSpawned', ({ word }) => spawns.push({ x: word.x, tick: e.state.tick, land: e.state.tick / 60 + (760 - word.y) / word.speed }));
      for (let i = 0; i < 60 * 12; i++) e.step();
      return spawns;
    };
    const b = pairsOf('barrier', 1);
    const [a1, a2] = [b[0]!, b[1]!];
    expect(Math.abs(a1.tick - a2.tick)).toBeLessThanOrEqual(1);
    expect(Math.abs(a1.x - a2.x)).toBeGreaterThan(300);
    expect(Math.abs(a1.land - a2.land)).toBeLessThan(1.3);
    const s = pairsOf('shock', 2);
    expect(Math.abs(s[0]!.x - s[1]!.x)).toBeLessThan(200);
  });

  it('the sampler is deterministic and stagger enters partway down', () => {
    const shape = { stagger: { chance: 1, depth: [0.3, 0.5] as const } };
    const a = new EncounterSampler(5);
    const b = new EncounterSampler(5);
    for (let i = 0; i < 20; i++) {
      const x = a.next(shape);
      expect(x).toEqual(b.next(shape));
      expect(x.startShare).toBeGreaterThanOrEqual(0.3);
      expect(x.startShare).toBeLessThanOrEqual(0.5);
    }
  });

  it('Alter’s words lean long (length bias and a later vocabulary) without removing short ones', () => {
    const plan = academyRun(7);
    const seg = plan.segments[4]!;
    const plainDirector = runSegmentConfig(ACADEMY_RULES, 7, BOSS_LEVEL).director!;
    const lengths = (alter: boolean) => {
      const director = alter ? seg.config.director! : plainDirector;
      const one = { ...plan, segments: [{ ...seg, config: { ...seg.config, director, requiredWords: 9999, segmentMaxMs: 999_999 } }] };
      const e = engineFor(one, 4, true);
      const out: number[] = [];
      e.events.on('wordSpawned', ({ word }) => void out.push(word.text.length));
      for (let i = 0; i < 60 * 100; i++) {
        e.step();
        // keep the field moving: capture the lowest scroll now and then
        const w = [...e.state.words].sort((a, b) => b.y - a.y)[0];
        if (w && i % 20 === 0) { for (const c of w.match) e.typeChar(c); e.submit(); }
      }
      return { mean: out.reduce((a, b) => a + b, 0) / out.length, short: out.filter((n) => n <= 4).length / out.length, long: out.filter((n) => n >= 8).length / out.length };
    };
    const plain = lengths(false);
    const alter = lengths(true);
    expect(alter.mean).toBeGreaterThan(plain.mean + 0.4);
    expect(alter.long).toBeGreaterThan(plain.long + 0.15);
    expect(alter.short).toBeGreaterThan(0.05);
  });
});

describe('D-164 pacing (seeded simulation, 90 WPM casting and seeking typist)', () => {
  for (const trial of [1, 4, 6, 9]) {
    it(`${trial === 9 ? 'the Grandmaster' : `apprenticeship ${trial}`}: cleared, with a milestone at least every 90 s, in the target time`, () => {
      const r = simulate({ plan: academyRun(trial, 'learn', { spells: learnedSpells(trial) }), words: WORDS, seed: 11, typist: { ...typistAt(90), casts: true, seeks: true }, maxSeconds: 900 });
      expect(r.status).toBe('won');
      const { phases, longestGap } = phaseTimes(r);
      expect(longestGap).toBeLessThanOrEqual(90);
      const minutes = r.seconds / 60;
      if (trial === 9) {
        expect(minutes).toBeGreaterThan(3.5);
        expect(minutes).toBeLessThan(6.5);
      } else {
        expect(minutes).toBeGreaterThan(2.4);
        expect(minutes).toBeLessThan(4.5);
        expect(phases.learn).toBeGreaterThan(35);
        expect(phases.learn).toBeLessThanOrEqual(ACADEMY_REDESIGN.learn.maxSeconds + 1);
        expect(phases.boss).toBeGreaterThan(50);
      }
    }, 120_000);
  }
});

describe('D-164 text', () => {
  it('every apprenticeship has a discipline, a personality, two acknowledgments and three movement lines', () => {
    for (const t of TRIALS.slice(0, 8)) {
      const d = DISCIPLINE_TEXT[t.spell!];
      expect(d.discipline.length).toBeGreaterThan(5);
      expect(d.personality.length).toBeGreaterThan(5);
      expect(d.ack.learn.text.length + d.ack.master.text.length).toBeGreaterThan(20);
      for (const m of ['opening', 'escalation', 'climax'] as const) expect(d.movements[m].text.length).toBeGreaterThan(5);
    }
  });
});
