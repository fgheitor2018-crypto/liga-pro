export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
export function validateImage(f: { type: string; size: number }): string | null {
  if (!IMAGE_TYPES[f.type]) return "Formato não suportado. Use PNG, JPG ou WebP.";
  if (f.size === 0) return "Arquivo vazio.";
  if (f.size > MAX_IMAGE_BYTES) return "Imagem muito grande (máximo 2 MB).";
  return null;
}
/** Caminho no bucket: <organization_id>/<tabela>/<id>.<ext> — o RLS do Storage valida a 1ª pasta. */
export const imagePath = (orgId: string, folder: string, id: string, type: string) => `${orgId}/${folder}/${id}.${IMAGE_TYPES[type]}`;
