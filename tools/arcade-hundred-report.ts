/**
 * D-135 report: Casual Arcade — The Hundred Levels.
 *
 * Seeded simulations of the REAL engine on the live Arcade curve, with
 * synthetic typists from 60 to 240 WPM who cast by the documented
 * `castDecision` policy. All eight spells can drop from level 1; charges come
 * only from scrolls (shared pool, as before). Prints Markdown tables.
 *
 * Usage: bun tools/arcade-hundred-report.ts [--quick]
 * Diagnostic only: synthetic typists are not human players.
 */
import { WORDS } from '../src/data/wordList';
import { ARCADE_TUNING, arcadeCurve, arcadeLengthWeights, arcadePace, arcadeSpellWeights, arcadeThreshold, meanLength, shareAtMost } from '../src/difficulty/ArcadeCurve';
import { simulate, typistAt, type RunReport } from '../src/difficulty/DirectorSimulation';
import type { SpellId } from '../src/gameplay/SpellManager';
import { SPELL_ORDER } from '../src/typel/apprenticeship';

const quick = process.argv.includes('--quick');
export const SPEEDS = quick ? [90, 160, 220] : [60, 90, 120, 160, 200, 240];
const SEEDS = quick ? [11, 22] : [11, 22, 33, 44];
const MAX_SECONDS = 60 * 90;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '–');

export function runArcade(wpm: number, seed: number, maxSeconds = MAX_SECONDS): RunReport & { spellsSeen: { level: number; spell: SpellId }[] } {
  const curve = arcadeCurve([...SPELL_ORDER]);
  const spellsSeen: { level: number; spell: SpellId }[] = [];
  const report = simulate({
    config: curve.config(1), arcade: curve, words: WORDS, seed, typist: { ...typistAt(wpm), casts: true }, maxSeconds, sampleEvery: 1,
    onEngine: (engine) => engine.events.on('wordSpawned', ({ word }) => {
      if (word.spell) spellsSeen.push({ level: engine.arcadeLevel?.level ?? 1, spell: word.spell });
    }),
  });
  return { ...report, spellsSeen };
}

/** Highest level reached in a run (101 = cleared). */
export const reached = (r: RunReport) => (r.status === 'won' ? (ARCADE_TUNING.maxLevel ?? 100) + 1 : r.arcadeLevels.at(-1)?.level ?? 1);

if (import.meta.main) {
  console.log('## The curve (authored values)\n');
  console.log('| Level | Score to reach | Step | Demand (gameplay WPM) | Spawn ms | Fall s | Max on field | Mean length | Words ≤ 3 letters | Spell mix: SLOW / BARRIER / WIND / FIRE / ICE / SHOCK / ALTER / HARVEST |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const L of [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]) {
    const p = arcadePace(L);
    const w = arcadeLengthWeights(L);
    const s = arcadeSpellWeights(L)!;
    console.log(`| ${L} | ${arcadeThreshold(L).toLocaleString('en-US')} | ${(arcadeThreshold(L + 1) - arcadeThreshold(L)).toLocaleString('en-US')} | ${f(p.demandWpm, 0)} | ${p.spawnMs} | ${f(p.fallSeconds)} | ${p.maxActive} | ${f(meanLength(w), 2)} | ${f(shareAtMost(w, 3) * 100, 0)}% | ${SPELL_ORDER.map((id) => f(s[id] * 100, 0)).join(' / ')} |`);
  }
  console.log(`\nClearing level 100 takes ${arcadeThreshold(101).toLocaleString('en-US')} points in all.`);

  console.log(`\n## Runs (${SEEDS.length} seeds, casting typist, ${MAX_SECONDS / 60}-minute cap)\n`);
  console.log('| Typist WPM | Level reached (mean · best) | Cleared 100 | Minutes survived | Points/min | Captures/min | Casts/min | Spell scrolls claimed/min | Breaches | Minutes per level, levels 1–10 / 11–30 / 31+ |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  const seenAll: { level: number; spell: SpellId }[] = [];
  for (const wpm of SPEEDS) {
    const runs = SEEDS.map((seed) => runArcade(wpm, seed));
    for (const r of runs) seenAll.push(...r.spellsSeen);
    const per = (g: (r: RunReport) => number) => mean(runs.map((r) => g(r) / Math.max(1e-9, r.seconds / 60)));
    const lvl = runs.map(reached);
    const band = (lo: number, hi: number) => {
      const spans: number[] = [];
      for (const r of runs) {
        const times = [{ t: 0, level: 1 }, ...r.arcadeLevels];
        for (let i = 1; i < times.length; i++) if (times[i - 1]!.level >= lo && times[i - 1]!.level <= hi) spans.push((times[i]!.t - times[i - 1]!.t) / 60 / Math.max(1, times[i]!.level - times[i - 1]!.level));
      }
      return mean(spans);
    };
    console.log(`| ${wpm} | ${f(mean(lvl), 0)} · ${Math.max(...lvl) > (ARCADE_TUNING.maxLevel ?? 100) ? 'cleared' : Math.max(...lvl)} | ${runs.filter((r) => r.status === 'won').length} of ${runs.length} | ${f(mean(runs.map((r) => r.seconds / 60)))} | ${f(per((r) => r.score), 0)} | ${f(per((r) => r.captured), 0)} | ${f(per((r) => r.casts.length))} | ${f(per((r) => r.spellsCollected.length))} | ${f(mean(runs.map((r) => r.missed)))} | ${f(band(1, 10), 2)} / ${f(band(11, 30), 2)} / ${f(band(31, 100), 2)} |`);
    console.error(`${wpm} WPM done`);
  }

  console.log('\n## Spell scrolls that actually fell, by level band (all runs)\n');
  console.log('| Levels | Scrolls | SLOW | BARRIER | WIND | FIRE | ICE | SHOCK | ALTER | HARVEST |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const [lo, hi] of [[1, 10], [11, 25], [26, 50], [51, 75], [76, 100]] as const) {
    const xs = seenAll.filter((x) => x.level >= lo && x.level <= hi);
    if (xs.length === 0) continue;
    console.log(`| ${lo}–${hi} | ${xs.length} | ${SPELL_ORDER.map((id) => `${f((xs.filter((x) => x.spell === id).length / xs.length) * 100, 0)}%`).join(' | ')} |`);
  }
}
