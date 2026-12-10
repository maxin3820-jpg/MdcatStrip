import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import { createClient } from "@/lib/supabase/server";
import { FileText, BookOpen, Clock, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 300; // Cache for 5 minutes

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

type PaperSet = {
  id: string;
  title: string;
  province: string | null;
  year: number;
  question_count: number;
  duration_min: number;
  access: "free" | "pro";
  slug: string;
  is_active: boolean;
  sort_order: number;
};

async function getPaperSets(): Promise<PaperSet[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/paper_sets?is_active=eq.true&order=sort_order.asc,year.desc&select=*`,
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function PastPapersPage() {
  const list = await getPaperSets();

  // Check auth + premium
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let isPremium = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_premium")
      .eq("id", user.id)
      .single();
    isPremium = profile?.is_premium === true;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        {/* Hero */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 px-4 py-12 text-center sm:py-16">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-700 sm:text-sm">
            Past Papers
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Solve Real MDCAT Past Papers
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Full papers from previous years under timed, exam-like conditions.
          </p>
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
          {list.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-16 text-center">
              <p className="text-sm font-medium text-muted-foreground">No past papers available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((paper) => {
                // sort_order 1 is always free for everyone
                const isFree = paper.sort_order === 1 || paper.access === "free";
                const isLocked = !isFree && !isPremium;

                return (
                  <div key={paper.id} className="relative flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md sm:gap-4 sm:p-5">

                    {/* Badge */}
                    {isLocked ? (
                      <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        <Lock className="h-3 w-3" /> Pro
                      </div>
                    ) : (
                      <div className="absolute right-3 top-3 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                        Free
                      </div>
                    )}

                    {/* Icon */}
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${isLocked ? "bg-slate-100" : "bg-indigo-100"}`}>
                      <FileText className={`h-5 w-5 sm:h-6 sm:w-6 ${isLocked ? "text-slate-400" : "text-indigo-600"}`} />
                    </div>

                    {/* Meta */}
                    <div>
                      <h3 className={`pr-14 font-bold leading-tight ${isLocked ? "text-slate-500" : "text-foreground"}`}>
                        {paper.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-3">
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          {paper.question_count} Qs
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {paper.duration_min} min
                        </span>
                        {paper.province && (
                          <span className="text-muted-foreground">{paper.province} · {paper.year}</span>
                        )}
                      </div>
                    </div>

                    {/* CTA */}
                    {isLocked ? (
                      <Link href="/pricing">
                        <Button size="sm" variant="outline"
                          className="w-full gap-1 border-amber-300 text-xs text-amber-600 hover:bg-amber-50 sm:text-sm">
                          <Lock className="h-3.5 w-3.5" /> Upgrade to Pro
                        </Button>
                      </Link>
                    ) : user ? (
                      <Link href={`/past-papers/${paper.slug}`}>
                        <Button size="sm" variant="outline" className="w-full gap-1 text-xs sm:text-sm">
                          Start paper <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href="/login">
                        <Button size="sm" variant="outline" className="w-full gap-1 text-xs sm:text-sm">
                          Log in to start <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Upgrade banner if non-premium and there are locked papers */}
          {!isPremium && list.some(p => p.sort_order > 1) && (
            <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-5 text-center sm:flex-row sm:px-5 sm:py-6 sm:text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100">
                <Lock className="h-6 w-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-amber-900">More papers available with Pro</p>
                <p className="mt-0.5 text-sm text-amber-700">Upgrade to access all past papers from every province and year.</p>
              </div>
              <Link href="/pricing">
                <button className="shrink-0 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-600 transition-colors">
                  Upgrade to Pro
                </button>
              </Link>
            </div>
          )}

          <div className="mt-10 rounded-xl border bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-semibold">About MDCAT Past Papers</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Past papers are one of the most effective tools for MDCAT preparation.
              They let you experience the real exam format, difficulty level, and time pressure.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
