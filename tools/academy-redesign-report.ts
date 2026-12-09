/**
 * D-164: seeded comparison of the redesigned Academy (academyRun) against the
 * D-162 continuous apprenticeship (apprenticeshipRun). Run with `bun tools/academy-redesign-report.ts`.
 * Prints per apprenticeship and typing speed: clear rate, active minutes, phase
 * lengths, the longest stretch without a milestone, casts per minute, breaches and score.
 */
import { WORDS } from '../src/data/wordList';
import { simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { academyRun } from '../src/typel/academy';
import { ACADEMY_RULES, apprenticeshipRun, learnedSpells } from '../src/typel/apprenticeship';

export interface Summary {
  trial: number;
  wpm: number;
  cleared: number;
  minutes: number;
  phases: Record<string, number>;
  longestGap: number;
  castsPerMin: number;
  breaches: number;
  score: number;
  segments: number;
}

const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

export function runAcademy(redesign: boolean, trial: number, wpm: number, seed: number): RunReport {
  const spells = learnedSpells(trial);
  return simulate({
    plan: redesign ? academyRun(trial, 'learn', { spells }) : apprenticeshipRun(ACADEMY_RULES, trial, 'learn', { spells }),
    words: WORDS, seed, typist: { ...typistAt(wpm), casts: true, seeks: true }, maxSeconds: 1500, sampleEvery: 1,
  });
}

/** Seconds spent in each phase, and the longest stretch between milestones (start, checkpoints, end). */
export function phaseTimes(r: RunReport): { phases: Record<string, number>; longestGap: number } {
  const marks = [0, ...r.checkpoints.map((c) => c.t), r.seconds];
  const phases: Record<string, number> = {};
  let phase = 'learn';
  for (let i = 0; i < marks.length - 1; i++) {
    phases[phase] = (phases[phase] ?? 0) + (marks[i + 1]! - marks[i]!);
    phase = r.checkpoints[i]?.phase ?? phase;
  }
  let longestGap = 0;
  for (let i = 0; i < marks.length - 1; i++) longestGap = Math.max(longestGap, marks[i + 1]! - marks[i]!);
  return { phases, longestGap };
}

export function summarize(redesign: boolean, trial: number, wpm: number, seeds: readonly number[]): Summary {
  const runs = seeds.map((s) => runAcademy(redesign, trial, wpm, s));
  const pt = runs.map(phaseTimes);
  const keys = ['learn', 'master', 'boss'];
  return {
    trial, wpm,
    cleared: runs.filter((r) => r.status === 'won').length / runs.length,
    minutes: mean(runs.map((r) => r.seconds / 60)),
    phases: Object.fromEntries(keys.map((k) => [k, mean(pt.map((p) => p.phases[k] ?? 0))])),
    longestGap: mean(pt.map((p) => p.longestGap)),
    castsPerMin: mean(runs.map((r) => r.casts.length / (r.seconds / 60))),
    breaches: mean(runs.map((r) => r.missed)),
    score: mean(runs.map((r) => r.score)),
    segments: mean(runs.map((r) => r.checkpoints.length + 1)),
  };
}

if (import.meta.main) {
  const seeds = [11, 22, 33];
  const f = (v: number, d = 1) => v.toFixed(d);
  console.log('| Trial | WPM | Build | Cleared | Minutes | Learn s | Master s | Exam s | Longest gap s | Casts/min | Breaches | Score |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const trial of [1, 2, 3, 4, 5, 6, 7, 8, 9]) for (const wpm of [50, 70, 90, 120]) for (const redesign of [false, true]) {
    const s = summarize(redesign, trial, wpm, seeds);
    console.log(`| ${trial} | ${wpm} | ${redesign ? 'D-164' : 'D-162'} | ${Math.round(s.cleared * 100)}% | ${f(s.minutes)} | ${f(s.phases.learn!, 0)} | ${f(s.phases.master!, 0)} | ${f(s.phases.boss!, 0)} | ${f(s.longestGap, 0)} | ${f(s.castsPerMin)} | ${f(s.breaches)} | ${Math.round(s.score).toLocaleString()} |`);
  }
}
