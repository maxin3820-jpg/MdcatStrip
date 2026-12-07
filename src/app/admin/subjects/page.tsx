import { mcqData, subjects } from "@/lib/mcq-data";

export default function AdminSubjectsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Subject summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {subjects.map((s) => (
          <div key={s.slug} className="rounded-xl border bg-white p-4 text-center shadow-sm">
            <span className="text-3xl">{s.icon}</span>
            <p className="mt-2 text-sm font-semibold text-foreground">{s.name}</p>
            <p className="text-xs text-muted-foreground">{mcqData[s.slug].length} MCQs</p>
          </div>
        ))}
      </div>

      {/* Per-subject question list */}
      {subjects.map((subject) => (
        <div key={subject.slug} className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{subject.icon}</span>
              <h2 className="font-semibold text-foreground">{subject.name}</h2>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {mcqData[subject.slug].length} MCQs
              </span>
            </div>
            <span className="text-xs text-muted-foreground hidden sm:block">
              Edit in src/lib/mcq-data.ts
            </span>
          </div>
          <div className="divide-y">
            {mcqData[subject.slug].map((q, i) => (
              <div key={q.id} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-medium text-muted-foreground">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{q.question}</p>
                  <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-2">
                    {q.options.map((opt, idx) => (
                      <span key={idx}
                        className={`rounded-md px-2 py-0.5 text-xs ${
                          idx === q.correctIndex
                            ? "bg-green-100 text-green-700 font-semibold"
                            : "bg-slate-100 text-muted-foreground"
                        }`}>
                        {String.fromCharCode(65 + idx)}. {opt}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground italic">{q.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
