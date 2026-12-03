import { NavbarClient } from "@/components/layout/navbar-client";
import Link from "next/link";
import { FileText, BookOpen, Clock, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";

const papers = [
  { year: "MDCAT 2023", questions: 210, time: "210 min", status: "free" },
  { year: "MDCAT 2022", questions: 210, time: "210 min", status: "free" },
  { year: "MDCAT 2021", questions: 210, time: "210 min", status: "pro"  },
  { year: "MDCAT 2020", questions: 200, time: "200 min", status: "pro"  },
  { year: "MDCAT 2019", questions: 200, time: "200 min", status: "pro"  },
  { year: "MDCAT 2018", questions: 200, time: "200 min", status: "pro"  },
];

export default function PastPapersPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 px-4 py-12 sm:py-16 text-center">
          <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-700 sm:text-sm">
            Past Papers
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Solve Real MDCAT Past Papers
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Full papers from previous years under timed, exam-like conditions.
          </p>
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {papers.map((paper) => (
              <div key={paper.year} className="relative flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md sm:gap-4 sm:p-5">
                {paper.status === "pro" ? (
                  <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    <Lock className="h-3 w-3" /> Pro
                  </div>
                ) : (
                  <div className="absolute right-3 top-3 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">Free</div>
                )}
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 sm:h-12 sm:w-12">
                  <FileText className="h-5 w-5 text-indigo-600 sm:h-6 sm:w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{paper.year}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-3 sm:text-sm">
                    <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{paper.questions} Qs</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{paper.time}</span>
                  </div>
                </div>
                {paper.status === "free" ? (
                  <Link href="/login">
                    <Button size="sm" variant="outline" className="w-full gap-1 text-xs sm:text-sm">
                      Start paper <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                ) : (
                  <Link href="/pricing">
                    <Button size="sm" variant="outline" className="w-full gap-1 border-amber-300 text-xs text-amber-600 hover:bg-amber-50 sm:text-sm">
                      <Lock className="h-3.5 w-3.5" /> Unlock with Pro
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-xl border bg-white p-5 shadow-sm sm:p-6">
            <h3 className="font-semibold">About MDCAT Past Papers</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Past papers are one of the most effective tools for MDCAT preparation. They let you experience the real exam format, difficulty level, and time pressure. Free papers (2022–2023) are available to all registered students. Unlock all years with a Pro plan.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t bg-slate-50 px-4 py-6 text-center text-xs text-muted-foreground sm:text-sm">
        © {new Date().getFullYear()} MdcatStrip
      </footer>
    </div>
  );
}
