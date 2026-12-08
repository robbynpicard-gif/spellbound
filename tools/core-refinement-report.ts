/**
 * D-137/D-138 report: core gameplay refinement against the D-136 baseline.
 *
 * Seeded simulations of the REAL engine. Typists from `typistAt` cast by the
 * documented `castDecision` policy and seek spell scrolls when their bank is at
 * most half full (`seekTarget`). Each Academy apprenticeship starts with its
 * real starting bank, with the D-116 controller on, as in play. Arcade runs The
 * Hundred Levels with all eight spells and no adaptation.
 *
 * Pressure is measured from the typist's side: load = the letter rate needed to
 * clear the field before anything lands ÷ the typist's own rate. A peak is a
 * stretch of at least 1 s at load ≥ 0.75 (its intensity: mean load, capped at 2);
 * a low-pressure stretch is load < 0.3.
 *
 * Usage: bun tools/core-refinement-report.ts [--quick] [--academy] [--arcade]
 * Diagnostic only: synthetic typists are not human players.
 */
import { WORDS } from '../src/data/wordList';
import { ARCADE_D136_TUNING, ARCADE_TUNING, arcadeCurve, type ArcadeTuning } from '../src/difficulty/ArcadeCurve';
import { cpsOf, percentile, simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import { ACADEMY_D136_RULES, ACADEMY_RULES, apprenticeshipRun, learnedSpells, SPELL_ORDER, TRIALS, type Rules } from '../src/typel/apprenticeship';
import { startingBank } from '../src/typel/progression';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const only = args.includes('--academy') ? 'academy' : args.includes('--arcade') ? 'arcade' : 'both';
const list = (name: string) => process.env[name]?.split(',').map(Number);
const SEEDS = list('SEEDS') ?? (quick ? [11, 22] : [11, 22, 33, 44]);
const EXAMS = list('EXAMS') ?? (quick ? [1, 3, 7] : [1, 2, 3, 4, 5, 7, 9]);
const ACADEMY_WPM = list('WPM') ?? (quick ? [60, 120] : [60, 90, 120, 160]);
const ARCADE_WPM = list('AWPM') ?? (quick ? [90, 160, 240] : [60, 90, 120, 160, 200, 240]);
const ARCADE_CAP_S = 60 * 90;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '–');
const pct = (v: number) => (Number.isFinite(v) ? `${(v * 100).toFixed(0)}%` : '–');
const pair = (b: number, a: number, g: (v: number) => string) => `${g(b)} → ${g(a)}`;

/** Stretches (s) where `pred` holds on the timeline; the samples' load is requiredCps ÷ the typist's rate. */
function stretches(r: RunReport, cps: number, pred: (load: number) => boolean, from = 0, to = Infinity): { length: number; maxLoad: number }[] {
  const tl = r.timeline.filter((s) => s.t >= from && s.t < to);
  const step = tl.length > 1 ? tl[1]!.t - tl[0]!.t : 0.5;
  const out: { length: number; maxLoad: number }[] = [];
  let run = 0;
  let sum = 0;
  for (const s of tl) {
    const load = s.requiredCps / cps;
    if (pred(load)) {
      run++;
      // Intensity: mean load across the stretch, capped at 2 (the measure spikes as a scroll touches the Ward).
      sum += Math.min(2, load);
    } else if (run > 0) {
      out.push({ length: run * step, maxLoad: sum / run });
      run = 0;
      sum = 0;
    }
  }
  if (run > 0) out.push({ length: run * step, maxLoad: sum / run });
  return out;
}

export interface Summary {
  runs: number;
  cleared: number;
  minutes: number;
  breaches: number;
  capturesPerMin: number;
  peaksPerMin: number;
  peakSeconds: number;
  peakLoad: number;
  peakShare: number;
  lowMean: number;
  lowP90: number;
  lowShare: number;
  firstCombo: number;
  firstRush: number;
  firstCast: number;
  castsPerMin: number;
  acquiredPerMin: number;
  wastedShare: number;
  lostPerMin: number;
  fullShare: number;
  lowBankShare: number;
  emptySpellShare: number;
}

/** `window` = [from, to) seconds of each run to measure (default: the whole run). */
export function summarize(runs: Run[], wpm: number, window: [number, number] = [0, Infinity]): Summary {
  const cps = cpsOf(typistAt(wpm));
  const [from, to] = window;
  const span = (r: RunReport) => Math.max(1e-9, Math.min(r.seconds, to) - from) / 60;
  const inWin = (t: number) => t >= from && t < to;
  const per = (g: (r: RunReport) => number) => mean(runs.map((r) => g(r) / span(r)));
  const peaks = runs.map((r) => stretches(r, cps, (l) => l >= 0.75, from, to).filter((p) => p.length >= 1));
  const lows = runs.map((r) => stretches(r, cps, (l) => l < 0.3, from, to));
  const tl = runs.flatMap((r) => r.timeline.filter((s) => inWin(s.t)));
  const fills = tl.map((s) => s.bankFill).filter((v): v is number => v !== null);
  const learnedCount = (r: Run) => Math.max(1, r.learned ?? 1);
  const first = (xs: (number | null)[]) => {
    const got = xs.filter((x): x is number => x !== null && inWin(x));
    // Runs that never got there count at the window's end (a lower bound).
    return got.length ? mean(xs.map((x, i) => (x !== null && inWin(x) ? x : Math.min(runs[i]!.seconds, to)))) : NaN;
  };
  return {
    runs: runs.length,
    cleared: runs.filter((r) => r.status === 'won').length / runs.length,
    minutes: mean(runs.map((r) => r.seconds / 60)),
    breaches: mean(runs.map((r) => r.missed)),
    capturesPerMin: per((r) => r.captureTimes.filter(inWin).length),
    peaksPerMin: mean(peaks.map((p, i) => p.length / span(runs[i]!))),
    peakSeconds: mean(peaks.flat().map((p) => p.length)),
    peakLoad: mean(peaks.flat().map((p) => p.maxLoad)),
    peakShare: mean(peaks.map((p, i) => p.reduce((a, x) => a + x.length, 0) / (span(runs[i]!) * 60))),
    lowMean: mean(lows.flat().map((p) => p.length)),
    lowP90: percentile(lows.flat().map((p) => p.length), 0.9),
    lowShare: mean(lows.map((p, i) => p.reduce((a, x) => a + x.length, 0) / (span(runs[i]!) * 60))),
    firstCombo: first(runs.map((r) => r.firsts.combo2)),
    firstRush: first(runs.map((r) => r.firsts.rush)),
    firstCast: first(runs.map((r) => r.casts[0]?.t ?? null)),
    castsPerMin: per((r) => r.casts.filter((c) => inWin(c.t)).length),
    acquiredPerMin: per((r) => r.spellsCollected.filter(inWin).length),
    wastedShare: mean(runs.map((r) => (r.spellsCollected.length ? r.fizzles / r.spellsCollected.length : 0))),
    lostPerMin: per((r) => r.spellScrollsLost),
    fullShare: fills.length ? fills.filter((v) => v >= 0.75).length / fills.length : NaN,
    lowBankShare: fills.length ? fills.filter((v) => v <= 0.25).length / fills.length : NaN,
    emptySpellShare: mean(runs.flatMap((r) => r.timeline.filter((s) => inWin(s.t) && s.emptySpells !== null).map((s) => s.emptySpells! / learnedCount(r)))),
  };
}

/** A run plus how many spells it could hold (report-only). */
type Run = RunReport & { learned?: number };

export function academyRun(rules: Rules, trial: number, wpm: number, seed: number, casts = true): Run {
  const spells = learnedSpells(trial);
  const r = simulate({
    plan: apprenticeshipRun(rules, trial, 'learn', { spells }), words: WORDS, seed, typist: { ...typistAt(wpm), casts, seeks: casts },
    initialSpells: startingBank(TRIALS[trial - 1]!, spells), maxSeconds: 1500, sampleEvery: 0.5,
  });
  return { ...r, learned: spells.length };
}

export function arcadeRun(t: ArcadeTuning, wpm: number, seed: number, casts = true, maxSeconds = ARCADE_CAP_S): Run {
  const curve = arcadeCurve([...SPELL_ORDER], t);
  const r = simulate({
    config: curve.config(1), arcade: curve, words: WORDS, seed, typist: { ...typistAt(wpm), casts, seeks: casts }, maxSeconds, sampleEvery: 0.5,
  });
  return { ...r, learned: SPELL_ORDER.length };
}

/** Highest level reached (101 = cleared). */
export const reached = (r: RunReport) => (r.status === 'won' ? 101 : r.arcadeLevels.at(-1)?.level ?? 1);
const levelAt = (r: RunReport, t: number) => [{ t: 0, level: 1 }, ...r.arcadeLevels].filter((x) => x.t <= t).at(-1)!.level;

const ACADEMY_HEADER = '| Exam · WPM | Cleared | Breaches | Minutes | Captures/min | Peaks/min | Peak s | Peak load | Time in peaks | Low-pressure mean / p90 s | Time low | First cast s | Casts/min | Scrolls claimed/min | Claimed for a full spell | Bank ≥ 75 % | Bank ≤ 25 % | Learned spells empty |\n' + '|---'.repeat(18) + '|';
const academyRow = (label: string, b: Summary, a: Summary) => `| ${[
  label, pair(b.cleared, a.cleared, pct), pair(b.breaches, a.breaches, (v) => f(v)), pair(b.minutes, a.minutes, (v) => f(v)), pair(b.capturesPerMin, a.capturesPerMin, (v) => f(v, 0)),
  pair(b.peaksPerMin, a.peaksPerMin, (v) => f(v)), pair(b.peakSeconds, a.peakSeconds, (v) => f(v)), pair(b.peakLoad, a.peakLoad, (v) => f(v, 2)), pair(b.peakShare, a.peakShare, pct),
  `${f(b.lowMean)} / ${f(b.lowP90)} → ${f(a.lowMean)} / ${f(a.lowP90)}`, pair(b.lowShare, a.lowShare, pct),
  pair(b.firstCast, a.firstCast, (v) => f(v, 0)), pair(b.castsPerMin, a.castsPerMin, (v) => f(v)), pair(b.acquiredPerMin, a.acquiredPerMin, (v) => f(v)), pair(b.wastedShare, a.wastedShare, pct),
  pair(b.fullShare, a.fullShare, pct), pair(b.lowBankShare, a.lowBankShare, pct), pair(b.emptySpellShare, a.emptySpellShare, pct),
].join(' | ')} |`;

function academySection(withSpellCheck = true): void {
  console.log(`## Academy apprenticeships: D-136 → current (${SEEDS.length} seeds, casting and seeking typist, controller on)\n`);
  console.log(ACADEMY_HEADER);
  for (const exam of EXAMS)
    for (const wpm of ACADEMY_WPM) {
      const [b, a] = [ACADEMY_D136_RULES, ACADEMY_RULES].map((rules) => summarize(SEEDS.map((seed) => academyRun(rules, exam, wpm, seed)), wpm));
      console.log(academyRow(`${exam} · ${wpm}`, b!, a!));
      console.error(`academy ${exam} @ ${wpm}`);
    }
  if (!withSpellCheck) return;
  console.log(`\n## Do spells matter? Exams 1–4, the same typist with and without casting (${SEEDS.length} seeds)\n`);
  console.log('| Exam · WPM | D-136: cleared, breaches (no casting → casting) | Current: cleared, breaches (no casting → casting) |');
  console.log('|---|---|---|');
  for (const exam of EXAMS.filter((e) => e <= 4))
    for (const wpm of ACADEMY_WPM.slice(0, 3)) {
      const cell = (rules: Rules) => {
        const [n, c] = [false, true].map((casts) => summarize(SEEDS.map((seed) => academyRun(rules, exam, wpm, seed, casts)), wpm));
        return `${pct(n!.cleared)}, ${f(n!.breaches)} → ${pct(c!.cleared)}, ${f(c!.breaches)}`;
      };
      console.log(`| ${exam} · ${wpm} | ${cell(ACADEMY_D136_RULES)} | ${cell(ACADEMY_RULES)} |`);
    }
}

function arcadeSection(): void {
  console.log(`\n## Arcade — The Hundred Levels: D-136 → current (${SEEDS.length} seeds, casting and seeking typist, ${ARCADE_CAP_S / 60}-minute cap)\n`);
  console.log('| WPM | Level reached (mean · best) | Cleared 100 | Minutes survived | Minutes per level 1–10 / 11–30 / 31+ | Casts/min | Scrolls claimed/min | Claimed for a full spell | Bank ≤ 25 % | Spells empty |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  const early: string[] = [];
  for (const wpm of ARCADE_WPM) {
    const [bRuns, aRuns] = [ARCADE_D136_TUNING, ARCADE_TUNING].map((t) => SEEDS.map((seed) => arcadeRun(t, wpm, seed)));
    const [b, a] = [bRuns!, aRuns!].map((runs) => summarize(runs, wpm));
    const lvl = (runs: RunReport[]) => runs.map(reached);
    const best = (runs: RunReport[]) => (Math.max(...lvl(runs)) > 100 ? 'cleared' : String(Math.max(...lvl(runs))));
    const band = (runs: RunReport[], lo: number, hi: number) => {
      const spans: number[] = [];
      for (const r of runs) {
        const times = [{ t: 0, level: 1 }, ...r.arcadeLevels];
        for (let i = 1; i < times.length; i++) if (times[i - 1]!.level >= lo && times[i - 1]!.level <= hi) spans.push((times[i]!.t - times[i - 1]!.t) / 60 / Math.max(1, times[i]!.level - times[i - 1]!.level));
      }
      return mean(spans);
    };
    const bands = (runs: RunReport[]) => `${f(band(runs, 1, 10), 2)} / ${f(band(runs, 11, 30), 2)} / ${f(band(runs, 31, 100), 2)}`;
    console.log(`| ${wpm} | ${f(mean(lvl(bRuns!)), 0)} · ${best(bRuns!)} → ${f(mean(lvl(aRuns!)), 0)} · ${best(aRuns!)} | ${bRuns!.filter((r) => r.status === 'won').length} → ${aRuns!.filter((r) => r.status === 'won').length} of ${SEEDS.length} | ${pair(b!.minutes, a!.minutes, (v) => f(v))} | ${bands(bRuns!)} → ${bands(aRuns!)} | ${pair(b!.castsPerMin, a!.castsPerMin, (v) => f(v))} | ${pair(b!.acquiredPerMin, a!.acquiredPerMin, (v) => f(v))} | ${pair(b!.wastedShare, a!.wastedShare, pct)} | ${pair(b!.lowBankShare, a!.lowBankShare, pct)} | ${pair(b!.emptySpellShare, a!.emptySpellShare, pct)} |`);
    // The first five minutes.
    const [b5, a5] = [bRuns!, aRuns!].map((runs) => summarize(runs, wpm, [0, 300]));
    const lv = (runs: RunReport[], t: number) => f(mean(runs.map((r) => levelAt(r, t))), 1);
    early.push(`| ${wpm} | ${lv(bRuns!, 180)} / ${lv(bRuns!, 300)} → ${lv(aRuns!, 180)} / ${lv(aRuns!, 300)} | ${pair(b5!.capturesPerMin, a5!.capturesPerMin, (v) => f(v, 0))} | ${pair(b5!.peaksPerMin, a5!.peaksPerMin, (v) => f(v))} | ${pair(b5!.peakShare, a5!.peakShare, pct)} | ${pair(b5!.lowShare, a5!.lowShare, pct)} | ${pair(b5!.firstCombo, a5!.firstCombo, (v) => f(v, 0))} | ${pair(b5!.firstRush, a5!.firstRush, (v) => f(v, 0))} | ${pair(b5!.firstCast, a5!.firstCast, (v) => f(v, 0))} | ${pair(b5!.castsPerMin, a5!.castsPerMin, (v) => f(v))} | ${pair(b5!.acquiredPerMin, a5!.acquiredPerMin, (v) => f(v))} | ${pair(b5!.breaches, a5!.breaches, (v) => f(v))} |`);
    console.error(`arcade ${wpm}`);
  }
  console.log(`\n## Arcade: the first five minutes (same runs)\n`);
  console.log('| WPM | Level at 3 / 5 min | Captures/min | Peaks/min | Time in peaks | Time low | First Combo ×2 s | First Arcane Rush s | First cast s | Casts/min | Scrolls claimed/min | Breaches (whole run) |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const row of early) console.log(row);
}

if (import.meta.main) {
  if (only !== 'arcade') academySection(!args.includes('--no-spells'));
  if (only !== 'academy') arcadeSection();
}
