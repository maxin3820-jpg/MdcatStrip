import { NavbarClient } from "@/components/layout/navbar-client";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export const dynamic = "force-static";

const subjects = [
  { icon: "🧬", name: "Biology",           slug: "biology",          count: "1,800+", color: "border-green-200  bg-green-50  hover:border-green-400",  badge: "Most Questions", badgeColor: "bg-green-100  text-green-700"  },
  { icon: "⚗️", name: "Chemistry",         slug: "chemistry",        count: "1,200+", color: "border-blue-200   bg-blue-50   hover:border-blue-400",   badge: "High Weightage", badgeColor: "bg-blue-100   text-blue-700"   },
  { icon: "⚛️", name: "Physics",           slug: "physics",          count: "800+",   color: "border-purple-200 bg-purple-50 hover:border-purple-400", badge: "Numerical Focus",badgeColor: "bg-purple-100 text-purple-700" },
  { icon: "📖", name: "English",           slug: "english",          count: "600+",   color: "border-yellow-200 bg-yellow-50 hover:border-yellow-400", badge: "Vocab & Grammar",badgeColor: "bg-yellow-100 text-yellow-700" },
  { icon: "🧩", name: "Logical Reasoning", slug: "logical-reasoning",count: "500+",   color: "border-red-200    bg-red-50    hover:border-red-400",    badge: "Pattern Based",  badgeColor: "bg-red-100    text-red-700"    },
];

export default function PracticeLandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-12 sm:py-16 text-center">
          <span className="mb-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:text-sm">
            Practice
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Subject-wise MCQ Practice
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            All five MDCAT subjects covered with PMC-aligned questions and instant explanations.
          </p>
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((s) => (
              <Link href={`/practice/${s.slug}`} key={s.slug}>
                <div className={`group flex flex-col gap-3 rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-md sm:gap-4 sm:p-5 ${s.color}`}>
                  <div className="flex items-start justify-between">
                    <span className="text-3xl sm:text-4xl">{s.icon}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.badgeColor}`}>{s.badge}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{s.name}</h3>
                    <p className="text-xs text-muted-foreground sm:text-sm">{s.count} questions</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:text-sm">
                    Start practice <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}

            <div className="flex flex-col gap-2.5 rounded-xl border-2 border-dashed border-slate-200 bg-white p-4 sm:gap-3 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 sm:text-sm">Every quiz includes</p>
              {["Instant correct / wrong feedback","Detailed explanation per question","Session score summary","Retry any quiz anytime"].map((f) => (
                <div key={f} className="flex items-start gap-2 text-xs text-slate-600 sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />{f}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 rounded-xl border bg-white p-6 text-center shadow-sm">
            <p className="font-semibold">Ready to start practicing?</p>
            <p className="mt-1 text-sm text-muted-foreground">Create a free account to access all MCQs.</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Link href="/signup">
                <button className="w-full rounded-md bg-primary px-6 py-2 text-sm font-medium text-white hover:bg-primary/90 sm:w-auto">
                  Sign up free
                </button>
              </Link>
              <Link href="/login">
                <button className="w-full rounded-md border px-6 py-2 text-sm font-medium hover:bg-slate-50 sm:w-auto">
                  Log in
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t bg-slate-50 px-4 py-6 text-center text-xs text-muted-foreground sm:text-sm">
        © {new Date().getFullYear()} MdcatStrip
      </footer>
    </div>
  );
}
