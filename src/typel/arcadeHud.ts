/**
 * D-135 Arcade HUD line: the level, the next score requirement and the
 * progress toward it, e.g. "Level 12 of 100 · 61% to 79,000".
 */
export function arcadeLine(a: { level: number; nextAt: number; previousAt: number; maxLevel?: number | null }, score: number): string {
  const span = Math.max(1, a.nextAt - a.previousAt);
  const pct = Math.max(0, Math.min(99, Math.floor(((score - a.previousAt) / span) * 100)));
  const of = a.maxLevel ? ` of ${a.maxLevel}` : '';
  const goal = a.maxLevel && a.level >= a.maxLevel ? 'to victory at' : 'to';
  return `Level ${a.level}${of} · ${pct}% ${goal} ${a.nextAt.toLocaleString()}`;
}

