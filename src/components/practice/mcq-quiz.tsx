"use client";

import { useState, useRef, useMemo } from "react";
import { MCQ } from "@/lib/mcq-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, BarChart2 } from "lucide-react";
import { saveSession } from "@/lib/analytics-store";
import { saveQuizAttempt, type AnswerPayload } from "@/app/quiz/actions";
import Link from "next/link";

export interface MCQQuizProps {
  questions: MCQ[];
  subject: string;          // slug e.g. "chemistry"
  subjectName: string;      // display e.g. "Chemistry"
  chapter?: string | null;  // chapter name if chapter-wise
  source?: "practice" | "chapter" | "past-paper";
}

type AnswerState = "unanswered" | "correct" | "incorrect";

interface LocalAnswer {
  questionId: number;
  mcqId: string | null;
  questionText: string;
  chapter: string | null;
  correct: boolean;
}

export function MCQQuiz({
  questions,
  subject,
  subjectName,
  chapter = null,
  source = "practice",
}: MCQQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("unanswered");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const answersRef = useRef<LocalAnswer[]>([]);

  // Memoize current question to prevent unnecessary re-renders
  const question = useMemo(() => questions[currentIndex], [questions, currentIndex]);
  const isLast = currentIndex === questions.length - 1;
  const progressPct = Math.round(
    ((currentIndex + (answerState !== "unanswered" ? 1 : 0)) / questions.length) * 100
  );

  function handleOptionSelect(index: number) {
    if (answerState !== "unanswered") return;
    setSelectedOption(index);
    const isCorrect = index === question.correctIndex;
    if (isCorrect) {
      setAnswerState("correct");
      setScore((s) => s + 1);
    } else {
      setAnswerState("incorrect");
    }
    answersRef.current.push({
      questionId:   question.id,
      mcqId:        question.mcqId ?? null,
      questionText: question.question,
      chapter:      question.chapter ?? chapter,
      correct:      isCorrect,
    });
  }

  async function handleNext() {
    if (!isLast) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setAnswerState("unanswered");
      return;
    }

    // Last question — compute final score from answersRef (score state may lag by 1)
    setSaving(true);

    const finalScore = answersRef.current.filter((a) => a.correct).length;

    const answerPayloads: AnswerPayload[] = answersRef.current.map((a) => ({
      mcqId:        a.mcqId,
      questionText: a.questionText,
      subject:      subjectName,
      chapter:      a.chapter,
      correct:      a.correct,
    }));

    // Save to Supabase (server) + localStorage (client fallback)
    await saveQuizAttempt({
      subject:      subjectName,
      subjectName,
      chapter:      chapter ?? null,
      score:        finalScore,
      total:        questions.length,
      source,
      answers:      answerPayloads,
    }).catch(() => null);

    // Also keep localStorage for backward compat
    saveSession({
      subject,
      subjectName,
      score:    finalScore,
      total:    questions.length,
      answers:  answersRef.current.map((a) => ({ questionId: a.questionId, correct: a.correct })),
    });

    setSaving(false);
    setFinished(true);
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswerState("unanswered");
    setScore(0);
    setFinished(false);
    answersRef.current = [];
  }

  /* ── Results screen ───────────────────────────────────────── */
  if (finished) {
    const finalScore = answersRef.current.filter((a) => a.correct).length;
    const percentage = Math.round((finalScore / questions.length) * 100);
    const color =
      percentage >= 80 ? "bg-green-500" : percentage >= 50 ? "bg-yellow-500" : "bg-red-500";
    const message =
      percentage >= 80
        ? "Excellent work! Keep it up."
        : percentage >= 50
        ? "Good effort. Review the ones you missed."
        : "Keep practising — consistency is the key to MDCAT success.";

    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 py-10 text-center">
        <div className={cn("flex h-28 w-28 items-center justify-center rounded-full text-4xl font-extrabold text-white shadow-lg", color)}>
          {percentage}%
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">Quiz complete!</h2>
          <p className="text-sm text-muted-foreground">
            {finalScore} / {questions.length} correct on{" "}
            <span className="font-medium">{chapter ? `${subjectName} — ${chapter}` : subjectName}</span>
          </p>
        </div>
        <p className="max-w-xs text-sm text-muted-foreground">{message}</p>
        <div className="flex gap-3">
          <div className="rounded-xl bg-green-50 px-4 py-3 text-center">
            <p className="text-xl font-bold text-green-600">{finalScore}</p>
            <p className="text-xs text-green-700">Correct</p>
          </div>
          <div className="rounded-xl bg-red-50 px-4 py-3 text-center">
            <p className="text-xl font-bold text-red-500">{questions.length - finalScore}</p>
            <p className="text-xs text-red-600">Wrong</p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-center">
            <p className="text-xl font-bold text-slate-700">{questions.length}</p>
            <p className="text-xs text-slate-500">Total</p>
          </div>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Button onClick={handleRestart} variant="outline" className="w-full gap-2 py-5 text-base">
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
          <Link href="/analytics" className="w-full">
            <Button className="w-full gap-2 py-5 text-base">
              <BarChart2 className="h-4 w-4" /> View Analytics
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── Quiz screen ──────────────────────────────────────────── */
  return (
    <div className="flex flex-col gap-4">
      {/* Sticky progress header */}
      <div className="sticky top-0 z-10 -mx-4 bg-background/95 px-4 pb-3 pt-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground sm:text-sm">
          <span className="tabular-nums">
            Q {currentIndex + 1} <span className="text-muted-foreground/60">/ {questions.length}</span>
          </span>
          <span className="tabular-nums">
            Score <span className="font-bold text-foreground">{score}</span>
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="rounded-xl border bg-card px-4 py-4 shadow-sm sm:px-6 sm:py-5">
        <p className="text-sm font-semibold leading-relaxed text-card-foreground sm:text-base">
          {question.question}
        </p>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-2.5">
        {question.options.map((option, index) => {
          const isSelected = selectedOption === index;
          const isCorrect  = index === question.correctIndex;
          const answered   = answerState !== "unanswered";

          return (
            <button
              key={index}
              onClick={() => handleOptionSelect(index)}
              disabled={answered}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-medium transition-all active:scale-[0.98] sm:py-4",
                !answered && "cursor-pointer border-border bg-background hover:border-primary/50 hover:bg-primary/5",
                answered && "cursor-default",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-800",
                answered && isSelected && !isCorrect && "border-red-400 bg-red-50 text-red-700",
                answered && !isSelected && !isCorrect && "border-border bg-background opacity-50"
              )}
            >
              <span className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-extrabold",
                !answered && "border-border text-muted-foreground",
                answered && isCorrect && "border-green-500 bg-green-500 text-white",
                answered && isSelected && !isCorrect && "border-red-400 bg-red-400 text-white",
                answered && !isSelected && !isCorrect && "border-border text-muted-foreground"
              )}>
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1 leading-snug">{option}</span>
              {answered && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />}
              {answered && isSelected && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-red-400" />}
            </button>
          );
        })}
      </div>

      {/* Explanation + Next */}
      {answerState !== "unanswered" && (
        <div className="flex flex-col gap-3">
          <div className={cn(
            "rounded-xl border-l-4 px-4 py-3.5 text-sm leading-relaxed",
            answerState === "correct"
              ? "border-green-500 bg-green-50 text-green-800"
              : "border-red-400 bg-red-50 text-red-800"
          )}>
            <span className="font-bold">
              {answerState === "correct" ? "✓ Correct! " : "✗ Incorrect. "}
            </span>
            {question.explanation}
          </div>
          <Button
            onClick={handleNext}
            disabled={saving}
            className="w-full gap-2 py-5 text-base font-semibold"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving…
              </span>
            ) : (
              <>
                {isLast ? "See results" : "Next question"}
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
