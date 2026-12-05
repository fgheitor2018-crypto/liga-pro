"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trophy } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
const schema = z.object({ email: z.string().email("Informe um e-mail válido"), password: z.string().min(6, "Mínimo de 6 caracteres") });
type Form = z.infer<typeof schema>;
export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });
  const router = useRouter();
  const [error, setError] = useState("");
  const onSubmit = async (v: Form) => {
    setError("");
    const { error } = await createClient().auth.signInWithPassword(v);
    if (error) return setError("E-mail ou senha incorretos.");
    router.replace("/dashboard"); router.refresh();
  };
  return (
    <main className="min-h-screen grid md:grid-cols-2">
      <section className="bg-navy text-white p-8 md:p-14 flex flex-col justify-between">
        <div className="flex items-center gap-3"><Trophy className="text-pitch" size={32} /><span className="text-2xl font-bold">LIGA PRO</span></div>
        <div className="py-12"><h1 className="text-4xl md:text-5xl font-bold leading-tight">Gestão profissional<br />de campeonatos.</h1>
          <p className="mt-4 text-white/70 max-w-sm">Tabelas, súmulas, classificação e artilharia em um só lugar, para cada liga.</p></div>
        <div className="h-1.5 w-24 bg-pitch rounded" />
      </section>
      <section className="flex items-center justify-center p-6 bg-white">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4">
          <h2 className="text-2xl font-semibold">Entrar</h2>
          <label className="block text-sm font-medium">E-mail
            <input type="email" {...register("email")} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            {errors.email && <span className="text-red-600 text-xs">{errors.email.message}</span>}</label>
          <label className="block text-sm font-medium">Senha
            <input type="password" {...register("password")} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            {errors.password && <span className="text-red-600 text-xs">{errors.password.message}</span>}</label>
          {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
          <button className="w-full rounded-lg bg-pitch py-3 font-semibold text-white hover:brightness-95">Entrar</button>
          <p className="text-sm text-center"><a href="/cadastro" className="text-pitch font-semibold">Criar conta</a></p>
        </form>
      </section>
    </main>
  );
}
