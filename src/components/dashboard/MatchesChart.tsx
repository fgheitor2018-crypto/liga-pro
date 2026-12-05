"use client";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
export default function MatchesChart({ data }: { data: { m: string; realizadas: number; pendentes: number }[] }) {
  if (!data.length) return <p className="text-sm text-slate-500">Sem partidas cadastradas ainda.</p>;
  return <div className="h-64"><ResponsiveContainer><BarChart data={data}><XAxis dataKey="m" /><YAxis allowDecimals={false} /><Tooltip />
    <Bar dataKey="realizadas" fill="#20A34A" radius={4} /><Bar dataKey="pendentes" fill="#071B35" radius={4} /></BarChart></ResponsiveContainer></div>;
}
