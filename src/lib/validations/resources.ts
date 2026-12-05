import { z } from "zod";
import type { Resource } from "@/lib/permissions";
export type Field = { name: string; label: string; kind?: "text" | "email" | "date" | "number" | "select" | "textarea" | "url" | "money"; required?: boolean; options?: [string, string][]; optionsFrom?: "leagues" | "championships" | "teams" | "players" | "registrations"; min?: number };
export type ResourceDef = { table: string; title: string; path: string; permission: Resource; image?: { field: string; label: string }; fields: Field[]; cols: string[] };
const FORMAT: [string, string][] = [["league", "Pontos corridos"], ["groups", "Fase de grupos"], ["knockout", "Eliminatória"]];
const STATUS: [string, string][] = [["draft", "Rascunho"], ["open", "Inscrições abertas"], ["running", "Em andamento"], ["finished", "Encerrado"]];
export const resources: Record<string, ResourceDef> = {
  leagues: { table: "leagues", title: "Minhas ligas", path: "/dashboard/ligas", permission: "leagues", image: { field: "logo_url", label: "Logotipo" }, cols: ["name", "description"],
    fields: [{ name: "name", label: "Nome da liga", required: true }, { name: "description", label: "Descrição", kind: "textarea" }] },
  championships: { table: "championships", title: "Campeonatos", path: "/dashboard/campeonatos", permission: "championships", image: { field: "logo_url", label: "Logotipo" }, cols: ["name", "city", "format", "status", "starts_on"],
    fields: [{ name: "name", label: "Nome", required: true }, { name: "league_id", label: "Liga", kind: "select", optionsFrom: "leagues" },
      { name: "city", label: "Cidade" }, { name: "venue", label: "Local dos jogos" }, { name: "starts_on", label: "Início", kind: "date" },
      { name: "ends_on", label: "Encerramento", kind: "date" }, { name: "max_teams", label: "Nº de equipes", kind: "number", min: 2 }, { name: "group_count", label: "Nº de grupos", kind: "number", min: 2 },
      { name: "format", label: "Formato", kind: "select", required: true, options: FORMAT }, { name: "status", label: "Status", kind: "select", required: true, options: STATUS },
      { name: "description", label: "Descrição", kind: "textarea" }] },
  teams: { table: "teams", title: "Equipes", path: "/dashboard/equipes", permission: "teams", image: { field: "crest_url", label: "Escudo" }, cols: ["name", "city", "manager_name", "phone"],
    fields: [{ name: "name", label: "Nome do time", required: true }, { name: "city", label: "Cidade" }, { name: "manager_name", label: "Dirigente" },
      { name: "phone", label: "Telefone" }, { name: "email", label: "E-mail", kind: "email" }] },
  players: { table: "players", title: "Jogadores", path: "/dashboard/jogadores", permission: "players", image: { field: "photo_url", label: "Foto" }, cols: ["full_name", "position", "birth_date", "document"],
    fields: [{ name: "full_name", label: "Nome completo", required: true }, { name: "birth_date", label: "Nascimento", kind: "date" },
      { name: "position", label: "Posição" }, { name: "document", label: "Documento" }] },
  registrations: { table: "registrations", title: "Inscrições", path: "/dashboard/inscricoes", permission: "registrations", cols: ["championship_id", "team_id", "status"],
    fields: [{ name: "championship_id", label: "Campeonato", kind: "select", required: true, optionsFrom: "championships" }, { name: "team_id", label: "Equipe", kind: "select", required: true, optionsFrom: "teams" }] },
  team_players: { table: "team_players", title: "Elenco por campeonato", path: "/dashboard/elenco", permission: "team_players", cols: ["championship_id", "team_id", "player_id", "shirt_number"],
    fields: [{ name: "championship_id", label: "Campeonato", kind: "select", required: true, optionsFrom: "championships" }, { name: "team_id", label: "Equipe", kind: "select", required: true, optionsFrom: "teams" },
      { name: "player_id", label: "Jogador", kind: "select", required: true, optionsFrom: "players" }, { name: "shirt_number", label: "Camisa", kind: "number", min: 0 }] },
  sponsors: { table: "sponsors", title: "Patrocinadores", path: "/dashboard/patrocinadores", permission: "sponsors", image: { field: "logo_url", label: "Logotipo" }, cols: ["name", "category", "championship_id", "link"],
    fields: [{ name: "name", label: "Nome", required: true }, { name: "category", label: "Categoria" }, { name: "championship_id", label: "Campeonato", kind: "select", optionsFrom: "championships" },
      { name: "link", label: "Link (https://…)", kind: "url" }, { name: "description", label: "Descrição", kind: "textarea" }] },
  payments: { table: "payments", title: "Pagamentos de inscrição", path: "/dashboard/financeiro", permission: "payments", cols: ["registration_id", "amount", "status", "method"],
    fields: [{ name: "registration_id", label: "Inscrição (equipe — campeonato)", kind: "select", required: true, optionsFrom: "registrations" },
      { name: "amount", label: "Valor (R$)", kind: "money", required: true }, { name: "method", label: "Forma de pagamento" }] },
};
const base = (f: Field): z.ZodTypeAny => {
  const msg = `${f.label} inválido`, req = `${f.label} é obrigatório`;
  const err = (i: { input?: unknown }) => (i.input === undefined ? req : msg); // campo ausente → "obrigatório"; tipo errado → "inválido"
  switch (f.kind) {
    case "number": return z.coerce.number({ error: err }).int(msg).min(f.min ?? 0, `${f.label} deve ser no mínimo ${f.min ?? 0}`);
    case "money": return z.coerce.number({ error: err }).min(0, `${f.label} não pode ser negativo`).max(1000000, msg);
    case "email": return z.string({ error: err }).trim().email(msg);
    case "url": return z.string({ error: err }).trim().url(msg).max(300, msg).refine((v) => /^https?:\/\//i.test(v), msg);
    case "date": return z.string({ error: err }).regex(/^\d{4}-\d{2}-\d{2}$/, msg);
    case "select": return f.optionsFrom ? z.string({ error: err }).uuid(msg) : z.enum((f.options ?? []).map((o) => o[0]) as [string, ...string[]], { error: err });
    default: return z.string({ error: err }).trim().min(1, req).max(500, `${f.label} muito longo`);
  }
};
export function buildSchema(def: ResourceDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of def.fields) shape[f.name] = z.preprocess((v) => (v === "" || v == null ? undefined : v), f.required ? base(f) : base(f).optional());
  return z.object(shape);
}
export function firstError(def: ResourceDef, issues: { path: PropertyKey[]; message: string }[]) {
  const i = issues[0]; const label = def.fields.find((f) => f.name === i.path[0])?.label ?? "Campo";
  return i.message.startsWith("Invalid") ? `${label} inválido` : i.message; // rede de segurança: nunca mostrar texto em inglês
}
