/* eslint-disable @typescript-eslint/no-explicit-any */
import { getContext } from "@/services/session";
import { sortStandings, goalDiff, efficiency, type Row } from "@/lib/tournament/standings";
export default async function Classificacao() {
  const ctx = await getContext(); if (!ctx) return null; const sb = ctx.supabase;
  const [champs, st] = await Promise.all([
    sb.from("championships").select("id, name, tiebreakers").order("created_at", { ascending: false }),
    sb.from("standings").select("*, teams(name), groups(name)"),
  ]);
  return (<div className="space-y-6"><h1 className="text-2xl md:text-3xl font-bold">Classificação</h1>
    <p className="text-sm text-slate-500">Considera apenas resultados validados.</p>
    {champs.data?.map((c: any) => {
      const rows = (st.data ?? []).filter((r: any) => r.championship_id === c.id);
      const names: string[] = [...new Set<string>(rows.map((r: any) => r.groups?.name ?? ""))].sort();
      return (<section key={c.id} className="space-y-3"><h2 className="font-semibold text-lg">{c.name}</h2>
        {!rows.length && <p className="text-sm text-slate-500">Sem equipes aprovadas.</p>}
        {names.map((g) => {
          const sorted = sortStandings(rows.filter((r: any) => (r.groups?.name ?? "") === g).map((r: any) => ({ ...r, name: r.teams?.name }) as Row), c.tiebreakers);
          return (<div key={g} className="overflow-x-auto rounded-xl bg-white">{g && <p className="px-4 pt-3 font-semibold">Grupo {g}</p>}
            <table className="w-full text-sm"><thead className="text-left text-slate-500"><tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Equipe</th>
              {["P", "J", "V", "E", "D", "GP", "GC", "SG", "%"].map((h) => <th key={h} className="px-2 py-2 text-center">{h}</th>)}</tr></thead>
              <tbody>{sorted.map((r, i) => <tr key={r.team_id} className="border-t border-slate-100"><td className="px-3 py-2">{i + 1}</td><td className="px-3 py-2 font-medium">{r.name}</td>
                {[r.points, r.played, r.wins, r.draws, r.losses, r.goals_for, r.goals_against, goalDiff(r), efficiency(r)].map((v, j) => <td key={j} className={`px-2 py-2 text-center ${j === 0 ? "font-bold" : ""}`}>{v}</td>)}</tr>)}</tbody></table></div>);
        })}</section>);
    })}</div>);
}
