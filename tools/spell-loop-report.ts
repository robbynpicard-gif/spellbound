/**
 * D-132/D-134 report: the spell loop (Pressure → Casting → Depletion → Seeking → Replenishment).
 *
 * Seeded simulations of the REAL engine. The synthetic typist casts learned
 * spells by the documented `castDecision` policy and, when its bank is at most
 * half full, seeks spell scrolls (`seekTarget`). The pressure controller is on,
 * as in play. Each apprenticeship starts with its real starting bank.
 *
 * Compares the D-130 Academy (`'academy-d130'`) with the current Academy (D-134)
 * (`'academy'`), and shows the Academy's Endless (first three minutes) as the
 * owner's reference for the loop.
 *
 * Usage: bun tools/spell-loop-report.ts [--quick]
 * Diagnostic only: synthetic typists are not human players.
 */
import { WORDS } from '../src/data/wordList';
import { percentile, simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { ACADEMY_D130_RULES, ACADEMY_RULES, apprenticeshipEndless, apprenticeshipRun, learnedSpells, TRIALS, type Rules } from '../src/typel/apprenticeship';
import { startingBank } from '../src/typel/progression';

const quick = process.argv.includes('--quick');
const TRIALS_SHOWN = quick ? [3, 7] : [1, 3, 5, 7, 9];
const SPEEDS = quick ? [70, 120] : [60, 90, 120, 160];
const SEEDS = quick ? [11, 22] : [11, 22, 33, 44];

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '–');

/** Lengths (s) of every stretch with no pressure event, surge or climax on (calm or recovery). */
export function lulls(r: RunReport): number[] {
  const step = r.timeline.length > 1 ? r.timeline[1]!.t - r.timeline[0]!.t : 0.5;
  const out: number[] = [];
  let run = 0;
  for (const s of r.timeline) {
    if (s.event === 'calm' || s.event === 'recovery') run++;
    else if (run > 0) {
      out.push(run * step);
      run = 0;
    }
  }
  if (run > 0) out.push(run * step);
  return out;
}

export interface LoopSummary {
  cleared: number;
  capturesPerMin: number;
  /** Scrolls that stored a charge or fizzled, and spell scrolls lost to the Ward, per minute. */
  acquiredPerMin: number;
  lostScrollsPerMin: number;
  /** Share of time the learned bank was at least 75 % full (stockpiling). */
  stockShare: number;
  /** Low-pressure stretches (lulls) per minute. */
  lullsPerMin: number;
  minutes: number;
  meanLull: number;
  p90Lull: number;
  lullShare: number;
  castsPerMin: number;
  collectedPerMin: number;
  spellScrollsPerMin: number;
  fizzleShare: number;
  meanFill: number;
  lowShare: number;
  /** Share of time at least one learned spell has no charge left. */
  emptyShare: number;
  breaches: number;
}

export function summarizeLoop(runs: RunReport[]): LoopSummary {
  const per = (g: (r: RunReport) => number) => mean(runs.map((r) => g(r) / Math.max(1e-9, r.seconds / 60)));
  const all = runs.flatMap(lulls);
  const fills = runs.flatMap((r) => r.timeline.map((s) => s.bankFill).filter((v): v is number => v !== null));
  const step = (r: RunReport) => (r.timeline.length > 1 ? r.timeline[1]!.t - r.timeline[0]!.t : 0.5);
  return {
    cleared: runs.filter((r) => r.status === 'won').length / runs.length,
    capturesPerMin: per((r) => r.captured),
    acquiredPerMin: per((r) => r.spellsCollected.length),
    lostScrollsPerMin: per((r) => r.spellScrollsLost),
    stockShare: fills.length ? fills.filter((v) => v >= 0.75).length / fills.length : NaN,
    lullsPerMin: per((r) => lulls(r).length),
    minutes: mean(runs.map((r) => r.seconds / 60)),
    meanLull: mean(all),
    p90Lull: percentile(all, 0.9),
    lullShare: mean(runs.map((r) => (lulls(r).reduce((a, b) => a + b, 0)) / Math.max(1e-9, r.timeline.length * step(r)))),
    castsPerMin: per((r) => r.casts.length),
    collectedPerMin: per((r) => r.spellsCollected.length - r.fizzles),
    spellScrollsPerMin: per((r) => r.spellScrolls.length),
    fizzleShare: mean(runs.map((r) => (r.spellsCollected.length ? r.fizzles / r.spellsCollected.length : 0))),
    meanFill: mean(fills),
    emptyShare: (() => { const e = runs.flatMap((r) => r.timeline.map((x) => x.emptySpells).filter((v): v is number => v !== null)); return e.length ? e.filter((v) => v > 0).length / e.length : NaN; })(),
    lowShare: fills.length ? fills.filter((v) => v <= 0.25).length / fills.length : NaN,
    breaches: mean(runs.map((r) => r.missed)),
  };
}

export function runLoop(rules: Rules, trial: number, wpm: number, seed: number, varieties?: false): RunReport {
  const spells = learnedSpells(trial);
  return simulate({
    plan: apprenticeshipRun(rules, trial, 'learn', { spells }), words: WORDS, seed, typist: { ...typistAt(wpm), casts: true, seeks: true },
    initialSpells: startingBank(TRIALS[trial - 1]!, spells), maxSeconds: 1500, sampleEvery: 0.5, varieties,
  });
}

export function runEndless(rules: Rules, trial: number, wpm: number, seed: number, seconds = 180): RunReport {
  const spells = learnedSpells(trial);
  return simulate({
    config: apprenticeshipEndless(rules, trial, spells), words: WORDS, seed, typist: { ...typistAt(wpm), casts: true, seeks: true },
    initialSpells: startingBank(TRIALS[trial - 1]!, spells), maxSeconds: seconds, sampleEvery: 0.5,
  });
}

const pct = (v: number) => `${f(v * 100, 0)}%`;
const pair = (b: number, a: number, g: (v: number) => string) => `${g(b)} → ${g(a)}`;
const row = (label: string, b: LoopSummary, a: LoopSummary) => [
  label, pair(b.cleared, a.cleared, pct), pair(b.minutes, a.minutes, (v) => f(v)),
  pair(b.lullsPerMin, a.lullsPerMin, (v) => f(v)), pair(b.meanLull, a.meanLull, (v) => f(v)), pair(b.p90Lull, a.p90Lull, (v) => f(v)), pair(b.lullShare, a.lullShare, pct),
  pair(b.capturesPerMin, a.capturesPerMin, (v) => f(v, 0)), pair(b.castsPerMin, a.castsPerMin, (v) => f(v)), pair(b.acquiredPerMin, a.acquiredPerMin, (v) => f(v)),
  pair(b.fizzleShare, a.fizzleShare, pct), pair(b.lostScrollsPerMin, a.lostScrollsPerMin, (v) => f(v)),
  pair(b.emptyShare, a.emptyShare, pct), pair(b.lowShare, a.lowShare, pct), pair(b.stockShare, a.stockShare, pct), pair(b.breaches, a.breaches, (v) => f(v)),
].join(' | ').replace(/^/, '| ').concat(' |');

const HEADER = '| Exam · WPM | Cleared | Minutes | Lulls/min | Mean lull s | p90 lull s | Time in lulls | Captures/min | Casts/min | Scrolls claimed/min | Claimed for a full spell | Spell scrolls lost/min | Time a learned spell is empty | Time bank ≤ 25 % | Time bank ≥ 75 % | Breaches |\n' + '|---'.repeat(16) + '|';

export const BASELINE: Rules = ACADEMY_D130_RULES;

if (import.meta.main) {
  console.log(`## Academy apprenticeships: D-130 → current (${SEEDS.length} seeds, casting and seeking typist, controller on)\n`);
  console.log(HEADER);
  for (const trial of TRIALS_SHOWN)
    for (const wpm of SPEEDS) {
      const [b, a] = [BASELINE, ACADEMY_RULES].map((rules) => summarizeLoop(SEEDS.map((seed) => runLoop(rules, trial, wpm, seed))));
      console.log(row(`${trial} · ${wpm}`, b!, a!));
      console.error(`trial ${trial} @ ${wpm} done`);
    }
  console.log(`\n## Reference: the Academy's Endless, first 3 minutes: D-130 → current\n`);
  console.log(HEADER);
  for (const trial of TRIALS_SHOWN.filter((t) => t >= 3))
    for (const wpm of SPEEDS.slice(1, 3)) {
      const [b, a] = [BASELINE, ACADEMY_RULES].map((rules) => summarizeLoop(SEEDS.map((seed) => runEndless(rules, trial, wpm, seed))));
      console.log(row(`${trial} · ${wpm}`, b!, a!));
    }
}
