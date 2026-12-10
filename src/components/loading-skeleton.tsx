export function ChapterListSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-white p-5 shadow-sm animate-pulse">
          <div className="h-6 bg-slate-200 rounded w-3/4 mb-3"></div>
          <div className="h-4 bg-slate-100 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );
}

export function QuizSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="rounded-2xl border-2 bg-white p-6 shadow-lg animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-full mb-6"></div>
        <div className="h-6 bg-slate-200 rounded w-3/4 mb-8"></div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="h-8 bg-slate-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="h-64 bg-slate-100 rounded"></div>
      </div>
    </div>
  );
}
