/* eslint-disable @typescript-eslint/no-explicit-any */
import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
import Banner from "@/components/ui/Banner";
import { addLineupAction, addEventAction, confirmSheetAction } from "@/app/(dashboard)/tournament-actions";
import { fmtDate } from "@/lib/utils";
const REL = "id, round, kickoff, status, home_score, away_score, referee_name, sheet_signed_by, championship_id, home_team_id, away_team_id, championships(name), home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)";
const inp = "rounded-lg border border-slate-300 px-2 py-1.5 text-sm", btn = "rounded-lg bg-navy px-3 py-1.5 text-sm font-semibold text-white";
const EV: Record<string, string> = { goal: "Gol", yellow: "Amarelo", red: "Vermelho", occurrence: "Ocorrência", own_goal: "Gol contra", substitution: "Substituição" };
export default async function Sumulas({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const ctx = await getContext(); if (!ctx) return null; const sb = ctx.supabase;
  const { data: ms } = await sb.from("matches").select(REL).order("kickoff", { ascending: false, nullsFirst: false }).limit(60);
  const ids = (ms ?? []).map((m: any) => m.id);
  const [roster, lu, ev] = await Promise.all([
    sb.from("team_players").select("championship_id, team_id, player_id, players(full_name), teams(name)"),
    sb.from("match_lineups").select("match_id, is_starter, shirt_number, players(full_name)").in("match_id", ids),
    sb.from("match_events").select("match_id, type, minute, notes, players(full_name)").in("match_id", ids).order("minute"),
  ]);
  const can = canWrite(ctx.role, "matches");
  return (<div className="space-y-6"><h1 className="text-2xl md:text-3xl font-bold">Súmulas</h1><Banner sp={await searchParams} />
    {!ms?.length && <p className="text-slate-500">Gere os jogos de um campeonato para preencher as súmulas.</p>}
    {ms?.map((m: any) => {
      const opts = (roster.data ?? []).filter((r: any) => r.championship_id === m.championship_id && (r.team_id === m.home_team_id || r.team_id === m.away_team_id));
      const sel = (name: string, ph: string) => <select name={name} className={inp} defaultValue=""><option value="">{ph}</option>{opts.map((r: any) => <option key={r.player_id} value={`${r.team_id}|${r.player_id}`}>{r.players?.full_name} ({r.teams?.name})</option>)}</select>;
      const L = (lu.data ?? []).filter((x: any) => x.match_id === m.id), E = (ev.data ?? []).filter((x: any) => x.match_id === m.id);
      return (<section key={m.id} className="rounded-xl bg-white p-4"><div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm"><span className="text-slate-400">{m.championships?.name} · R{m.round} · {fmtDate(m.kickoff, true)} · </span>{m.home?.name} <b>{m.home_score ?? "–"} x {m.away_score ?? "–"}</b> {m.away?.name}
          {m.sheet_signed_by && <span className="ml-2 rounded bg-green-100 px-2 text-xs text-green-800">confirmada</span>}</p>
        <a href={`/api/sumulas/${m.id}`} target="_blank" className="rounded-lg bg-pitch px-3 py-1.5 text-sm font-semibold text-white">PDF</a></div>
        {can && <details className="mt-2"><summary className="cursor-pointer text-sm font-semibold text-pitch">Preencher súmula</summary>
          <p className="mt-2 text-xs text-slate-500">Escalados: {L.length} · Eventos: {E.map((e: any) => `${e.minute ?? "--"}' ${EV[e.type]}${e.players?.full_name ? ` ${e.players.full_name}` : ""}${e.notes ? ` (${e.notes})` : ""}`).join("; ") || "nenhum"}</p>
          <form action={addLineupAction.bind(null, m.id)} className="mt-2 flex flex-wrap items-end gap-2">{sel("who", "Jogador")}<input name="shirt" type="number" min={0} max={99} placeholder="Camisa" className={`${inp} w-20`} />
            <label className="text-sm"><input type="checkbox" name="is_starter" defaultChecked /> Titular</label><button className={btn}>Escalar</button></form>
          <form action={addEventAction.bind(null, m.id)} className="mt-2 flex flex-wrap items-end gap-2"><select name="type" className={inp}><option value="goal">Gol</option><option value="yellow">Cartão amarelo</option><option value="red">Cartão vermelho</option><option value="occurrence">Ocorrência</option></select>
            {sel("who", "Jogador")}<input name="minute" type="number" min={0} max={150} placeholder="Min" className={`${inp} w-20`} /><input name="notes" placeholder="Descrição (ocorrência)" className={`${inp} w-48`} /><button className={btn}>Registrar</button></form>
          <form action={confirmSheetAction.bind(null, m.id)} className="mt-2 flex flex-wrap items-end gap-2"><input name="referee_name" placeholder="Árbitro" defaultValue={m.referee_name ?? ""} className={inp} /><input name="signed_by" placeholder="Responsável pela confirmação" className={inp} /><button className="rounded-lg bg-pitch px-3 py-1.5 text-sm font-semibold text-white">Confirmar súmula</button></form>
        </details>}</section>);
    })}</div>);
}
