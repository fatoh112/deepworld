import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { categoryLabel, type Project } from "../data/projects";

const palette = ["#0f2a44", "#00857a", "#5b7fa6", "#7fbfb9", "#94a3b8", "#334155"];
const fmt = (n: number) => n.toLocaleString("en");

export function RaisedVsGoalChart({ projects }: { projects: Project[] }) {
  const data = projects.map((p) => ({ name: p.title, raised: p.raised, goal: p.goal }));
  return (
    <figure>
      <figcaption className="text-xl font-bold text-brand-navy">المجموع مقابل المستهدف</figcaption>
      <div className="mt-4" style={{ height: Math.max(280, data.length * 64) }} dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }} barCategoryGap="28%">
            <CartesianGrid stroke="#e2e8f0" horizontal={false} />
            <XAxis type="number" tick={{ fill: "#475569", fontSize: 13 }} tickLine={false} axisLine={false} tickFormatter={fmt} />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: "#334155", fontSize: 14 }}
              tickLine={false}
              axisLine={{ stroke: "#cbd5e1" }}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              formatter={(v, name) => [fmt(Number(v)), name === "raised" ? "المجموع" : "المستهدف"]}
              contentStyle={{ borderRadius: 6, border: "1px solid #e2e8f0" }}
            />
            <Bar dataKey="goal" fill="#cbd5e1" radius={[0, 3, 3, 0]} />
            <Bar dataKey="raised" fill="#00857a" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex gap-6 text-base text-slate-600">
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-brand-teal" aria-hidden />المجموع</li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-slate-300" aria-hidden />المستهدف</li>
      </ul>
    </figure>
  );
}

export function CategoryDonut({ projects }: { projects: Project[] }) {
  const totals = new Map<Project["category"], number>();
  for (const p of projects) totals.set(p.category, (totals.get(p.category) ?? 0) + p.raised);
  const data = [...totals.entries()]
    .map(([category, value]) => ({ name: categoryLabel(category), value }))
    .sort((a, b) => b.value - a.value);
  const sum = data.reduce((s, d) => s + d.value, 0);

  return (
    <figure>
      <figcaption className="text-xl font-bold text-brand-navy">المجموع حسب التصنيف</figcaption>
      <div className="mt-4 h-56" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2} stroke="none">
              {data.map((_, i) => (
                <Cell key={i} fill={palette[i % palette.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => fmt(Number(v))} contentStyle={{ borderRadius: 6, border: "1px solid #e2e8f0" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 space-y-2 text-base">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-700">
              <span className="h-3 w-3 rounded-sm" style={{ background: palette[i % palette.length] }} aria-hidden />
              {d.name}
            </span>
            <span className="tabular-nums text-slate-600" dir="ltr">
              {fmt(d.value)} · {sum ? Math.round((d.value / sum) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
