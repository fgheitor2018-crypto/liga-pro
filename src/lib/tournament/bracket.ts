import type { Pair } from "./fixtures";
export const nextPow2 = (n: number) => { let s = 1; while (s < n) s *= 2; return s; };
/** Nome da fase pelo número de equipes que a disputam (2 = final, 4 = semifinal…). */
export function phaseName(teams: number): string {
  if (teams === 2) return "Final";
  if (teams === 4) return "Semifinal";
  if (teams === 8) return "Quartas de final";
  if (teams === 16) return "Oitavas de final";
  return `${teams / 2} avos de final`;
}
/** Sorteia a 1ª fase. Se o nº de equipes não é potência de 2, parte delas ganha folga e avança direto. */
export function drawFirstRound(teams: string[], rng: () => number = Math.random) {
  if (teams.length < 2) throw new Error("São necessárias ao menos 2 equipes");
  const a = [...teams];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const size = nextPow2(a.length), byeCount = size - a.length;
  const byes = a.slice(0, byeCount), play = a.slice(byeCount);
  const pairs: Pair[] = [];
  for (let i = 0; i < play.length; i += 2) pairs.push({ home: play[i], away: play[i + 1] });
  return { phase: phaseName(size), pairs, byes };
}
/** Próxima fase: equipes com folga enfrentam vencedores; o restante é pareado em sequência. */
export function pairNext(byes: string[], winners: string[]): Pair[] {
  const b = [...byes], w = [...winners], pairs: Pair[] = [];
  while (b.length && w.length) pairs.push({ home: b.shift()!, away: w.shift()! });
  const rest = [...b, ...w];
  for (let i = 0; i + 1 < rest.length; i += 2) pairs.push({ home: rest[i], away: rest[i + 1] });
  return pairs;
}
export type KMatch = { home_team_id: string; away_team_id: string; home_score: number | null; away_score: number | null; home_pens?: number | null; away_pens?: number | null };
/** Vencedor: placar; se empatar, pênaltis. Sem definição (ou pênaltis iguais) → null. */
export function winner(m: KMatch): string | null {
  if (m.home_score == null || m.away_score == null) return null;
  if (m.home_score !== m.away_score) return m.home_score > m.away_score ? m.home_team_id : m.away_team_id;
  if (m.home_pens == null || m.away_pens == null || m.home_pens === m.away_pens) return null;
  return m.home_pens > m.away_pens ? m.home_team_id : m.away_team_id;
}
