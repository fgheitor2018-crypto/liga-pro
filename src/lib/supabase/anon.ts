import { createClient } from "@supabase/supabase-js";
/** Cliente anônimo, sem cookies: só enxerga o que as políticas RLS públicas liberam. */
export const anon = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
