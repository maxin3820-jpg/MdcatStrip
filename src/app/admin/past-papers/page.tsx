import { FileText, Lock, CheckCircle2 } from "lucide-react";

const papers = [
  { year: "MDCAT 2023", questions: 210, time: "210 min", status: "free" },
  { year: "MDCAT 2022", questions: 210, time: "210 min", status: "free" },
  { year: "MDCAT 2021", questions: 210, time: "210 min", status: "pro"  },
  { year: "MDCAT 2020", questions: 200, time: "200 min", status: "pro"  },
  { year: "MDCAT 2019", questions: 200, time: "200 min", status: "pro"  },
  { year: "MDCAT 2018", questions: 200, time: "200 min", status: "pro"  },
];

export default function AdminPastPapersPage() {
  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20">
          <FileText className="h-5 w-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Past Papers</h1>
          <p className="text-sm text-slate-400">Manage MDCAT past paper access</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Paper</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Questions</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Duration</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Access</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {papers.map((p) => (
                <tr key={p.year} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-4 font-medium text-white">{p.year}</td>
                  <td className="px-5 py-4 text-slate-300">{p.questions}</td>
                  <td className="px-5 py-4 text-slate-300">{p.time}</td>
                  <td className="px-5 py-4">
                    {p.status === "free" ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-green-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Free
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                        <Lock className="h-3.5 w-3.5" /> Pro only
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-xs font-semibold text-green-400">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-700 border-dashed bg-slate-900 p-5 text-center">
        <p className="text-sm text-slate-400">
          To change paper access (free ↔ pro), edit <code className="text-amber-400">src/app/admin/past-papers/page.tsx</code> and <code className="text-amber-400">src/app/past-papers/page.tsx</code>
        </p>
      </div>
    </div>
  );
}
