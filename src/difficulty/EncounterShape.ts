/**
 * D-163 / D-164: authored encounter shapes for the redesigned Academy.
 *
 * A shape describes how one segment of an apprenticeship moves the
 * battlefield, on top of the Difficulty Director and its bounded adaptation.
 * It acts only on arrivals, descent, how many scrolls share the field, where
 * scrolls enter and whether they come in groups. It never touches scoring,
 * spells or word choice (word lengths are nudged only through the Director's
 * own length mix, see DirectorSpec.lengthBias).
 *
 * Everything is a pure function of the segment's progress and elapsed time,
 * or a draw from the shape's own seeded stream, so runs replay exactly.
 * Every number is EXPERIMENTAL (owner direction D-163: tuning is a start).
 */
import { SeededRandom } from '../core/Random';

export interface EncounterWave {
  /** Seconds per cycle. */
  period: number;
  /** Share of each cycle that is the "stream" (the rest is the recovery). 0–1. */
  duty: number;
  /** Spawn interval × (1 − spawn) during a stream, × (1 + spawn × relief) during a recovery. */
  spawn: number;
  /** Fall time × (1 − fall) during a stream. Absent = 0. */
  fall?: number;
  /** Extra scrolls allowed together during a stream (negative during recovery = −relief share). */
  extra?: number;
  /** How deep the recovery is, relative to the stream (0 = no recovery dip). Absent = 0.5. */
  relief?: number;
}

export interface EncounterGroups {
  /** Chance a spawn starts a group. */
  chance: number;
  /** Scrolls in a group, leader included (inclusive range). */
  size: readonly [number, number];
  /** Time between the group's scrolls (milliseconds). */
  gapMs: number;
  /** 'cluster': close together (Shock's crowds); 'spread': far apart at the same speed (Barrier's competing arrivals). */
  layout: 'cluster' | 'spread';
  /** Cluster half-width in field pixels. */
  spread?: number;
}

export interface EncounterShape {
  /** Spawn interval multiplier at the segment's start and end (lower = more scrolls). */
  spawn?: readonly [number, number];
  /** Fall time multiplier at the start and end (lower = faster). */
  fall?: readonly [number, number];
  /** Extra scrolls allowed together at the start and end. */
  extra?: readonly [number, number];
  /** Alternating streams and recoveries. */
  wave?: EncounterWave;
  /** Scrolls entering partway down: chance and depth range (share of the field height). */
  stagger?: { chance: number; depth: readonly [number, number] };
  /** Scrolls arriving together. */
  groups?: EncounterGroups;
}

export interface ShapeEffect {
  spawn: number;
  fall: number;
  extra: number;
  /** True during a wave's stream. */
  stream: boolean;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** The shape's effect at segment progress `p` (0–1) and `seconds` into the segment. */
export function shapeAt(shape: EncounterShape | null | undefined, p: number, seconds: number): ShapeEffect {
  if (!shape) return { spawn: 1, fall: 1, extra: 0, stream: false };
  const t = clamp01(p);
  let spawn = shape.spawn ? lerp(shape.spawn[0], shape.spawn[1], t) : 1;
  let fall = shape.fall ? lerp(shape.fall[0], shape.fall[1], t) : 1;
  let extra = shape.extra ? lerp(shape.extra[0], shape.extra[1], t) : 0;
  let stream = false;
  const w = shape.wave;
  if (w && w.period > 0) {
    const phase = ((seconds % w.period) + w.period) % w.period / w.period;
    stream = phase < w.duty;
    const relief = w.relief ?? 0.5;
    if (stream) {
      spawn *= 1 - w.spawn;
      fall *= 1 - (w.fall ?? 0);
      extra += w.extra ?? 0;
    } else {
      spawn *= 1 + w.spawn * relief;
      fall *= 1 + (w.fall ?? 0) * relief;
      extra -= (w.extra ?? 0) * relief;
    }
  }
  return { spawn: Math.max(0.15, spawn), fall: Math.max(0.3, fall), extra: Math.round(extra), stream };
}

/** Problems with a shape (empty = valid). */
export function encounterShapeProblems(shape: unknown): string[] {
  if (shape === undefined || shape === null) return [];
  if (typeof shape !== 'object') return ['encounter must be an object'];
  const s = shape as Record<string, unknown>;
  const out: string[] = [];
  const pair = (k: string, lo: number, hi: number) => {
    const v = s[k];
    if (v === undefined) return;
    if (!Array.isArray(v) || v.length !== 2 || v.some((x) => typeof x !== 'number' || !Number.isFinite(x) || x < lo || x > hi)) out.push(`encounter.${k} must be two numbers from ${lo} to ${hi}`);
  };
  pair('spawn', 0.15, 4);
  pair('fall', 0.3, 3);
  pair('extra', -6, 8);
  const w = s.wave as Record<string, unknown> | undefined;
  if (w !== undefined) {
    const ok = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
    if (!ok(w.period, 2, 120) || !ok(w.duty, 0.05, 0.95) || !ok(w.spawn, 0, 0.85) || (w.fall !== undefined && !ok(w.fall, 0, 0.6)) || (w.extra !== undefined && !ok(w.extra, 0, 6)) || (w.relief !== undefined && !ok(w.relief, 0, 2)))
      out.push('encounter.wave is out of range');
  }
  const st = s.stagger as { chance?: unknown; depth?: unknown } | undefined;
  if (st !== undefined && (typeof st.chance !== 'number' || st.chance < 0 || st.chance > 1 || !Array.isArray(st.depth) || st.depth.length !== 2 || (st.depth as number[]).some((d) => d < 0 || d > 0.7)))
    out.push('encounter.stagger is out of range');
  const g = s.groups as Partial<EncounterGroups> | undefined;
  if (g !== undefined && (typeof g.chance !== 'number' || g.chance < 0 || g.chance > 1 || !Array.isArray(g.size) || g.size[0]! < 2 || g.size[1]! < g.size[0]! || g.size[1]! > 5
    || typeof g.gapMs !== 'number' || g.gapMs < 0 || g.gapMs > 2000 || (g.layout !== 'cluster' && g.layout !== 'spread')))
    out.push('encounter.groups is out of range');
  return out;
}

/** Where and how the next scroll enters (from a shape's own seeded stream). */
export interface ShapeStep {
  /** Start height as a share of the field (0 = top). */
  startShare: number;
  /** This scroll is part of a group: the leader (index 0) or a follower. */
  group: { index: number; size: number; layout: EncounterGroups['layout']; spread: number; gapMs: number } | null;
}

/**
 * The per-spawn sampler. Exactly four draws per scroll, always in the same
 * order, on its own stream: turning a shape on never changes word choice,
 * spells, lanes or any other stream.
 */
export class EncounterSampler {
  private readonly rng: SeededRandom;
  private pending: { left: number; index: number; size: number; layout: EncounterGroups['layout']; spread: number; gapMs: number } | null = null;

  constructor(seed: number) {
    this.rng = new SeededRandom(seed >>> 0);
  }

  /** Forget an unfinished group (a new segment begins). */
  reset(): void {
    this.pending = null;
  }

  /** Followers still owed by the current group (the engine shortens the next gap for them). */
  get followerGapMs(): number | null {
    return this.pending && this.pending.left > 0 ? this.pending.gapMs : null;
  }

  next(shape: EncounterShape | null | undefined): ShapeStep {
    const rStagger = this.rng.next();
    const rDepth = this.rng.next();
    const rGroup = this.rng.next();
    const rSize = this.rng.next();
    let group: ShapeStep['group'] = null;
    if (this.pending && this.pending.left > 0) {
      this.pending.index++;
      this.pending.left--;
      const p = this.pending;
      group = { index: p.index, size: p.size, layout: p.layout, spread: p.spread, gapMs: p.gapMs };
      if (p.left <= 0) this.pending = null;
    } else if (shape?.groups && rGroup < shape.groups.chance) {
      const g = shape.groups;
      const size = g.size[0] + Math.floor(rSize * (g.size[1] - g.size[0] + 1));
      const spread = g.spread ?? 110;
      this.pending = { left: size - 1, index: 0, size, layout: g.layout, spread, gapMs: g.gapMs };
      group = { index: 0, size, layout: g.layout, spread, gapMs: g.gapMs };
    }
    // Followers enter at the top with their leader; only free scrolls are staggered.
    const st = shape?.stagger;
    const startShare = !group && st && rStagger < st.chance ? st.depth[0] + (st.depth[1] - st.depth[0]) * rDepth : 0;
    return { startShare, group };
  }
}
