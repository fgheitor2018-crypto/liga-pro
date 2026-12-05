/* eslint-disable @typescript-eslint/no-explicit-any */
import Avatar from "@/components/ui/Avatar";
import { getContext } from "@/services/session";
export default async function Artilharia() {
  const ctx = await getContext(); if (!ctx) return null;
  const { data } = await ctx.supabase.from("scorers").select("goals, players(full_name, photo_url), teams(name, crest_url), championships(name)").order("goals", { ascending: false }).limit(50);
  return (<div className="space-y-6"><h1 className="text-2xl md:text-3xl font-bold">Artilharia</h1>
    <div className="overflow-x-auto rounded-xl bg-white"><table className="w-full text-sm"><thead className="bg-navy text-white text-left"><tr>
      {["#", "Jogador", "Equipe", "Campeonato", "Gols"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>{(data ?? []).map((r: any, i: number) => <tr key={i} className="border-t border-slate-100"><td className="px-4 py-3">{i + 1}</td><td className="px-4 py-3 font-medium"><span className="flex items-center gap-2"><Avatar url={r.players?.photo_url} name={r.players?.full_name ?? ""} />{r.players?.full_name}</span></td>
        <td className="px-4 py-3"><span className="flex items-center gap-2"><Avatar url={r.teams?.crest_url} name={r.teams?.name ?? ""} contain />{r.teams?.name ?? "—"}</span></td><td className="px-4 py-3">{r.championships?.name}</td><td className="px-4 py-3 font-bold">{r.goals}</td></tr>)}
        {!data?.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Nenhum gol em resultados validados ainda.</td></tr>}</tbody></table></div></div>);
}
