import { BookOpen } from "lucide-react";
import { mcqData, subjects } from "@/lib/mcq-data";

export default function AdminSubjectsPage() {
  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/20">
          <BookOpen className="h-5 w-5 text-green-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Subjects & MCQs</h1>
          <p className="text-sm text-slate-400">Manage questions for all subjects</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {subjects.map((s) => (
          <div key={s.slug} className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center">
            <span className="text-3xl">{s.icon}</span>
            <p className="mt-2 text-sm font-semibold text-white">{s.name}</p>
            <p className="text-xs text-slate-400">{mcqData[s.slug].length} questions</p>
          </div>
        ))}
      </div>

      {subjects.map((subject) => (
        <div key={subject.slug} className="mb-6 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-800/50 px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{subject.icon}</span>
              <h2 className="font-semibold text-white">{subject.name}</h2>
              <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
                {mcqData[subject.slug].length} MCQs
              </span>
            </div>
            <span className="text-xs text-slate-500">
              To add more MCQs, edit src/lib/mcq-data.ts
            </span>
          </div>
          <div className="divide-y divide-slate-800/50">
            {mcqData[subject.slug].map((q, i) => (
              <div key={q.id} className="px-6 py-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-800 text-xs text-slate-400">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{q.question}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {q.options.map((opt, idx) => (
                        <span key={idx}
                          className={`rounded px-2 py-0.5 text-xs ${idx === q.correctIndex ? "bg-green-500/20 text-green-400 font-semibold" : "text-slate-400"}`}>
                          {String.fromCharCode(65 + idx)}. {opt}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 italic">{q.explanation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
