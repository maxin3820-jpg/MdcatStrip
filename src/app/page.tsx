import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import {
  ArrowRight,
  BookOpen,
  Target,
  Zap,
  FileText,
  CheckCircle2,
  Lock,
  Star,
  Users,
  Clock,
  BookMarked,
} from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="flex-1">

        {/* ── HERO ─────────────────────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-4xl text-center">

            <div className="mb-5 flex justify-center">
              <Logo size="lg" />
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              Free MDCAT MCQ Practice
            </div>

            <h1 className="mb-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Ace Your{" "}
              <span className="text-primary">MDCAT</span>{" "}
              with Confidence
            </h1>

            <p className="mx-auto mb-8 max-w-xl text-base text-muted-foreground sm:text-lg">
              Practice subject-wise MCQs, solve past papers, and track your
              progress — built for Pakistani medical students.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              {user ? (
                <Link href="/dashboard" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">
                    Go to dashboard <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/signup" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">
                      Start for free <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/login" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto sm:px-8">
                      Log in
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t pt-8 sm:gap-6 sm:pt-10">
              {[
                { value: "5,000+", label: "MCQs" },
                { value: "10+",    label: "Past Papers" },
                { value: "50k+",   label: "Students" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-extrabold text-primary sm:text-3xl">{s.value}</p>
                  <p className="text-xs text-muted-foreground sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRACTICE ─────────────────────────────────────────────────── */}
        <section id="practice" className="px-4 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">

            <div className="mb-10 text-center sm:mb-12">
              <span className="mb-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:text-sm">
                Practice
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Subject-wise MCQ Practice
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:text-base">
                All five MDCAT subjects with PMC-aligned questions and instant explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: "🧬", name: "Biology",          slug: "biology",          count: "1,800+", color: "border-green-200  bg-green-50  hover:border-green-400",  badge: "Most Questions", badgeColor: "bg-green-100  text-green-700"  },
                { icon: "⚗️", name: "Chemistry",        slug: "chemistry",        count: "1,200+", color: "border-blue-200   bg-blue-50   hover:border-blue-400",   badge: "High Weightage", badgeColor: "bg-blue-100   text-blue-700"   },
                { icon: "⚛️", name: "Physics",          slug: "physics",          count: "800+",   color: "border-purple-200 bg-purple-50 hover:border-purple-400", badge: "Numerical Focus",badgeColor: "bg-purple-100 text-purple-700" },
                { icon: "📖", name: "English",          slug: "english",          count: "600+",   color: "border-yellow-200 bg-yellow-50 hover:border-yellow-400", badge: "Vocab & Grammar",badgeColor: "bg-yellow-100 text-yellow-700" },
                { icon: "🧩", name: "Logical Reasoning",slug: "logical-reasoning",count: "500+",   color: "border-red-200    bg-red-50    hover:border-red-400",    badge: "Pattern Based",  badgeColor: "bg-red-100    text-red-700"    },
              ].map((s) => (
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

              {/* Quiz features card */}
              <div className="flex flex-col gap-2.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 sm:gap-3 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 sm:text-sm">
                  Every quiz includes
                </p>
                {[
                  "Instant correct / wrong feedback",
                  "Detailed explanation per question",
                  "Session score summary",
                  "Retry any quiz anytime",
                ].map((f) => (
                  <div key={f} className="flex items-start gap-2 text-xs text-slate-600 sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── PAST PAPERS ──────────────────────────────────────────────── */}
        <section id="past-papers" className="bg-slate-50 px-4 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">

            <div className="mb-10 text-center sm:mb-12">
              <span className="mb-3 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-700 sm:text-sm">
                Past Papers
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Solve Real MDCAT Past Papers
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:text-base">
                Full papers from previous years under timed, exam-like conditions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { year: "MDCAT 2023", questions: 210, time: "210 min", status: "free" },
                { year: "MDCAT 2022", questions: 210, time: "210 min", status: "free" },
                { year: "MDCAT 2021", questions: 210, time: "210 min", status: "pro"  },
                { year: "MDCAT 2020", questions: 200, time: "200 min", status: "pro"  },
                { year: "MDCAT 2019", questions: 200, time: "200 min", status: "pro"  },
                { year: "MDCAT 2018", questions: 200, time: "200 min", status: "pro"  },
              ].map((paper) => (
                <div key={paper.year} className="relative flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md sm:gap-4 sm:p-5">
                  {paper.status === "pro" ? (
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                      <Lock className="h-3 w-3" /> Pro
                    </div>
                  ) : (
                    <div className="absolute right-3 top-3 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                      Free
                    </div>
                  )}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 sm:h-12 sm:w-12">
                    <FileText className="h-5 w-5 text-indigo-600 sm:h-6 sm:w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{paper.year}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:gap-3 sm:text-sm">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" />{paper.questions} Qs
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />{paper.time}
                      </span>
                    </div>
                  </div>
                  {paper.status === "free" ? (
                    <Link href="/dashboard">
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
          </div>
        </section>

        {/* ── ABOUT ────────────────────────────────────────────────────── */}
        <section id="about" className="px-4 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">

              {/* Text */}
              <div>
                <span className="mb-3 inline-block rounded-full bg-green-100 px-4 py-1 text-xs font-semibold text-green-700 sm:text-sm">
                  About MdcatStrip
                </span>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Built by students,{" "}
                  <span className="text-primary">for students</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  MdcatStrip was created to give every Pakistani medical aspirant
                  access to high-quality MDCAT preparation — without expensive
                  coaching centres or cluttered apps.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Our MCQs are carefully mapped to the PMC MDCAT syllabus, with
                  clear explanations so you understand the concept, not just
                  memorise the answer.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4">
                  {[
                    { icon: <BookMarked className="h-4 w-4 text-primary sm:h-5 sm:w-5" />, label: "PMC Syllabus Aligned" },
                    { icon: <Users      className="h-4 w-4 text-primary sm:h-5 sm:w-5" />, label: "50,000+ Students"     },
                    { icon: <Target     className="h-4 w-4 text-primary sm:h-5 sm:w-5" />, label: "Instant Feedback"     },
                    { icon: <Star       className="h-4 w-4 text-primary sm:h-5 sm:w-5" />, label: "Expert-reviewed MCQs" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 rounded-lg border bg-slate-50 p-2.5 sm:gap-3 sm:p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 sm:h-9 sm:w-9">
                        {item.icon}
                      </div>
                      <span className="text-xs font-medium sm:text-sm">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subject grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                  { icon: "🧬", subject: "Biology",   stat: "1,800+ MCQs", color: "bg-green-50  border-green-200"  },
                  { icon: "⚗️", subject: "Chemistry", stat: "1,200+ MCQs", color: "bg-blue-50   border-blue-200"   },
                  { icon: "⚛️", subject: "Physics",   stat: "800+ MCQs",   color: "bg-purple-50 border-purple-200" },
                  { icon: "📖", subject: "English",   stat: "600+ MCQs",   color: "bg-yellow-50 border-yellow-200" },
                ].map((s) => (
                  <div key={s.subject} className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center sm:p-5 ${s.color}`}>
                    <span className="text-2xl sm:text-3xl">{s.icon}</span>
                    <p className="text-xs font-semibold sm:text-sm">{s.subject}</p>
                    <p className="text-xs text-muted-foreground">{s.stat}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── PRICING ──────────────────────────────────────────────────── */}
        <section id="pricing" className="bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-4xl">

            <div className="mb-10 text-center sm:mb-12">
              <span className="mb-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:text-sm">
                Pricing
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Simple, honest pricing
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:text-base">
                Start free. Upgrade when you need more.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

              {/* Free */}
              <div className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Free</p>
                <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 0</p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Forever free</p>
                <div className="my-5 border-t sm:my-6" />
                <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                  {["5 MCQs per subject", "2 past papers (2022–2023)", "Instant answer feedback", "Session score summary"].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-6 sm:mt-8">
                  <Button variant="outline" className="w-full text-xs sm:text-sm">Get started free</Button>
                </Link>
              </div>

              {/* Pro */}
              <div className="relative flex flex-col rounded-2xl border-2 border-primary bg-white p-5 shadow-lg sm:p-7">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1 text-xs font-bold text-white">
                  MOST POPULAR
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">Pro</p>
                <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 999</p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">per month</p>
                <div className="my-5 border-t sm:my-6" />
                <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                  {["Unlimited MCQs — all subjects", "All past papers (2018–2023)", "Timed exam simulation", "Detailed performance analytics", "Weak topic identification", "Priority support"].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-6 sm:mt-8">
                  <Button className="w-full gap-2 text-xs sm:text-sm">
                    Start Pro <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* Annual */}
              <div className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Annual</p>
                <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 7,999</p>
                <p className="mt-1 text-xs font-medium text-green-600 sm:text-sm">Save Rs 3,989 vs monthly</p>
                <div className="my-5 border-t sm:my-6" />
                <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                  {["Everything in Pro", "12 months access", "Downloadable PDF notes", "Chapter-wise tests", "Mock MDCAT exams", "1-on-1 doubt sessions"].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-6 sm:mt-8">
                  <Button variant="outline" className="w-full text-xs sm:text-sm">Get Annual</Button>
                </Link>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground sm:mt-8 sm:text-sm">
              All prices in Pakistani Rupees. No hidden charges.
            </p>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        {!user && (
          <section className="px-4 py-14 sm:py-16">
            <div className="mx-auto w-full max-w-2xl text-center">
              <h2 className="mb-3 text-xl font-bold sm:text-2xl">
                Ready to start your MDCAT prep?
              </h2>
              <p className="mb-6 text-sm text-muted-foreground sm:text-base">
                Join 50,000+ students already using MdcatStrip. It&apos;s free to start.
              </p>
              <Link href="/signup" className="inline-block w-full sm:w-auto">
                <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-10">
                  Create free account <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </section>
        )}
      </main>

      {/* ── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="border-t bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
            <Logo size="sm" />
            <nav className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground sm:gap-6 sm:text-sm">
              <Link href="/practice"    className="transition-colors hover:text-foreground">Practice</Link>
              <Link href="/past-papers" className="transition-colors hover:text-foreground">Past Papers</Link>
              <Link href="/about"       className="transition-colors hover:text-foreground">About</Link>
              <Link href="/pricing"     className="transition-colors hover:text-foreground">Pricing</Link>
            </nav>
            <p className="text-xs text-muted-foreground sm:text-sm">
              © {new Date().getFullYear()} MdcatStrip
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
