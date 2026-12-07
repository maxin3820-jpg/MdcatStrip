import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const SUBJECTS = [
  { icon: "🧬", name: "Biology",          slug: "biology",           color: "border-green-200  bg-green-50  hover:border-green-400",  badge: "Most Questions", badgeColor: "bg-green-100  text-green-700"  },
  { icon: "⚗️", name: "Chemistry",        slug: "chemistry",         color: "border-blue-200   bg-blue-50   hover:border-blue-400",   badge: "High Weightage", badgeColor: "bg-blue-100   text-blue-700"   },
  { icon: "⚛️", name: "Physics",          slug: "physics",           color: "border-purple-200 bg-purple-50 hover:border-purple-400", badge: "Numerical Focus",badgeColor: "bg-purple-100 text-purple-700" },
  { icon: "📖", name: "English",          slug: "english",           color: "border-yellow-200 bg-yellow-50 hover:border-yellow-400", badge: "Vocab & Grammar",badgeColor: "bg-yellow-100 text-yellow-700" },
  { icon: "🧩", name: "Logical Reasoning",slug: "logical-reasoning", color: "border-red-200    bg-red-50    hover:border-red-400",    badge: "Pattern Based",  badgeColor: "bg-red-100    text-red-700"    },
];

/** Floor to nearest 50, then append "+" */
function formatCount(n: number): string {
  if (n < 50) return `${n}+`;
  const floored = Math.floor(n / 50) * 50;
  return `${floored.toLocaleString()}+`;
}

async function getExactCount(table: string, subject: string): Promise<number> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?subject=eq.${encodeURIComponent(subject)}&select=mcq_id`,
    {
      method: "GET",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Prefer": "count=exact",
        "Range-Unit": "items",
        "Range": "0-0",
      },
      next: { revalidate: 300 },
    }
  );
  if (!res.ok && res.status !== 206) return 0;
  const contentRange = res.headers.get("content-range");
  if (!contentRange) return 0;
  const match = contentRange.match(/\/(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

async function getMCQCounts(): Promise<Record<string, number>> {
  try {
    const subjectNames = SUBJECTS.map(s => s.name);

    // Fire all count requests in parallel (2 tables × 5 subjects = 10 requests)
    const results = await Promise.all(
      subjectNames.map(async (subject) => {
        const [practiceCount, pastCount] = await Promise.all([
          getExactCount("mcqs", subject),
          getExactCount("past_papers", subject),
        ]);
        return { subject, count: practiceCount + pastCount };
      })
    );

    const counts: Record<string, number> = {};
    results.forEach(({ subject, count }) => { counts[subject] = count; });
    return counts;
  } catch {
    return {};
  }
}

export async function SubjectCards() {
  const counts = await getMCQCounts();

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {SUBJECTS.map((s) => {
        const rawCount = counts[s.name] ?? 0;
        const displayCount = rawCount > 0 ? formatCount(rawCount) : "Coming soon";

        return (
          <Link href={`/practice/${s.slug}`} key={s.slug}>
            <div className={`group flex flex-col gap-2 rounded-xl border-2 p-3.5 transition-all duration-200 hover:shadow-md sm:gap-4 sm:p-5 ${s.color}`}>
              <div className="flex items-start justify-between">
                <span className="text-2xl sm:text-4xl">{s.icon}</span>
                <span className={`hidden rounded-full px-2 py-0.5 text-xs font-semibold sm:inline ${s.badgeColor}`}>{s.badge}</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground sm:text-base">{s.name}</h3>
                <p className="text-xs text-muted-foreground">{displayCount} questions</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-primary opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                Practice <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </div>
            </div>
          </Link>
        );
      })}

      {/* "Every quiz includes" info card */}
      <div className="col-span-2 flex flex-col gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-3.5 sm:col-span-1 lg:col-span-1 sm:gap-3 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Every quiz includes</p>
        {["Instant feedback", "Explanation per question", "Score summary", "Retry anytime"].map((f) => (
          <div key={f} className="flex items-center gap-2 text-xs text-slate-600">
            <svg className="h-3.5 w-3.5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {f}
          </div>
        ))}
      </div>
    </div>
  );
}
