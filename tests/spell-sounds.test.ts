import { describe, expect, it } from 'vitest';
import { SPELL_SIGNATURES } from '../src/typel/spellSounds';
import { SPELL_ORDER, TRIALS } from '../src/typel/apprenticeship';

describe('spell sonic signatures (D-155)', () => {
  it('gives every spell a signature', () => {
    expect(Object.keys(SPELL_SIGNATURES).sort()).toEqual([...SPELL_ORDER].sort());
  });

  it('names each master as its apprenticeship does', () => {
    for (const spell of SPELL_ORDER) {
      const trial = TRIALS.find((t) => t.spell === spell)!;
      expect(SPELL_SIGNATURES[spell].master).toBe(trial.master);
    }
  });

  it('gives every master a different voice and a different motif', () => {
    const sigs = Object.values(SPELL_SIGNATURES);
    expect(new Set(sigs.map((s) => s.voice)).size).toBe(sigs.length);
    const contour = (m: readonly (readonly [number, number])[]) => m.slice(1).map(([n], i) => n - m[i]![0]).join(',');
    expect(new Set(sigs.map((s) => contour(s.motif))).size).toBe(sigs.length);
  });

  it('keeps motifs short enough to state and to cast from', () => {
    for (const s of Object.values(SPELL_SIGNATURES)) {
      expect(s.motif.length).toBeGreaterThanOrEqual(4);
      expect(s.motif.length).toBeLessThanOrEqual(7);
      const sixteenths = s.motif.reduce((n, [, len]) => n + len, 0);
      expect(sixteenths).toBeLessThanOrEqual(24); // two bars at most
    }
  });
});
