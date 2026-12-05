import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/permissions";
export const getContext = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: m } = await supabase.from("organization_members").select("organization_id, role").eq("user_id", user.id).limit(1).maybeSingle();
  const { data: p } = await supabase.from("profiles").select("is_super_admin").eq("id", user.id).maybeSingle();
  const role = (p?.is_super_admin ? "super_admin" : m?.role ?? null) as Role | null;
  return { supabase, user, orgId: (m?.organization_id ?? null) as string | null, role };
});
