"use client";
import { useActionState, useEffect, useRef } from "react";
import { createRecord, type FormState } from "@/app/(dashboard)/actions";
import type { Field } from "@/lib/validations/resources";
import SubmitButton from "./SubmitButton";
const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5";
export default function RecordForm({ resourceKey, fields }: { resourceKey: string; fields: Field[] }) {
  const [state, action] = useActionState<FormState, FormData>(createRecord.bind(null, resourceKey), {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="rounded-xl bg-white p-4 grid sm:grid-cols-2 gap-3">
      {fields.map((f) => (
        <label key={f.name} className={`text-sm font-medium ${f.kind === "textarea" ? "sm:col-span-2" : ""}`}>{f.label}{f.required && " *"}
          {f.kind === "select" ? (
            <select name={f.name} defaultValue={state.values?.[f.name] ?? ""} className={input}><option value="">{f.required ? "Selecione" : "—"}</option>
              {(f.options ?? []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          ) : f.kind === "textarea" ? <textarea name={f.name} rows={2} defaultValue={state.values?.[f.name] ?? ""} className={input} />
          : <input name={f.name} defaultValue={state.values?.[f.name] ?? ""} step={f.kind === "money" ? "0.01" : undefined} type={f.kind === "email" ? "email" : f.kind === "date" ? "date" : f.kind === "number" || f.kind === "money" ? "number" : f.kind === "url" ? "url" : "text"} className={input} />}
        </label>))}
      <div className="sm:col-span-2 flex items-center gap-3"><SubmitButton>Salvar</SubmitButton>
        {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
        {state.ok && <p role="status" className="text-sm text-pitch">Salvo com sucesso.</p>}</div>
    </form>);
}
