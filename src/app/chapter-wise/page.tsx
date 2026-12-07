import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 300; // cache for 5 minutes

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

type SubjectChapterCount = {
  subject: string;
  chapter: string;
};

const SUBJECT_META: Record<string, { icon: string; color: string; bg: string; border: string }> = {
  "Biology":          { icon: "🧬", color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200 hover:border-green-400"  },
  "Chemistry":        { icon: "⚗️", color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200 hover:border-blue-400"    },
  "Physics":          { icon: "⚛️", color: "text-purple-700", bg: "bg-purple-50", border: "border-purple-200 hover:border-purple-400" },
  "English":          { icon: "📖", color: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200 hover:border-yellow-400" },
  "Logical Reasoning":{ icon: "🧩", color: "text-red-700",    bg: "bg-red-50",    border: "border-red-200 hover:border-red-400"      },
};

async function getSubjectChapters() {
  try {
    // Fetch visible chapters from registry
    const regRes = await fetch(
      `${SUPABASE_URL}/rest/v1/chapters?is_visible=eq.true&order=subject.asc,sort_order.asc&select=subject,name`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        next: { revalidate: 60 },
      }
    );
    if (!regRes.ok) return {};
    const visibleChapters: { subject: string; name: string }[] = await regRes.json();

    // Fetch chapters with MCQs from both tables in parallel (limit=10000 to avoid 1000-row default cap)
    const [practiceRes, pastRes] = await Promise.all([
      fetch(
        `${SUPABASE_URL}/rest/v1/mcqs?chapter=not.is.null&select=subject,chapter&limit=10000`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }, next: { revalidate: 60 } }
      ),
      fetch(
        `${SUPABASE_URL}/rest/v1/past_papers?chapter=not.is.null&select=subject,chapter&limit=10000`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }, next: { revalidate: 60 } }
      ),
    ]);

    const practiceRows: { subject: string; chapter: string }[] = practiceRes.ok ? await practiceRes.json() : [];
    const pastRows:     { subject: string; chapter: string }[] = pastRes.ok     ? await pastRes.json()     : [];
    const mcqChapterSet = new Set(
      [...practiceRows, ...pastRows].map(r => `${r.subject}|||${r.chapter}`)
    );

    // Count subjects that have at least one visible chapter with MCQs
    const map: Record<string, number> = {};
    visibleChapters.forEach(({ subject, name }) => {
      if (mcqChapterSet.has(`${subject}|||${name}`)) {
        map[subject] = (map[subject] ?? 0) + 1;
      }
    });
    return map;
  } catch {
    return {};
  }
}

export default async function ChapterWisePage() {
  const subjectChapterCounts = await getSubjectChapters();

  const subjects = Object.keys(SUBJECT_META).filter(s => subjectChapterCounts[s] > 0);

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        {/* Hero */}
        <div className="bg-gradient-to-br from-slate-50 to-indigo-50 px-4 py-12 text-center sm:py-16">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-700 sm:text-sm">
            Chapter-wise Practice
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Practice by Chapter
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Target specific chapters to strengthen weak areas. Focus on what matters most.
          </p>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14">
          {subjects.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-16 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300 mb-4" />
              <p className="text-sm font-medium text-muted-foreground">No chapters available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((subject) => {
                const meta = SUBJECT_META[subject];
                const slug = subject.toLowerCase().replace(/\s+/g, "-");
                const count = subjectChapterCounts[subject] ?? 0;

                return (
                  <Link key={subject} href={`/chapter-wise/${slug}`}>
                    <div className={`group flex flex-col gap-3 rounded-2xl border-2 p-5 transition-all hover:shadow-md ${meta.bg} ${meta.border} sm:gap-4 sm:p-6`}>
                      <div className="flex items-center gap-3">
                        <span className="text-3xl sm:text-4xl">{meta.icon}</span>
                        <div>
                          <h3 className={`font-bold text-foreground`}>{subject}</h3>
                          <p className={`text-xs font-medium ${meta.color}`}>
                            {count} chapter{count !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      <div className={`flex items-center gap-1 text-xs font-semibold ${meta.color} group-hover:gap-2 transition-all`}>
                        Browse chapters <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
