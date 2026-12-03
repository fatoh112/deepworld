import type { Project } from "../data/projects";
import { RaisedVsGoalChart, CategoryDonut } from "../components/StatsCharts";
import { ProjectsTable } from "../components/ProjectsTable";
import { PriorityList } from "../components/PriorityList";

interface Props {
  projects: Project[];
  loading: boolean;
  error: string | null;
}

export function StatsPage({ projects, loading, error }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <section className="pt-12 pb-10 sm:pt-16">
        <p className="text-base text-slate-500">الرئيسية / الإحصائيات</p>
        <h1 className="mt-4 text-5xl font-bold tracking-tight text-brand-navy sm:text-6xl">الإحصائيات</h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed text-slate-600">
          نظرة على ما تم جمعه في كل مشروع وكيف يتوزع حسب المجال.
        </p>
      </section>

      {loading && <p className="py-16 text-center text-lg text-slate-500">جارٍ التحميل…</p>}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-10 text-center">
          <p className="text-lg font-semibold text-red-800">تعذّر تحميل البيانات</p>
          <p className="mt-1 text-base text-red-700">({error})</p>
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-800">لا توجد بيانات بعد</p>
          <p className="mt-1 text-base text-slate-500">ستظهر الرسوم هنا عند توفر مشاريع. للمعاينة أضف ‎?demo‎ إلى الرابط.</p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="space-y-14">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <RaisedVsGoalChart projects={projects} />
            </div>
            <div className="lg:col-span-2">
              <CategoryDonut projects={projects} />
            </div>
          </div>

          <section>
            <h2 className="mb-4 text-xl font-bold text-brand-navy">جدول المشاريع</h2>
            <ProjectsTable projects={projects} />
          </section>

          <section>
            <h2 className="text-xl font-bold text-brand-navy">أولوية الدعم</h2>
            <p className="mt-1 mb-4 text-base text-slate-600">
              اسحب المشاريع أو استخدم لوحة المفاتيح لترتيبها حسب الأولوية. الترتيب محلي ولا يُحفظ.
            </p>
            <PriorityList projects={projects} />
          </section>
        </div>
      )}
    </div>
  );
}
