export default function Banner({ sp }: { sp: Record<string, string | undefined> }) {
  const msg = sp.erro ?? sp.ok; if (!msg) return null;
  return <p role={sp.erro ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${sp.erro ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}>{msg}</p>;
}
