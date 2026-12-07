-- Run this in Supabase Dashboard → SQL Editor
-- Safe to run multiple times — drops existing policies before recreating

-- 1. Tables (IF NOT EXISTS is safe)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject      text NOT NULL,
  subject_name text NOT NULL,
  chapter      text,
  score        int  NOT NULL,
  total        int  NOT NULL,
  source       text NOT NULL DEFAULT 'practice',
  completed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.quiz_answers (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  attempt_id    uuid NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  mcq_id        text,
  question_text text,
  subject       text NOT NULL,
  chapter       text,
  correct       boolean NOT NULL
);

-- 2. RLS
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers  ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies first (safe if they don't exist)
DROP POLICY IF EXISTS "Users manage own attempts"      ON public.quiz_attempts;
DROP POLICY IF EXISTS "Users manage own answers"       ON public.quiz_answers;
DROP POLICY IF EXISTS "Service role full access attempts" ON public.quiz_attempts;
DROP POLICY IF EXISTS "Service role full access answers"  ON public.quiz_answers;

-- 4. Recreate policies
CREATE POLICY "Users manage own attempts"
  ON public.quiz_attempts FOR ALL
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own answers"
  ON public.quiz_answers FOR ALL
  USING  (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id = auth.uid()))
  WITH CHECK (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id = auth.uid()));

CREATE POLICY "Service role full access attempts"
  ON public.quiz_attempts FOR ALL
  TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access answers"
  ON public.quiz_answers FOR ALL
  TO service_role USING (true) WITH CHECK (true);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_qa_user    ON public.quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_qa_subject ON public.quiz_attempts(user_id, subject);
CREATE INDEX IF NOT EXISTS idx_qans_att   ON public.quiz_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_qans_chap  ON public.quiz_answers(subject, chapter, correct);
