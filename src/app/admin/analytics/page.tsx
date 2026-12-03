import { createClient } from "@/lib/supabase/server";
import { BarChart3 } from "lucide-react";
import { mcqData, subjects } from "@/lib/mcq-data";

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  const { data: students } = await supabase
    .from("profiles")
    .select("university, created_at");

  // Count by university — real data only
  const uniMap: Record<string, number> = {};
  students?.forEach((s) => {
    const u = s.university ?? "Not set";
    uniMap[u] = (uniMap[u] ?? 0) + 1;
  });
  const uniStats = Object.entries(uniMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Signups by month — real data only
  const monthMap: Record<string, number> = {};
  students?.forEach((s) => {
    const m = new Date(s.created_at).toLocaleDateString("en-PK", { month: "short", year: "numeric" });
    monthMap[m] = (monthMap[m] ?? 0) + 1;
  });
  const monthStats = Object.entries(monthMap).slice(-6);

  const total      = students?.length ?? 0;
  const totalMCQs  = Object.values(mcqData).reduce((sum, qs) => sum + qs.length, 0);

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/20">
          <BarChart3 className="h-5 w-5 text-green-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-sm text-slate-400">Real platform data only</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Signups by month */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 font-semibold text-white">Signups by Month</h2>
          {monthStats.length > 0 ? (
            <div className="space-y-3">
              {monthStats.map(([month, count]) => (
                <div key={month}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-300">{month}</span>
                    <span className="font-medium text-white">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-green-500 transition-all"
                      style={{ width: `${Math.max((count / (total || 1)) * 100, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No signups yet.</p>
          )}
        </div>

        {/* Students by university */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 font-semibold text-white">Top Universities</h2>
          {uniStats.length > 0 ? (
            <div className="space-y-3">
              {uniStats.map(([uni, count]) => (
                <div key={uni}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="truncate max-w-[200px] text-slate-300" title={uni}>
                      {uni.split("—")[0].trim()}
                    </span>
                    <span className="font-medium text-white ml-2 shrink-0">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{ width: `${Math.max((count / (total || 1)) * 100, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No data yet.</p>
          )}
        </div>

        {/* Summary — only real counts */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-white">Platform Summary</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { label: "Registered Students", value: total,          color: "text-blue-400"   },
              { label: "Total MCQs",          value: totalMCQs,      color: "text-green-400"  },
              { label: "Subjects",            value: subjects.length, color: "text-purple-400" },
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-slate-800 p-4 text-center">
                <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
                <p className="mt-1 text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
