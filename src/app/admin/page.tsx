import { createClient } from "@/lib/supabase/server";
import { Users, BookOpen, FileText, MessageSquare, ShieldCheck } from "lucide-react";
import { mcqData, subjects } from "@/lib/mcq-data";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  // Real counts from DB
  const { count: studentCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  // Real counts from actual data files
  const totalMCQs    = Object.values(mcqData).reduce((sum, qs) => sum + qs.length, 0);
  const totalSubjects = subjects.length;

  // Recent students
  const { data: recentStudents } = await supabase
    .from("profiles")
    .select("id, full_name, university, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Total Students", value: studentCount ?? 0, icon: Users,        color: "text-blue-400",   bg: "bg-blue-500/10"   },
    { label: "Subjects",       value: totalSubjects,     icon: BookOpen,      color: "text-green-400",  bg: "bg-green-500/10"  },
    { label: "Total MCQs",     value: totalMCQs,         icon: FileText,      color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "Complaints",     value: 0,                 icon: MessageSquare, color: "text-amber-400",  bg: "bg-amber-500/10"  },
  ];

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20">
          <ShieldCheck className="h-5 w-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
          <p className="text-sm text-slate-400">MdcatStrip management dashboard</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${s.bg}`}>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="mt-1 text-sm text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="font-semibold text-white">Recent Sign-ups</h2>
          <a href="/admin/students" className="text-xs text-amber-400 hover:underline">View all →</a>
        </div>
        <div className="divide-y divide-slate-800">
          {recentStudents && recentStudents.length > 0 ? (
            recentStudents.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-white">{s.full_name ?? "—"}</p>
                  <p className="text-xs text-slate-400">{s.university ?? "No university set"}</p>
                </div>
                <p className="text-xs text-slate-500">
                  {new Date(s.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center text-sm text-slate-500">
              No students yet. Run the Supabase SQL setup first.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
