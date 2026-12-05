/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { anon } from "@/lib/supabase/anon";
import { loadNames } from "@/services/public";
import { fmtDate, safeHttpUrl, assetUrl } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";
import MatchRow from "@/components/matches/MatchRow";
import { winner, type KMatch } from "@/lib/tournament/bracket";
import StandingsTable from "@/components/standings/StandingsTable";
export const revalidate = 60;
const FMT: Record<string, string> = { league: "Pontos corridos", groups: "Fase de grupos", knockout: "Eliminatória" };
const ST: Record<string, string> = { open: "Inscrições abertas", running: "Em andamento", finished: "Encerrado" };
const getChamp = cache(async (slug: string) => (await anon().from("championships").select("*").eq("slug", slug).limit(1).maybeSingle()).data as any);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getChamp((await params).slug); if (!c) return { title: "Campeonato não encontrado" };
  return { title: `${c.name} — LIGA PRO`, description: c.description ?? `Jogos, classificação e artilharia de ${c.name}`, openGraph: { title: c.name, description: c.description ?? undefined } };
}
export default async function Campeonato({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getChamp((await params).slug); if (!c) notFound();
  const sb = anon();
  const [st, gr, ms, sc, sp]: any[] = await Promise.all([
    sb.from("standings").select("*").eq("championship_id", c.id), sb.from("groups").select("id, name").eq("championship_id", c.id).order("name"),
    sb.from("matches").select("*").eq("championship_id", c.id).order("round").order("kickoff"),
    sb.from("scorers").select("goals, player_id, team_id").eq("championship_id", c.id).order("goals", { ascending: false }).limit(20),
    sb.from("sponsors").select("name, link, category, logo_url").eq("championship_id", c.id),
  ]);
  const names = await loadNames([...(st.data ?? []).map((s: any) => s.team_id), ...(ms.data ?? []).flatMap((m: any) => [m.home_team_id, m.away_team_id]), ...(sc.data ?? []).map((s: any) => s.team_id)], (sc.data ?? []).map((s: any) => s.player_id));
  const gname = new Map<string, string>((gr.data ?? []).map((g: any) => [g.id, g.name]));
  const groupIds = [...new Set<string>((st.data ?? []).map((s: any) => s.group_id ?? ""))].sort((a, b) => (gname.get(a) ?? "").localeCompare(gname.get(b) ?? ""));
  const rounds = new Map<number, any[]>(); (ms.data ?? []).forEach((m: any) => rounds.set(m.round ?? 0, [...(rounds.get(m.round ?? 0) ?? []), m]));
  const last = [...rounds.entries()].sort((a, b) => b[0] - a[0])[0]?.[1] ?? [];
  const champ = c.format === "knockout" && last.length === 1 && last[0].result_status === "validated" ? winner(last[0] as KMatch) : null;
  const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mb-3 scroll-mt-4 text-xl font-bold">{children}</h2>;
  return (<div className="space-y-8">
    <header className="flex items-center gap-4"><Avatar url={c.logo_url} name={c.name} size={64} contain /><div><h1 className="text-3xl font-bold">{c.name}</h1><p className="text-slate-500">{[c.city, FMT[c.format], ST[c.status]].filter(Boolean).join(" · ")}</p></div></header>
    <nav className="-mx-4 flex gap-4 overflow-x-auto px-4 text-sm font-semibold text-pitch">{[["info", "Informações"], ["classificacao", "Classificação"], ["jogos", "Jogos"], ["artilharia", "Artilharia"], ["chaveamento", "Chaveamento"]].map(([id, l]) => <a key={id} href={`#${id}`} className="whitespace-nowrap">{l}</a>)}</nav>
    <section><H id="info">Informações</H><div className="space-y-1 rounded-xl bg-white p-4 text-sm">
      <p><b>Local:</b> {c.venue ?? "—"}</p><p><b>Período:</b> {fmtDate(c.starts_on)} a {fmtDate(c.ends_on)}</p>{c.description && <p className="pt-2">{c.description}</p>}
      {c.rules && <><p className="pt-2 font-semibold">Regulamento</p><p className="whitespace-pre-line">{c.rules}</p></>}</div></section>
    {c.format !== "knockout" && <section><H id="classificacao">Classificação</H>{!st.data?.length ? <p className="text-slate-500">Classificação disponível após os primeiros resultados validados.</p> :
      <div className="space-y-3">{groupIds.map((g) => <StandingsTable key={g} title={g ? `Grupo ${gname.get(g)}` : undefined} tiebreakers={c.tiebreakers}
        rows={(st.data as any[]).filter((r) => (r.group_id ?? "") === g).map((r) => ({ ...r, name: names.teams.get(r.team_id) ?? "—" }))} />)}</div>}</section>}
    <section><H id="jogos">Jogos e resultados</H>{!ms.data?.length && <p className="text-slate-500">Jogos ainda não divulgados.</p>}
      <div className="space-y-3">{[...rounds.entries()].map(([r, list]) => <div key={r} className="rounded-xl bg-white p-4"><p className="mb-1 text-sm font-semibold text-slate-500">{list[0]?.phase ?? `Rodada ${r}`}</p>{list.map((m) => <MatchRow key={m.id} m={m} teams={names.teams} crests={names.crests} />)}</div>)}</div></section>
    <section><H id="artilharia">Artilharia</H>{!sc.data?.length ? <p className="text-slate-500">Nenhum gol registrado em resultados validados.</p> :
      <div className="rounded-xl bg-white p-4">{sc.data.map((s: any, i: number) => <p key={i} className="flex items-center gap-2 py-1 text-sm">{i + 1}. <Avatar url={names.photos.get(s.player_id)} name={names.players.get(s.player_id) ?? ""} size={24} /><b>{names.players.get(s.player_id)}</b> <span className="text-slate-500">({names.teams.get(s.team_id) ?? "—"})</span> — {s.goals} gols</p>)}</div>}</section>
    <section><H id="chaveamento">Chaveamento</H>{champ ? <p className="text-lg font-bold">Campeão: {names.teams.get(champ)}</p> : <p className="text-slate-500">{c.format === "knockout" ? "Acompanhe as fases em “Jogos e resultados”; cada fase é divulgada conforme os resultados são validados." : "Este campeonato não possui fase eliminatória."}</p>}</section>
    {!!sp.data?.length && <section><h2 className="mb-2 text-sm font-semibold uppercase text-slate-500">Patrocinadores</h2><div className="flex flex-wrap gap-3">{sp.data.map((s: any, i: number) => { const href = safeHttpUrl(s.link); const l = <span className="rounded-lg bg-white px-4 py-2 text-sm font-medium">{assetUrl(s.logo_url) ? <img src={assetUrl(s.logo_url)!} alt={s.name} className="h-10 w-auto max-w-[160px] object-contain" /> : s.name}</span>;
      return href ? <a key={i} href={href} target="_blank" rel="noopener noreferrer nofollow">{l}</a> : <span key={i}>{l}</span>; })}</div></section>}
  </div>);
}
