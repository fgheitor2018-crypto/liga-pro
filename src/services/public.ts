/* eslint-disable @typescript-eslint/no-explicit-any */
import { anon } from "@/lib/supabase/anon";
/** Nomes, escudos e fotos via views públicas (sem telefone/e-mail/documento). */
export async function loadNames(teamIds: (string | null | undefined)[], playerIds: (string | null | undefined)[] = []) {
  const sb = anon(); const t = [...new Set(teamIds.filter(Boolean))] as string[]; const p = [...new Set(playerIds.filter(Boolean))] as string[];
  const [tr, pr]: any[] = await Promise.all([
    t.length ? sb.from("teams_public").select("id, name, crest_url").in("id", t) : { data: [] },
    p.length ? sb.from("players_public").select("id, full_name, photo_url").in("id", p) : { data: [] },
  ]);
  const T = tr.data ?? [], P = pr.data ?? [];
  return {
    teams: new Map<string, string>(T.map((x: any) => [x.id, x.name])), crests: new Map<string, string | null>(T.map((x: any) => [x.id, x.crest_url])),
    players: new Map<string, string>(P.map((x: any) => [x.id, x.full_name])), photos: new Map<string, string | null>(P.map((x: any) => [x.id, x.photo_url])),
  };
}
