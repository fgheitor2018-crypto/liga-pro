/* eslint-disable @next/next/no-img-element */
import { assetUrl } from "@/lib/utils";
export default function Avatar({ url, name, size = 28, contain = false }: { url?: string | null; name: string; size?: number; contain?: boolean }) {
  const src = assetUrl(url); const s = { width: size, height: size };
  if (src) return <img src={src} alt={name} style={s} loading="lazy" className={`shrink-0 bg-slate-100 ${contain ? "rounded object-contain" : "rounded-full object-cover"}`} />;
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return <span style={{ ...s, fontSize: Math.max(9, size / 3) }} className={`flex shrink-0 items-center justify-center bg-slate-200 font-semibold text-slate-500 ${contain ? "rounded" : "rounded-full"}`}>{ini}</span>;
}
