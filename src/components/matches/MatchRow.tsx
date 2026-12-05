/* eslint-disable @typescript-eslint/no-explicit-any */
import { fmtDate } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";
export default function MatchRow({ m, teams, crests }: { m: any; teams: Map<string, string>; crests?: Map<string, string | null> }) {
  const h = teams.get(m.home_team_id) ?? "?", a = teams.get(m.away_team_id) ?? "?";
  return (<div className="py-2 text-sm border-t border-slate-100 first:border-0">
    <div className="flex items-center gap-2">
      <span className="flex flex-1 items-center justify-end gap-2 truncate text-right">{h}{crests && <Avatar url={crests.get(m.home_team_id)} name={h} size={22} contain />}</span>
      <b className="whitespace-nowrap px-2">{m.home_score ?? "–"} x {m.away_score ?? "–"}{m.home_pens != null && <span className="block text-center text-xs font-normal text-slate-500">pên. {m.home_pens}–{m.away_pens}</span>}</b>
      <span className="flex flex-1 items-center gap-2 truncate">{crests && <Avatar url={crests.get(m.away_team_id)} name={a} size={22} contain />}{a}</span></div>
    <p className="text-center text-xs text-slate-400">{fmtDate(m.kickoff, true)}{m.venue ? ` · ${m.venue}` : ""}</p></div>);
}
