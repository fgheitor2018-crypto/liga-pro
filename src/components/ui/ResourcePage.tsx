/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
import { resources, type Field } from "@/lib/validations/resources";
import { deleteRecord } from "@/app/(dashboard)/actions";
import { setRegistrationAction, setPaymentAction } from "@/app/(dashboard)/tournament-actions";
import { fmtDate } from "@/lib/utils";
import RecordForm from "./RecordForm";
import Banner from "./Banner";
import RowImage from "./RowImage";
const REG: Record<string, string> = { pending: "Pendente", approved: "Aprovada", rejected: "Rejeitada" };
const PAY: Record<string, string> = { pending: "Pendente", paid: "Pago", cancelled: "Cancelado" };
const brl = (v: unknown) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export default async function ResourcePage({ k, sp = {} }: { k: string; sp?: Record<string, string | undefined> }) {
  const def = resources[k]; const ctx = await getContext(); if (!ctx) return null;
  const { data: rows } = await ctx.supabase.from(def.table).select("*").order("id", { ascending: false }).limit(200);
  const opts: Record<string, [string, string][]> = {};
  for (const src of new Set(def.fields.map((f) => f.optionsFrom).filter(Boolean) as string[])) {
    if (src === "registrations") {
      const { data } = await ctx.supabase.from("registrations").select("id, teams(name), championships(name)").limit(500);
      opts[src] = (data ?? []).map((r: any) => [r.id, `${r.teams?.name} — ${r.championships?.name}`] as [string, string]); continue;
    }
    const col = src === "players" ? "full_name" : "name";
    const { data } = await ctx.supabase.from(src).select(`id, ${col}`).order(col).limit(500);
    opts[src] = (data ?? []).map((r: any) => [r.id, r[col]] as [string, string]);
  }
  const fields: Field[] = def.fields.map((f) => (f.optionsFrom ? { ...f, options: opts[f.optionsFrom] } : f));
  const show = (name: string, v: unknown) => {
    const f = fields.find((x) => x.name === name);
    if (v == null || v === "") return "—";
    if (name === "status" && k === "registrations") return REG[String(v)] ?? String(v);
    if (name === "status" && k === "payments") return PAY[String(v)] ?? String(v);
    if (f?.kind === "money") return brl(v);
    if (f?.kind === "select") return f.options?.find((o) => o[0] === v)?.[1] ?? String(v);
    if (f?.kind === "date") return fmtDate(String(v));
    return String(v);
  };
  const writable = canWrite(ctx.role, def.permission);
  const isReg = k === "registrations" && canWrite(ctx.role, "registrations") && ctx.role !== "team_manager";
  const isPay = k === "payments" && canWrite(ctx.role, "payments");
  const hasActions = writable || isReg || isPay;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">{def.title}</h1>
      <Banner sp={sp} />
      {k === "players" && <Link href="/dashboard/elenco" className="text-sm font-semibold text-pitch">Vincular jogadores a equipes e campeonatos →</Link>}
      {writable ? <RecordForm resourceKey={k} fields={fields} /> : <p className="text-sm text-slate-500">Seu perfil tem acesso somente leitura.</p>}
      <div className="overflow-x-auto rounded-xl bg-white">
        <table className="w-full text-sm"><thead className="bg-navy text-white text-left"><tr>
          {def.image && <th className="px-4 py-3 font-medium">{def.image.label}</th>}
          {def.cols.map((c) => <th key={c} className="px-4 py-3 font-medium">{fields.find((f) => f.name === c)?.label ?? (c === "status" ? "Status" : c)}</th>)}{hasActions && <th className="px-4 py-3" />}</tr></thead>
          <tbody>{(rows ?? []).map((r: Record<string, unknown>) => (
            <tr key={String(r.id)} className="border-t border-slate-100">
              {def.image && <td className="px-4 py-3"><RowImage resourceKey={k} id={String(r.id)} orgId={ctx.orgId!} folder={def.table} url={r[def.image.field] as string | null} name={String(r.name ?? r.full_name ?? "")} canEdit={writable} /></td>}
              {def.cols.map((c) => <td key={c} className="px-4 py-3">{show(c, r[c])}</td>)}
              {hasActions && <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                {isReg && r.status !== "approved" && <form className="inline" action={setRegistrationAction.bind(null, String(r.id), "approved")}><button className="text-pitch font-semibold hover:underline">Aprovar</button></form>}
                {isReg && r.status !== "rejected" && <form className="inline" action={setRegistrationAction.bind(null, String(r.id), "rejected")}><button className="text-amber-600 hover:underline">Rejeitar</button></form>}
                {isPay && r.status === "pending" && <form className="inline" action={setPaymentAction.bind(null, String(r.id), "paid")}><button className="text-pitch font-semibold hover:underline">Marcar pago</button></form>}
                {isPay && r.status === "pending" && <form className="inline" action={setPaymentAction.bind(null, String(r.id), "cancelled")}><button className="text-amber-600 hover:underline">Cancelar</button></form>}
                {writable && <form className="inline" action={deleteRecord.bind(null, k, String(r.id))}><button className="text-red-600 hover:underline">Excluir</button></form>}</td>}
            </tr>))}
            {!rows?.length && <tr><td colSpan={def.cols.length + 2} className="px-4 py-8 text-center text-slate-500">Nenhum registro ainda. Use o formulário acima para cadastrar.</td></tr>}
          </tbody></table>
      </div>
    </div>);
}
