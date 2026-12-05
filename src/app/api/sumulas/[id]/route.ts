/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildSumulaPdf } from "@/lib/pdf/sumula";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new NextResponse("Não autorizado", { status: 401 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse("Requisição inválida", { status: 400 });
  const { data: m }: { data: any } = await sb.from("matches").select("*, championships(name), home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)").eq("id", id).maybeSingle(); // RLS garante o isolamento
  if (!m) return new NextResponse("Partida não encontrada", { status: 404 });
  const [lu, ev] = await Promise.all([
    sb.from("match_lineups").select("team_id, is_starter, shirt_number, players(full_name)").eq("match_id", id),
    sb.from("match_events").select("type, minute, notes, team_id, players(full_name)").eq("match_id", id).order("minute"),
  ]);
  const side = (t: string | null) => (t === m.home_team_id ? "home" : t === m.away_team_id ? "away" : null);
  const pdf = await buildSumulaPdf({
    championship: m.championships?.name ?? "", round: m.round, kickoff: m.kickoff, venue: m.venue, home: m.home?.name ?? "", away: m.away?.name ?? "",
    homeScore: m.home_score, awayScore: m.away_score, validated: m.result_status === "validated", refereeName: m.referee_name, signedBy: m.sheet_signed_by, signedAt: m.sheet_signed_at,
    lineups: (lu.data ?? []).map((l: any) => ({ team: side(l.team_id) ?? "home", starter: l.is_starter, shirt: l.shirt_number, name: l.players?.full_name ?? "" })),
    events: (ev.data ?? []).map((e: any) => ({ type: e.type, minute: e.minute, team: side(e.team_id), player: e.players?.full_name ?? null, notes: e.notes })),
  });
  return new NextResponse(Buffer.from(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="sumula-${id.slice(0, 8)}.pdf"`, "Cache-Control": "private, no-store" } });
}
