/* eslint-disable @typescript-eslint/no-explicit-any */
import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
import Banner from "@/components/ui/Banner";
import { drawGroupsAction, generateFixturesAction, advanceBracketAction, saveMatchAction, validateMatchAction, addGoalAction } from "@/app/(dashboard)/tournament-actions";
import { fmtDate } from "@/lib/utils";
const REL = "id, championship_id, round, phase, home_pens, away_pens, kickoff, venue, status, result_status, home_score, away_score, home_team_id, away_team_id, home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)";
const inp = "rounded-lg border border-slate-300 px-2 py-1.5 text-sm";
const btn = "rounded-lg bg-navy px-3 py-1.5 text-sm font-semibold text-white";
export default async function Jogos({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const ctx = await getContext(); if (!ctx) return null; const sb = ctx.supabase;
  const [champs, matches, roster] = await Promise.all([
    sb.from("championships").select("id, name, format, group_count").order("created_at", { ascending: false }),
    sb.from("matches").select(REL).order("round").order("kickoff"),
    sb.from("team_players").select("championship_id, team_id, player_id, players(full_name), teams(name)"),
  ]);
  const canM = canWrite(ctx.role, "matches"), canG = canWrite(ctx.role, "groups");
  return (<div className="space-y-6">
    <h1 className="text-2xl md:text-3xl font-bold">Jogos, rodadas e sorteios</h1>
    <Banner sp={await searchParams} />
    {!champs.data?.length && <p className="text-slate-500">Crie um campeonato e aprove inscrições para começar.</p>}
    {champs.data?.map((c: any) => {
      const ms = (matches.data ?? []).filter((m: any) => m.championship_id === c.id);
      return (<section key={c.id} className="rounded-xl bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-lg mr-auto">{c.name}</h2>
          {canG && c.format === "groups" && <form action={drawGroupsAction.bind(null, c.id)}><button className={btn}>Sortear grupos</button></form>}
          {canM && <form action={generateFixturesAction.bind(null, c.id)}><button className="rounded-lg bg-pitch px-3 py-1.5 text-sm font-semibold text-white">Gerar jogos</button></form>}
          {canM && c.format === "knockout" && ms.length > 0 && <form action={advanceBracketAction.bind(null, c.id)}><button className={btn}>Avançar fase</button></form>}</div>
        {!ms.length && <p className="text-sm text-slate-500">Nenhum jogo gerado.</p>}
        {ms.map((m: any) => (<div key={m.id} className="border-t border-slate-100 pt-3">
          <p className="text-sm"><span className="text-slate-400">{m.phase ?? `Rodada ${m.round}`} · </span>{m.home?.name} <b>{m.home_score ?? "–"} x {m.away_score ?? "–"}</b>{m.home_pens != null && <span className="text-xs text-slate-500"> ({m.home_pens}–{m.away_pens} pên.)</span>} {m.away?.name}
            <span className="text-slate-400"> · {fmtDate(m.kickoff, true)}{m.venue ? ` · ${m.venue}` : ""}</span>
            {m.result_status === "validated" ? <span className="ml-2 rounded bg-green-100 px-2 text-xs text-green-800">validado</span> : m.status === "finished" && <span className="ml-2 rounded bg-amber-100 px-2 text-xs text-amber-800">aguardando validação</span>}</p>
          {canM && <details className="mt-2"><summary className="cursor-pointer text-sm text-pitch font-semibold">Editar / resultado</summary>
            <form action={saveMatchAction.bind(null, m.id)} className="mt-2 flex flex-wrap items-end gap-2">
              <input name="home_score" type="number" min={0} placeholder="Casa" className={`${inp} w-20`} /><input name="away_score" type="number" min={0} placeholder="Fora" className={`${inp} w-20`} />
              {m.phase && <><input name="home_pens" type="number" min={0} placeholder="Pên. casa" className={`${inp} w-24`} /><input name="away_pens" type="number" min={0} placeholder="Pên. fora" className={`${inp} w-24`} /></>}
              <input name="kickoff" type="datetime-local" className={inp} /><input name="venue" placeholder="Campo" className={`${inp} w-32`} /><button className={btn}>Salvar</button></form>
            {m.result_status !== "validated" && <form action={addGoalAction.bind(null, m.id)} className="mt-2 flex flex-wrap items-end gap-2">
              <select name="who" className={inp} defaultValue=""><option value="" disabled>Autor do gol</option>
                {(roster.data ?? []).filter((r: any) => r.championship_id === m.championship_id && (r.team_id === m.home_team_id || r.team_id === m.away_team_id))
                  .map((r: any) => <option key={r.player_id} value={`${r.team_id}|${r.player_id}`}>{r.players?.full_name} ({r.teams?.name})</option>)}</select>
              <input name="minute" type="number" min={0} max={150} placeholder="Min" className={`${inp} w-20`} /><button className={btn}>+ Gol</button></form>}
            {m.status === "finished" && m.result_status !== "validated" && <form action={validateMatchAction.bind(null, m.id)} className="mt-2"><button className="rounded-lg bg-pitch px-3 py-1.5 text-sm font-semibold text-white">Validar resultado</button></form>}
          </details>}
        </div>))}
      </section>);
    })}
  </div>);
}
