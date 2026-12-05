import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
type Side = "home" | "away";
export type SumulaData = {
  championship: string; round: number | null; kickoff: string | null; venue: string | null; home: string; away: string;
  homeScore: number | null; awayScore: number | null; validated: boolean; refereeName: string | null; signedBy: string | null; signedAt: string | null;
  lineups: { team: Side; starter: boolean; shirt: number | null; name: string }[];
  events: { type: string; minute: number | null; team: Side | null; player: string | null; notes: string | null }[];
};
const clean = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "?"); // fontes padrão do PDF só suportam Latin-1
const EV: Record<string, string> = { goal: "Gol", own_goal: "Gol contra", yellow: "Cartão amarelo", red: "Cartão vermelho", substitution: "Substituição", occurrence: "Ocorrência" };
const when = (v: string | null) => (v ? new Date(v).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "A definir");
export async function buildSumulaPdf(d: SumulaData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(7 / 255, 27 / 255, 53 / 255), green = rgb(32 / 255, 163 / 255, 74 / 255);
  const W = 595, H = 842, M = 40;
  let page = pdf.addPage([W, H]); let y = H - M;
  const ensure = (need: number) => { if (y < M + need) { page = pdf.addPage([W, H]); y = H - M; } };
  const wrap = (t: string, f: PDFFont, size: number, max: number) => {
    const out: string[] = []; let cur = "";
    for (const w of clean(t).split(/\s+/)) { const n = cur ? `${cur} ${w}` : w; if (f.widthOfTextAtSize(n, size) > max && cur) { out.push(cur); cur = w; } else cur = n; }
    return cur ? [...out, cur] : out;
  };
  const text = (t: string, o: { size?: number; b?: boolean; x?: number; color?: ReturnType<typeof rgb> } = {}) => {
    const size = o.size ?? 10, f = o.b ? bold : font;
    for (const l of wrap(t, f, size, W - M - (o.x ?? M))) { ensure(size + 6); page.drawText(l, { x: o.x ?? M, y, size, font: f, color: o.color ?? rgb(0.1, 0.1, 0.1) }); y -= size + 5; }
  };
  const section = (t: string) => { y -= 8; ensure(30); page.drawRectangle({ x: M, y: y - 4, width: W - 2 * M, height: 18, color: rgb(0.94, 0.96, 0.98) }); page.drawText(clean(t), { x: M + 6, y, size: 11, font: bold, color: navy }); y -= 22; };
  page.drawRectangle({ x: 0, y: H - 70, width: W, height: 70, color: navy });
  page.drawText("LIGA PRO", { x: M, y: H - 38, size: 20, font: bold, color: rgb(1, 1, 1) });
  page.drawText("SÚMULA DA PARTIDA", { x: M, y: H - 56, size: 11, font, color: rgb(0.8, 0.9, 0.85) });
  page.drawRectangle({ x: 0, y: H - 74, width: W, height: 4, color: green }); y = H - 100;
  text(`${d.championship}${d.round ? ` — Rodada ${d.round}` : ""}`, { size: 13, b: true });
  text(`Data: ${when(d.kickoff)}   |   Local: ${d.venue ?? "A definir"}   |   Árbitro: ${d.refereeName ?? "—"}`);
  y -= 6; text(`${d.home}   ${d.homeScore ?? "-"}  x  ${d.awayScore ?? "-"}   ${d.away}`, { size: 16, b: true });
  text(d.validated ? "Resultado validado" : "Resultado ainda não validado", { color: d.validated ? green : rgb(0.7, 0.4, 0) });
  for (const [side, name] of [["home", d.home], ["away", d.away]] as [Side, string][]) {
    section(`Escalação — ${name}`);
    const rows = d.lineups.filter((l) => l.team === side);
    for (const [label, starter] of [["Titulares", true], ["Reservas", false]] as [string, boolean][]) {
      text(label, { b: true }); const list = rows.filter((r) => r.starter === starter);
      if (!list.length) text("—", { x: M + 10 }); list.forEach((r) => text(`${r.shirt ?? "--"}  ${r.name}`, { x: M + 10 }));
    }
  }
  section("Gols, cartões e ocorrências");
  if (!d.events.length) text("Nenhum registro.");
  for (const e of d.events) text(`${e.minute != null ? `${e.minute}'` : "--"}  ${EV[e.type] ?? e.type}${e.team ? ` (${e.team === "home" ? d.home : d.away})` : ""}${e.player ? ` — ${e.player}` : ""}${e.notes ? `: ${e.notes}` : ""}`);
  section("Confirmação dos responsáveis");
  if (d.signedBy) text(`Confirmada por ${d.signedBy}${d.signedAt ? ` em ${when(d.signedAt)}` : ""}.`);
  else { y -= 20; ensure(40); page.drawLine({ start: { x: M, y }, end: { x: M + 200, y }, thickness: 0.7 }); page.drawLine({ start: { x: W - M - 200, y }, end: { x: W - M, y }, thickness: 0.7 }); y -= 12; text("Árbitro", { size: 9 }); }
  return pdf.save();
}
