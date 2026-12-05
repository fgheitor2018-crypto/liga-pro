/** CSV para Excel (separador ";", BOM UTF-8). Protege contra injeção de fórmulas em planilhas. */
export function cell(v: unknown): string {
  if (v == null) return "";
  let s = String(v);
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCsv(rows: Record<string, unknown>[], cols: [key: string, label: string][]): string {
  const head = cols.map(([, l]) => cell(l)).join(";");
  return "\uFEFF" + [head, ...rows.map((r) => cols.map(([k]) => cell(r[k])).join(";"))].join("\r\n");
}
