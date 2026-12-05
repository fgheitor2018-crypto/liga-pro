import { sortStandings, goalDiff, efficiency, type Row } from "@/lib/tournament/standings";
export default function StandingsTable({ rows, tiebreakers, title }: { rows: Row[]; tiebreakers?: string[]; title?: string }) {
  const sorted = sortStandings(rows, tiebreakers);
  return (<div className="overflow-x-auto rounded-xl bg-white">{title && <p className="px-4 pt-3 font-semibold">{title}</p>}
    <table className="w-full text-sm"><thead className="text-left text-slate-500"><tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Equipe</th>
      {["P", "J", "V", "E", "D", "GP", "GC", "SG", "%"].map((h) => <th key={h} className="px-2 py-2 text-center">{h}</th>)}</tr></thead>
      <tbody>{sorted.map((r, i) => <tr key={r.team_id} className="border-t border-slate-100"><td className="px-3 py-2">{i + 1}</td><td className="px-3 py-2 font-medium">{r.name}</td>
        {[r.points, r.played, r.wins, r.draws, r.losses, r.goals_for, r.goals_against, goalDiff(r), efficiency(r)].map((v, j) => <td key={j} className={`px-2 py-2 text-center ${j === 0 ? "font-bold" : ""}`}>{v}</td>)}</tr>)}</tbody></table></div>);
}
