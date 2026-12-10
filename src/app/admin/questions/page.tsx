import { createClient } from "@supabase/supabase-js";
import { QuestionsManager } from "@/components/admin/questions-manager";
import type { MCQRow } from "@/components/admin/questions-manager";

export const revalidate = 60; // Cache admin questions for 1 minute

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

const SELECT = "mcq_id, question, option_a, option_b, option_c, option_d, correct_answer, subject, chapter, topic, difficulty, status";

export default async function AdminQuestionsPage() {
  const sb = adminClient();

  // Limit to 1000 most recent questions for performance (admin can filter/search for more)
  const [{ data: practice }, { data: pastPapers }] = await Promise.all([
    sb.from("mcqs").select(SELECT).order("mcq_id", { ascending: false }).limit(1000),
    sb.from("past_papers").select(SELECT).order("mcq_id", { ascending: false }).limit(1000),
  ]);

  const practiceRows   = (practice   ?? []) as MCQRow[];
  const pastPaperRows  = (pastPapers ?? []) as MCQRow[];

  const totalActive   = [...practiceRows, ...pastPaperRows].filter(r => r.status === "Active").length;
  const totalHidden   = [...practiceRows, ...pastPaperRows].filter(r => r.status !== "Active").length;

  return (
    <div className="mx-auto max-w-6xl space-y-5">

      {/* Header stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
        {[
          { label: "Practice MCQs",  value: practiceRows.length,  color: "text-purple-600", bg: "bg-purple-50"  },
          { label: "Past Paper MCQs", value: pastPaperRows.length, color: "text-indigo-600", bg: "bg-indigo-50"  },
          { label: "Active Total",   value: totalActive,           color: "text-green-600",  bg: "bg-green-50"   },
          { label: "Hidden Total",   value: totalHidden,           color: "text-red-600",    bg: "bg-red-50"     },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-white p-5 shadow-sm">
            <div className={`mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg ${s.bg}`}>
              <span className={`text-xs font-bold ${s.color}`}>{s.value > 999 ? "1k+" : s.value}</span>
            </div>
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Manager */}
      <QuestionsManager
        initialPractice={practiceRows}
        initialPastPapers={pastPaperRows}
      />
    </div>
  );
}
