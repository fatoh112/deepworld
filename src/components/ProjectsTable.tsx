import { useMemo } from "react";
import {
  FlexRender,
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { categoryLabel, type Project } from "../data/projects";

interface Row {
  title: string;
  category: string;
  raised: number;
  goal: number;
  percent: number;
}

const features = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() });
const helper = createColumnHelper<typeof features, Row>();

const num = (a: number, b: number) => a - b;
const text = (a: string, b: string) => a.localeCompare(b, "ar");
const fmt = (n: number) => n.toLocaleString("en");

const columns = helper.columns([
  helper.accessor("title", {
    header: "المشروع",
    sortFn: (a, b, id) => text(a.getValue<string>(id), b.getValue<string>(id)),
  }),
  helper.accessor("category", {
    header: "التصنيف",
    sortFn: (a, b, id) => text(a.getValue<string>(id), b.getValue<string>(id)),
  }),
  helper.accessor("raised", {
    header: "المجموع",
    cell: (c) => <span dir="ltr">{fmt(c.getValue())}</span>,
    sortFn: (a, b, id) => num(a.getValue<number>(id), b.getValue<number>(id)),
  }),
  helper.accessor("goal", {
    header: "المستهدف",
    cell: (c) => <span dir="ltr">{fmt(c.getValue())}</span>,
    sortFn: (a, b, id) => num(a.getValue<number>(id), b.getValue<number>(id)),
  }),
  helper.accessor("percent", {
    header: "الإنجاز",
    cell: (c) => <span dir="ltr">{c.getValue()}%</span>,
    sortFn: (a, b, id) => num(a.getValue<number>(id), b.getValue<number>(id)),
  }),
]);

export function ProjectsTable({ projects }: { projects: Project[] }) {
  const data = useMemo<Row[]>(
    () =>
      projects.map((p) => ({
        title: p.title,
        category: categoryLabel(p.category),
        raised: p.raised,
        goal: p.goal,
        percent: p.goal > 0 ? Math.min(100, Math.round((p.raised / p.goal) * 100)) : 0,
      })),
    [projects],
  );

  const table = useTable({ features, columns, data });

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full min-w-[34rem] text-start text-base">
        <thead className="border-b border-slate-200 bg-slate-50">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h) => {
                const sorted = h.column.getIsSorted();
                const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
                return (
                  <th
                    key={h.id}
                    scope="col"
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"}
                    className="px-4 py-3 text-start font-semibold text-slate-700"
                  >
                    <button
                      type="button"
                      onClick={h.column.getToggleSortingHandler()}
                      className="flex items-center gap-1.5 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-brand-teal"
                    >
                      <FlexRender header={h} />
                      <Icon className={`h-4 w-4 ${sorted ? "text-brand-teal" : "text-slate-400"}`} aria-hidden />
                    </button>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-b border-slate-100 last:border-0">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                  <FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}



