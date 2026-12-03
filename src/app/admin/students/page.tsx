import { createClient } from "@/lib/supabase/server";
import { Users } from "lucide-react";

export default async function AdminStudentsPage() {
  const supabase = await createClient();

  const { data: students, count } = await supabase
    .from("profiles")
    .select("id, full_name, whatsapp, university, created_at", { count: "exact" })
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20">
            <Users className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Students</h1>
            <p className="text-sm text-slate-400">{count ?? 0} registered students</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">WhatsApp</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Target University</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {students && students.length > 0 ? (
                students.map((s, i) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-white">{s.full_name ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-300">{s.whatsapp ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-300 max-w-xs truncate">{s.university ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {new Date(s.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No students yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
