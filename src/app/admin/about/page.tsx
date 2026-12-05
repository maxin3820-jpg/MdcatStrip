import { createClient } from "@/lib/supabase/server";
import { mcqData, subjects } from "@/lib/mcq-data";

export default async function AdminAboutPage() {
  const supabase = await createClient();

  const { count: studentCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const totalMCQs = Object.values(mcqData).reduce((sum, qs) => sum + qs.length, 0);
  const maxMCQs   = Math.max(...Object.values(mcqData).map((qs) => qs.length));

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Live stats */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Live Platform Stats</h2>
          <span className="text-xs text-muted-foreground">Auto-updated from real data</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Students Enrolled", value: studentCount ?? 0, color: "text-blue-600"   },
            { label: "Total MCQs",        value: totalMCQs,         color: "text-green-600"  },
            { label: "Subjects",          value: subjects.length,   color: "text-purple-600" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border p-4 text-center">
              <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MCQ breakdown */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-5 font-semibold text-foreground">MCQs by Subject</h2>
        <div className="space-y-3">
          {subjects.map((s) => {
            const count = mcqData[s.slug].length;
            return (
              <div key={s.slug}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-muted-foreground">{s.icon} {s.name}</span>
                  <span className="font-semibold text-foreground">{count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.max((count / maxMCQs) * 100, 4)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How to update */}
      <div className="rounded-xl border border-dashed bg-white p-5">
        <p className="text-sm font-semibold text-foreground mb-2">How to update About page content</p>
        <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
          <li>Open <code className="text-primary">src/app/about/page.tsx</code> to edit text</li>
          <li>Open <code className="text-primary">src/lib/mcq-data.ts</code> to add more MCQs</li>
          <li>Stats here update automatically</li>
        </ol>
      </div>
    </div>
  );
}
