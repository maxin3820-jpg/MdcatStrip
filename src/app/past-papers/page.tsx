import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import { PaperSetCard, type PaperSet } from "@/components/past-papers/paper-set-card";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const dynamic = "force-dynamic";

async function getPaperSets(): Promise<PaperSet[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/paper_sets?is_active=eq.true&order=sort_order.asc,year.desc&select=*`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function PastPapersPage() {
  const list = await getPaperSets();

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
              <p className="mt-1 text-xs text-muted-foreground">Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((paper) => (
                <PaperSetCard key={paper.id} paper={paper} />
              ))}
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
