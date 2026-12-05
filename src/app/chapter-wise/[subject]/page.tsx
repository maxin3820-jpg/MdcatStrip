import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const SUBJECT_META: Record<string, { name: string; icon: string; color: string; bg: string; badgeColor: string }> = {
  "biology":           { name: "Biology",           icon: "🧬", color: "text-green-700",  bg: "bg-green-50",  badgeColor: "bg-green-100 text-green-700"  },
  "chemistry":         { name: "Chemistry",          icon: "⚗️", color: "text-blue-700",   bg: "bg-blue-50",   badgeColor: "bg-blue-100 text-blue-700"    },
  "physics":           { name: "Physics",            icon: "⚛️", color: "text-purple-700", bg: "bg-purple-50", badgeColor: "bg-purple-100 text-purple-700" },
  "english":           { name: "English",            icon: "📖", color: "text-yellow-700", bg: "bg-yellow-50", badgeColor: "bg-yellow-100 text-yellow-700" },
  "logical-reasoning": { name: "Logical Reasoning",  icon: "🧩", color: "text-red-700",    bg: "bg-red-50",    badgeColor: "bg-red-100 text-red-700"      },
};

async function getChapters(subjectName: string): Promise<{ chapter: string; count: number }[]> {
  try {
    // Get visible chapters from registry
    const regRes = await fetch(
      `${SUPABASE_URL}/rest/v1/chapters?subject=eq.${encodeURIComponent(subjectName)}&is_visible=eq.true&order=sort_order.asc&select=name`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );
    const visibleChapters: { name: string }[] = regRes.ok ? await regRes.json() : [];
    const visibleSet = new Set(visibleChapters.map(c => c.name));

    // Get MCQ counts from past_papers
    const mcqRes = await fetch(
      `${SUPABASE_URL}/rest/v1/past_papers?subject=eq.${encodeURIComponent(subjectName)}&chapter=not.is.null&select=chapter`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );
    const mcqData: { chapter: string }[] = mcqRes.ok ? await mcqRes.json() : [];

    const map: Record<string, number> = {};
    mcqData.forEach(({ chapter }) => {
      if (visibleSet.has(chapter)) {
        map[chapter] = (map[chapter] ?? 0) + 1;
      }
    });

    // Return in registry order
    return visibleChapters
      .filter(c => map[c.name] !== undefined)
      .map(c => ({ chapter: c.name, count: map[c.name] }));
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ subject: string }>;
}

export default async function SubjectChaptersPage({ params }: Props) {
  const { subject } = await params;
  const meta = SUBJECT_META[subject];
  if (!meta) notFound();

  const chapters = await getChapters(meta.name);

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        {/* Hero */}
        <div className={`px-4 py-12 sm:py-16 ${meta.bg}`}>
          <div className="mx-auto max-w-4xl">
            <Link href="/chapter-wise">
              <Button variant="ghost" size="sm" className="mb-4 gap-1.5 pl-2">
                <ArrowLeft className="h-4 w-4" /> Chapter-wise
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-5xl sm:text-6xl">{meta.icon}</span>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{meta.name}</h1>
                <p className={`mt-1 text-sm font-medium ${meta.color}`}>
                  {chapters.length} chapter{chapters.length !== 1 ? "s" : ""} · {chapters.reduce((s, c) => s + c.count, 0)} MCQs
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14">
          {chapters.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-16 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300 mb-4" />
              <p className="text-sm font-medium text-muted-foreground">No chapters found for {meta.name}.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chapters.map(({ chapter, count }) => {
                const chapterSlug = encodeURIComponent(chapter);
                return (
                  <Link key={chapter} href={`/chapter-wise/${subject}/${chapterSlug}`}>
                    <div className="group flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/40 sm:p-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bg}`}>
                          <BookOpen className={`h-4 w-4 ${meta.color}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground leading-tight truncate">{chapter}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{count} MCQ{count !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <span className={`ml-3 shrink-0 flex items-center gap-1 text-xs font-semibold ${meta.color} group-hover:gap-2 transition-all`}>
                        Practice <ArrowRight className="h-3.5 w-3.5" />
                      </span>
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
