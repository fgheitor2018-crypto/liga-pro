import { describe, it, expect } from "vitest";
import { phaseName, drawFirstRound, pairNext, winner } from "./bracket";
import { mulberry32 } from "./draw";
const ids = (n: number) => Array.from({ length: n }, (_, i) => `t${i + 1}`);
describe("mata-mata", () => {
  it("nomes das fases", () => expect([2, 4, 8, 16, 32].map(phaseName)).toEqual(["Final", "Semifinal", "Quartas de final", "Oitavas de final", "16 avos de final"]));
  it("8 equipes: 4 jogos, sem folgas, quartas", () => { const r = drawFirstRound(ids(8), mulberry32(1)); expect(r.pairs).toHaveLength(4); expect(r.byes).toHaveLength(0); expect(r.phase).toBe("Quartas de final"); });
  it("6 equipes: 2 folgas e 2 jogos", () => { const r = drawFirstRound(ids(6), mulberry32(2)); expect(r.byes).toHaveLength(2); expect(r.pairs).toHaveLength(2); expect(r.phase).toBe("Quartas de final"); });
  it("5 equipes: 3 folgas e 1 jogo", () => { const r = drawFirstRound(ids(5), mulberry32(3)); expect(r.byes).toHaveLength(3); expect(r.pairs).toHaveLength(1); });
  it("2 equipes: final direta", () => { const r = drawFirstRound(ids(2)); expect(r.phase).toBe("Final"); expect(r.pairs).toHaveLength(1); });
  it("rejeita menos de 2 equipes", () => expect(() => drawFirstRound(["a"])).toThrow());
  it("toda equipe aparece uma única vez na 1ª fase (jogo ou folga)", () => {
    for (let n = 2; n <= 20; n++) { const r = drawFirstRound(ids(n), mulberry32(n)); const all = [...r.pairs.flatMap((p) => [p.home, p.away]), ...r.byes]; expect(all.sort()).toEqual(ids(n).sort()); }
  });
  it("próxima fase: folgas enfrentam vencedores", () => { expect(pairNext(["b1", "b2"], ["w1", "w2"])).toEqual([{ home: "b1", away: "w1" }, { home: "b2", away: "w2" }]); expect(pairNext(["b1", "b2", "b3"], ["w1"])).toEqual([{ home: "b1", away: "w1" }, { home: "b2", away: "b3" }]); });
  it("vencedor por placar e por pênaltis", () => {
    const m = { home_team_id: "a", away_team_id: "b", home_score: 1, away_score: 1 };
    expect(winner({ ...m, home_score: 2 })).toBe("a"); expect(winner({ ...m, home_pens: 3, away_pens: 4 })).toBe("b");
    expect(winner(m)).toBeNull(); expect(winner({ ...m, home_pens: 4, away_pens: 4 })).toBeNull(); expect(winner({ ...m, home_score: null })).toBeNull();
  });
  it("simulação completa: n-1 jogos e um único campeão para qualquer n", () => {
    for (let n = 2; n <= 33; n++) {
      const f = drawFirstRound(ids(n), mulberry32(n)); let total = f.pairs.length; let winners = f.pairs.map((p) => p.home); let byes = f.byes; let champion: string | null = null;
      for (let guard = 0; guard < 10; guard++) {
        if (byes.length + winners.length === 1) { champion = byes[0] ?? winners[0]; break; }
        const next = pairNext(byes, winners); total += next.length; winners = next.map((p) => p.home); byes = [];
      }
      expect(champion).not.toBeNull(); expect(total).toBe(n - 1);
    }
  });
});
