"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus, Pencil, Trash2, FileText,
  BookOpen, Clock, CheckCircle2, XCircle, Loader2, Lock,
} from "lucide-react";
import { upsertPaperSet, deletePaperSet, togglePaperSet } from "@/app/admin/past-papers/actions";
import type { PaperSet } from "@/components/past-papers/paper-set-card";

export function PaperSetsAdmin({ papers }: { papers: PaperSet[] }) {
  const [editing, setEditing] = useState<PaperSet | null>(null);
  const [adding,  setAdding]  = useState(false);
  const [pending, startTransition] = useTransition();

  const closeForm = () => { setEditing(null); setAdding(false); };

  function handleToggle(p: PaperSet) {
    startTransition(async () => { await togglePaperSet(p.id, p.is_active); });
  }
  function handleDelete(p: PaperSet) {
    if (!confirm(`Delete "${p.title}"? This only removes the card — the MCQs in past_papers table are unaffected.`)) return;
    startTransition(async () => { await deletePaperSet(p.id); });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Past Paper Sets</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {papers.length} paper{papers.length !== 1 ? "s" : ""} · Changes apply instantly to homepage and /past-papers
          </p>
        </div>
        <Button size="sm" className="gap-2" onClick={() => { setEditing(null); setAdding(true); }}>
          <Plus className="h-4 w-4" /> Add Paper
        </Button>
      </div>

      {/* Empty state */}
      {papers.length === 0 && !adding && (
        <div className="rounded-xl border border-dashed bg-white p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-slate-300 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No paper sets yet</p>
          <p className="text-xs text-muted-foreground mt-1">Click "Add Paper" to create a card.</p>
        </div>
      )}

      {/* Desktop table */}
      {papers.length > 0 && (
        <div className="hidden sm:block rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Year</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Questions</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Access</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Slug</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {papers.map((p) => (
                  <tr key={p.id} className={`hover:bg-slate-50 transition-colors ${!p.is_active ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                          <FileText className="h-4 w-4 text-indigo-500" />
                        </div>
                        <span className="font-medium text-foreground">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.year}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{p.question_count}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.duration_min} min</span>
                    </td>
                    <td className="px-4 py-3">
                      {p.access === "free" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                          <CheckCircle2 className="h-3 w-3" /> Free
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          <Lock className="h-3 w-3" /> Pro
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs text-muted-foreground bg-slate-100 px-1.5 py-0.5 rounded">
                        /past-papers/{p.slug}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
                      }`}>
                        {p.is_active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {p.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs"
                          onClick={() => { setEditing(p); setAdding(false); }}>
                          <Pencil className="h-3 w-3" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs"
                          disabled={pending} onClick={() => handleToggle(p)}>
                          {p.is_active ? "Hide" : "Show"}
                        </Button>
                        <Button size="sm" variant="outline"
                          className="h-7 px-2 text-xs text-red-600 hover:bg-red-50 hover:border-red-300"
                          disabled={pending} onClick={() => handleDelete(p)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mobile cards */}
      {papers.length > 0 && (
        <div className="sm:hidden space-y-3">
          {papers.map((p) => (
            <div key={p.id} className={`rounded-xl border bg-white p-4 shadow-sm space-y-3 ${!p.is_active ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                  <FileText className="h-5 w-5 text-indigo-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.year} · {p.province}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    p.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                  {p.access === "free" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">Free</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Pro</span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Questions</p>
                  <p className="font-medium mt-0.5">{p.question_count}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Duration</p>
                  <p className="font-medium mt-0.5">{p.duration_min} min</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 h-8 gap-1 text-xs"
                  onClick={() => { setEditing(p); setAdding(false); }}>
                  <Pencil className="h-3 w-3" /> Edit
                </Button>
                <Button size="sm" variant="outline" className="flex-1 h-8 text-xs"
                  disabled={pending} onClick={() => handleToggle(p)}>
                  {p.is_active ? "Hide" : "Show"}
                </Button>
                <Button size="sm" variant="outline"
                  className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:border-red-300"
                  disabled={pending} onClick={() => handleDelete(p)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit form */}
      {(adding || editing) && (
        <PaperSetForm initial={editing ?? undefined} onClose={closeForm} />
      )}
    </div>
  );
}

function PaperSetForm({ initial, onClose }: { initial?: PaperSet; onClose: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error,   setError]        = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    if (initial) formData.set("id", initial.id);
    if (!formData.has("is_active")) formData.set("is_active", "false");

    startTransition(async () => {
      try {
        await upsertPaperSet(formData);
        onClose();
      } catch (err: any) {
        setError(err.message);
      }
    });
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-5 font-semibold text-foreground">
        {initial ? `Edit — ${initial.title}` : "New Paper Set"}
      </h3>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Title + Province */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
            <Input id="title" name="title" placeholder="e.g. MDCAT Sindh 2025"
              defaultValue={initial?.title} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="province">Province</Label>
            <Input id="province" name="province" placeholder="e.g. Sindh"
              defaultValue={initial?.province ?? ""} />
          </div>
        </div>

        {/* Year + Slug */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="year">Year <span className="text-red-500">*</span></Label>
            <Input id="year" name="year" type="number" placeholder="2025"
              defaultValue={initial?.year} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">
              Slug <span className="text-red-500">*</span>
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (URL: /past-papers/<strong>slug</strong>)
              </span>
            </Label>
            <Input id="slug" name="slug" placeholder="e.g. sindh-2025"
              defaultValue={initial?.slug} required />
          </div>
        </div>

        {/* Questions + Duration */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="question_count">Number of questions <span className="text-red-500">*</span></Label>
            <Input id="question_count" name="question_count" type="number" min="1"
              placeholder="163" defaultValue={initial?.question_count} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="duration_min">Duration (minutes) <span className="text-red-500">*</span></Label>
            <Input id="duration_min" name="duration_min" type="number" min="1"
              placeholder="163" defaultValue={initial?.duration_min} required />
          </div>
        </div>

        {/* Access + Sort order */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="access">Access</Label>
            <select name="access" id="access" defaultValue={initial?.access ?? "free"}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <option value="free">Free — anyone can access</option>
              <option value="pro">Pro — paid users only</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sort_order">Sort order <span className="text-xs font-normal text-muted-foreground">(lower = first)</span></Label>
            <Input id="sort_order" name="sort_order" type="number" min="0"
              placeholder="0" defaultValue={initial?.sort_order ?? 0} />
          </div>
        </div>

        {/* Active toggle */}
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input type="checkbox" name="is_active" value="true"
            defaultChecked={initial?.is_active ?? true}
            className="h-4 w-4 rounded accent-primary" />
          Active (show on website)
        </label>

        <div className="flex flex-col-reverse gap-2 border-t pt-2 sm:flex-row sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending} className="w-full sm:w-auto">Cancel</Button>
          <Button type="submit" disabled={pending} className="w-full gap-2 sm:w-auto sm:min-w-[110px]">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? "Save changes" : "Create paper"}
          </Button>
        </div>
      </form>
    </div>
  );
}
