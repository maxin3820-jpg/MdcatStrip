import Link from "next/link";
import { NavbarClient } from "@/components/layout/navbar-client";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { HeroCTA } from "@/components/home/hero-cta";
import { Footer } from "@/components/layout/footer";
import { PaperSetsSection } from "@/components/past-papers/paper-sets-section";
import { SubjectCards } from "@/components/home/subject-cards";
import { PlanCards } from "@/components/pricing/plan-cards";
import { createClient } from "@/lib/supabase/server";
import type { Plan, Offer } from "@/app/pricing/page";
import {
  ArrowRight, BookOpen, Target, Zap,
  CheckCircle2, Star, Users, BookMarked,
} from "lucide-react";

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export default async function HomePage() {
  // Fetch plans + auth in parallel for the pricing section
  const supabase = await createClient();
  const now = new Date().toISOString();
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };

  const [{ data: { user } }, plansRes, offersRes] = await Promise.all([
    supabase.auth.getUser(),
    fetch(`${SUPABASE_URL}/rest/v1/pricing_plans?is_active=eq.true&order=price.asc&select=*`, { headers, next: { revalidate: 300 } }),
    fetch(`${SUPABASE_URL}/rest/v1/pricing_offers?is_active=eq.true&starts_at=lte.${encodeURIComponent(now)}&ends_at=gte.${encodeURIComponent(now)}&select=*`, { headers, next: { revalidate: 60 } }),
  ]);

  const activePlans: Plan[]   = plansRes.ok  ? await plansRes.json()  : [];
  const activeOffers: Offer[] = offersRes.ok ? await offersRes.json() : [];
  const topOffer = activeOffers[0] ?? null;
  const isLoggedIn = !!user;
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1">

        {/* ── HERO ───────────────────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10 sm:py-20">
          <div className="mx-auto w-full max-w-4xl text-center">
            {/* Hide logo on mobile — navbar already shows it */}
            <div className="mb-4 hidden justify-center sm:flex sm:mb-5"><Logo size="lg" /></div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary sm:mb-4 sm:text-sm">
              <Zap className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              Free MDCAT MCQ Practice
            </div>
            <h1 className="mb-4 text-[2rem] font-extrabold leading-tight tracking-tight text-foreground sm:mb-5 sm:text-4xl md:text-5xl lg:text-6xl">
              Ace Your <span className="text-primary">MDCAT</span><br className="sm:hidden" /> with Confidence
            </h1>
            <p className="mx-auto mb-7 max-w-xl text-sm text-muted-foreground sm:mb-8 sm:text-lg">
              Practice subject-wise MCQs, solve past papers, and track your progress — built for Pakistani medical students.
            </p>
            <HeroCTA />
            {/* Stats — tighter on mobile */}
            <div className="mt-8 grid grid-cols-3 gap-2 border-t pt-7 sm:mt-12 sm:gap-6 sm:pt-10">
              {[
                { value: "5,000+", label: "MCQs"        },
                { value: "10+",    label: "Past Papers"  },
                { value: "50k+",   label: "Students"     },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-xl font-extrabold text-primary sm:text-3xl">{s.value}</p>
                  <p className="text-xs text-muted-foreground sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRACTICE ───────────────────────────────────────────────── */}
        <section id="practice" className="px-4 py-10 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">
            <div className="mb-7 text-center sm:mb-12">
              <span className="mb-2 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:mb-3 sm:text-sm">Practice</span>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-3xl">Subject-wise MCQ Practice</h2>
              <p className="mt-1.5 text-sm text-muted-foreground sm:mt-3 sm:text-base">All five MDCAT subjects with PMC-aligned questions.</p>
            </div>
            {/* Subject cards with live counts */}
            <SubjectCards />
          </div>
        </section>

        {/* ── PAST PAPERS ────────────────────────────────────────────── */}
        <section id="past-papers" className="bg-slate-50 px-4 py-10 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">
            <div className="mb-7 text-center sm:mb-12">
              <span className="mb-2 inline-block rounded-full bg-indigo-100 px-4 py-1 text-xs font-semibold text-indigo-700 sm:mb-3 sm:text-sm">Past Papers</span>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-3xl">Solve Real MDCAT Past Papers</h2>
              <p className="mt-1.5 text-sm text-muted-foreground sm:mt-3 sm:text-base">Full papers under timed, exam-like conditions.</p>
            </div>
            <PaperSetsSection />
          </div>
        </section>

        {/* ── ABOUT ──────────────────────────────────────────────────── */}
        <section id="about" className="px-4 py-10 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
              <div>
                <span className="mb-2 inline-block rounded-full bg-green-100 px-4 py-1 text-xs font-semibold text-green-700 sm:mb-3 sm:text-sm">About MdcatStrip</span>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-3xl">Built by students, <span className="text-primary">for students</span></h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">MdcatStrip was created to give every Pakistani medical aspirant access to high-quality MDCAT preparation — without expensive coaching centres or cluttered apps.</p>
                <p className="mt-2 hidden text-sm leading-relaxed text-muted-foreground sm:mt-3 sm:block sm:text-base">Our MCQs are carefully mapped to the PMC MDCAT syllabus, with clear explanations so you understand the concept, not just memorise the answer.</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-4">
                  {[
                    { icon: <BookMarked className="h-4 w-4 text-primary" />, label: "PMC Aligned"          },
                    { icon: <Users      className="h-4 w-4 text-primary" />, label: "50,000+ Students"     },
                    { icon: <Target     className="h-4 w-4 text-primary" />, label: "Instant Feedback"     },
                    { icon: <Star       className="h-4 w-4 text-primary" />, label: "Expert-reviewed MCQs" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 rounded-lg border bg-slate-50 p-2.5 sm:p-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 sm:h-9 sm:w-9">{item.icon}</div>
                      <span className="text-xs font-medium sm:text-sm">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                  { icon: "🧬", subject: "Biology",   stat: "1,800+ MCQs", color: "bg-green-50  border-green-200"  },
                  { icon: "⚗️", subject: "Chemistry", stat: "1,200+ MCQs", color: "bg-blue-50   border-blue-200"   },
                  { icon: "⚛️", subject: "Physics",   stat: "800+ MCQs",   color: "bg-purple-50 border-purple-200" },
                  { icon: "📖", subject: "English",   stat: "600+ MCQs",   color: "bg-yellow-50 border-yellow-200" },
                ].map((s) => (
                  <div key={s.subject} className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-center sm:gap-2 sm:p-5 ${s.color}`}>
                    <span className="text-2xl sm:text-3xl">{s.icon}</span>
                    <p className="text-xs font-semibold sm:text-sm">{s.subject}</p>
                    <p className="text-xs text-muted-foreground">{s.stat}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── PRICING ────────────────────────────────────────────────── */}
        <section id="pricing" className="bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10 sm:py-20">
          <div className="mx-auto w-full max-w-4xl">
            <div className="mb-7 text-center sm:mb-12">
              <span className="mb-2 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:mb-3 sm:text-sm">Pricing</span>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-3xl">Simple, honest pricing</h2>
              <p className="mt-1.5 text-sm text-muted-foreground sm:mt-3 sm:text-base">Start free. Upgrade when you need more.</p>
            </div>
            {activePlans.length > 0 ? (
              <PlanCards plans={activePlans} offer={topOffer} isLoggedIn={isLoggedIn} />
            ) : (
              /* Fallback static cards if DB has no plans yet */
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Free */}
                <div className="flex flex-col rounded-2xl border bg-white p-4 shadow-sm sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Free</p>
                  <p className="text-2xl font-extrabold sm:mt-3 sm:text-4xl">Rs 0</p>
                  <ul className="mt-3 flex flex-col gap-1.5 sm:mt-4 sm:gap-3">
                    {["5 MCQs per subject","2 past papers","Instant feedback","Score summary"].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs sm:text-sm"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-500" />{f}</li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-5 block"><Button variant="outline" className="w-full text-xs sm:text-sm">Get started free</Button></Link>
                </div>
                {/* Pro */}
                <div className="relative flex flex-col rounded-2xl border-2 border-primary bg-white p-4 shadow-lg sm:p-7">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-white sm:text-xs">MOST POPULAR</div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">Pro</p>
                  <p className="text-2xl font-extrabold sm:mt-3 sm:text-4xl">Rs 999 <span className="text-xs text-muted-foreground font-normal">/mo</span></p>
                  <ul className="mt-3 flex flex-col gap-1.5 sm:mt-4 sm:gap-3">
                    {["Unlimited MCQs","All past papers","Exam simulation","Performance analytics","Weak topic ID","Priority support"].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs sm:text-sm"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />{f}</li>
                    ))}
                  </ul>
                  <Link href="/pricing" className="mt-5 block"><Button className="w-full gap-2 text-xs sm:text-sm">Start Pro <ArrowRight className="h-4 w-4" /></Button></Link>
                </div>
                {/* Annual */}
                <div className="flex flex-col rounded-2xl border bg-white p-4 shadow-sm sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Annual</p>
                  <p className="text-2xl font-extrabold sm:mt-3 sm:text-4xl">Rs 7,999</p>
                  <p className="text-xs font-medium text-green-600">Save Rs 3,989</p>
                  <ul className="mt-3 flex flex-col gap-1.5 sm:mt-4 sm:gap-3">
                    {["Everything in Pro","12 months access","PDF notes","Chapter-wise tests","Mock exams","1-on-1 doubt sessions"].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs sm:text-sm"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-500" />{f}</li>
                    ))}
                  </ul>
                  <Link href="/pricing" className="mt-5 block"><Button variant="outline" className="w-full text-xs sm:text-sm">Get Annual</Button></Link>
                </div>
              </div>
            )}
            <p className="mt-5 text-center text-xs text-muted-foreground sm:mt-8 sm:text-sm">All prices in Pakistani Rupees. No hidden charges.</p>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────────────── */}
        <section className="px-4 py-14 sm:py-16">
          <div className="mx-auto w-full max-w-2xl text-center">
            <h2 className="mb-3 text-xl font-bold sm:text-2xl">Ready to start your MDCAT prep?</h2>
            <p className="mb-6 text-sm text-muted-foreground sm:text-base">
              Join students already using MdcatStrip. It&apos;s free to start.
            </p>
            <Link href="/signup" className="inline-block w-full sm:w-auto">
              <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-10">
                Create free account <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
