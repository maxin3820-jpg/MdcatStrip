import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import { MCQQuiz } from "@/components/practice/mcq-quiz";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, BookOpen, FileQuestion } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import type { MCQ } from "@/lib/mcq-data";

const SUBJECT_META: Record<string, { name: string; icon: string; bg: string; color: string }> = {
  "biology":           { name: "Biology",          icon: "🧬", bg: "bg-green-50",  color: "text-green-700"  },
  "chemistry":         { name: "Chemistry",         icon: "⚗️", bg: "bg-blue-50",   color: "text-blue-700"   },
  "physics":           { name: "Physics",           icon: "⚛️", bg: "bg-purple-50", color: "text-purple-700" },
  "english":           { name: "English",           icon: "📖", bg: "bg-yellow-50", color: "text-yellow-700" },
  "logical-reasoning": { name: "Logical Reasoning", icon: "🧩", bg: "bg-red-50",    color: "text-red-700"    },
};

interface Props {
  params: Promise<{ subject: string; chapter: string }>;
}

export const revalidate = 600; // Cache chapter MCQs for 10 minutes

export default async function ChapterQuizPage({ params }: Props) {
  const { subject, chapter: chapterEncoded } = await params;
  const chapter = decodeURIComponent(chapterEncoded);

  const meta = SUBJECT_META[subject];
  if (!meta) notFound();

  // Auth check
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/chapter-wise/${subject}/${chapterEncoded}`);

  // Fetch MCQs for this chapter from both practice and past_papers tables
  const [{ data: practiceRows }, { data: pastRows }] = await Promise.all([
    supabase
      .from("mcqs")
      .select("mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, topic")
      .eq("subject", meta.name)
      .eq("chapter", chapter)
      .eq("status", "Active")
      .limit(400),
    supabase
      .from("past_papers")
      .select("mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, topic")
      .eq("subject", meta.name)
      .eq("chapter", chapter)
      .eq("status", "Active")
      .limit(400),
  ]);

  // Shuffle and cap at 200 so the page loads fast
  const allMcqs = [...(practiceRows ?? []), ...(pastRows ?? [])];
  for (let i = allMcqs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allMcqs[i], allMcqs[j]] = [allMcqs[j], allMcqs[i]];
  }
  const mcqs = allMcqs.slice(0, 200);

  if (!mcqs || mcqs.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <NavbarClient />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <FileQuestion className="h-10 w-10 text-slate-400" />
            </div>
            <h1 className="mt-6 text-2xl font-bold">No MCQs Found</h1>
            <p className="mx-auto mt-3 text-sm text-muted-foreground">
              No questions available for <strong>{chapter}</strong> yet.
            </p>
            <Link href={`/chapter-wise/${subject}`} className="mt-8 block">
              <Button variant="outline" className="w-full gap-2 py-5">
                <ArrowLeft className="h-4 w-4" /> Back to {meta.name}
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Transform to MCQ interface
  const questions: MCQ[] = mcqs.map((mcq, index) => ({
    id: index + 1,
    mcqId: mcq.mcq_id,
    question: mcq.question,
    options: [mcq.option_a, mcq.option_b, mcq.option_c, mcq.option_d],
    correctIndex: ["A", "B", "C", "D"].indexOf(mcq.correct_answer),
    explanation: mcq.explanation || "No explanation available.",
    chapter: chapter,
  }));

  const quizSubject = subject; // e.g. "chemistry"

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <NavbarClient />

      <main className="flex-1 px-3 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-3xl">

          {/* Back */}
          <div className="mb-5">
            <Link href={`/chapter-wise/${subject}`}>
              <Button variant="ghost" size="sm" className="gap-1.5 pl-2 text-sm">
                <ArrowLeft className="h-4 w-4" /> {meta.name}
              </Button>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-6 flex items-center gap-3">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${meta.bg} shadow-sm`}>
              <BookOpen className={`h-7 w-7 ${meta.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold leading-tight sm:text-2xl">{chapter}</h1>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {meta.icon} {meta.name} · {questions.length} questions
              </p>
            </div>
          </div>

          {/* Quiz */}
          <div className="rounded-2xl border bg-white px-3 py-5 shadow-sm sm:px-6 sm:py-6">
            <MCQQuiz
              questions={questions}
              subject={quizSubject}
              subjectName={meta.name}
              chapter={chapter}
              source="chapter"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
