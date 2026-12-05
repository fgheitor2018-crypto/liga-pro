import Link from "next/link";
import { Trophy } from "lucide-react";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (<div className="min-h-screen"><header className="bg-navy text-white"><div className="mx-auto flex max-w-5xl items-center justify-between p-4">
    <Link href="/" className="flex items-center gap-2 text-lg font-bold"><Trophy className="text-pitch" />LIGA PRO</Link>
    <Link href="/login" className="rounded-lg bg-pitch px-4 py-2 text-sm font-semibold">Entrar</Link></div></header>
    <main className="mx-auto max-w-5xl p-4 md:p-8">{children}</main>
    <footer className="p-6 text-center text-xs text-slate-500">LIGA PRO — Gestão profissional de campeonatos</footer></div>);
}
