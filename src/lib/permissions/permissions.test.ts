import { describe, it, expect } from "vitest";
import { canWrite } from "./index";
describe("permissions", () => {
  it("super admin escreve em tudo", () => expect(canWrite("super_admin", "users")).toBe(true));
  it("sem papel não escreve", () => expect(canWrite(null, "teams")).toBe(false));
  it("árbitro só em partidas", () => { expect(canWrite("referee", "matches")).toBe(true); expect(canWrite("referee", "teams")).toBe(false); });
  it("secretaria não cria campeonatos", () => expect(canWrite("secretary", "championships")).toBe(false));
  it("dirigente não gerencia usuários nem partidas", () => { expect(canWrite("team_manager", "users")).toBe(false); expect(canWrite("team_manager", "matches")).toBe(false); });
});
