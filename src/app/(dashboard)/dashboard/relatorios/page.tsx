import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
const items = [["equipes", "Equipes", "Lista de equipes e dirigentes"], ["jogadores", "Jogadores", "Cadastro de atletas"], ["jogos", "Jogos e resultados", "Todas as partidas com placar"], ["pagamentos", "Pagamentos", "Histórico financeiro"]];
export default async function Relatorios() {
  const ctx = await getContext(); if (!ctx) return null;
  if (!canWrite(ctx.role, "payments")) return <p className="text-slate-500">Relatórios disponíveis para administradores e secretaria.</p>;
  return (<div className="space-y-6"><h1 className="text-2xl md:text-3xl font-bold">Relatórios</h1>
    <p className="text-sm text-slate-500">Arquivos CSV (separador “;”) que abrem direto no Excel.</p>
    <div className="grid sm:grid-cols-2 gap-3">{items.map(([k, t, d]) => (
      <a key={k} href={`/api/relatorios/${k}`} className="rounded-xl bg-white p-4 border-l-4 border-pitch hover:shadow"><p className="font-semibold">{t}</p><p className="text-sm text-slate-500">{d}</p><p className="mt-2 text-sm font-semibold text-pitch">Baixar CSV ↓</p></a>))}</div></div>);
}
