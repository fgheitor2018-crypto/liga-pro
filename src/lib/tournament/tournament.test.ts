import { describe, it, expect } from "vitest";
import { roundRobin, hasDuplicatePairs } from "./fixtures";
import { drawGroups, mulberry32, groupName } from "./draw";
import { sortStandings, efficiency, type Row } from "./standings";
const ids = (n: number) => Array.from({ length: n }, (_, i) => `t${i + 1}`);
const row = (o: Partial<Row>): Row => ({ team_id: "x", played: 0, wins: 0, draws: 0, losses: 0, goals_for: 0, goals_against: 0, points: 0, ...o });
describe("confrontos", () => {
  it("4 times: 3 rodadas, 6 jogos, sem repetição", () => { const r = roundRobin(ids(4)); expect(r).toHaveLength(3); expect(r.flatMap((x) => x.pairs)).toHaveLength(6); expect(hasDuplicatePairs(r)).toBe(false); });
  it("5 times: folga por rodada, 10 jogos, cada time joga 4", () => {
    const r = roundRobin(ids(5)); const games = r.flatMap((x) => x.pairs); expect(games).toHaveLength(10); expect(hasDuplicatePairs(r)).toBe(false);
    for (const t of ids(5)) expect(games.filter((g) => g.home === t || g.away === t)).toHaveLength(4);
  });
  it("ninguém joga duas vezes na mesma rodada", () => {
    for (const r of roundRobin(ids(8))) { const s = r.pairs.flatMap((p) => [p.home, p.away]); expect(new Set(s).size).toBe(s.length); }
  });
  it("ida e volta: 12 jogos, cada confronto 2x com mandos invertidos", () => {
    const g = roundRobin(ids(4), true).flatMap((x) => x.pairs); expect(g).toHaveLength(12);
    expect(g.filter((p) => p.home === "t1" && p.away === "t2").length + g.filter((p) => p.home === "t2" && p.away === "t1").length).toBe(2);
  });
  it("mandante e visitante nunca são o mesmo time", () => expect(roundRobin(ids(6)).flatMap((r) => r.pairs).every((p) => p.home !== p.away)).toBe(true));
});
describe("sorteio de grupos", () => {
  it("distribui todos sem repetir, grupos equilibrados", () => {
    const g = drawGroups(ids(10), 4, mulberry32(7)); expect(g.flat().sort()).toEqual(ids(10).sort());
    const sizes = g.map((x) => x.length); expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });
  it("é reproduzível com a mesma semente", () => expect(drawGroups(ids(8), 2, mulberry32(1))).toEqual(drawGroups(ids(8), 2, mulberry32(1))));
  it("rejeita número de grupos inválido", () => { expect(() => drawGroups(ids(3), 0)).toThrow(); expect(() => drawGroups(ids(3), 4)).toThrow(); });
  it("nomes A, B, C, D", () => expect([0, 1, 2, 3].map(groupName).join("")).toBe("ABCD"));
});
describe("classificação", () => {
  it("pontos primeiro", () => expect(sortStandings([row({ team_id: "a", points: 3 }), row({ team_id: "b", points: 6 })]).map((r) => r.team_id)).toEqual(["b", "a"]));
  it("desempata por saldo de gols", () => {
    const o = sortStandings([row({ team_id: "a", points: 4, wins: 1, goals_for: 3, goals_against: 3 }), row({ team_id: "b", points: 4, wins: 1, goals_for: 5, goals_against: 2 })]);
    expect(o[0].team_id).toBe("b");
  });
  it("respeita a ordem de critérios configurada", () => {
    const rows = [row({ team_id: "a", points: 4, wins: 1, goals_for: 9, goals_against: 9 }), row({ team_id: "b", points: 4, wins: 2, goals_for: 2, goals_against: 1 })];
    expect(sortStandings(rows, ["goals_for"])[0].team_id).toBe("a"); expect(sortStandings(rows, ["wins"])[0].team_id).toBe("b");
  });
  it("aproveitamento", () => { expect(efficiency(row({ played: 3, points: 7 }))).toBe(77.8); expect(efficiency(row({}))).toBe(0); });
});
