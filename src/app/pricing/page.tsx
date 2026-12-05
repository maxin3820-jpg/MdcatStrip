import { NavbarClient } from "@/components/layout/navbar-client";
import { Footer } from "@/components/layout/footer";
import { CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const SUPABASE_URL     = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const dynamic = "force-dynamic";

type Plan = {
  id: string;
  slug: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
};

type Offer = {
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
  { q: "Is the free plan really free forever?",        a: "Yes. No credit card required. You get 5 MCQs per subject and 2 past papers at no cost, forever."           },
  { q: "How do I upgrade to Pro?",                      a: "Create a free account first, then contact us on WhatsApp to activate your Pro plan."                       },
  { q: "Can I cancel my Pro subscription anytime?",     a: "Yes. You can cancel anytime and won't be charged again. Access continues until the end of your billing period." },
  { q: "Is MdcatStrip aligned with the PMC syllabus?", a: "Absolutely. Every question maps to the official PMC MDCAT syllabus across all five subjects."               },
];

async function getHeaders() {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  };
}

export default async function PricingPage() {
  const headers = await getHeaders();
  const now = new Date().toISOString();

  const [plansRes, offersRes] = await Promise.all([
    fetch(
      `${SUPABASE_URL}/rest/v1/pricing_plans?is_active=eq.true&order=price.asc&select=*`,
      { headers, next: { revalidate: 60 } }
    ),
    fetch(
      `${SUPABASE_URL}/rest/v1/pricing_offers?is_active=eq.true&starts_at=lte.${encodeURIComponent(now)}&ends_at=gte.${encodeURIComponent(now)}&select=*`,
      { headers, next: { revalidate: 60 } }
    ),
  ]);

  const activePlans: Plan[]   = plansRes.ok  ? await plansRes.json()  : [];
  const activeOffers: Offer[] = offersRes.ok ? await offersRes.json() : [];
  const topOffer = activeOffers[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50">

        {/* Live offer banner */}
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

          {/* Plan cards */}
          {activePlans.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-10">
              No plans available right now.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {activePlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} offer={topOffer} />
              ))}
            </div>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground sm:mt-8 sm:text-sm">
            All prices in Pakistani Rupees. No hidden charges.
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

function PlanCard({ plan, offer }: { plan: Plan; offer: Offer | null }) {
  const offerApplies = offer && (offer.applies_to === "all" || offer.applies_to === plan.slug);
  const discountedPrice = offerApplies && plan.price > 0
    ? Math.round(plan.price * (1 - offer.discount_pct / 100))
    : null;

  return (
    <div className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7 ${
      plan.is_popular ? "border-2 border-primary shadow-lg" : ""
    }`}>
      {plan.is_popular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1 text-xs font-bold text-white">
          MOST POPULAR
        </div>
      )}

      <p className={`text-xs font-semibold uppercase tracking-wider sm:text-sm ${
        plan.is_popular ? "text-primary" : "text-muted-foreground"
      }`}>
        {plan.name}
      </p>

      <div className="mt-3">
        {discountedPrice !== null ? (
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-extrabold sm:text-4xl">Rs {discountedPrice.toLocaleString()}</p>
            <p className="text-sm font-medium text-muted-foreground line-through">Rs {plan.price.toLocaleString()}</p>
          </div>
        ) : (
          <p className="text-3xl font-extrabold sm:text-4xl">Rs {plan.price.toLocaleString()}</p>
        )}
        <p className={`mt-1 text-xs sm:text-sm ${
          plan.description?.startsWith("Save") ? "font-medium text-green-600" : "text-muted-foreground"
        }`}>
          {discountedPrice !== null
            ? `${offer!.discount_pct}% off — ${offer!.label}`
            : plan.description}
        </p>
      </div>

      <div className="my-5 border-t sm:my-6" />

      <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${plan.is_popular ? "text-primary" : "text-green-500"}`} />
            {f}
          </li>
        ))}
      </ul>

      <Link href="/signup" className="mt-6 sm:mt-8">
        {plan.is_popular ? (
          <Button className="w-full gap-2 text-xs sm:text-sm">
            Start {plan.name} <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="outline" className="w-full text-xs sm:text-sm">
            {plan.price === 0 ? "Get started free" : `Get ${plan.name}`}
          </Button>
        )}
      </Link>
    </div>
  );
}
