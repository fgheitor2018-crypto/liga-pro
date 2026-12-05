"use client";
import { useFormStatus } from "react-dom";
export default function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="rounded-lg bg-pitch px-5 py-2.5 font-semibold text-white disabled:opacity-60">{pending ? "Salvando…" : children}</button>;
}
