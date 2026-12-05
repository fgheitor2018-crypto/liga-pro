export type Pair = { home: string; away: string };
export type Round = { round: number; pairs: Pair[] };
const BYE = "__bye__";
/** Todos contra todos (método do círculo). Número ímpar de times gera folga. Nunca repete confronto no turno. */
export function roundRobin(teams: string[], doubleLeg = false): Round[] {
  const t = [...teams]; if (t.length % 2) t.push(BYE);
  const n = t.length; const rounds: Round[] = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs: Pair[] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (a === BYE || b === BYE) continue;
      pairs.push((r + i) % 2 === 0 ? { home: a, away: b } : { home: b, away: a }); // alterna mandante
    }
    rounds.push({ round: r + 1, pairs });
    t.splice(1, 0, t.pop()!);
  }
  if (doubleLeg) rounds.push(...rounds.map((x) => ({ round: x.round + n - 1, pairs: x.pairs.map((p) => ({ home: p.away, away: p.home })) })));
  return rounds;
}
export function hasDuplicatePairs(rounds: Round[]): boolean {
  const seen = new Set<string>();
  for (const r of rounds) for (const p of r.pairs) { const k = [p.home, p.away].sort().join("|"); if (seen.has(k)) return true; seen.add(k); }
  return false;
}
