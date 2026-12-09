/**
 * D-164 Stage D: each magical discipline's audiovisual identity, in one
 * reusable table (owner brief §11). The Academy's phase runes and transitions
 * use the hue today; the atmosphere and motif notes are the brief for later
 * art and sound production, so the Academy, Arcane Trials and other modes can
 * share one identity per discipline. Music already follows the discipline's
 * theme (D-155 MusicTheme).
 *
 * Placeholder: lightweight hooks, not final art.
 */
import type { SpellId } from '../gameplay/SpellManager';
import { SPELL_HUE } from './render/paint';

export interface DisciplineIdentity {
  /** Rune and accent colour (0xRRGGBB). */
  hue: number;
  /** The atmosphere the world should take on (brief §11). */
  atmosphere: string;
  /** Sound motif notes for production. */
  motif: string;
}

const hex = (s: string) => parseInt(s.replace('#', ''), 16);

export const DISCIPLINE_IDENTITY: Readonly<Record<SpellId, DisciplineIdentity>> = {
  slow: { hue: hex(SPELL_HUE.slow), atmosphere: 'Clockwork, pendulums', motif: 'Stretched notes and echoes' },
  barrier: { hue: hex(SPELL_HUE.barrier), atmosphere: 'Brass, protective structures', motif: 'Resonant metallic tones' },
  wind: { hue: hex(SPELL_HUE.wind), atmosphere: 'Fluttering parchment, moving fabrics', motif: 'Airy textures' },
  fire: { hue: hex(SPELL_HUE.fire), atmosphere: 'Furnace warmth, embers', motif: 'Powerful musical accents' },
  ice: { hue: hex(SPELL_HUE.ice), atmosphere: 'Crystalline frost, muted ambience', motif: 'Delicate chimes' },
  shock: { hue: hex(SPELL_HUE.shock), atmosphere: 'Copper, electrical arcs', motif: 'Sharp energetic sounds' },
  alter: { hue: hex(SPELL_HUE.alter), atmosphere: 'Folding parchment, shifting runes', motif: 'Playful transformation' },
  harvest: { hue: hex(SPELL_HUE.harvest), atmosphere: 'Golden threads, abundance', motif: 'Harmonic resolution' },
};

/** The Grandmaster's identity: every discipline at once (gold). */
export const GRAND_IDENTITY: DisciplineIdentity = { hue: 0xd9a441, atmosphere: 'Every discipline at once', motif: 'All eight motifs in counterpoint' };

export const disciplineIdentity = (spell: SpellId | null): DisciplineIdentity => (spell ? DISCIPLINE_IDENTITY[spell] : GRAND_IDENTITY);
