import { createClient } from "@/lib/supabase/server";

export const revalidate = 120; // Cache admin analytics for 2 minutes

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  const [
    { data: students },
    { count: mcqCount },
    { count: pastPaperCount },
    { data: subjectBreakdown },
  ] = await Promise.all([
    supabase.from("admin_users").select("university, created_at, email_confirmed_at"),
    supabase.from("mcqs").select("*", { count: "exact", head: true }),
    supabase.from("past_papers").select("*", { count: "exact", head: true }),
    supabase.from("past_papers").select("subject"),
  ]);

  const total       = students?.length ?? 0;
  const confirmed   = students?.filter(s => s.email_confirmed_at).length ?? 0;

  // Signups by month
  const monthMap: Record<string, number> = {};
  students?.forEach((s) => {
    const m = new Date(s.created_at).toLocaleDateString("en-PK", { month: "short", year: "numeric" });
    monthMap[m] = (monthMap[m] ?? 0) + 1;
  });
  const monthStats = Object.entries(monthMap).slice(-6);
  const maxMonth = Math.max(...monthStats.map(([, c]) => c), 1);

  // University breakdown
  const uniMap: Record<string, number> = {};
  students?.forEach((s) => {
    const u = s.university ?? "Not set";
    uniMap[u] = (uniMap[u] ?? 0) + 1;
  });
  const uniStats = Object.entries(uniMap).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxUni = uniStats[0]?.[1] ?? 1;

  // Subject breakdown from past_papers
  const subjMap: Record<string, number> = {};
  subjectBreakdown?.forEach(({ subject }) => {
    subjMap[subject] = (subjMap[subject] ?? 0) + 1;
  });
  const subjStats = Object.entries(subjMap).sort((a, b) => b[1] - a[1]);
  const maxSubj = subjStats[0]?.[1] ?? 1;

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
        {[
          { label: "Total Users",       value: total,                    color: "text-blue-600"   },
          { label: "Confirmed Emails",  value: confirmed,                color: "text-green-600"  },
          { label: "Practice MCQs",     value: mcqCount ?? 0,            color: "text-purple-600" },
          { label: "Past Paper MCQs",   value: pastPaperCount ?? 0,      color: "text-indigo-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-white p-4 shadow-sm text-center">
            <p className={`text-2xl font-extrabold sm:text-3xl ${s.color}`}>{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        {/* Signups by month */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-semibold text-foreground">Signups by Month</h2>
          {monthStats.length > 0 ? (
            <div className="space-y-3">
              {monthStats.map(([month, count]) => (
                <div key={month}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-muted-foreground">{month}</span>
                    <span className="font-semibold text-foreground">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-500 transition-all"
                      style={{ width: `${Math.max((count / maxMonth) * 100, 4)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No signups yet.</p>
          )}
        </div>

        {/* Top universities */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-semibold text-foreground">Top Universities</h2>
          {uniStats.length > 0 ? (
            <div className="space-y-3">
              {uniStats.map(([uni, count]) => (
                <div key={uni}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="truncate max-w-[180px] text-muted-foreground" title={uni}>
                      {uni.split("—")[0].trim()}
                    </span>
                    <span className="font-semibold text-foreground ml-2 shrink-0">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.max((count / maxUni) * 100, 4)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
        </div>

        {/* Past papers subject breakdown */}
        <div className="rounded-xl border bg-white p-5 shadow-sm md:col-span-2">
          <h2 className="mb-4 font-semibold text-foreground">Past Paper MCQs by Subject</h2>
          {subjStats.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {subjStats.map(([subj, count]) => (
                <div key={subj}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-muted-foreground">{subj}</span>
                    <span className="font-semibold text-foreground">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${Math.max((count / maxSubj) * 100, 4)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No past paper data yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
