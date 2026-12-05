"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getContext } from "@/services/session";
import { canWrite, type Resource } from "@/lib/permissions";
import { drawGroups, groupName } from "@/lib/tournament/draw";
import { roundRobin } from "@/lib/tournament/fixtures";
import { drawFirstRound, pairNext, phaseName, winner, type KMatch } from "@/lib/tournament/bracket";
const JOGOS = "/dashboard/jogos", INSC = "/dashboard/inscricoes";
function back(path: string, msg: string, ok = false): never {
  revalidatePath(path); revalidatePath("/dashboard"); redirect(`${path}?${ok ? "ok" : "erro"}=${encodeURIComponent(msg)}`);
}
async function guard(path: string, perm: Resource) {
  const ctx = await getContext();
  if (!ctx?.orgId || !canWrite(ctx.role, perm)) back(path, "Você não tem permissão para esta ação.");
  return { ...ctx, orgId: ctx.orgId };
}
async function hasMatches(sb: Awaited<ReturnType<typeof guard>>["supabase"], champId: string) {
  const { count } = await sb.from("matches").select("id", { count: "exact", head: true }).eq("championship_id", champId);
  return !!count;
}
export async function drawGroupsAction(champId: string) {
  const c = await guard(JOGOS, "groups"); const sb = c.supabase;
  if (await hasMatches(sb, champId)) back(JOGOS, "Já existem jogos neste campeonato; não é possível sortear novamente.");
  const { data: ch } = await sb.from("championships").select("group_count").eq("id", champId).single();
  const { data: regs } = await sb.from("registrations").select("id").eq("championship_id", champId).eq("status", "approved");
  const n = ch?.group_count ?? 0;
  if (!regs || n < 2 || n > regs.length) back(JOGOS, "Defina o nº de grupos (mínimo 2) no campeonato e aprove equipes suficientes.");
  const groups = drawGroups(regs.map((r) => r.id as string), n);
  await sb.from("groups").delete().eq("championship_id", champId);
  const { data: made, error } = await sb.from("groups").insert(groups.map((_, i) => ({ organization_id: c.orgId, championship_id: champId, name: groupName(i) }))).select("id, name");
  if (error || !made) back(JOGOS, "Não foi possível criar os grupos.");
  await Promise.all(groups.flatMap((ids, i) => { const gid = made.find((g) => g.name === groupName(i))!.id; return ids.map((id) => sb.from("registrations").update({ group_id: gid }).eq("id", id)); }));
  back(JOGOS, "Grupos sorteados com sucesso.", true);
}
export async function generateFixturesAction(champId: string) {
  const c = await guard(JOGOS, "matches"); const sb = c.supabase;
  if (await hasMatches(sb, champId)) back(JOGOS, "Este campeonato já tem jogos. Exclua-os antes de gerar novamente (evita confrontos duplicados).");
  const { data: ch } = await sb.from("championships").select("format").eq("id", champId).single();
  const { data: regs } = await sb.from("registrations").select("team_id, group_id").eq("championship_id", champId).eq("status", "approved");
  if (!regs || regs.length < 2) back(JOGOS, "Aprove ao menos 2 equipes para gerar os jogos.");
  const rows: { round: number; group_id: string | null; home: string; away: string }[] = [];
  if (ch?.format === "league") roundRobin(regs.map((r) => r.team_id as string)).forEach((r) => r.pairs.forEach((p) => rows.push({ round: r.round, group_id: null, ...p })));
  else if (ch?.format === "groups") {
    if (regs.some((r) => !r.group_id)) back(JOGOS, "Sorteie os grupos antes de gerar os jogos.");
    for (const gid of new Set(regs.map((r) => r.group_id as string)))
      roundRobin(regs.filter((r) => r.group_id === gid).map((r) => r.team_id as string)).forEach((r) => r.pairs.forEach((p) => rows.push({ round: r.round, group_id: gid, ...p })));
  } else {
    const k = drawFirstRound(regs.map((r) => r.team_id as string));
    const { error: ke } = await sb.from("matches").insert(k.pairs.map((p, i) => ({ organization_id: c.orgId, championship_id: champId, round: 1, phase: k.phase, slot: i, home_team_id: p.home, away_team_id: p.away })));
    if (ke) back(JOGOS, "Não foi possível gerar o chaveamento.");
    back(JOGOS, `${k.phase}: ${k.pairs.length} jogo(s) gerado(s)${k.byes.length ? `; ${k.byes.length} equipe(s) com folga avançam direto` : ""}.`, true);
  }
  const { error } = await sb.from("matches").insert(rows.map((r) => ({ organization_id: c.orgId, championship_id: champId, group_id: r.group_id, round: r.round, home_team_id: r.home, away_team_id: r.away })));
  if (error) back(JOGOS, "Não foi possível gerar os jogos.");
  back(JOGOS, `${rows.length} jogos gerados.`, true);
}
const score = z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(0).max(99).optional());
export async function saveMatchAction(matchId: string, fd: FormData) {
  const c = await guard(JOGOS, "matches");
  const p = z.object({ home_score: score, away_score: score, home_pens: score, away_pens: score, kickoff: z.string().optional(), venue: z.string().trim().max(120).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) back(JOGOS, "Placar inválido (use números de 0 a 99).");
  const { home_score: h, away_score: a, home_pens: hp, away_pens: ap, kickoff, venue } = p.data;
  if ((hp === undefined) !== (ap === undefined)) back(JOGOS, "Informe os pênaltis dos dois times.");
  if ((h === undefined) !== (a === undefined)) back(JOGOS, "Informe os dois placares.");
  const upd: Record<string, unknown> = {};
  if (kickoff) upd.kickoff = new Date(`${kickoff}:00-03:00`).toISOString(); // horário de Brasília
  if (venue) upd.venue = venue;
  if (h !== undefined) Object.assign(upd, { home_score: h, away_score: a, status: "finished" });
  if (hp !== undefined) Object.assign(upd, { home_pens: hp, away_pens: ap });
  if (!Object.keys(upd).length) back(JOGOS, "Nada para salvar.");
  const { error } = await c.supabase.from("matches").update(upd).eq("id", matchId);
  if (error) back(JOGOS, error.message.includes("Resultado validado") ? "Resultado validado: só o administrador da liga pode alterar." : "Não foi possível salvar a partida.");
  back(JOGOS, "Partida atualizada.", true);
}
export async function validateMatchAction(matchId: string) {
  const c = await guard(JOGOS, "matches");
  const { data: m } = await c.supabase.from("matches").select("status, home_score, away_score, phase, home_pens, away_pens").eq("id", matchId).single();
  if (m?.status !== "finished" || m.home_score == null || m.away_score == null) back(JOGOS, "Registre o placar antes de validar.");
  if (m.phase && m.home_score === m.away_score && (m.home_pens == null || m.away_pens == null || m.home_pens === m.away_pens)) back(JOGOS, "Mata-mata não pode terminar empatado: informe os pênaltis.");
  const { error } = await c.supabase.from("matches").update({ result_status: "validated" }).eq("id", matchId);
  if (error) back(JOGOS, "Não foi possível validar o resultado.");
  back(JOGOS, "Resultado validado. Classificação e artilharia atualizadas.", true);
}
export async function addGoalAction(matchId: string, fd: FormData) {
  const c = await guard(JOGOS, "matches");
  const p = z.object({ who: z.string().regex(/^[0-9a-f-]{36}\|[0-9a-f-]{36}$/), minute: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(0).max(150).optional()) }).safeParse(Object.fromEntries(fd));
  if (!p.success) back(JOGOS, "Selecione o jogador e informe um minuto válido (0 a 150).");
  const { data: m } = await c.supabase.from("matches").select("result_status").eq("id", matchId).single();
  if (m?.result_status === "validated") back(JOGOS, "Resultado já validado: gols só podem ser alterados pelo administrador.");
  const [team_id, player_id] = p.data.who.split("|");
  const { error } = await c.supabase.from("match_events").insert({ organization_id: c.orgId, match_id: matchId, team_id, player_id, type: "goal", minute: p.data.minute });
  if (error) back(JOGOS, "Não foi possível registrar o gol.");
  back(JOGOS, "Gol registrado.", true);
}
export async function setRegistrationAction(id: string, status: "approved" | "rejected") {
  const c = await guard(INSC, "registrations");
  const { error } = await c.supabase.from("registrations").update({ status, decided_by: c.user.id, decided_at: new Date().toISOString() }).eq("id", id);
  if (error) back(INSC, "Não foi possível atualizar a inscrição.");
  back(INSC, status === "approved" ? "Inscrição aprovada." : "Inscrição rejeitada.", true);
}
const SUM = "/dashboard/sumulas", FIN = "/dashboard/financeiro";
const WHO = /^[0-9a-f-]{36}\|[0-9a-f-]{36}$/;
const optInt = (max: number) => z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(0).max(max).optional());
export async function setPaymentAction(id: string, status: "paid" | "cancelled") {
  const c = await guard(FIN, "payments");
  const { error } = await c.supabase.from("payments").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null }).eq("id", id);
  if (error) back(FIN, "Não foi possível atualizar o pagamento.");
  back(FIN, status === "paid" ? "Pagamento registrado como recebido." : "Pagamento cancelado.", true);
}
export async function addLineupAction(matchId: string, fd: FormData) {
  const c = await guard(SUM, "matches");
  const p = z.object({ who: z.string().regex(WHO), shirt: optInt(99) }).safeParse(Object.fromEntries(fd));
  if (!p.success) back(SUM, "Selecione o jogador e informe a camisa (0 a 99).");
  const [team_id, player_id] = p.data.who.split("|");
  const { error } = await c.supabase.from("match_lineups").insert({ organization_id: c.orgId, match_id: matchId, team_id, player_id, is_starter: fd.get("is_starter") === "on", shirt_number: p.data.shirt });
  if (error) back(SUM, error.code === "23505" ? "Este jogador já está escalado nesta partida." : "Não foi possível escalar o jogador.");
  back(SUM, "Jogador escalado.", true);
}
export async function addEventAction(matchId: string, fd: FormData) {
  const c = await guard(SUM, "matches");
  const p = z.object({ type: z.enum(["goal", "yellow", "red", "occurrence"]), who: z.string().optional(), minute: optInt(150), notes: z.string().trim().max(300).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) back(SUM, "Dados do evento inválidos.");
  const { type, who, minute, notes } = p.data;
  if (type === "occurrence" && !notes) back(SUM, "Descreva a ocorrência.");
  if (type !== "occurrence" && !(who && WHO.test(who))) back(SUM, "Selecione o jogador.");
  if (type === "goal") {
    const { data: m } = await c.supabase.from("matches").select("result_status").eq("id", matchId).single();
    if (m?.result_status === "validated") back(SUM, "Resultado já validado: gols só podem ser alterados pelo administrador.");
  }
  const [team_id, player_id] = who && WHO.test(who) ? who.split("|") : [null, null];
  const { error } = await c.supabase.from("match_events").insert({ organization_id: c.orgId, match_id: matchId, team_id, player_id, type, minute, notes: notes || null });
  if (error) back(SUM, "Não foi possível registrar o evento.");
  back(SUM, "Evento registrado.", true);
}
export async function confirmSheetAction(matchId: string, fd: FormData) {
  const c = await guard(SUM, "matches");
  const p = z.object({ referee_name: z.string().trim().min(3, "Informe o nome do árbitro.").max(80), signed_by: z.string().trim().min(3, "Informe o nome do responsável.").max(80) }).safeParse(Object.fromEntries(fd));
  if (!p.success) back(SUM, p.error.issues[0].message);
  const { error } = await c.supabase.from("matches").update({ referee_name: p.data.referee_name, sheet_signed_by: p.data.signed_by, sheet_signed_at: new Date().toISOString() }).eq("id", matchId);
  if (error) back(SUM, "Não foi possível confirmar a súmula.");
  back(SUM, "Súmula confirmada.", true);
}

export async function advanceBracketAction(champId: string) {
  const c = await guard(JOGOS, "matches"); const sb = c.supabase;
  const { data: ch } = await sb.from("championships").select("format").eq("id", champId).single();
  if (ch?.format !== "knockout") back(JOGOS, "Este campeonato não é eliminatório.");
  const { data: ms } = await sb.from("matches").select("round, slot, home_team_id, away_team_id, home_score, away_score, home_pens, away_pens, status, result_status").eq("championship_id", champId);
  if (!ms?.length) back(JOGOS, "Gere o chaveamento primeiro.");
  const stage = Math.max(...ms.map((m) => m.round as number));
  const cur = ms.filter((m) => m.round === stage).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
  if (cur.some((m) => m.status !== "finished" || m.result_status !== "validated")) back(JOGOS, "Valide todos os resultados da fase atual antes de avançar.");
  const winners = cur.map((m) => winner(m as KMatch));
  if (winners.some((w) => !w)) back(JOGOS, "Há jogo empatado sem pênaltis definidos.");
  let byes: string[] = [];
  if (stage === 1) { // equipes com folga = aprovadas que não disputaram a 1ª fase
    const { data: regs } = await sb.from("registrations").select("team_id").eq("championship_id", champId).eq("status", "approved");
    const played = new Set(ms.flatMap((m) => [m.home_team_id, m.away_team_id]));
    byes = (regs ?? []).map((r) => r.team_id as string).filter((t) => !played.has(t));
  }
  const total = byes.length + winners.length;
  if (total === 1) back(JOGOS, "O campeonato já tem campeão.", true);
  const pairs = pairNext(byes, winners as string[]);
  const { error } = await sb.from("matches").insert(pairs.map((p, i) => ({ organization_id: c.orgId, championship_id: champId, round: stage + 1, phase: phaseName(total), slot: i, home_team_id: p.home, away_team_id: p.away })));
  if (error) back(JOGOS, "Não foi possível gerar a próxima fase.");
  back(JOGOS, `${phaseName(total)} gerada.`, true);
}
