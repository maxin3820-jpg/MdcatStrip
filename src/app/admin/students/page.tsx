import { createClient } from "@/lib/supabase/server";
import { StudentsTable } from "@/components/admin/students-table";
import type { StudentRow } from "@/components/admin/students-table";
import { Users, CheckCircle2, Crown } from "lucide-react";

export const revalidate = 60; // Cache admin students for 1 minute

export default async function AdminStudentsPage() {
  const supabase = await createClient();

  // Fetch recent 500 students for performance (most admins don't need to see all 10k)
  const { data: students } = await supabase
    .from("admin_users")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  const rows        = (students ?? []) as StudentRow[];
  const total       = rows.length;
  const confirmed   = rows.filter(s => s.email_confirmed_at).length;
  const premium     = rows.filter(s => s.is_premium).length;

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total Users", value: total,     color: "text-blue-600",  bg: "bg-blue-50",  icon: Users        },
          { label: "Confirmed",   value: confirmed, color: "text-green-600", bg: "bg-green-50", icon: CheckCircle2 },
          { label: "Premium",     value: premium,   color: "text-amber-600", bg: "bg-amber-50", icon: Crown        },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${s.bg}`}>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className={`text-2xl font-extrabold sm:text-3xl ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <StudentsTable students={rows} />
    </div>
  );
}
