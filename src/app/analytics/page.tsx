import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import dynamicImport from "next/dynamic";
import { ErrorBoundary } from "@/components/error-boundary";

// Lazy load the heavy analytics dashboard component
const AnalyticsDashboard = dynamicImport(
  () => import("@/components/analytics/analytics-dashboard").then(mod => ({ default: mod.AnalyticsDashboard })),
  { ssr: true }
);

export const revalidate = 300; // Cache user analytics for 5 minutes

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // ── Fetch attempts (last 500 for speed) ─────────────────────────────────
  let attempts: { id: string; subject: string; subject_name: string; chapter: string | null; score: number; total: number; source: string; completed_at: string }[] = [];
  try {
    const { data } = await supabase
      .from("quiz_attempts")
      .select("id, subject, subject_name, chapter, score, total, source, completed_at")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false })
      .limit(500);
    attempts = data ?? [];
  } catch { attempts = []; }

  // ── Fetch answers only for those attempts ────────────────────────────────
  const attemptIds = attempts.map((a) => a.id);

  let answers: { attempt_id: string; subject: string; chapter: string | null; correct: boolean }[] = [];
  if (attemptIds.length > 0) {
    try {
      const { data } = await supabase
        .from("quiz_answers")
        .select("attempt_id, subject, chapter, correct")
        .in("attempt_id", attemptIds)
        .limit(50000);
      answers = data ?? [];
    } catch { answers = []; }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />
      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl font-bold sm:text-3xl">Your Analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Track your MDCAT preparation — subject-wise, chapter-wise, and overall
            </p>
          </div>
          <ErrorBoundary>
            <AnalyticsDashboard attempts={attempts ?? []} answers={answers} />
          </ErrorBoundary>
        </div>
      </main>
      <Footer />
    </div>
  );
}
