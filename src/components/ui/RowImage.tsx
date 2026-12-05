"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateImageAction } from "@/app/(dashboard)/actions";
import { validateImage, imagePath } from "@/lib/upload";
import Avatar from "./Avatar";
export default function RowImage({ resourceKey, id, orgId, folder, url, name, canEdit }: { resourceKey: string; id: string; orgId: string; folder: string; url?: string | null; name: string; canEdit: boolean }) {
  const ref = useRef<HTMLInputElement>(null); const router = useRouter();
  const [err, setErr] = useState(""); const [busy, start] = useTransition();
  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = ""; if (!file) return;
    const bad = validateImage(file); if (bad) return setErr(bad);
    setErr("");
    start(async () => {
      const sb = createClient(); const path = imagePath(orgId, folder, crypto.randomUUID(), file.type);
      const up = await sb.storage.from("assets").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (up.error) return setErr("Falha no envio. Confira o formato (PNG, JPG, WebP) e o tamanho (até 2 MB).");
      const r = await updateImageAction(resourceKey, id, sb.storage.from("assets").getPublicUrl(path).data.publicUrl);
      if (r.error) return setErr(r.error);
      router.refresh();
    });
  }
  return (<div className="flex items-center gap-2"><Avatar url={url} name={name} size={36} contain />
    {canEdit && <><input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pick} />
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} className="text-xs font-semibold text-pitch disabled:opacity-60">{busy ? "Enviando…" : url ? "Trocar" : "Enviar"}</button></>}
    {err && <span role="alert" className="max-w-[10rem] text-xs text-red-600">{err}</span>}</div>);
}
