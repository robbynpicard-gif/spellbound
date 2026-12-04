/**
 * D-128 report: the unified Academy pace and the Casual Arcade curve.
 * Seeded simulations (pressure controller off for the Academy comparison, so
 * the authored pace is measured). Prints Markdown tables.
 *
 * Usage: bun tools/unified-difficulty-report.ts
 * Diagnostic only: synthetic typists are not human players.
 */
import { WORDS } from '../src/data/wordList';
import { simulate, typistAt } from '../src/difficulty/DirectorSimulation';
import { arcadeCurve, arcadeLengthWeights, arcadePace, arcadeThreshold, meanLength, shareAtMost } from '../src/difficulty/ArcadeCurve';
import { apprenticeshipRun, openingRun, SPELL_ORDER, type Rules } from '../src/typel/apprenticeship';

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f = (v: number, d = 1) => v.toFixed(d);

console.log('## Academy pace (160 WPM typist, 4 seeds, controller off)\n');
console.log('| Exam | Normal scrolls/min | Hardcore scrolls/min | Unified scrolls/min | Normal fall s | Hardcore fall s | Unified fall s | Normal len | Unified len |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const trial of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const m: Record<string, number[]> = {};
  for (const rules of ['normal', 'hardcore', 'academy'] as Rules[]) {
    const sp: number[] = [], fall: number[] = [], len: number[] = [];
    for (const seed of [11, 22, 33, 44]) {
      const plan = trial === 0 ? openingRun(rules) : apprenticeshipRun(rules, trial);
      const r = simulate({ plan, words: WORDS, seed, typist: typistAt(160), hardcore: rules === 'hardcore', pressureControl: false, maxSeconds: 600 });
      sp.push(r.spawns.length / (r.seconds / 60));
      fall.push(mean(r.spawns.map((s) => s.fallSeconds)));
      len.push(mean(r.spawns.map((s) => s.length)));
    }
    m[rules] = [mean(sp), mean(fall), mean(len)];
  }
  const [n, h, a] = [m.normal!, m.hardcore!, m.academy!];
  console.log(`| ${trial === 0 ? 'Opening' : trial} | ${f(n[0]!)} | ${f(h[0]!)} | ${f(a[0]!)} | ${f(n[1]!, 2)} | ${f(h[1]!, 2)} | ${f(a[1]!, 2)} | ${f(n[2]!, 2)} | ${f(a[2]!, 2)} |`);
}

console.log('\n## Casual Arcade curve\n');
console.log('| Level | Score to reach | Demand WPM | Spawn ms | Fall s | Max on field | Mean length | Words ≤ 3 letters |');
console.log('|---|---|---|---|---|---|---|---|');
for (const L of [1, 2, 5, 10, 15, 20, 25, 30, 35, 40]) {
  const p = arcadePace(L);
  const w = arcadeLengthWeights(L);
  console.log(`| ${L} | ${arcadeThreshold(L).toLocaleString('en-US')} | ${f(p.demandWpm, 0)} | ${p.spawnMs} | ${f(p.fallSeconds)} | ${p.maxActive} | ${f(meanLength(w), 2)} | ${f(shareAtMost(w, 3) * 100, 0)}% |`);
}

console.log('\n## Casual Arcade runs (all eight spells, 4 seeds each)\n');
console.log('| Typist | Final level (median) | Minutes (mean) | Reached level 2 (s) | Reached level 5 (s) | Reached level 10 (s) |');
console.log('|---|---|---|---|---|---|');
for (const wpm of [40, 70, 100, 140]) {
  const lv: number[] = [], min: number[] = [], l2: number[] = [], l5: number[] = [], l10: number[] = [];
  for (const seed of [1, 2, 3, 4]) {
    const curve = arcadeCurve([...SPELL_ORDER]);
    const r = simulate({ config: curve.config(1), arcade: curve, words: WORDS, seed, typist: typistAt(wpm), maxSeconds: 1800 });
    lv.push(r.arcadeLevels.at(-1)?.level ?? 1);
    min.push(r.seconds / 60);
    const at = (n: number) => r.arcadeLevels.find((x) => x.level === n)?.t;
    for (const [arr, n] of [[l2, 2], [l5, 5], [l10, 10]] as const) { const t = at(n); if (t !== undefined) arr.push(t); }
  }
  const med = [...lv].sort((a, b) => a - b)[Math.floor(lv.length / 2)]!;
  const show = (xs: number[]) => (xs.length ? `${f(mean(xs), 0)}${xs.length < 4 ? ` (${xs.length}/4 runs)` : ''}` : 'not reached');
  console.log(`| ${wpm} WPM | ${med} | ${f(mean(min))} | ${show(l2)} | ${show(l5)} | ${show(l10)} |`);
}
