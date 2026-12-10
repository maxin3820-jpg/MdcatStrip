import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import Link from "next/link";
import { FileQuestion, ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MCQQuiz } from "@/components/practice/mcq-quiz";
import type { MCQ } from "@/lib/mcq-data";
import { notFound, redirect } from "next/navigation";

export const revalidate = 3600; // Cache for 1 hour (past papers don't change often)

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for all active paper sets
export async function generateStaticParams() {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/paper_sets?is_active=eq.true&select=slug`,
      { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
    );
    
    if (!res.ok) return [];
    
    const data = await res.json();
    return data.map((p: { slug: string }) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export default async function PastPaperPage({ params }: PageProps) {
  const { slug } = await params;
  
  const supabase = await createClient();
  
  // Check if user is logged in
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/past-papers/${slug}`);

  // Fetch paper metadata
  const { data: paperSet } = await supabase
    .from('paper_sets')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (!paperSet) notFound();

  // Check if user has access (sort_order 1 is free, rest require premium)
  const isFree = paperSet.sort_order === 1 || paperSet.access === 'free';
  
  if (!isFree) {
    // Check premium status
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_premium')
      .eq('id', user.id)
      .single();
    
    if (!profile?.is_premium) {
      redirect('/pricing?upgrade=true');
    }
  }

  // Fetch MCQs for this paper
  const { data: mcqs } = await supabase
    .from('past_papers')
    .select('mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, chapter, subject')
    .eq('paper_set_id', paperSet.id)
    .order('mcq_id')
    .limit(500);

  if (!mcqs || mcqs.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <NavbarClient />

        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <FileQuestion className="h-10 w-10 text-slate-400" />
            </div>
            
            <h1 className="mt-6 text-2xl font-bold text-slate-900">
              No Records Found
            </h1>
            
            <p className="mx-auto mt-3 text-sm leading-relaxed text-slate-600">
              The {paperSet.title} past paper is currently unavailable. Please check back later or explore other practice resources.
            </p>

            <div className="mt-8 flex flex-col gap-3">
              <Link href="/past-papers" className="w-full">
                <Button variant="outline" className="w-full gap-2 py-5">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Past Papers
                </Button>
              </Link>
              
              <Link href="/practice" className="w-full">
                <Button className="w-full gap-2 py-5">
                  Practice MCQs Instead
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Transform past paper MCQs to match the MCQ interface
  const transformedMCQs: MCQ[] = mcqs.map((mcq, index) => ({
    id: index + 1,
    mcqId: mcq.mcq_id,
    question: mcq.question,
    options: [mcq.option_a, mcq.option_b, mcq.option_c, mcq.option_d],
    correctIndex: ['A', 'B', 'C', 'D'].indexOf(mcq.correct_answer),
    explanation: mcq.explanation || 'No explanation available.',
    chapter: mcq.chapter ?? null,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <NavbarClient />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-6 sm:py-10">
          
          {/* Back button */}
          <div className="mb-5">
            <Link href="/past-papers">
              <Button variant="ghost" size="sm" className="gap-1.5 pl-2 pr-3 text-sm">
                <ArrowLeft className="h-4 w-4" />
                Past Papers
              </Button>
            </Link>
          </div>

          {/* Paper header */}
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 shadow-sm">
              <BookOpen className="h-7 w-7 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold leading-tight sm:text-2xl">
                {paperSet.title}
              </h1>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {mcqs.length} questions · {paperSet.duration_min} minutes
              </p>
            </div>
          </div>

          {/* Quiz container */}
          <div className="rounded-2xl border bg-white px-3 py-5 shadow-sm sm:px-6 sm:py-6">
            <MCQQuiz 
              questions={transformedMCQs} 
              subject={`past-paper-${slug}`}
              subjectName={paperSet.title}
              source="past-paper"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
