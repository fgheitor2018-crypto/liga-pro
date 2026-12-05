/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import Link from "next/link";
import { anon } from "@/lib/supabase/anon";
import { loadNames } from "@/services/public";
import { safeHttpUrl, assetUrl } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";
import MatchRow from "@/components/matches/MatchRow";
export const revalidate = 60;
const FMT: Record<string, string> = { league: "Pontos corridos", groups: "Fase de grupos", knockout: "Eliminatória" };
export default async function Home() {
  const sb = anon(); const now = new Date().toISOString();
  const [champs, up, res, live, sc, sp]: any[] = await Promise.all([
    sb.from("championships").select("name, slug, city, format, status, logo_url").order("created_at", { ascending: false }).limit(6),
    sb.from("matches").select("*").eq("status", "scheduled").gte("kickoff", now).order("kickoff").limit(6),
    sb.from("matches").select("*").eq("status", "finished").eq("result_status", "validated").order("kickoff", { ascending: false }).limit(6),
    sb.from("matches").select("*").eq("status", "live").limit(6),
    sb.from("scorers").select("goals, player_id, team_id").order("goals", { ascending: false }).limit(5),
    sb.from("sponsors").select("name, link, category, logo_url").limit(12),
  ]);
  const all = [...(up.data ?? []), ...(res.data ?? []), ...(live.data ?? [])];
  const names = await loadNames([...all.flatMap((m: any) => [m.home_team_id, m.away_team_id]), ...(sc.data ?? []).map((s: any) => s.team_id)], (sc.data ?? []).map((s: any) => s.player_id));
  const Block = ({ title, rows }: { title: string; rows: any[] }) => (rows.length ? <section className="rounded-xl bg-white p-4"><h2 className="mb-2 font-semibold">{title}</h2>{rows.map((m) => <MatchRow key={m.id} m={m} teams={names.teams} crests={names.crests} />)}</section> : null);
  return (<div className="space-y-6">
    <section className="rounded-2xl bg-navy p-8 text-white"><h1 className="text-3xl font-bold md:text-4xl">Gestão profissional de campeonatos</h1><p className="mt-2 text-white/70">Acompanhe jogos, resultados, classificação e artilharia.</p></section>
    <section><h2 className="mb-3 text-xl font-bold">Campeonatos em destaque</h2>
      {!champs.data?.length && <p className="text-slate-500">Nenhum campeonato publicado ainda.</p>}
      <div className="grid gap-3 sm:grid-cols-2">{(champs.data ?? []).map((c: any) => (
        <Link key={c.slug} href={`/campeonato/${c.slug}`} className="flex items-center gap-3 rounded-xl border-l-4 border-pitch bg-white p-4 hover:shadow"><Avatar url={c.logo_url} name={c.name} size={44} contain /><div><p className="font-semibold">{c.name}</p><p className="text-sm text-slate-500">{[c.city, FMT[c.format]].filter(Boolean).join(" · ")}</p></div></Link>))}</div></section>
    <Block title="Ao vivo" rows={live.data ?? []} /><Block title="Últimos resultados" rows={res.data ?? []} /><Block title="Próximos jogos" rows={up.data ?? []} />
    {!!sc.data?.length && <section className="rounded-xl bg-white p-4"><h2 className="mb-2 font-semibold">Artilharia</h2>{sc.data.map((s: any, i: number) => <p key={i} className="flex items-center gap-2 py-1 text-sm">{i + 1}. <Avatar url={names.photos.get(s.player_id)} name={names.players.get(s.player_id) ?? ""} size={24} /><b>{names.players.get(s.player_id)}</b> <span className="text-slate-500">({names.teams.get(s.team_id) ?? "—"})</span> — {s.goals} gols</p>)}</section>}
    {!!sp.data?.length && <section><h2 className="mb-2 text-sm font-semibold uppercase text-slate-500">Patrocinadores</h2><div className="flex flex-wrap gap-3">{sp.data.map((s: any, i: number) => {
      const href = safeHttpUrl(s.link); const label = <span className="rounded-lg bg-white px-4 py-2 text-sm font-medium">{assetUrl(s.logo_url) ? <img src={assetUrl(s.logo_url)!} alt={s.name} className="h-10 w-auto max-w-[160px] object-contain" /> : s.name}</span>;
      return href ? <a key={i} href={href} target="_blank" rel="noopener noreferrer nofollow">{label}</a> : <span key={i}>{label}</span>; })}</div></section>}
  </div>);
}
