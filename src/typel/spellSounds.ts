/**
 * Spell sonic signatures (D-155). One source for every spell's sound at every
 * scale: the cast, the atmosphere while it lasts, the world's reactions, and
 * the master's motif that its apprenticeship and Arcane Trials build their
 * music from.
 *
 * Motifs are written as [semitones from the music's tonic (D in play), length
 * in sixteenths], so the music can state them in any key it moves to. All
 * motifs and voices are original and Proposed; the sounds are synthesized
 * placeholders until recorded or generated replacements are approved.
 */
import type { SpellId } from '../gameplay/SpellManager';

/** The instrument that carries a master's motif. Each maps to a synthesized voice in audio.ts. */
export type MotifVoice = 'clockBell' | 'bowl' | 'flute' | 'brass' | 'glass' | 'storm' | 'quill' | 'lute';

export interface SpellSignature {
  spell: SpellId;
  master: string;
  /** What the spell is made of, in sound. */
  character: string;
  voice: MotifVoice;
  /** [semitones from tonic, length in 16ths]; the first three notes are the cast fragment. */
  motif: readonly (readonly [number, number])[];
  /** How the spell sounds while its effect lasts. */
  atmosphere: string;
  /** How the world answers it. */
  reactions: string;
  /** How its apprenticeship and Arcane Trials colour the music. */
  vocabulary: string;
}

export const SPELL_SIGNATURES: Readonly<Record<SpellId, SpellSignature>> = {
  slow: {
    spell: 'slow',
    master: 'The Chronomancer',
    character: 'Time thickening: a clock chime that sinks, a pendulum that drags.',
    voice: 'clockBell',
    // A pendulum swinging between the fifth and the tonic, settling lower each time.
    motif: [[7, 4], [0, 4], [5, 4], [-2, 4], [0, 8]],
    atmosphere: 'A slow tick-tock pendulum in tempo and a low tone sliding downward; the whole score eases back while time is thick.',
    reactions: 'Each extra stack deepens the chime; when time resumes, a rising unwind.',
    vocabulary: 'Slightly slower calm tempo; the pendulum motif in a low chime; more space between notes.',
  },
  barrier: {
    spell: 'barrier',
    master: 'Master of Wards',
    character: 'A resonant seal: singing bowls tuned in pure fifths.',
    voice: 'bowl',
    // Stacked fifths rising, then sealing on the octave.
    motif: [[0, 6], [7, 6], [14, 6], [12, 6]],
    atmosphere: 'A steady bowl hum on the tonic that beats faster when only one layer is left.',
    reactions: 'A blocked scroll rings the bowl and glances off; the seal releases with a soft falling fifth.',
    vocabulary: 'Open fifths in the pad held longer; the motif on singing bowls; a steadier, grounded calm.',
  },
  wind: {
    spell: 'wind',
    master: 'Master of Winds',
    character: 'Air pressure: a breathy flute riding a rushing gust.',
    voice: 'flute',
    // A rising, airy arpeggio that lifts past the octave (the Lydian fourth gives it lift).
    motif: [[0, 2], [4, 2], [7, 2], [11, 2], [14, 4], [16, 6]],
    atmosphere: 'A whistling tail of air for a couple of seconds after the gust.',
    reactions: 'Each pushed scroll flutters upward, staggered like paper in a draught.',
    vocabulary: 'More frequent breaths of air through the hall; the motif on breathy flute.',
  },
  fire: {
    spell: 'fire',
    master: 'Master of Flame',
    character: 'Combustion: a low brassy flare and a crackling bed.',
    voice: 'brass',
    // A bold minor flare with the flat sixth burning against the fifth.
    motif: [[0, 3], [3, 3], [7, 3], [8, 6], [7, 9]],
    atmosphere: 'A crackling ember bed for as long as the chain burns.',
    reactions: 'Each burning scroll catches with a soft whump, in step with the flames spreading.',
    vocabulary: 'A darker, lower pad; the motif in low brass; embers crackle in the quiet.',
  },
  ice: {
    spell: 'ice',
    master: 'Master of Frost',
    character: 'Crystalline stasis: glass and celesta, high and cold.',
    voice: 'glass',
    // Ice crystals tumbling down from high up.
    motif: [[26, 2], [24, 2], [19, 2], [17, 2], [12, 8]],
    atmosphere: 'A high glassy shimmer held in the air, with the odd creak of settling ice.',
    reactions: 'The field crystallises with a swept chime; when the freeze ends, a crack and a melt.',
    vocabulary: 'Brighter pad and more glinting bells; the motif on glass.',
  },
  shock: {
    spell: 'shock',
    master: 'Master of Storms',
    character: 'Lightning: tremolo strings, the tritone, thunder.',
    voice: 'storm',
    // The storm interval: tonic to tritone, resolving up a semitone, then the octave.
    motif: [[0, 2], [6, 2], [7, 4], [12, 2], [6, 6]],
    atmosphere: 'A thunder roll rumbling away after the strike.',
    reactions: 'Each arc of the chain sparks, stepping through the motif as it jumps.',
    vocabulary: 'Tremolo strings on the motif; a restless, charged calm.',
  },
  alter: {
    spell: 'alter',
    master: 'Master of Ink',
    character: 'Ink rewriting itself: quill scratches and harpsichord plucks.',
    voice: 'quill',
    // A winding, chromatic swirl, like ink curling in water.
    motif: [[0, 2], [1, 2], [3, 2], [2, 2], [5, 2], [4, 6]],
    atmosphere: 'A short bubbling of ink after the spell.',
    reactions: 'Each rewritten scroll gets a quill scratch and a little ink drop.',
    vocabulary: 'Harpsichord-like plucks carry the motif; playful, curling lines.',
  },
  harvest: {
    spell: 'harvest',
    master: 'Master of Harvest',
    character: 'A warm cash-out: a strummed lute and a ripple of coins.',
    voice: 'lute',
    // A pastoral major phrase, falling then rising to the octave.
    motif: [[7, 2], [4, 2], [2, 2], [0, 2], [4, 2], [7, 2], [12, 6]],
    atmosphere: 'A golden shimmer for a moment after the sweep.',
    reactions: 'Every claimed scroll rings a coin, rising as they are gathered in.',
    vocabulary: 'Warm, open major colour; the motif on lute.',
  },
};

/** The music theme for a run: one master's spell, every master in turn ('grand'), or none. */
export type MusicTheme = SpellId | 'grand' | null;
