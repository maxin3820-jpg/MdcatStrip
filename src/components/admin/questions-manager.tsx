"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2, Search, BookOpen, FileText } from "lucide-react";
import { toggleMCQStatus, deleteMCQ } from "@/app/admin/questions/actions";
import { cn } from "@/lib/utils";

export type MCQRow = {
  mcq_id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  subject: string | null;
  chapter: string | null;
  topic: string | null;
  difficulty: string | null;
  status: string | null;
};

const SUBJECTS = ["All", "Biology", "Chemistry", "Physics", "English", "Logical Reasoning"];

const SUBJECT_COLORS: Record<string, string> = {
  All:                 "bg-slate-100 text-slate-700 border-slate-200",
  Biology:             "bg-green-100 text-green-700 border-green-200",
  Chemistry:           "bg-blue-100 text-blue-700 border-blue-200",
  Physics:             "bg-purple-100 text-purple-700 border-purple-200",
  English:             "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Logical Reasoning": "bg-red-100 text-red-700 border-red-200",
};

const LETTER_MAP: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };

function getOptionText(row: MCQRow, letter: string): string {
  const idx = LETTER_MAP[letter?.toUpperCase()];
  const opts = [row.option_a, row.option_b, row.option_c, row.option_d];
  return opts[idx] ?? "";
}

interface Props {
  initialPractice: MCQRow[];
  initialPastPapers: MCQRow[];
}

export function QuestionsManager({ initialPractice, initialPastPapers }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tab, setTab]       = useState<"mcqs" | "past_papers">("mcqs");
  const [subject, setSubject] = useState("All");
  const [search, setSearch]   = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const source = tab === "mcqs" ? initialPractice : initialPastPapers;

  const filtered = useMemo(() => {
    return source.filter((r) => {
      const matchSubject = subject === "All" || r.subject === subject;
      const matchSearch  = search === "" ||
        r.question.toLowerCase().includes(search.toLowerCase()) ||
        (r.chapter ?? "").toLowerCase().includes(search.toLowerCase());
      return matchSubject && matchSearch;
    });
  }, [source, subject, search]);

  const activeCount   = filtered.filter(r => r.status === "Active").length;
  const inactiveCount = filtered.filter(r => r.status !== "Active").length;

  async function handleToggle(row: MCQRow) {
    setLoadingId(row.mcq_id);
    startTransition(async () => {
      try {
        await toggleMCQStatus(row.mcq_id, tab, row.status ?? "Active");
        router.refresh();
      } catch (e) {
        alert("Failed to update: " + (e as Error).message);
      } finally {
        setLoadingId(null);
      }
    });
  }

  async function handleDelete(row: MCQRow) {
    if (!window.confirm(`Delete this MCQ permanently?\n\n"${row.question.slice(0, 100)}"`)) return;
    setLoadingId(row.mcq_id);
    startTransition(async () => {
      try {
        await deleteMCQ(row.mcq_id, tab);
        router.refresh();
      } catch (e) {
        alert("Failed to delete: " + (e as Error).message);
      } finally {
        setLoadingId(null);
      }
    });
  }

  const ActionButtons = ({ row }: { row: MCQRow }) => {
    const isLoading = loadingId === row.mcq_id;
    const isActive  = row.status === "Active";
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={() => handleToggle(row)}
          disabled={isLoading || isPending}
          title={isActive ? "Hide from site" : "Show on site"}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
            isActive ? "text-green-600 hover:bg-green-50" : "text-slate-400 hover:bg-slate-100",
            (isLoading || isPending) && "opacity-50 cursor-not-allowed"
          )}
        >
          {isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
        <button
          onClick={() => handleDelete(row)}
          disabled={isLoading || isPending}
          title="Delete permanently"
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600",
            (isLoading || isPending) && "opacity-50 cursor-not-allowed"
          )}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-4">

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => { setTab("mcqs"); setSubject("All"); setSearch(""); }}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors sm:px-4",
            tab === "mcqs"
              ? "border-primary bg-primary/10 text-primary"
              : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
          )}
        >
          <BookOpen className="h-4 w-4" />
          Practice MCQs
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {initialPractice.length}
          </span>
        </button>
        <button
          onClick={() => { setTab("past_papers"); setSubject("All"); setSearch(""); }}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors sm:px-4",
            tab === "past_papers"
              ? "border-primary bg-primary/10 text-primary"
              : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
          )}
        >
          <FileText className="h-4 w-4" />
          Past Papers
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {initialPastPapers.length}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-white p-3 shadow-sm space-y-3 sm:p-4">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3",
                SUBJECT_COLORS[s],
                subject === s ? "ring-2 ring-offset-1 ring-primary/40" : ""
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search questions or chapters…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "Showing", value: filtered.length, color: "text-foreground" },
          { label: "Active",  value: activeCount,     color: "text-green-600"  },
          { label: "Hidden",  value: inactiveCount,   color: "text-red-600"    },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-white p-3 shadow-sm text-center sm:p-4">
            <p className={`text-xl font-extrabold sm:text-2xl ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="border-b px-5 py-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">
            {tab === "mcqs" ? "Practice MCQs" : "Past Paper MCQs"}
            {subject !== "All" && <span className="ml-2 font-normal text-muted-foreground">— {subject}</span>}
          </p>
          <p className="text-xs text-muted-foreground">{filtered.length} questions</p>
        </div>
        {filtered.length === 0 ? (
          <div className="px-5 py-16 text-center text-sm text-muted-foreground">No questions found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  {["#","Question","Subject","Chapter","Answer","Status","Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((row, i) => {
                  const isActive = row.status === "Active";
                  const answer   = `${row.correct_answer}. ${getOptionText(row, row.correct_answer)}`;
                  return (
                    <tr key={row.mcq_id} className={cn("transition-colors hover:bg-slate-50", !isActive && "opacity-60")}>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{i + 1}</td>
                      <td className="px-4 py-3 max-w-xs">
                        <p className="truncate text-sm text-foreground" title={row.question}>{row.question}</p>
                        {row.topic && <p className="mt-0.5 truncate text-xs text-muted-foreground">{row.topic}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", SUBJECT_COLORS[row.subject ?? "All"])}>
                          {row.subject ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px]">
                        <span className="line-clamp-2">{row.chapter ?? "—"}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-foreground max-w-[140px]">
                        <span className="truncate block" title={answer}>{answer}</span>
                      </td>
                      <td className="px-4 py-3">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />Hidden
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3"><ActionButtons row={row} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile card list */}
      <div className="sm:hidden space-y-2">
        <div className="rounded-xl border bg-white px-4 py-3 shadow-sm flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">
            {tab === "mcqs" ? "Practice MCQs" : "Past Papers"}
          </p>
          <p className="text-xs text-muted-foreground">{filtered.length} questions</p>
        </div>
        {filtered.length === 0 ? (
          <div className="rounded-xl border bg-white px-4 py-12 text-center text-sm text-muted-foreground shadow-sm">
            No questions found.
          </div>
        ) : (
          filtered.map((row, i) => {
            const isActive = row.status === "Active";
            const answer   = `${row.correct_answer}. ${getOptionText(row, row.correct_answer)}`;
            return (
              <div
                key={row.mcq_id}
                className={cn(
                  "rounded-xl border bg-white px-4 py-3 shadow-sm space-y-2",
                  !isActive && "opacity-60"
                )}
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground leading-snug flex-1">
                    <span className="text-xs text-muted-foreground mr-1">#{i + 1}</span>
                    {row.question}
                  </p>
                  <ActionButtons row={row} />
                </div>

                {/* Meta pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {row.subject && (
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", SUBJECT_COLORS[row.subject])}>
                      {row.subject}
                    </span>
                  )}
                  {row.chapter && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                      {row.chapter}
                    </span>
                  )}
                  {isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />Hidden
                    </span>
                  )}
                </div>

                {/* Answer */}
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Answer: </span>{answer}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
