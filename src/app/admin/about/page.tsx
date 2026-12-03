import { createClient } from "@/lib/supabase/server";
import { Info } from "lucide-react";
import { mcqData, subjects } from "@/lib/mcq-data";

export default async function AdminAboutPage() {
  const supabase = await createClient();

  // Real student count from DB
  const { count: studentCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  // Real MCQ counts from data file
  const totalMCQs = Object.values(mcqData).reduce((sum, qs) => sum + qs.length, 0);

  const realStats = [
    { label: "MCQs Available",    value: totalMCQs             },
    { label: "Students Enrolled", value: studentCount ?? 0     },
    { label: "Subjects Covered",  value: subjects.length       },
  ];

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20">
          <Info className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">About Section</h1>
          <p className="text-sm text-slate-400">Real data from your platform</p>
        </div>
      </div>

      {/* Real stats */}
      <div className="mb-5 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 font-semibold text-white">Live Platform Stats</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {realStats.map((s) => (
            <div key={s.label} className="rounded-lg border border-slate-700 bg-slate-800 p-4 text-center">
              <p className="text-2xl font-extrabold text-white">{s.value}</p>
              <p className="mt-1 text-xs text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          These are real counts. Students comes from the Supabase profiles table. MCQs and subjects are counted from mcq-data.ts.
        </p>
      </div>

      {/* MCQ breakdown by subject */}
      <div className="mb-5 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 font-semibold text-white">MCQs by Subject</h2>
        <div className="space-y-3">
          {subjects.map((s) => {
            const count = mcqData[s.slug].length;
            return (
              <div key={s.slug}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-300">{s.icon} {s.name}</span>
                  <span className="font-medium text-white">{count} MCQs</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-500 transition-all"
                    style={{ width: `${Math.max((count / totalMCQs) * 100, 4)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How to update */}
      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900 p-5">
        <p className="text-sm font-semibold text-slate-300 mb-2">How to update About page content</p>
        <ol className="space-y-1.5 text-sm text-slate-400 list-decimal list-inside">
          <li>Open <code className="text-amber-400">src/app/about/page.tsx</code> to edit text</li>
          <li>Open <code className="text-amber-400">src/lib/mcq-data.ts</code> to add more MCQs</li>
          <li>Stats here update automatically — no manual editing needed</li>
        </ol>
      </div>
    </div>
  );
}
