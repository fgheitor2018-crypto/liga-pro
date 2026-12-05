"use client";
import { useActionState } from "react";
import { createOrganization, type FormState } from "@/app/(dashboard)/actions";
import SubmitButton from "./SubmitButton";
export default function CreateOrgForm() {
  const [state, action] = useActionState<FormState, FormData>(createOrganization, {});
  return (
    <form action={action} className="mx-auto max-w-md rounded-xl bg-white p-6 space-y-4">
      <h1 className="text-2xl font-bold">Crie sua liga</h1>
      <p className="text-slate-500 text-sm">Você será o administrador. Depois poderá criar campeonatos, equipes e jogadores.</p>
      <input name="name" placeholder="Nome da liga" className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton>Criar liga</SubmitButton>
    </form>);
}
