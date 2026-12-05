"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getContext } from "@/services/session";
import { canWrite } from "@/lib/permissions";
import { resources, buildSchema, firstError } from "@/lib/validations/resources";
import { slugify } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
export type FormState = { ok?: boolean; error?: string; values?: Record<string, string> };
// React 19 limpa o formulário após a action; devolvemos os valores digitados quando há erro.
const keep = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("$ACTION")).map(([k, v]) => [k, String(v)]));
const rand = () => Math.random().toString(36).slice(2, 6);
const dbError = (e: { code?: string }) =>
  e.code === "23505" ? "Já existe um registro com esses dados." : e.code === "42501" ? "Você não tem permissão para esta ação." : "Não foi possível salvar. Verifique os dados e tente novamente.";
export async function createRecord(key: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const def = resources[key]; if (!def) return { error: "Recurso inválido." };
  const ctx = await getContext(); if (!ctx?.orgId) return { error: "Sessão expirada. Entre novamente." };
  if (!canWrite(ctx.role, def.permission)) return { error: "Você não tem permissão para esta ação." };
  const parsed = buildSchema(def).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: firstError(def, parsed.error.issues), values: keep(fd) };
  const row: Record<string, unknown> = { ...parsed.data, organization_id: ctx.orgId }; // organization_id nunca vem do cliente
  if (key === "championships") row.slug = `${slugify(String(row.name))}-${rand()}`;
  const { error } = await ctx.supabase.from(def.table).insert(row);
  if (error) return { error: dbError(error), values: keep(fd) };
  revalidatePath(def.path); revalidatePath("/dashboard");
  return { ok: true };
}
export async function deleteRecord(key: string, id: string): Promise<void> {
  const def = resources[key]; const ctx = await getContext();
  if (!def || !ctx?.orgId || !canWrite(ctx.role, def.permission)) return;
  await ctx.supabase.from(def.table).delete().eq("id", id).eq("organization_id", ctx.orgId);
  revalidatePath(def.path); revalidatePath("/dashboard");
}
export async function createOrganization(_prev: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ name: z.string().trim().min(3, "Informe o nome da liga (mínimo 3 letras)").max(80) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await (await createClient()).rpc("create_organization", { p_name: p.data.name, p_slug: `${slugify(p.data.name)}-${rand()}` });
  if (error) return { error: "Não foi possível criar a organização." };
  revalidatePath("/dashboard", "layout"); return { ok: true };
}
export async function updateImageAction(key: string, id: string, url: string): Promise<{ error?: string }> {
  const def = resources[key]; const ctx = await getContext();
  if (!def?.image || !ctx?.orgId || !canWrite(ctx.role, def.permission)) return { error: "Você não tem permissão para esta ação." };
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/assets/`;
  if (!url.startsWith(`${base}${ctx.orgId}/${def.table}/`) || url.includes("..")) return { error: "Imagem inválida." }; // só arquivos da própria organização
  const f = def.image.field;
  const { data: old } = await ctx.supabase.from(def.table).select(f).eq("id", id).eq("organization_id", ctx.orgId).maybeSingle();
  const { error } = await ctx.supabase.from(def.table).update({ [f]: url }).eq("id", id).eq("organization_id", ctx.orgId);
  if (error) return { error: "Não foi possível salvar a imagem." };
  const prev = (old as unknown as Record<string, string | null> | null)?.[f];
  if (prev?.startsWith(`${base}${ctx.orgId}/`)) await ctx.supabase.storage.from("assets").remove([prev.slice(base.length)]); // remove a imagem antiga
  revalidatePath(def.path); revalidatePath("/");
  return {};
}
export async function signOut() { await (await createClient()).auth.signOut(); redirect("/login"); }
