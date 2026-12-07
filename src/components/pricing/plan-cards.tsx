"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentModal } from "./payment-modal";
import type { Plan, Offer } from "@/app/pricing/page";

interface Props {
  plans: Plan[];
  offer: Offer | null;
  isLoggedIn: boolean;
}

export function PlanCards({ plans, offer, isLoggedIn }: Props) {
  const [modal, setModal] = useState<{ planName: string; amount: number; durationLabel: string } | null>(null);

  function handleUpgradeClick(plan: Plan, finalPrice: number) {
    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }
    setModal({ planName: plan.name, amount: finalPrice, durationLabel: plan.duration_label });
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const offerApplies = offer && (offer.applies_to === "all" || offer.applies_to === plan.slug);
          const finalPrice = offerApplies && plan.price > 0
            ? Math.round(plan.price * (1 - offer.discount_pct / 100))
            : plan.price;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-7 ${
                plan.is_popular ? "border-2 border-primary shadow-lg" : ""
              }`}
            >
              {plan.is_popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-white sm:text-xs sm:-top-3.5 sm:px-4 sm:py-1">
                  MOST POPULAR
                </div>
              )}

              {/* Plan name */}
              <p className={`text-xs font-semibold uppercase tracking-wider sm:text-sm ${
                plan.is_popular ? "text-primary" : "text-muted-foreground"
              }`}>
                {plan.name}
              </p>

              {/* Duration badge */}
              {plan.duration_label && plan.price > 0 && (
                <div className="mt-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    <Clock className="h-3 w-3" /> {plan.duration_label}
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="mt-3">
                {offerApplies && finalPrice !== plan.price ? (
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-extrabold sm:text-4xl">Rs {finalPrice.toLocaleString()}</p>
                    <p className="text-sm font-medium text-muted-foreground line-through">Rs {plan.price.toLocaleString()}</p>
                  </div>
                ) : (
                  <p className="text-3xl font-extrabold sm:text-4xl">Rs {plan.price.toLocaleString()}</p>
                )}
                <p className={`mt-1 text-xs sm:text-sm ${
                  plan.description?.startsWith("Save") ? "font-medium text-green-600" : "text-muted-foreground"
                }`}>
                  {offerApplies && finalPrice !== plan.price
                    ? `${offer!.discount_pct}% off — ${offer!.label}`
                    : plan.description}
                </p>
              </div>

              <div className="my-5 border-t sm:my-6" />

              {/* Features */}
              <ul className="flex flex-1 flex-col gap-2.5 sm:gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs sm:text-sm">
                    <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${plan.is_popular ? "text-primary" : "text-green-500"}`} />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div className="mt-6 sm:mt-8">
                {plan.price === 0 ? (
                  <Link href="/signup">
                    <Button variant="outline" className="w-full text-xs sm:text-sm">
                      Get started free
                    </Button>
                  </Link>
                ) : (
                  <Button
                    className="w-full gap-2 text-xs sm:text-sm"
                    variant={plan.is_popular ? "default" : "outline"}
                    onClick={() => handleUpgradeClick(plan, finalPrice)}
                  >
                    Start {plan.name} <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <PaymentModal
          planName={modal.planName}
          amount={modal.amount}
          durationLabel={modal.durationLabel}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
