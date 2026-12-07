"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2, XCircle, Pencil, Eye, EyeOff,
  Loader2, BookOpen, ChevronDown, ChevronRight,
} from "lucide-react";
import { renameChapterWithSync, toggleChapterVisibility, updateSortOrder } from "@/app/admin/chapters/actions";

type Chapter = {
  id: string;
  subject: string;
  name: string;
  is_visible: boolean;
  sort_order: number;
};

const SUBJECT_META: Record<string, { icon: string; color: string; bg: string }> = {
  "Biology":           { icon: "🧬", color: "text-green-700",  bg: "bg-green-50"  },
  "Chemistry":         { icon: "⚗️", color: "text-blue-700",   bg: "bg-blue-50"   },
  "Physics":           { icon: "⚛️", color: "text-purple-700", bg: "bg-purple-50" },
  "English":           { icon: "📖", color: "text-yellow-700", bg: "bg-yellow-50" },
  "Logical Reasoning": { icon: "🧩", color: "text-red-700",    bg: "bg-red-50"    },
};

export function ChaptersAdmin({
  chapters,
  mcqCounts,
}: {
  chapters: Chapter[];
  mcqCounts: Record<string, number>;
}) {
  // Group by subject
  const grouped: Record<string, Chapter[]> = {};
  chapters.forEach((c) => {
    if (!grouped[c.subject]) grouped[c.subject] = [];
    grouped[c.subject].push(c);
  });

  const subjects = Object.keys(grouped).sort();
  const totalVisible = chapters.filter((c) => c.is_visible).length;
  const totalHidden  = chapters.filter((c) => !c.is_visible).length;

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total Chapters", value: chapters.length,  color: "text-indigo-600" },
          { label: "Visible",        value: totalVisible,      color: "text-green-600"  },
          { label: "Hidden",         value: totalHidden,       color: "text-slate-500"  },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-white p-3 text-center shadow-sm sm:p-5">
            <p className={`text-2xl font-extrabold sm:text-3xl ${s.color}`}>{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Changes apply instantly to <strong>/chapter-wise</strong> on the website.
        Renaming a chapter also updates all MCQs in the database.
      </p>

      {/* Subject groups */}
      {subjects.map((subject) => (
        <SubjectGroup
          key={subject}
          subject={subject}
          chapters={grouped[subject]}
          mcqCounts={mcqCounts}
        />
      ))}
    </div>
  );
}

function SubjectGroup({
  subject,
  chapters,
  mcqCounts,
}: {
  subject: string;
  chapters: Chapter[];
  mcqCounts: Record<string, number>;
}) {
  const meta = SUBJECT_META[subject] ?? { icon: "📚", color: "text-slate-700", bg: "bg-slate-50" };
  const [open, setOpen] = useState(true);
  const visible = chapters.filter((c) => c.is_visible).length;
  const totalMCQs = chapters.reduce((sum, c) => sum + (mcqCounts[`${subject}|${c.name}`] ?? 0), 0);

  return (
    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
      {/* Subject header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 border-b bg-slate-50 px-5 py-3 text-left hover:bg-slate-100 transition-colors"
      >
        <span className="text-xl">{meta.icon}</span>
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-foreground">{subject}</span>
          <span className="ml-2 hidden text-xs text-muted-foreground sm:inline">
            {chapters.length} chapters · {visible} visible · {totalMCQs} MCQs
          </span>
          <span className="ml-2 text-xs text-muted-foreground sm:hidden">
            {chapters.length} ch · {visible} visible
          </span>
        </div>
        {open
          ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        }
      </button>

      {/* Chapter rows */}
      {open && (
        <div className="divide-y">
          {chapters.map((chapter) => (
            <ChapterRow
              key={chapter.id}
              chapter={chapter}
              mcqCount={mcqCounts[`${subject}|${chapter.name}`] ?? 0}
              meta={meta}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ChapterRow({
  chapter,
  mcqCount,
  meta,
}: {
  chapter: Chapter;
  mcqCount: number;
  meta: { icon: string; color: string; bg: string };
}) {
  const [editing, setEditing]     = useState(false);
  const [newName, setNewName]     = useState(chapter.name);
  const [pending, startTransition] = useTransition();
  const [error,   setError]       = useState<string | null>(null);

  function handleRename() {
    if (!newName.trim() || newName === chapter.name) { setEditing(false); return; }
    setError(null);
    startTransition(async () => {
      try {
        await renameChapterWithSync(chapter.id, chapter.name, newName.trim(), chapter.subject);
        setEditing(false);
      } catch (err: any) {
        setError(err.message);
      }
    });
  }

  function handleToggle() {
    startTransition(async () => {
      await toggleChapterVisibility(chapter.id, chapter.is_visible, chapter.subject);
    });
  }

  return (
    <div className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${!chapter.is_visible ? "opacity-50 bg-slate-50" : ""}`}>

      {/* Chapter icon */}
      <div className={`hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.bg}`}>
        <BookOpen className={`h-4 w-4 ${meta.color}`} />
      </div>

      {/* Name / edit field */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="flex items-center gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") { setEditing(false); setNewName(chapter.name); } }}
              className="h-8 text-sm"
              autoFocus
            />
            <Button size="sm" className="h-8 px-3 text-xs shrink-0" onClick={handleRename} disabled={pending}>
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save"}
            </Button>
            <Button size="sm" variant="outline" className="h-8 px-3 text-xs shrink-0"
              onClick={() => { setEditing(false); setNewName(chapter.name); }} disabled={pending}>
              Cancel
            </Button>
          </div>
        ) : (
          <p className="text-sm font-medium text-foreground truncate">{chapter.name}</p>
        )}
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>

      {/* MCQ count */}
      <span className="shrink-0 text-xs text-muted-foreground hidden sm:block w-16 text-right">
        {mcqCount} MCQ{mcqCount !== 1 ? "s" : ""}
      </span>

      {/* Status badge */}
      <span className={`hidden sm:inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        chapter.is_visible ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
      }`}>
        {chapter.is_visible ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
        {chapter.is_visible ? "Visible" : "Hidden"}
      </span>

      {/* Actions */}
      {!editing && (
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            size="sm" variant="outline"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => { setEditing(true); setNewName(chapter.name); }}
            disabled={pending}
          >
            <Pencil className="h-3 w-3" />
            <span className="hidden sm:inline">Rename</span>
          </Button>
          <Button
            size="sm" variant="outline"
            className={`h-7 gap-1 px-2 text-xs ${chapter.is_visible ? "text-slate-600" : "text-green-600"}`}
            onClick={handleToggle}
            disabled={pending}
          >
            {pending
              ? <Loader2 className="h-3 w-3 animate-spin" />
              : chapter.is_visible
                ? <><EyeOff className="h-3 w-3" /><span className="hidden sm:inline">Hide</span></>
                : <><Eye className="h-3 w-3" /><span className="hidden sm:inline">Show</span></>
            }
          </Button>
        </div>
      )}
    </div>
  );
}
