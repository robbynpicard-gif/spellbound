import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/GameEngine';
import { ALL_WORDS, clashesWithCastWord, WORDS } from '../src/data/wordList';
import { stageLevel } from '../src/difficulty/Stages';
import { CAST_WORD_LIST, CAST_WORDS, castLabel, SPELL_IDS, spellForCastWord } from '../src/gameplay/SpellManager';
import { SPELLS } from '../src/spells/SpellRegistry';

/** D-142 (owner request) and D-143 (implementation): the cast words. */
const app = readFileSync(new URL('../src/typel/app.ts', import.meta.url), 'utf8');

describe('D-143 cast words', () => {
  it('are exactly SLOW, BLOCK, WIND, FIRE, ICE, SHOCK, ALTER, HARVEST, in curriculum order', () => {
    expect(CAST_WORD_LIST).toEqual(['slow', 'block', 'wind', 'fire', 'ice', 'shock', 'alter', 'harvest']);
    expect(SPELL_IDS.map(castLabel)).toEqual(['SLOW', 'BLOCK', 'WIND', 'FIRE', 'ICE', 'SHOCK', 'ALTER', 'HARVEST']);
    // Each cast word names exactly one spell, in either case.
    for (const id of SPELL_IDS) {
      expect(spellForCastWord(CAST_WORDS[id])).toBe(id);
      expect(spellForCastWord(CAST_WORDS[id].toUpperCase())).toBe(id);
    }
    expect(spellForCastWord('barrier')).toBeNull();
    expect(spellForCastWord('bloc')).toBeNull();
  });

  it('no cast word is the start of another (typing one is never ambiguous between spells)', () => {
    for (const a of CAST_WORD_LIST) for (const b of CAST_WORD_LIST) if (a !== b) expect(b.startsWith(a)).toBe(false);
  });

  it('typing BLOCK casts the shield; typing "barrier" no longer does', () => {
    const config = { ...stageLevel('normal', 1, 1), availableSpells: ['barrier' as const] };
    const e = new GameEngine({ config, seed: 4, words: WORDS, experimentalScoring: true, initialSpells: { barrier: 2 } });
    e.step();
    for (const c of 'block') e.typeChar(c);
    e.submit();
    expect(e.state.barrier).toBeGreaterThan(0);
    expect(e.state.spells.barrier).toBe(1);
    for (const c of 'barrier') e.typeChar(c);
    e.submit();
    expect(e.state.spells.barrier).toBe(1);
    // Partway through BLOCK the console stays valid (it is on the way to a cast word).
    e.clearInput();
    const before = e.state.errors; // typing "barrier" above was a slip
    for (const c of 'blo') e.typeChar(c);
    expect(e.state.errors).toBe(before);
  });

  it('no falling word in any mode equals, starts with, or is the start of a cast word', () => {
    expect(ALL_WORDS.filter(clashesWithCastWord)).toEqual([]);
    expect(WORDS.some(clashesWithCastWord)).toBe(false);
    for (const w of ['bloc', 'block', 'blockade', 'blocks', 'b', 'bl', 'blo']) expect(clashesWithCastWord(w)).toBe(true);
    // Words that only share opening letters stay (as "slot" does beside SLOW).
    for (const w of ['blot', 'blow', 'blood', 'barrier']) expect(clashesWithCastWord(w)).toBe(false);
    expect(WORDS.some((w) => ['bloc', 'block', 'blockade'].includes(w.toLowerCase()))).toBe(false);
  });

  it('the game shows BLOCK as the word to type, and keeps the Barrier spell itself (Arcane Shield)', () => {
    expect(SPELLS.barrier.book).toBe('Block');
    expect(SPELLS.barrier.name).toBe('Arcane Shield');
    expect(app).toMatch(/type “\$\{CAST_WORDS\[spell\]\}”/);
    expect(app).toMatch(/type “\$\{CAST_WORDS\[id\]\}”/);
    expect(app).not.toMatch(/Slow, Barrier/);
  });
});
