import { NavbarClient } from "@/components/layout/navbar-client";
import { CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12 sm:py-16 text-center">
          <span className="mb-3 inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold text-blue-700 sm:text-sm">
            Pricing
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Simple, honest pricing
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Start free. Upgrade when you need more. No hidden charges.
          </p>
        </div>

        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

            <div className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Free</p>
              <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 0</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Forever free</p>
              <div className="my-5 border-t sm:my-6" />
              <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                {["5 MCQs per subject","2 past papers (2022–2023)","Instant answer feedback","Session score summary"].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-6 sm:mt-8">
                <Button variant="outline" className="w-full text-xs sm:text-sm">Get started free</Button>
              </Link>
            </div>

            <div className="relative flex flex-col rounded-2xl border-2 border-primary bg-white p-5 shadow-lg sm:p-7">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1 text-xs font-bold text-white">
                MOST POPULAR
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">Pro</p>
              <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 999</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">per month</p>
              <div className="my-5 border-t sm:my-6" />
              <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                {["Unlimited MCQs — all subjects","All past papers (2018–2023)","Timed exam simulation","Detailed performance analytics","Weak topic identification","Priority support"].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-6 sm:mt-8">
                <Button className="w-full gap-2 text-xs sm:text-sm">Start Pro <ArrowRight className="h-4 w-4" /></Button>
              </Link>
            </div>

            <div className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm">Annual</p>
              <p className="mt-3 text-3xl font-extrabold sm:text-4xl">Rs 7,999</p>
              <p className="mt-1 text-xs font-medium text-green-600 sm:text-sm">Save Rs 3,989 vs monthly</p>
              <div className="my-5 border-t sm:my-6" />
              <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                {["Everything in Pro","12 months access","Downloadable PDF notes","Chapter-wise tests","Mock MDCAT exams","1-on-1 doubt sessions"].map((f) => (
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

          <div className="mt-10 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl mb-6">Frequently Asked Questions</h2>
            <div className="space-y-5">
              {[
                { q: "Is the free plan really free forever?",        a: "Yes. No credit card required. You get 5 MCQs per subject and 2 past papers at no cost, forever."                                              },
                { q: "How do I upgrade to Pro?",                      a: "Create a free account first, then contact us on WhatsApp to activate your Pro plan."                                                          },
                { q: "Can I cancel my Pro subscription anytime?",     a: "Yes. You can cancel anytime and won't be charged again. Access continues until the end of your billing period."                               },
                { q: "Is MdcatStrip aligned with the PMC syllabus?", a: "Absolutely. Every question maps to the official PMC MDCAT syllabus across all five subjects."                                                 },
              ].map((item) => (
                <div key={item.q} className="border-b pb-5 last:border-0 last:pb-0">
                  <p className="font-semibold text-sm sm:text-base">{item.q}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">{item.a}</p>
                </div>
              ))}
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
