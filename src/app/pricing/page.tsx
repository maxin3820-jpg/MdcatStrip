import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import { CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PlanCards } from "@/components/pricing/plan-cards";

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const dynamic = "force-dynamic";

export type Plan = {
  id: string;
  slug: string;
  name: string;
  price: number;
  period: string;
  duration_days: number;
  duration_label: string;
  description: string;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
};

export type Offer = {
  id: string;
  label: string;
  discount_pct: number;
  coupon_code: string | null;
  banner_text: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  applies_to: string;
};

const FAQ = [
  { q: "Is the free plan really free forever?",         a: "Yes. No credit card required. You get access to 2 chapters per subject and 1 past paper at no cost, forever."    },
  { q: "How do I upgrade to Pro?",                      a: "Click the Start Pro button, send payment via JazzCash, and submit your transaction ID. We activate within 24 hours." },
  { q: "Can I cancel my Pro subscription anytime?",     a: "Yes. You can cancel anytime and won't be charged again. Access continues until the end of your billing period."    },
  { q: "Is MdcatStrip aligned with the PMC syllabus?",  a: "Absolutely. Every question maps to the official PMC MDCAT syllabus across all five subjects."                     },
];

export default async function PricingPage() {
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };
  const now = new Date().toISOString();

  const [plansRes, offersRes] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/pricing_plans?is_active=eq.true&order=price.asc&select=*`, { headers }),
    fetch(`${SUPABASE_URL}/rest/v1/pricing_offers?is_active=eq.true&starts_at=lte.${encodeURIComponent(now)}&ends_at=gte.${encodeURIComponent(now)}&select=*`, { headers }),
  ]);

  const activePlans: Plan[]   = plansRes.ok  ? await plansRes.json()  : [];
  const activeOffers: Offer[] = offersRes.ok ? await offersRes.json() : [];
  const topOffer = activeOffers[0] ?? null;

  // Check if user is logged in
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isLoggedIn = !!user;

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">

        {/* Offer banner */}
        {topOffer && (
          <div className="bg-primary px-4 py-2.5 text-center text-sm font-medium text-white">
            {topOffer.banner_text || `🎉 ${topOffer.label} — ${topOffer.discount_pct}% off!`}
            {topOffer.coupon_code && (
              <span className="ml-2 rounded bg-white/20 px-2 py-0.5 font-mono text-xs font-bold">
                {topOffer.coupon_code}
              </span>
            )}
          </div>
        )}

        {/* Hero */}
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12 text-center sm:py-16">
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

          {activePlans.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No plans available right now.</p>
          ) : (
            <PlanCards plans={activePlans} offer={topOffer} isLoggedIn={isLoggedIn} />
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground sm:mt-8 sm:text-sm">
            All prices in Pakistani Rupees · Activation within 24 hours after payment verification.
          </p>

          {/* FAQ */}
          <div className="mt-10 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold sm:text-2xl">Frequently Asked Questions</h2>
            <div className="space-y-5">
              {FAQ.map((item) => (
                <div key={item.q} className="border-b pb-5 last:border-0 last:pb-0">
                  <p className="text-sm font-semibold sm:text-base">{item.q}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
