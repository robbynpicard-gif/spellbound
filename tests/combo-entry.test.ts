import { describe, expect, it } from 'vitest';
import { GameEngine, type EngineOptions } from '../src/core/GameEngine';
import { volleyWindowTicks } from '../src/gameplay/ArcaneVolley';

/**
 * D-151 (owner) / D-152 (implementation): Combo is judged on submissions (Enter) only;
 * Arcane Rush breaks at once on a mistype (a letter that matches no word, or any
 * correction with Backspace) and the moment its window runs out.
 */
const config: EngineOptions['config'] = {
  speedVariance: 0, speedRamp: 0, level: 0, name: 'Combo entry',
  requiredWords: null, initialFallSpeed: 0, spawnInterval: 500,
  maxActiveWords: 6, minWordLength: 4, maxWordLength: 4,
  modifierProbabilities: {}, instabilityPerMiss: 25,
  errorAcceleration: 30, availableSpells: [], spellDropChance: 0,
};
const WORDS = ['rune', 'wand', 'mist', 'gale', 'rust', 'wane'];
function field(combo = 0): GameEngine {
  const e = new GameEngine({ config, seed: 5, words: WORDS, initialCombo: combo, experimentalScoring: true });
  for (let i = 0; i < 20000 && e.state.words.length < 5; i++) e.step();
  return e;
}
const typeWord = (e: GameEngine, text: string) => { for (const c of text) e.typeChar(c); };
const next = (e: GameEngine) => [...e.state.words].sort((a, b) => b.y - a.y)[0]!;
/** Two clean captures in a row: Rush ×1.2. */
function withRush(e: GameEngine): void {
  for (let i = 0; i < 2; i++) { typeWord(e, next(e).match); e.submit(); }
  expect(e.volleyMultiplier).toBeGreaterThan(1);
}

describe('D-152 Combo is judged on submissions only', () => {
  it('a letter that matches no word keeps Combo; fixing it and submitting adds +1', () => {
    const e = field(12);
    const w = next(e);
    e.typeChar(w.match[0]!);
    e.typeChar('z');
    expect(e.state.combo).toBe(12);
    e.backspace();
    typeWord(e, w.match.slice(1));
    e.submit();
    expect(e.state.combo).toBe(13);
  });

  it('a corrected word counts for Combo but is not perfect (it starts no Rush)', () => {
    const e = field();
    const perfect: boolean[] = [];
    e.events.on('wordCompleted', (ev) => perfect.push(ev.perfect === true));
    const w = next(e);
    e.typeChar(w.match[0]!); e.typeChar('z'); e.backspace();
    typeWord(e, w.match.slice(1)); e.submit();
    expect(perfect).toEqual([false]);
    expect(e.state.combo).toBe(1);
    expect(e.volleyArmedProgress).toBe(0);
  });

  it('a wrong submission resets Combo', () => {
    const e = field(25);
    typeWord(e, next(e).match.slice(0, 2));
    e.submit();
    expect(e.state.combo).toBe(0);
  });

  it('a submission that is a misspelling resets Combo even if its letters matched along the way', () => {
    const e = field(8);
    const w = next(e);
    e.typeChar(w.match[0]!); e.typeChar('z'); e.typeChar('z');
    e.submit();
    expect(e.state.combo).toBe(0);
  });
});

describe('D-152 Arcane Rush breaks at once on a mistype or a slow-down', () => {
  it('a letter that matches no word breaks Rush the moment it is typed', () => {
    const e = field();
    withRush(e);
    e.typeChar('q');
    expect(e.volleyMultiplier).toBe(1);
  });

  it('any Backspace breaks Rush, even when the slip still matched another word', () => {
    const e = field();
    withRush(e);
    const w = next(e);
    e.typeChar(w.match[0]!);
    expect(e.volleyMultiplier).toBeGreaterThan(1);
    const combo = e.state.combo;
    e.backspace();
    expect(e.volleyMultiplier).toBe(1);
    expect(e.state.combo).toBe(combo);
  });

  it('Rush drops to ×1 the moment its window runs out', () => {
    const e = field();
    withRush(e);
    const window = volleyWindowTicks(4, false);
    for (let i = 0; i < window - 5; i++) e.step();
    expect(e.volleyMultiplier).toBeGreaterThan(1);
    for (let i = 0; i < 10; i++) e.step();
    expect(e.volleyMultiplier).toBe(1);
  });

  it('replays identically', () => {
    const e = field(3);
    withRush(e);
    const w = next(e);
    e.typeChar(w.match[0]!); e.typeChar('z'); e.backspace(); e.backspace();
    typeWord(e, w.match); e.submit();
    for (let i = 0; i < 200; i++) e.step();
    const opts = { config, seed: 5, words: WORDS, initialCombo: 3, experimentalScoring: true };
    expect(GameEngine.replay(opts, e.commands, e.state.tick).state).toEqual(e.state);
  });
});
