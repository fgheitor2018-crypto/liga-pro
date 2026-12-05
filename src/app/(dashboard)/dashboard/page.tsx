import { getContext } from "@/services/session";
import { fmtDate } from "@/lib/utils";
import MatchesChart from "@/components/dashboard/MatchesChart";
const REL = "id, kickoff, home_score, away_score, home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)";
export default async function Dashboard() {
  const ctx = await getContext(); if (!ctx) return null;
  const sb = ctx.supabase;
  const count = async (table: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const q = sb.from(table).select("id", { count: "exact", head: true });
    return (await (f ? f(q) : q)).count ?? 0;
  };
  const [leagues, champs, teams, players, matches, done, pending, next, last, running, all] = await Promise.all([
    count("leagues"), count("championships"), count("teams"), count("players"), count("matches"),
    count("matches", (q) => q.eq("status", "finished")), count("matches", (q) => q.eq("status", "scheduled")),
    sb.from("matches").select(REL).eq("status", "scheduled").gte("kickoff", new Date().toISOString()).order("kickoff").limit(5),
    sb.from("matches").select(REL).eq("status", "finished").order("kickoff", { ascending: false }).limit(5),
    sb.from("championships").select("id, name, city").eq("status", "running").limit(5),
    sb.from("matches").select("kickoff, status").not("kickoff", "is", null).limit(2000),
  ]);
  const byMonth: Record<string, { realizadas: number; pendentes: number }> = {};
  for (const m of all.data ?? []) {
    const k = String(m.kickoff).slice(0, 7); byMonth[k] ??= { realizadas: 0, pendentes: 0 };
    if (m.status === "finished") byMonth[k].realizadas++; else if (m.status === "scheduled") byMonth[k].pendentes++;
  }
  const chart = Object.entries(byMonth).sort().slice(-6).map(([m, v]) => ({ m: m.slice(5) + "/" + m.slice(2, 4), ...v }));
  const stats: [string, number][] = [["Ligas", leagues], ["Campeonatos", champs], ["Equipes", teams], ["Jogadores", players], ["Partidas", matches], ["Realizadas", done], ["Pendentes", pending]];
  const vs = (m: any) => `${m.home?.name ?? "?"} x ${m.away?.name ?? "?"}`; // eslint-disable-line @typescript-eslint/no-explicit-any
  const Empty = ({ t }: { t: string }) => <p className="text-sm text-slate-500">{t}</p>;
  return (<div className="space-y-6">
    <header><h1 className="text-2xl md:text-3xl font-bold">Visão geral</h1><p className="text-slate-500">Resumo da sua organização</p></header>
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map(([l, v]) => <div key={l} className="rounded-xl bg-white p-4 border-l-4 border-pitch"><p className="text-sm text-slate-500">{l}</p><p className="text-3xl font-bold">{v}</p></div>)}
    </section>
    <section className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-xl bg-white p-4"><h2 className="font-semibold mb-3">Partidas por mês</h2><MatchesChart data={chart} /></div>
      <div className="rounded-xl bg-white p-4"><h2 className="font-semibold mb-3">Campeonatos em andamento</h2>
        {running.data?.length ? running.data.map((c) => <p key={c.id} className="py-1">{c.name}<span className="text-slate-400 text-sm"> {c.city}</span></p>) : <Empty t="Nenhum campeonato em andamento." />}</div>
    </section>
    <section className="grid md:grid-cols-2 gap-4">
      <div className="rounded-xl bg-white p-4"><h2 className="font-semibold mb-3">Próximos jogos</h2>
        {next.data?.length ? next.data.map((m: any) => <p key={m.id} className="py-1 text-sm">{vs(m)}<span className="text-slate-400"> · {fmtDate(m.kickoff, true)}</span></p>) : <Empty t="Nenhum jogo agendado." />}</div>
      <div className="rounded-xl bg-white p-4"><h2 className="font-semibold mb-3">Últimos resultados</h2>
        {last.data?.length ? last.data.map((m: any) => <p key={m.id} className="py-1 text-sm">{m.home?.name} <b>{m.home_score} x {m.away_score}</b> {m.away?.name}</p>) : <Empty t="Nenhum resultado ainda." />}</div>
    </section>
  </div>);
}
