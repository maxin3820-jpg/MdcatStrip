-- Run this in Supabase Dashboard → SQL Editor

-- 1. quiz_attempts: one row per completed quiz
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject      text NOT NULL,        -- e.g. "Chemistry"
  subject_name text NOT NULL,        -- same as subject (kept for legacy)
  chapter      text,                 -- null for full-subject practice
  score        int  NOT NULL,
  total        int  NOT NULL,
  source       text NOT NULL DEFAULT 'practice',   -- 'practice' | 'chapter' | 'past-paper'
  completed_at timestamptz NOT NULL DEFAULT now()
);

-- 2. quiz_answers: one row per answered question
CREATE TABLE IF NOT EXISTS public.quiz_answers (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  attempt_id    uuid NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  mcq_id        text,
  question_text text,
  subject       text NOT NULL,
  chapter       text,
  correct       boolean NOT NULL
);

-- 3. RLS
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own attempts"
  ON public.quiz_attempts FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own answers"
  ON public.quiz_answers FOR ALL
  USING  (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id = auth.uid()))
  WITH CHECK (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id = auth.uid()));

-- Service role can read all (for admin analytics)
CREATE POLICY "Service role full access attempts"
  ON public.quiz_attempts FOR ALL
  TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access answers"
  ON public.quiz_answers FOR ALL
  TO service_role USING (true) WITH CHECK (true);

-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_qa_user_id    ON public.quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_qa_subject    ON public.quiz_attempts(user_id, subject);
CREATE INDEX IF NOT EXISTS idx_qans_attempt  ON public.quiz_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_qans_chapter  ON public.quiz_answers(subject, chapter, correct);
