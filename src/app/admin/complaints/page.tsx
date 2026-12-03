import { MessageSquare } from "lucide-react";

export default function AdminComplaintsPage() {
  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20">
          <MessageSquare className="h-5 w-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Complaints & Feedback</h1>
          <p className="text-sm text-slate-400">Student messages and reports</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
        <MessageSquare className="mx-auto h-12 w-12 text-slate-700 mb-4" />
        <p className="text-white font-semibold">No complaints yet</p>
        <p className="mt-2 text-sm text-slate-500">
          Once you add a contact/feedback form to the website, submissions will appear here.
        </p>
      </div>
    </div>
  );
}
