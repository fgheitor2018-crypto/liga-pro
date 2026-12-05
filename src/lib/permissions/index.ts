// Espelha as políticas RLS de supabase/migrations/0002. O banco é a autoridade; isto serve para UI e checagens no servidor.
export type Role = "super_admin" | "league_admin" | "secretary" | "referee" | "team_manager";
export type Resource = "leagues" | "championships" | "teams" | "players" | "registrations" | "groups" | "matches" | "sponsors" | "payments" | "users" | "team_players";
const WRITE: Record<Resource, Role[]> = {
  leagues: ["league_admin"], championships: ["league_admin"], groups: ["league_admin"], sponsors: ["league_admin"], users: ["league_admin"],
  teams: ["league_admin", "secretary"], registrations: ["league_admin", "secretary", "team_manager"],
  players: ["league_admin", "secretary", "team_manager"], matches: ["league_admin", "referee"], payments: ["league_admin", "secretary"], team_players: ["league_admin", "secretary", "team_manager"],
};
export function canWrite(role: Role | null | undefined, resource: Resource): boolean {
  if (!role) return false;
  return role === "super_admin" || WRITE[resource].includes(role);
}
