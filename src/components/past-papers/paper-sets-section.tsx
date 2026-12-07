"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { PaperSetCard, type PaperSet } from "./paper-set-card";

function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm animate-pulse sm:gap-4 sm:p-5">
      <div className="h-3 w-16 rounded bg-slate-200" />
      <div className="h-10 w-10 rounded-xl bg-slate-200" />
      <div className="space-y-2">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-3 w-24 rounded bg-slate-200" />
      </div>
      <div className="h-8 w-full rounded bg-slate-200" />
    </div>
  );
}

export function PaperSetsSection() {
  const [list, setList]       = useState<PaperSet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    supabase
      .from("paper_sets")
      .select("*")
      .eq("is_active", true)
      .order("sort_order")
      .order("year", { ascending: false })
      .then(({ data }) => {
        setList(data ?? []);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (list.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((paper) => (
        <PaperSetCard key={paper.id} paper={paper} />
      ))}
    </div>
  );
}
