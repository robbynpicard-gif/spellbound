import type { Element, Reaction } from '../gameplay/ElementalReactions';
import type { Bonus } from '../gameplay/ScoringSystem';
import type { WordState } from '../gameplay/Word';
import type { InstabilityStage } from '../gameplay/InstabilityManager';
import type { GameStats } from '../gameplay/ScoringSystem';
import type { SpellCharges, SpellId } from '../gameplay/SpellManager';

export type GameResult = 'won' | 'lost';

/** Everything the simulation announces. Rendering, audio and UI listen to these. */
export interface GameEvents {
  /** `formation`: present in an Arcane Trial (D-120), for the entry telegraph. */
  wordSpawned: { word: WordState; formation?: { side: 'left' | 'right' | null; staggered: boolean; switched: boolean } };
  /** A correct character was typed on the target word. */
  wordProgress: { word: WordState };
  wordCompleted: {
    word: WordState;
    points: number;
    combo: number;
    multiplier: number;
    bonuses: Bonus[];
    /** Clean Streak multiplier applied to this word (D-046). */
    streakMultiplier: number;
    /** Arcane: captured with no typo in the entry. */
    perfect?: boolean;
    /** Arcane: Volley multiplier applied to this capture. */
    volley?: number;
    /** D-157: base points of this submission before multipliers (letters × 10 × the variety's share). */
    base?: number;
  };
  /** D-157: a correct submission broke an armor layer; the scroll stays on the field. Scored like a capture. */
  armorBroken: { word: WordState; points: number; combo: number; multiplier: number; perfect: boolean; volley: number; base: number; armorLeft: number };
  /** The combo multiplier moved to another tier (up on a streak; down on a wrong entry or a miss). */
  tierChanged: { tier: number; multiplier: number; up: boolean };
  /** End-of-level bonuses (Flawless, Under Par, Comeback), already added to the score. */
  levelBonuses: { bonuses: Bonus[]; total: number };
  wordMissed: { word: WordState; instability: number };
  /** Words destroyed by Incineration (not typed; no points, no progress). */
  /** Fire. TypeL prototype adds each word's spread generation and the flame links. */
  wordsBurned: { words: WordState[]; points: number; depths?: number[]; links?: { from: number; to: number; depth: number }[] };
  /** Words destroyed by Chain Lightning, in strike order (first = the most urgent). */
  wordsShocked: { words: WordState[]; points: number; links?: { from: number; to: number; depth: number }[] };
  /** A TypeL Rune (prototype) was earned. */
  /** Catch loop: a mistype sent this word plunging. */
  wordPlunged: { word: WordState; tier: number };
  /** Ice melt: the cleared field thaws early. */
  iceMelting: { ticks: number };
  runeAwarded: { id: string; name: string; points: number; category: string };
  /** Words claimed by Harvest. */
  wordsHarvested: { words: WordState[]; points: number; volley?: number; allIn?: number };
  /** Wind's decision (D-084): healed toward the scarred maximum, wagered All-In, or a calm gust. */
  /** D-115: Wind is a gust that pushes scrolls back up (`moved`: field y before and after). */
  windCast: { outcome: 'push'; moved: { id: number; from: number; to: number }[] };
  /** The All-In scoring window opened or closed. */
  allInChanged: { active: boolean; ticks: number; multiplier: number; reason: 'wager' | 'expired' | 'breach' | 'mistake' | 'heal' };
  /** Barrier absorbed a corrected typo: Combo and Volley are kept. */
  scoreInsured: { barrierLeft: number };
  /** Frostbound Focus: a perfect capture during Ice gained `gain` Combo. */
  iceFocus: { streak: number; gain: number };
  /** Words changed by Transmutation (their text is already the new text). */
  wordsTransmuted: { words: WordState[] };
  /** A word reached the ward line but Arcane Shield stopped it. */
  wordBlocked: { word: WordState; barrierLeft: number };
  /** Arcane Shield blocks left changed (cast or used). */
  barrierChanged: { remaining: number };
  /** Temporal Distortion stacks changed (cast, or one wore off). */
  slowChanged: { stacks: number; factor: number };
  /** Alter's easy-word window: ticks left (0 when it ends). */
  easyChanged: { ticks: number };
  /** Frostbinding time left changed by a cast. */
  freezeChanged: { ticks: number };
  /**
   * A keystroke that made the console text match nothing. wordId is the word
   * that was being attempted (it speeds up), or null if none.
   */
  typingError: { wordId: number | null; char: string };
  /** The typing console text changed. `valid` = it still matches a word or spell. */
  inputChanged: { input: string; valid: boolean; targetId: number | null };
  /**
   * Enter on text that isn't a complete word or spell. wordId is the word the
   * game guessed was intended (it speeds up), or null if no guess was possible.
   */
  submitMissed: { input: string; wordId: number | null };
  targetChanged: { previousId: number | null; currentId: number | null };
  instabilityChanged: { value: number; stage: InstabilityStage };
  /** Fired whenever completed-word progress changes. */
  progressChanged: { completed: number; required: number | null };
  scoreChanged: { score: number; combo: number };
  /** A scroll was completed. `stored` is false when the spell pool was already full. */
  /** A scroll claimed. With a full pool the charge is not stored: it fizzles at (x, y) for `overflowPoints`. */
  spellCollected: { spell: SpellId; stored: boolean; charges: SpellCharges; overflowPoints: number; x: number; y: number };
  /** A surge of extra words started or ended. */
  surgeChanged: { active: boolean };
  /** D-102: a continuous run passed an internal checkpoint (the next segment began on this tick). */
  checkpoint: { segment: number; phase: 'learn' | 'master' | 'boss'; previousPhase: 'learn' | 'master' | 'boss' };
  /** The mana pool widened or snapped back; `lost` charges were dropped (D-057). */
  manaPoolChanged: { size: number; lost: number; charges: SpellCharges };
  /** D-128 Casual Arcade: the score reached a new level (`nextAt` = cumulative score for the one after). */
  arcadeLevelChanged: { level: number; previous: number; nextAt: number };
  /** D-135: the last Arcade level was cleared; the run is won. */
  arcadeCleared: { level: number; score: number };
  /** A boss timer ran out: clear the remaining words to finish (D-057). */
  windDown: Record<string, never>;
  spellCast: { spell: SpellId; charges: SpellCharges };
  /** Deterministic workshop elemental interaction, including scoring modifier. */
  elementalReaction: { previous: Element; incoming: Element; reaction: Reaction; damageMultiplier: number };
  /** Tried to cast with no charges left. */
  spellFizzled: { spell: SpellId };
  /** A timed spell (Frostbinding, or the last Temporal Distortion stack) wore off. */
  spellEnded: { spell: SpellId };
  gameOver: { result: GameResult; stats: GameStats };
  /**
   * Clean Streak moved (D-046). `reason`: a clean 'capture', a corrected 'typo'
   * (one milestone down), a 'wrongEntry' or a 'miss' (both reset to 0).
   */
  cleanStreakChanged: {
    count: number;
    previous: number;
    tier: number;
    multiplier: number;
    previousMultiplier: number;
    reason: 'capture' | 'typo' | 'wrongEntry' | 'miss';
  };
  /** Rewind: the last miss was undone (`undone`) and every word pushed back up. */
  rewound: { undone: boolean };
}
