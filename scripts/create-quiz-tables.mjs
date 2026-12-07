/**
 * Creates quiz_attempts and quiz_answers tables in Supabase
 * using the management API (requires service role key)
 * Run: node scripts/create-quiz-tables.mjs
 */

const SUPABASE_URL = "https://afgcakqixnvtixbzrsuu.supabase.co";
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Extract project ref from URL
const PROJECT_REF = SUPABASE_URL.replace("https://", "").split(".")[0];

async function runSQL(sql) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: sql }),
    }
  );
  const text = await res.text();
  return { status: res.status, body: text.slice(0, 400) };
}

console.log("Creating quiz_attempts table...");
let r = await runSQL(`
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
  )
`);
console.log("quiz_attempts:", r.status, r.body);

console.log("Creating quiz_answers table...");
r = await runSQL(`
  CREATE TABLE IF NOT EXISTS public.quiz_answers (
    id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    attempt_id    uuid NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
    mcq_id        text,
    question_text text,
    subject       text NOT NULL,
    chapter       text,
    correct       boolean NOT NULL
  )
`);
console.log("quiz_answers:", r.status, r.body);

console.log("Enabling RLS...");
await runSQL(`ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY`);
await runSQL(`ALTER TABLE public.quiz_answers  ENABLE ROW LEVEL SECURITY`);

console.log("Creating RLS policies...");
await runSQL(`
  DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='Users manage own attempts' AND tablename='quiz_attempts') THEN
      CREATE POLICY "Users manage own attempts" ON public.quiz_attempts
        FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);
    END IF;
  END $$
`);
await runSQL(`
  DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname='Users manage own answers' AND tablename='quiz_answers') THEN
      CREATE POLICY "Users manage own answers" ON public.quiz_answers
        FOR ALL
        USING  (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id=auth.uid()))
        WITH CHECK (attempt_id IN (SELECT id FROM public.quiz_attempts WHERE user_id=auth.uid()));
    END IF;
  END $$
`);

console.log("Creating indexes...");
await runSQL(`CREATE INDEX IF NOT EXISTS idx_qa_user    ON public.quiz_attempts(user_id)`);
await runSQL(`CREATE INDEX IF NOT EXISTS idx_qa_subject ON public.quiz_attempts(user_id, subject)`);
await runSQL(`CREATE INDEX IF NOT EXISTS idx_qans_att   ON public.quiz_answers(attempt_id)`);
await runSQL(`CREATE INDEX IF NOT EXISTS idx_qans_chap  ON public.quiz_answers(subject, chapter, correct)`);

console.log("\nDone! Verifying tables exist...");
r = await runSQL(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('quiz_attempts','quiz_answers')`);
console.log("Tables found:", r.body);
