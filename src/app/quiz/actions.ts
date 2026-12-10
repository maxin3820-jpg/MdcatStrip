"use server";

import { createClient } from "@/lib/supabase/server";

export interface AnswerPayload {
  mcqId: string | null;
  questionText: string;
  subject: string;
  chapter: string | null;
  correct: boolean;
}

export interface SaveAttemptPayload {
  subject: string;
  subjectName: string;
  chapter: string | null;
  score: number;
  total: number;
  source: "practice" | "chapter" | "past-paper";
  answers: AnswerPayload[];
}

export async function saveQuizAttempt(payload: SaveAttemptPayload): Promise<{ error?: string }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: "Not authenticated" };

    // Insert the attempt — if table doesn't exist yet, fail silently
    const { data: attempt, error: attemptErr } = await supabase
      .from("quiz_attempts")
      .insert({
        user_id:      user.id,
        subject:      payload.subject,
        subject_name: payload.subjectName,
        chapter:      payload.chapter ?? null,
        score:        payload.score,
        total:        payload.total,
        source:       payload.source,
      })
      .select("id")
      .single();

    if (attemptErr) {
      // Table may not exist yet — log in development only
      if (process.env.NODE_ENV === 'development') {
        console.error("saveQuizAttempt error:", attemptErr.message);
      }
      return { error: attemptErr.message };
    }
    if (!attempt) return { error: "No attempt returned" };

    // Insert answers in batches of 500
    if (payload.answers.length > 0) {
      const rows = payload.answers.map((a) => ({
        attempt_id:    attempt.id,
        mcq_id:        a.mcqId ?? null,
        question_text: a.questionText.slice(0, 500),
        subject:       a.subject,
        chapter:       a.chapter ?? null,
        correct:       a.correct,
      }));

      const BATCH = 500;
      for (let i = 0; i < rows.length; i += BATCH) {
        const { error: ansErr } = await supabase
          .from("quiz_answers")
          .insert(rows.slice(i, i + BATCH));
        if (ansErr && process.env.NODE_ENV === 'development') {
          console.error("Answer batch error:", ansErr.message);
        }
      }
    }

    return {};
  } catch (e) {
    if (process.env.NODE_ENV === 'development') {
      console.error("saveQuizAttempt exception:", e);
    }
    return { error: String(e) };
  }
}
