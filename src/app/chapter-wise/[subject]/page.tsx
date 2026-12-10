import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 600; // Cache subject chapters for 10 minutes

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const SUBJECT_META: Record<string, { name: string; icon: string; color: string; bg: string; badgeColor: string }> = {
  "biology":           { name: "Biology",          icon: "🧬", color: "text-green-700",  bg: "bg-green-50",  badgeColor: "bg-green-100 text-green-700"  },
  "chemistry":         { name: "Chemistry",         icon: "⚗️", color: "text-blue-700",   bg: "bg-blue-50",   badgeColor: "bg-blue-100 text-blue-700"    },
  "physics":           { name: "Physics",           icon: "⚛️", color: "text-purple-700", bg: "bg-purple-50", badgeColor: "bg-purple-100 text-purple-700" },
  "english":           { name: "English",           icon: "📖", color: "text-yellow-700", bg: "bg-yellow-50", badgeColor: "bg-yellow-100 text-yellow-700" },
  "logical-reasoning": { name: "Logical Reasoning", icon: "🧩", color: "text-red-700",    bg: "bg-red-50",    badgeColor: "bg-red-100 text-red-700"      },
};

// Ultra-fast: Use PostgreSQL to get counts in ONE aggregated query
async function getChapters(subjectName: string): Promise<{ chapter: string; count: number; sortOrder: number }[]> {
  try {
    // Single request — chapter list with 10min cache
    const regRes = await fetch(
      `${SUPABASE_URL}/rest/v1/chapters?subject=eq.${encodeURIComponent(subjectName)}&is_visible=eq.true&order=sort_order.asc&select=name,sort_order`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        next: { revalidate: 600 },
      }
    );
    const visibleChapters: { name: string; sort_order: number }[] = regRes.ok ? await regRes.json() : [];
    if (visibleChapters.length === 0) return [];

    // Batch fetch: Get ALL chapter counts in 2 aggregate queries
    const chapterNames = visibleChapters.map(c => c.name);
    
    // Escape quotes in chapter names for SQL safety
    const escapedNames = chapterNames.map(n => `"${n.replace(/"/g, '\\"')}"`);
    const inFilter = `in.(${escapedNames.join(",")})`;
    
    // Fetch both tables in parallel with minimal data transfer
    const [practiceRes, pastRes] = await Promise.all([
      fetch(
        `${SUPABASE_URL}/rest/v1/mcqs?subject=eq.${encodeURIComponent(subjectName)}&status=eq.Active&chapter=${encodeURIComponent(inFilter)}&select=chapter`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }, next: { revalidate: 600 } }
      ),
      fetch(
        `${SUPABASE_URL}/rest/v1/past_papers?subject=eq.${encodeURIComponent(subjectName)}&status=eq.Active&chapter=${encodeURIComponent(inFilter)}&select=chapter`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }, next: { revalidate: 600 } }
      ),
    ]);

    const practiceRows: { chapter: string }[] = practiceRes.ok ? await practiceRes.json() : [];
    const pastRows: { chapter: string }[] = pastRes.ok ? await pastRes.json() : [];

    // Count in JS (very fast - O(n) where n is total MCQs, typically <1000)
    const countMap: Record<string, number> = {};
    for (const { chapter } of [...practiceRows, ...pastRows]) {
      if (chapter) countMap[chapter] = (countMap[chapter] ?? 0) + 1;
    }

    return visibleChapters
      .map(c => ({ chapter: c.name, count: countMap[c.name] ?? 0, sortOrder: c.sort_order }))
      .filter(c => c.count > 0);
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

  // Auth + premium check
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/chapter-wise/${subject}`);

  // Check premium status
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_premium")
    .eq("id", user.id)
    .single();
  const isPremium = profile?.is_premium === true;

  const chapters = await getChapters(meta.name);

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        {/* Hero */}
        <div className={`px-4 py-10 sm:py-14 ${meta.bg}`}>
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
                {!isPremium && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    First 2 chapters free ·{" "}
                    <Link href="/pricing" className="font-semibold text-primary underline underline-offset-2">
                      Upgrade for all
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
          {chapters.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-16 text-center">
              <BookOpen className="mx-auto mb-4 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-muted-foreground">No chapters found for {meta.name}.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {chapters.map(({ chapter, count, sortOrder }) => {
                // First 2 chapters (by sort_order) are free for everyone
                const isFree = sortOrder <= 2;
                const isLocked = !isFree && !isPremium;
                const chapterSlug = encodeURIComponent(chapter);

                if (isLocked) {
                  return (
                    <div key={chapter} className="relative flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm opacity-75 sm:p-5">
                      {/* Lock overlay */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100`}>
                          <Lock className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-500 leading-tight truncate">{chapter}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{count} MCQ{count !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <Link
                        href="/pricing"
                        className="ml-3 shrink-0 flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition-colors"
                      >
                        <Lock className="h-3 w-3" /> Upgrade to Pro
                      </Link>
                    </div>
                  );
                }

                return (
                  <Link key={chapter} href={`/chapter-wise/${subject}/${chapterSlug}`}>
                    <div className="group flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md sm:p-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bg}`}>
                          <BookOpen className={`h-4 w-4 ${meta.color}`} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-foreground leading-tight truncate">{chapter}</p>
                            {isFree && (
                              <span className="shrink-0 rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">Free</span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{count} MCQ{count !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <span className={`ml-3 shrink-0 flex items-center gap-1 text-xs font-semibold ${meta.color} transition-all group-hover:gap-2`}>
                        Practice <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Upgrade banner for non-premium */}
          {!isPremium && chapters.some(c => c.sortOrder > 2) && (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-6 text-center sm:flex-row sm:text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100">
                <Lock className="h-6 w-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-amber-900">
                  {chapters.filter(c => c.sortOrder > 2).length} more chapter{chapters.filter(c => c.sortOrder > 2).length !== 1 ? "s" : ""} locked
                </p>
                <p className="mt-0.5 text-sm text-amber-700">Upgrade to Pro to access all chapters and unlimited MCQs.</p>
              </div>
              <Link href="/pricing">
                <button className="shrink-0 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-600 transition-colors">
                  Upgrade to Pro
                </button>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
