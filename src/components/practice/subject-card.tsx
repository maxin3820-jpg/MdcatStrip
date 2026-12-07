import Link from "next/link";
import { cn } from "@/lib/utils";
import { mcqData, Subject } from "@/lib/mcq-data";
import { ArrowRight } from "lucide-react";

interface SubjectCardProps {
  slug: Subject;
  name: string;
  icon: string;
  color: string;
}

export function SubjectCard({ slug, name, icon, color }: SubjectCardProps) {
  const questionCount = mcqData[slug].length;

  return (
    <Link href={`/practice/${slug}`}>
      <div className={cn(
        "group flex flex-col gap-3 rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-md sm:p-5",
        color
      )}>
        <div className="flex items-start justify-between">
          <span className="text-3xl sm:text-4xl">{icon}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:h-5 sm:w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-sm text-foreground sm:text-base">{name}</h3>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {questionCount} practice questions
          </p>
        </div>
      </div>
    </Link>
  );
}
