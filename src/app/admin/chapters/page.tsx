import { createClient } from "@/lib/supabase/server";
import { ChaptersAdmin } from "@/components/admin/chapters-admin";

export const revalidate = 60; // Cache admin chapters for 1 minute

type ChapterRow = {
  id: string;
  subject: string;
  name: string;
  is_visible: boolean;
  sort_order: number;
};

type MCQCountRow = {
  subject: string;
  chapter: string;
};

export default async function AdminChaptersPage() {
  const supabase = await createClient();

  const [{ data: chapters }, { data: mcqRows }] = await Promise.all([
    supabase
      .from("chapters")
      .select("id, subject, name, is_visible, sort_order")
      .order("subject")
      .order("sort_order"),
    supabase
      .from("past_papers")
      .select("subject, chapter"),
  ]);

  // Build MCQ counts: { "Biology|Enzymes": 5 }
  const mcqCounts: Record<string, number> = {};
  mcqRows?.forEach(({ subject, chapter }) => {
    if (!chapter) return;
    const key = `${subject}|${chapter}`;
    mcqCounts[key] = (mcqCounts[key] ?? 0) + 1;
  });

  return (
    <ChaptersAdmin
      chapters={chapters ?? []}
      mcqCounts={mcqCounts}
    />
  );
}
