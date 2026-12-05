export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const fmtDate = (v?: string | null, time = false) =>
  v ? new Date(v).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", ...(time ? { timeStyle: "short" } : {}) }) : "—";
/** Só aceita links http(s); evita javascript: e similares em href. */
export const safeHttpUrl = (v?: string | null) => (v && /^https?:\/\//i.test(v) ? v : null);
/** Só renderiza imagens que estejam no nosso bucket público de assets. */
export const assetUrl = (v?: string | null) => {
  const o = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return o && v && v.startsWith(`${o}/storage/v1/object/public/assets/`) ? v : null;
};
