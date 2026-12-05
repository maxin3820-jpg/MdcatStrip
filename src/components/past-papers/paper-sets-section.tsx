"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { PaperSetCard, type PaperSet } from "./paper-set-card";

export function PaperSetsSection() {
  const [list, setList] = useState<PaperSet[]>([]);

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
      .then(({ data }) => setList(data ?? []));
  }, []);

  if (list.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((paper) => (
        <PaperSetCard key={paper.id} paper={paper} />
      ))}
    </div>
  );
}
