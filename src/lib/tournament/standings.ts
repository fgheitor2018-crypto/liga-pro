export type Row = { team_id: string; name?: string; played: number; wins: number; draws: number; losses: number; goals_for: number; goals_against: number; points: number };
export const goalDiff = (r: Row) => r.goals_for - r.goals_against;
export const efficiency = (r: Row) => (r.played ? Math.round((r.points / (r.played * 3)) * 1000) / 10 : 0);
const KEY: Record<string, (r: Row) => number> = {
  points: (r) => r.points, wins: (r) => r.wins, goal_diff: goalDiff, goals_for: (r) => r.goals_for, goals_against: (r) => -r.goals_against,
};
/** Ordena por pontos e depois pelos critérios configurados no campeonato. Último recurso: nome. */
export function sortStandings(rows: Row[], tiebreakers: string[] = ["points", "wins", "goal_diff", "goals_for"]): Row[] {
  const keys = ["points", ...tiebreakers.filter((k) => k !== "points")].filter((k) => KEY[k]);
  return [...rows].sort((a, b) => {
    for (const k of keys) { const d = KEY[k](b) - KEY[k](a); if (d) return d; }
    return (a.name ?? "").localeCompare(b.name ?? "", "pt-BR");
  });
}
