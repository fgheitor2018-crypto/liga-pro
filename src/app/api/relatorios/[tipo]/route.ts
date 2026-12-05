/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
import { toCsv } from "@/lib/csv";
type Def = { table: string; select: string; cols: [string, string][]; map?: (r: any) => Record<string, unknown> };
const R: Record<string, Def> = {
  equipes: { table: "teams", select: "name, city, manager_name, phone, email", cols: [["name", "Equipe"], ["city", "Cidade"], ["manager_name", "Dirigente"], ["phone", "Telefone"], ["email", "E-mail"]] },
  jogadores: { table: "players", select: "full_name, birth_date, position, document", cols: [["full_name", "Nome"], ["birth_date", "Nascimento"], ["position", "Posição"], ["document", "Documento"]] },
  jogos: { table: "matches", select: "round, kickoff, venue, status, home_score, away_score, championships(name), home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)",
    cols: [["campeonato", "Campeonato"], ["round", "Rodada"], ["kickoff", "Data"], ["home", "Mandante"], ["placar", "Placar"], ["away", "Visitante"], ["venue", "Campo"], ["status", "Status"]],
    map: (r) => ({ ...r, campeonato: r.championships?.name, home: r.home?.name, away: r.away?.name, placar: r.home_score == null ? "" : `${r.home_score} x ${r.away_score}` }) },
  pagamentos: { table: "payments", select: "amount, status, method, paid_at, registrations(teams(name), championships(name))",
    cols: [["equipe", "Equipe"], ["campeonato", "Campeonato"], ["amount", "Valor"], ["status", "Status"], ["method", "Forma"], ["paid_at", "Pago em"]],
    map: (r) => ({ ...r, amount: Number(r.amount), equipe: r.registrations?.teams?.name, campeonato: r.registrations?.championships?.name }) },
};
export async function GET(_: Request, { params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  const ctx = await getContext();
  if (!ctx) return new NextResponse("Não autorizado", { status: 401 });
  if (!canWrite(ctx.role, "payments")) return new NextResponse("Sem permissão", { status: 403 }); // administrador ou secretaria
  const d = R[tipo]; if (!d) return new NextResponse("Relatório inexistente", { status: 404 });
  const { data, error } = await ctx.supabase.from(d.table).select(d.select).limit(5000);
  if (error) return new NextResponse("Erro ao gerar relatório", { status: 500 });
  const rows = ((data ?? []) as any[]).map((r) => (d.map ? d.map(r) : r));
  return new NextResponse(toCsv(rows, d.cols), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${tipo}.csv"`, "Cache-Control": "private, no-store" } });
}
