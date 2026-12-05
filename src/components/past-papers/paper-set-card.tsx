import Link from "next/link";
import { FileText, BookOpen, Clock, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export type PaperSet = {
  id: string;
  title: string;
  province: string | null;
  year: number;
  question_count: number;
  duration_min: number;
  access: "free" | "pro";
  slug: string;
  is_active: boolean;
  sort_order: number;
};

export function PaperSetCard({ paper }: { paper: PaperSet }) {
  return (
    <div className="relative flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md sm:gap-4 sm:p-5">

      {/* Access badge */}
      {paper.access === "pro" ? (
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
          <Lock className="h-3 w-3" /> Pro
        </div>
      ) : (
        <div className="absolute right-3 top-3 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
          Free
        </div>
      )}

      {/* Icon */}
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 sm:h-12 sm:w-12">
        <FileText className="h-5 w-5 text-indigo-600 sm:h-6 sm:w-6" />
      </div>

      {/* Meta */}
      <div>
        <h3 className="pr-14 font-bold text-foreground leading-tight">{paper.title}</h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-3">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {paper.question_count} Qs
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {paper.duration_min} min
          </span>
        </div>
      </div>

      {/* CTA */}
      {paper.access === "free" ? (
        <Link href={`/past-papers/${paper.slug}`}>
          <Button size="sm" variant="outline" className="w-full gap-1 text-xs sm:text-sm">
            Start paper <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      ) : (
        <Link href="/pricing">
          <Button size="sm" variant="outline"
            className="w-full gap-1 border-amber-300 text-xs text-amber-600 hover:bg-amber-50 sm:text-sm">
            <Lock className="h-3.5 w-3.5" /> Unlock with Pro
          </Button>
        </Link>
      )}
    </div>
  );
}
