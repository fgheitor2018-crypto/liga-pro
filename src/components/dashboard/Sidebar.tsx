"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/(dashboard)/actions";
import { Menu, X, Trophy, LayoutDashboard, Building2, Medal, Shield, Users, ClipboardCheck, Grid3X3, Shuffle, CalendarDays, ListOrdered, Target, FileText, Ban, Wallet, Handshake, BarChart3, UserCog, Settings, LogOut } from "lucide-react";
const items = [
  [LayoutDashboard,"Visão geral"],[Building2,"Minhas ligas"],[Medal,"Campeonatos"],[Shield,"Equipes"],[Users,"Jogadores"],
  [ClipboardCheck,"Inscrições"],[Grid3X3,"Grupos"],[Shuffle,"Sorteios"],[CalendarDays,"Jogos e rodadas"],[ListOrdered,"Classificação"],
  [Target,"Artilharia"],[FileText,"Súmulas"],[Ban,"Suspensões"],[Wallet,"Financeiro"],[Handshake,"Patrocinadores"],
  [BarChart3,"Relatórios"],[UserCog,"Usuários"],[Settings,"Configurações"],
] as const;
const HREF: Record<string, string> = { "Visão geral": "/dashboard", "Minhas ligas": "/dashboard/ligas", "Campeonatos": "/dashboard/campeonatos", "Equipes": "/dashboard/equipes", "Jogadores": "/dashboard/jogadores", "Inscrições": "/dashboard/inscricoes", "Sorteios": "/dashboard/jogos", "Jogos e rodadas": "/dashboard/jogos", "Classificação": "/dashboard/classificacao", "Artilharia": "/dashboard/artilharia", "Súmulas": "/dashboard/sumulas", "Financeiro": "/dashboard/financeiro", "Patrocinadores": "/dashboard/patrocinadores", "Relatórios": "/dashboard/relatorios" };
export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (<>
    <button aria-label="Abrir menu" onClick={() => setOpen(true)} className="md:hidden fixed top-3 left-3 z-30 rounded-lg bg-navy p-2 text-white"><Menu size={22} /></button>
    {open && <div className="md:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy text-white overflow-y-auto transition-transform ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
      <div className="flex items-center justify-between p-5"><div className="flex items-center gap-2 font-bold text-lg"><Trophy className="text-pitch" />LIGA PRO</div>
        <button aria-label="Fechar menu" className="md:hidden" onClick={() => setOpen(false)}><X /></button></div>
      <nav className="px-3 pb-6 space-y-0.5">
        {items.map(([Icon, label]) => { const href = HREF[label];
          const cls = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-left ${href && path === href ? "bg-pitch font-semibold" : "text-white/75 hover:bg-white/10"}`;
          return href ? <Link key={label} href={href} onClick={() => setOpen(false)} className={cls}><Icon size={18} />{label}</Link>
            : <button key={label} onClick={() => alert(`"${label}" será implementado nas próximas etapas.`)} className={cls}><Icon size={18} />{label}</button>; })}
      </nav>
      <form action={signOut} className="px-3 pb-6"><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/75 hover:bg-white/10"><LogOut size={18} />Sair</button></form>
    </aside></>);
}
