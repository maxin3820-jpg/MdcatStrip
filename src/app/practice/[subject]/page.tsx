import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import { MCQQuiz } from "@/components/practice/mcq-quiz";
import { subjects, type Subject, type MCQ } from "@/lib/mcq-data";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// Use edge runtime for fastest response times
export const runtime = 'nodejs'; // Keep nodejs for now due to Supabase compatibility
export const revalidate = 180; // Cache for 3 minutes

interface PracticePageProps {
  params: Promise<{ subject: string }>;
}

export function generateStaticParams() {
  return subjects.map((s) => ({ subject: s.slug }));
}

const letterToIndex: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };

export default async function PracticePage({ params }: PracticePageProps) {
  const { subject } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/practice/${subject}`);

  const slug = subject as Subject;
  const subjectMeta = subjects.find((s) => s.slug === slug);

  if (!subjectMeta) notFound();

  // Pull from both practice mcqs and past_papers tables
  // Limit to reasonable amounts and let client handle randomization
  const MAX_QUESTIONS = 100; // Reduced from 200 to 100 for faster initial load

  const [{ data: practiceRows }, { data: pastRows }] = await Promise.all([
    supabase
      .from("mcqs")
      .select("mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation")
      .ilike("subject", subjectMeta.name)
      .eq("status", "Active")
      .limit(200), // Reduced from 500
    supabase
      .from("past_papers")
      .select("mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation")
      .ilike("subject", subjectMeta.name)
      .eq("status", "Active")
      .limit(100), // Reduced from 300
  ]);

  // Shuffle and cap at MAX_QUESTIONS so we don't send 1000+ rows to the browser
  const allRows = [...(practiceRows ?? []), ...(pastRows ?? [])];
  for (let i = allRows.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allRows[i], allRows[j]] = [allRows[j], allRows[i]];
  }
  const capped = allRows.slice(0, MAX_QUESTIONS);

  const questions: MCQ[] = capped.map((r, i) => ({
    id:           i + 1,
    mcqId:        r.mcq_id,
    question:     r.question,
    options:      [r.option_a, r.option_b, r.option_c, r.option_d],
    correctIndex: letterToIndex[String(r.correct_answer).trim().toUpperCase()] ?? 0,
    explanation:  r.explanation ?? "",
  }));

  // Show "no records found" if no questions available
  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <NavbarClient />

        <main className="flex-1 bg-slate-50">
          <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:py-24">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-4xl">
                {subjectMeta.icon}
              </div>
              
              <h1 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">
                No Records Found
              </h1>
              
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
                {subjectMeta.name} practice questions are currently unavailable. Please check back later or try another subject.
              </p>

              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link href="/practice">
                  <Button variant="outline" className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Practice
                  </Button>
                </Link>
                
                <Link href="/past-papers">
                  <Button className="gap-2">
                    Try Past Papers
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-2xl">

          {/* Back */}
          <div className="mb-4 sm:mb-6">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1 px-2 sm:px-3">
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm">Dashboard</span>
              </Button>
            </Link>
          </div>

          {/* Subject header */}
          <div className="mb-5 flex items-center gap-3 sm:mb-6">
            <span className="text-3xl sm:text-4xl">{subjectMeta.icon}</span>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">{subjectMeta.name}</h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {questions.length} questions · Select an option to reveal the answer
              </p>
            </div>
          </div>

          {/* Quiz card */}
          <div className="rounded-xl border bg-background p-4 shadow-sm sm:p-6">
            <MCQQuiz questions={questions} subject={slug} subjectName={subjectMeta.name} source="practice" />
          </div>
        </div>
      </main>
    </div>
  );
}
