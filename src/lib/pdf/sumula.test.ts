import { describe, it, expect } from "vitest";
import { buildSumulaPdf, type SumulaData } from "./sumula";
import { toCsv, cell } from "../csv";
const base: SumulaData = { championship: "Copa São João", round: 1, kickoff: "2026-12-05T19:00:00Z", venue: "Campo 1", home: "Águias", away: "Leões", homeScore: 2, awayScore: 1, validated: true, refereeName: "José", signedBy: null, signedAt: null,
  lineups: [{ team: "home", starter: true, shirt: 9, name: "Zé" }, { team: "away", starter: false, shirt: 12, name: "João" }], events: [{ type: "goal", minute: 10, team: "home", player: "Zé", notes: null }, { type: "occurrence", minute: null, team: null, player: null, notes: "Atraso de 10 minutos" }] };
describe("súmula PDF", () => {
  it("gera um PDF válido com acentos", async () => { const b = await buildSumulaPdf(base); expect(Buffer.from(b.slice(0, 5)).toString()).toBe("%PDF-"); expect(b.length).toBeGreaterThan(1500); });
  it("não quebra com caracteres fora do Latin-1", async () => expect((await buildSumulaPdf({ ...base, home: "日本 FC", events: [{ ...base.events[1], notes: "x ".repeat(2000) }] })).length).toBeGreaterThan(1000));
});
describe("csv", () => {
  it("escapa aspas, ponto e vírgula e quebras de linha", () => { expect(cell('a;"b"')).toBe('"a;""b"""'); expect(cell("l1\nl2")).toBe('"l1\nl2"'); });
  it("neutraliza injeção de fórmula, mas preserva números", () => { expect(cell("=1+1")).toBe("'=1+1"); expect(cell(-5)).toBe("-5"); });
  it("monta cabeçalho e linhas", () => expect(toCsv([{ a: 1, b: "x" }], [["a", "A"], ["b", "B"]])).toBe("\uFEFFA;B\r\n1;x"));
});
