import { describe, it, expect } from "vitest";
import { resources, buildSchema, firstError } from "./resources";
import { slugify } from "../utils";
const run = (k: string, v: Record<string, string>) => { const d = resources[k]; const r = buildSchema(d).safeParse(v); return { r, msg: r.success ? "" : firstError(d, r.error.issues) }; };
describe("validações", () => {
  it("exige nome da equipe", () => expect(run("teams", { name: "" }).msg).toBe("Nome do time é obrigatório"));
  it("rejeita e-mail inválido", () => expect(run("teams", { name: "A", email: "x" }).msg).toBe("E-mail inválido"));
  it("aceita campos opcionais vazios", () => expect(run("teams", { name: "A", city: "", email: "" }).r.success).toBe(true));
  it("campeonato exige formato e status", () => expect(run("championships", { name: "Copa" }).r.success).toBe(false));
  it("campeonato válido", () => expect(run("championships", { name: "Copa", format: "league", status: "draft", max_teams: "8", starts_on: "2026-03-01" }).r.success).toBe(true));
  it("rejeita data malformada", () => expect(run("players", { full_name: "Zé", birth_date: "01/02/2000" }).r.success).toBe(false));
  it("slugify remove acentos", () => expect(slugify("Copa São João 2026!")).toBe("copa-sao-joao-2026"));
});
import { safeHttpUrl } from "../utils";
describe("segurança de links", () => {
  it("patrocinador rejeita javascript:", () => expect(run("sponsors", { name: "X", link: "javascript:alert(1)" }).r.success).toBe(false));
  it("patrocinador aceita https", () => expect(run("sponsors", { name: "X", link: "https://exemplo.com.br" }).r.success).toBe(true));
  it("safeHttpUrl só libera http(s)", () => { expect(safeHttpUrl("javascript:alert(1)")).toBeNull(); expect(safeHttpUrl("https://a.com")).toBe("https://a.com"); expect(safeHttpUrl(null)).toBeNull(); });
});
describe("zod 4: mensagens em português", () => {
  it("campo ausente vira 'obrigatório'", () => expect(run("teams", {}).msg).toBe("Nome do time é obrigatório"));
  it("número inválido vira 'inválido'", () => expect(run("championships", { name: "Copa", format: "league", status: "draft", max_teams: "abc" }).msg).toBe("Nº de equipes inválido"));
  it("select fora da lista é recusado em português", () => expect(run("championships", { name: "Copa", format: "xyz", status: "draft" }).msg).toBe("Formato inválido"));
  it("valor mínimo respeitado", () => expect(run("championships", { name: "Copa", format: "league", status: "draft", max_teams: "1" }).msg).toBe("Nº de equipes deve ser no mínimo 2"));
  it("valor monetário negativo é recusado", () => expect(run("payments", { registration_id: "3fa85f64-5717-4562-b3fc-2c963f66afa6", amount: "-1" }).msg).toBe("Valor (R$) não pode ser negativo"));
});
