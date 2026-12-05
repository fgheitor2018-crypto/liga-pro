"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
const schema = z.object({ name: z.string().trim().min(2, "Informe seu nome"), email: z.string().email("Informe um e-mail válido"), password: z.string().min(8, "A senha precisa de 8 caracteres ou mais") });
export default function Cadastro() {
  const router = useRouter(); const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!p.success) return setMsg(p.error.issues[0].message);
    const { data, error } = await createClient().auth.signUp({ email: p.data.email, password: p.data.password, options: { data: { full_name: p.data.name } } });
    if (error) return setMsg("Não foi possível criar a conta. Tente outro e-mail.");
    if (data.session) { router.replace("/dashboard"); router.refresh(); } else setMsg("Conta criada. Confirme o e-mail que enviamos e depois entre.");
  }
  const cls = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5";
  return (<main className="min-h-screen flex items-center justify-center p-6 bg-white">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4"><h1 className="text-2xl font-semibold">Criar conta</h1>
      <label className="block text-sm font-medium">Nome<input name="name" className={cls} /></label>
      <label className="block text-sm font-medium">E-mail<input name="email" type="email" className={cls} /></label>
      <label className="block text-sm font-medium">Senha<input name="password" type="password" className={cls} /></label>
      {msg && <p role="alert" className="text-sm text-slate-700">{msg}</p>}
      <button className="w-full rounded-lg bg-pitch py-3 font-semibold text-white">Criar conta</button>
      <p className="text-sm text-center"><a href="/login" className="text-pitch font-semibold">Já tenho conta</a></p></form></main>);
}
