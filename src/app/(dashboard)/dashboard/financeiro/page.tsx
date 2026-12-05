import { getContext } from "@/services/session";
import ResourcePage from "@/components/ui/ResourcePage";
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default async function Financeiro({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const ctx = await getContext(); if (!ctx) return null;
  const { data } = await ctx.supabase.from("payments").select("amount, status");
  const sum = (s: string) => (data ?? []).filter((p) => p.status === s).reduce((a, p) => a + Number(p.amount), 0);
  return (<div className="space-y-6"><h1 className="text-2xl md:text-3xl font-bold">Financeiro</h1>
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl bg-white p-4 border-l-4 border-pitch"><p className="text-sm text-slate-500">Recebido</p><p className="text-2xl font-bold">{brl(sum("paid"))}</p></div>
      <div className="rounded-xl bg-white p-4 border-l-4 border-amber-500"><p className="text-sm text-slate-500">Pendente</p><p className="text-2xl font-bold">{brl(sum("pending"))}</p></div></div>
    <p className="text-xs text-slate-500">Controle manual de pagamentos. A integração com PIX e gateways será conectada futuramente (campo gateway_ref já reservado); nenhum pagamento real é processado.</p>
    <ResourcePage k="payments" sp={await searchParams} /></div>);
}
