/**
 * D-130 report: the rebalanced Academy against the D-128 baseline.
 *
 * Seeded simulations of the REAL engine with a synthetic typist that casts
 * learned spells by a simple documented policy (DirectorSimulation
 * castDecision), the pressure controller on (as in play), each apprenticeship
 * started with its real starting bank. Prints Markdown tables.
 *
 * Usage: bun tools/academy-rebalance-report.ts [--quick]
 * Diagnostic only: synthetic typists are not human players.
 */
import { WORDS } from '../src/data/wordList';
import { simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { ACADEMY_BASELINE_RULES, ACADEMY_RULES, apprenticeshipRun, learnedSpells, TRIALS, type Rules } from '../src/typel/apprenticeship';
import { startingBank } from '../src/typel/progression';

const quick = process.argv.includes('--quick');
const TRIALS_SHOWN = quick ? [1, 5, 9] : [1, 3, 5, 7, 9];
const SPEEDS = quick ? [70, 120] : [60, 90, 120, 160];
const SEEDS = quick ? [11, 22] : [11, 22, 33, 44];

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '–');

export interface Summary {
  cleared: number;
  minutes: number;
  clearMinutes: number;
  scrollsPerMin: number;
  spellScrollsPerMin: number;
  collectedPerMin: number;
  castsPerMin: number;
  meanLength: number;
  shortShare: number;
  fall: number;
  peakDemand: number;
  restDemand: number;
  preSurgeShare: number;
  /** Scrolls arriving per minute while a surge (or the boss climax) is on, and during the rest after it. */
  peakArrivals: number;
  restArrivals: number;
  /** Mean time-to-Ward (s) of scrolls arriving during peaks and rests. */
  peakFall: number;
  restFall: number;
  /** Scrolls that reached the Ward, per run. */
  breaches: number;
}

/** Scrolls per minute and their mean fall time while the timeline shows one of `events`. */
function arrivals(r: RunReport, events: string[]): { perMin: number; fall: number } {
  const step = r.timeline.length > 1 ? r.timeline[1]!.t - r.timeline[0]!.t : 0.5;
  const eventAt = (t: number) => r.timeline[Math.min(r.timeline.length - 1, Math.max(0, Math.round((t - r.timeline[0]!.t) / step)))]?.event ?? 'calm';
  const minutes = (r.timeline.filter((s) => events.includes(s.event)).length * step) / 60;
  const hits = r.spawns.filter((s) => events.includes(eventAt(s.seconds)));
  return { perMin: minutes > 0 ? hits.length / minutes : NaN, fall: mean(hits.map((s) => s.fallSeconds)) };
}

/** Share of spell scrolls that appeared in the 7 s before a surge began. */
function preSurgeShare(r: RunReport): number {
  const starts: number[] = [];
  let prev = '';
  for (const s of r.timeline) {
    if (s.event === 'surge' && prev !== 'surge') starts.push(s.t);
    prev = s.event;
  }
  if (r.spellScrolls.length === 0) return 0;
  return r.spellScrolls.filter((t) => starts.some((s) => s - t > 0 && s - t <= 7)).length / r.spellScrolls.length;
}

export function runOne(rules: Rules, trial: number, wpm: number, seed: number, casts = true): RunReport {
  const spells = learnedSpells(trial);
  return simulate({
    plan: apprenticeshipRun(rules, trial, 'learn', { spells }), words: WORDS, seed, typist: { ...typistAt(wpm), casts },
    initialSpells: startingBank(TRIALS[trial - 1]!, spells), maxSeconds: 1500, sampleEvery: 0.5,
  });
}

export function summarize(runs: RunReport[]): Summary {
  const per = (f: (r: RunReport) => number) => mean(runs.map((r) => f(r) / Math.max(1e-9, r.seconds / 60)));
  const demand = (r: RunReport, events: string[]) => r.timeline.filter((s) => events.includes(s.event)).map((s) => s.requiredCps);
  const won = runs.filter((r) => r.status === 'won');
  return {
    cleared: won.length / runs.length,
    minutes: mean(runs.map((r) => r.seconds / 60)),
    clearMinutes: won.length ? mean(won.map((r) => r.seconds / 60)) : NaN,
    scrollsPerMin: per((r) => r.spawns.length),
    spellScrollsPerMin: per((r) => r.spellScrolls.length),
    collectedPerMin: per((r) => r.spellsCollected.length),
    castsPerMin: per((r) => r.casts.length),
    meanLength: mean(runs.flatMap((r) => r.spawns.map((s) => s.length))),
    shortShare: mean(runs.flatMap((r) => r.spawns.map((s) => (s.length <= 3 ? 1 : 0)))),
    fall: mean(runs.flatMap((r) => r.spawns.map((s) => s.fallSeconds))),
    peakDemand: mean(runs.flatMap((r) => demand(r, ['surge', 'climax']))),
    restDemand: mean(runs.flatMap((r) => demand(r, ['recovery']))),
    preSurgeShare: mean(runs.map(preSurgeShare)),
    peakArrivals: mean(runs.map((r) => arrivals(r, ['surge', 'climax']).perMin).filter(Number.isFinite)),
    restArrivals: mean(runs.map((r) => arrivals(r, ['recovery']).perMin).filter(Number.isFinite)),
    peakFall: mean(runs.map((r) => arrivals(r, ['surge', 'climax']).fall).filter(Number.isFinite)),
    restFall: mean(runs.map((r) => arrivals(r, ['recovery']).fall).filter(Number.isFinite)),
    breaches: mean(runs.map((r) => r.missed)),
  };
}

if (import.meta.main) {
  const rows: string[] = [];
  for (const trial of TRIALS_SHOWN)
    for (const wpm of SPEEDS) {
      const [b, a] = [ACADEMY_BASELINE_RULES, ACADEMY_RULES].map((rules) => summarize(SEEDS.map((seed) => runOne(rules, trial, wpm, seed))));
      rows.push(`| ${trial} | ${wpm} | ${f(b!.cleared * 100, 0)}% → ${f(a!.cleared * 100, 0)}% | ${f(b!.clearMinutes)} → ${f(a!.clearMinutes)} | ${f(b!.scrollsPerMin)} → ${f(a!.scrollsPerMin)} | ${f(b!.fall, 2)} → ${f(a!.fall, 2)} | ${f(b!.peakArrivals, 0)}/${f(b!.restArrivals, 0)} → ${f(a!.peakArrivals, 0)}/${f(a!.restArrivals, 0)} | ${f(b!.peakFall, 1)}/${f(b!.restFall, 1)} → ${f(a!.peakFall, 1)}/${f(a!.restFall, 1)} | ${f(b!.breaches, 1)} → ${f(a!.breaches, 1)} | ${f(b!.spellScrollsPerMin)} → ${f(a!.spellScrollsPerMin)} | ${f(b!.castsPerMin)} → ${f(a!.castsPerMin)} | ${f(b!.preSurgeShare * 100, 0)}% → ${f(a!.preSurgeShare * 100, 0)}% | ${f(b!.meanLength, 2)} → ${f(a!.meanLength, 2)} | ${f(b!.shortShare * 100, 0)}% → ${f(a!.shortShare * 100, 0)}% |`);
      console.error(`trial ${trial} @ ${wpm} done`);
    }
  console.log(`## Academy: D-128 baseline → D-130 (${SEEDS.length} seeds, casting typist, controller on)\n`);
  console.log('| Exam | WPM | Cleared | Minutes to clear | Scrolls/min | Mean fall s | Arrivals/min peak/rest | Fall s peak/rest | Breaches | Spell scrolls/min | Casts/min | Spell scrolls before a surge | Mean length | Words ≤ 3 |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) console.log(r);

  // The same battlefields with a typist who never casts: how much the spells are needed.
  console.log(`\n## Without spells: the same typist never casts (${SEEDS.length} seeds)\n`);
  console.log('| Exam | WPM | Cleared | Breaches per run | With spells: breaches per run |');
  console.log('|---|---|---|---|---|');
  for (const trial of TRIALS_SHOWN.filter((t) => t >= 3))
    for (const wpm of SPEEDS.slice(0, 2)) {
      const [b, a] = [ACADEMY_BASELINE_RULES, ACADEMY_RULES].map((rules) => summarize(SEEDS.map((seed) => runOne(rules, trial, wpm, seed, false))));
      const [bc, ac] = [ACADEMY_BASELINE_RULES, ACADEMY_RULES].map((rules) => summarize(SEEDS.map((seed) => runOne(rules, trial, wpm, seed))));
      console.log(`| ${trial} | ${wpm} | ${f(b!.cleared * 100, 0)}% → ${f(a!.cleared * 100, 0)}% | ${f(b!.breaches, 1)} → ${f(a!.breaches, 1)} | ${f(bc!.breaches, 1)} → ${f(ac!.breaches, 1)} |`);
    }
}
