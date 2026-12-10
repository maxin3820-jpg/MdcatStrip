import { createClient } from "@/lib/supabase/server";
import { Users, BookOpen, FileText, MessageSquare, Tag } from "lucide-react";
import Link from "next/link";

export const revalidate = 60; // Cache admin stats for 1 minute

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [
    { count: studentCount },
    { count: mcqCount },
    { count: pastPaperCount },
    { count: complaintCount },
    { count: activePlanCount },
    { data: recentStudents },
  ] = await Promise.all([
    supabase.from("admin_users").select("*", { count: "exact", head: true }),
    supabase.from("mcqs").select("*", { count: "exact", head: true }),
    supabase.from("past_papers").select("*", { count: "exact", head: true }),
    supabase.from("complaints").select("*", { count: "exact", head: true }),
    supabase.from("pricing_plans").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("admin_users").select("id, full_name, email, university, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const stats = [
    { label: "Total Users",    value: studentCount    ?? 0, icon: Users,        color: "text-blue-600",   bg: "bg-blue-50",   href: "/admin/students"    },
    { label: "MCQs (Practice)",value: mcqCount        ?? 0, icon: BookOpen,     color: "text-green-600",  bg: "bg-green-50",  href: "/admin/subjects"    },
    { label: "Past Paper MCQs",value: pastPaperCount  ?? 0, icon: FileText,     color: "text-purple-600", bg: "bg-purple-50", href: "/admin/past-papers" },
    { label: "Complaints",     value: complaintCount  ?? 0, icon: MessageSquare,color: "text-amber-600",  bg: "bg-amber-50",  href: "/admin/complaints"  },
    { label: "Active Plans",   value: activePlanCount ?? 0, icon: Tag,          color: "text-indigo-600", bg: "bg-indigo-50", href: "/admin/pricing"     },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <div className="rounded-xl border bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:p-5">
              <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${s.bg}`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="text-xl font-bold text-foreground sm:text-2xl">{s.value}</p>
              <p className="mt-0.5 text-xs leading-tight text-muted-foreground">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Users */}
      <div className="rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-4 sm:px-6">
          <h2 className="font-semibold text-foreground">Recent Sign-ups</h2>
          <Link href="/admin/students" className="text-xs font-medium text-primary hover:underline">View all →</Link>
        </div>
        <div className="divide-y">
          {recentStudents && recentStudents.length > 0 ? recentStudents.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {(s.full_name ?? s.email ?? "?")[0].toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{s.full_name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground truncate max-w-[140px] sm:max-w-[200px]">{s.email}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground whitespace-nowrap ml-3">
                {new Date(s.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short" })}
              </p>
            </div>
          )) : (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">No users yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
