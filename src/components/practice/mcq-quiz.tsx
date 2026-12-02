"use client";

import { useState } from "react";
import { MCQ } from "@/lib/mcq-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";

interface MCQQuizProps {
  questions: MCQ[];
  subjectName: string;
}

type AnswerState = "unanswered" | "correct" | "incorrect";

export function MCQQuiz({ questions, subjectName }: MCQQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("unanswered");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  function handleOptionSelect(index: number) {
    if (answerState !== "unanswered") return;
    setSelectedOption(index);
    if (index === question.correctIndex) {
      setAnswerState("correct");
      setScore((s) => s + 1);
    } else {
      setAnswerState("incorrect");
    }
  }

  function handleNext() {
    if (isLast) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setAnswerState("unanswered");
    }
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswerState("unanswered");
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center gap-5 py-6 text-center sm:gap-6 sm:py-8">
        <div className={cn(
          "flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white sm:h-24 sm:w-24 sm:text-4xl",
          percentage >= 80 ? "bg-green-500" : percentage >= 50 ? "bg-yellow-500" : "bg-red-500"
        )}>
          {percentage}%
        </div>
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Quiz complete!</h2>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            You scored {score} out of {questions.length} on {subjectName}.
          </p>
        </div>
        <p className="max-w-xs text-xs text-muted-foreground sm:text-sm">
          {percentage >= 80
            ? "Excellent work! Keep it up."
            : percentage >= 50
            ? "Good effort. Review the ones you missed."
            : "Keep practising — consistency is the key to MDCAT success."}
        </p>
        <Button onClick={handleRestart} className="gap-2">
          <RotateCcw className="h-4 w-4" /> Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">

      {/* Progress bar */}
      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground sm:text-sm">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${(currentIndex / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="rounded-lg border bg-card p-4 shadow-sm sm:p-6">
        <p className="text-sm font-medium leading-relaxed sm:text-lg">{question.question}</p>
      </div>

      {/* Options */}
      <div className="space-y-2 sm:space-y-3">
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
                "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all sm:gap-4 sm:px-4 sm:py-3 sm:text-sm",
                !answered && "cursor-pointer hover:border-primary hover:bg-primary/5",
                answered && "cursor-default",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-700",
                answered && isSelected && !isCorrect && "border-red-400 bg-red-50 text-red-700",
                answered && !isSelected && !isCorrect && "opacity-60"
              )}
            >
              <span className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold sm:h-7 sm:w-7",
                answered && isCorrect && "border-green-500 bg-green-500 text-white",
                answered && isSelected && !isCorrect && "border-red-400 bg-red-400 text-white"
              )}>
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1 text-left">{option}</span>
              {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500 sm:h-5 sm:w-5" />}
              {answered && isSelected && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-red-400 sm:h-5 sm:w-5" />}
            </button>
          );
        })}
      </div>

      {/* Explanation + Next */}
      {answerState !== "unanswered" && (
        <div className="space-y-3 sm:space-y-4">
          <div className={cn(
            "rounded-lg border p-3 text-xs sm:p-4 sm:text-sm",
            answerState === "correct"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          )}>
            <span className="font-semibold">
              {answerState === "correct" ? "Correct! " : "Incorrect. "}
            </span>
            {question.explanation}
          </div>
          <Button onClick={handleNext} className="w-full gap-2 text-sm">
            {isLast ? "See results" : "Next question"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
