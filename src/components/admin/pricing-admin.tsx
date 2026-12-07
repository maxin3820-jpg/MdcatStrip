"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus, Pencil, Trash2, Tag, Package,
  CheckCircle2, XCircle, Loader2, Star, Clock,
} from "lucide-react";
import {
  upsertPlan, deletePlan, togglePlan,
  upsertOffer, deleteOffer, toggleOffer,
} from "@/app/admin/pricing/actions";

/* ── Duration options ──────────────────────────────────────────── */
const DURATIONS = [
  { days: 1,   label: "1 Day"     },
  { days: 3,   label: "3 Days"    },
  { days: 5,   label: "5 Days"    },
  { days: 7,   label: "1 Week"    },
  { days: 10,  label: "10 Days"   },
  { days: 14,  label: "2 Weeks"   },
  { days: 15,  label: "15 Days"   },
  { days: 21,  label: "3 Weeks"   },
  { days: 30,  label: "1 Month"   },
  { days: 45,  label: "45 Days"   },
  { days: 60,  label: "2 Months"  },
  { days: 75,  label: "75 Days"   },
  { days: 90,  label: "3 Months"  },
  { days: 120, label: "4 Months"  },
  { days: 150, label: "5 Months"  },
  { days: 180, label: "6 Months"  },
  { days: 210, label: "7 Months"  },
  { days: 240, label: "8 Months"  },
  { days: 270, label: "9 Months"  },
  { days: 300, label: "10 Months" },
  { days: 330, label: "11 Months" },
  { days: 365, label: "1 Year"    },
  { days: 548, label: "18 Months" },
  { days: 730, label: "2 Years"   },
];

/* ── Types ─────────────────────────────────────────────────────── */
type Plan = {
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

/* ══════════════════════════════════════════════════════════════ */
export function PricingAdmin({ plans, offers }: { plans: Plan[]; offers: Offer[] }) {
  const [tab, setTab] = useState<"plans" | "offers">("plans");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex gap-1 rounded-xl border bg-white p-1 w-fit shadow-sm">
        {(["plans", "offers"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors capitalize ${
              tab === t ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-slate-100"
            }`}>
            {t === "plans" ? <Package className="h-4 w-4" /> : <Tag className="h-4 w-4" />}
            {t}
          </button>
        ))}
      </div>
      {tab === "plans"  && <PlansPanel  plans={plans}  />}
      {tab === "offers" && <OffersPanel offers={offers} />}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PLANS
══════════════════════════════════════════════════════════════ */
function PlansPanel({ plans }: { plans: Plan[] }) {
  const [editing, setEditing] = useState<Plan | null>(null);
  const [adding,  setAdding]  = useState(false);
  const [pending, startTransition] = useTransition();

  const closeForm = () => { setEditing(null); setAdding(false); };

  function handleToggle(plan: Plan) {
    startTransition(async () => { await togglePlan(plan.id, plan.is_active); });
  }
  function handleDelete(plan: Plan) {
    if (!confirm(`Delete plan "${plan.name}"?`)) return;
    startTransition(async () => { await deletePlan(plan.id); });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Pricing Plans</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{plans.length} plan{plans.length !== 1 ? "s" : ""}</p>
        </div>
        <Button size="sm" className="gap-2" onClick={() => { setEditing(null); setAdding(true); }}>
          <Plus className="h-4 w-4" /> Add Plan
        </Button>
      </div>

      {plans.length === 0 && !adding && (
        <div className="rounded-xl border border-dashed bg-white p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-300 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No plans yet</p>
          <p className="text-xs text-muted-foreground mt-1">Click "Add Plan" to create your first pricing plan.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <div key={plan.id} className={`relative rounded-xl border bg-white p-5 shadow-sm ${!plan.is_active ? "opacity-60" : ""}`}>
            {plan.is_popular && (
              <span className="absolute -top-2.5 left-4 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-white">
                <Star className="h-3 w-3" /> Popular
              </span>
            )}
            <div className="min-w-0">
              <p className="font-bold text-foreground">{plan.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{plan.slug}</p>
              <p className="mt-2 text-2xl font-extrabold text-primary">
                Rs {plan.price.toLocaleString()}
                <span className="text-sm font-normal text-muted-foreground">/{plan.period}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{plan.description}</p>

              {/* Duration badge */}
              {plan.duration_label && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  <Clock className="h-3 w-3" /> {plan.duration_label}
                </span>
              )}

              {plan.features?.length > 0 && (
                <ul className="mt-2 space-y-0.5">
                  {plan.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-green-500" /> {f}
                    </li>
                  ))}
                  {plan.features.length > 3 && (
                    <li className="text-xs text-muted-foreground">+{plan.features.length - 3} more</li>
                  )}
                </ul>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t pt-3">
              <span className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                plan.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
              }`}>
                {plan.is_active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {plan.is_active ? "Active" : "Inactive"}
              </span>
              <div className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs"
                  onClick={() => { setEditing(plan); setAdding(false); }}>
                  <Pencil className="h-3 w-3" /> Edit
                </Button>
                <Button size="sm" variant="outline" className="h-7 px-2 text-xs"
                  disabled={pending} onClick={() => handleToggle(plan)}>
                  {plan.is_active ? "Deactivate" : "Activate"}
                </Button>
                <Button size="sm" variant="outline"
                  className="h-7 px-2 text-xs text-red-600 hover:bg-red-50 hover:border-red-300"
                  disabled={pending} onClick={() => handleDelete(plan)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(adding || editing) && (
        <PlanForm initial={editing ?? undefined} onClose={closeForm} />
      )}
    </div>
  );
}

/* ── Plan form ─────────────────────────────────────────────────── */
function PlanForm({ initial, onClose }: { initial?: Plan; onClose: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedDays,  setSelectedDays]  = useState(initial?.duration_days  ?? 30);
  const [selectedLabel, setSelectedLabel] = useState(initial?.duration_label ?? "1 Month");

  function handleDurationClick(days: number, label: string) {
    setSelectedDays(days);
    setSelectedLabel(label);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    if (initial) formData.set("id", initial.id);

    // Inject selected duration into formData
    formData.set("duration_days",  String(selectedDays));
    formData.set("duration_label", selectedLabel);

    // Unchecked checkboxes send nothing — default to false
    if (!formData.has("is_popular")) formData.set("is_popular", "false");
    if (!formData.has("is_active"))  formData.set("is_active",  "false");

    startTransition(async () => {
      try {
        await upsertPlan(formData);
        onClose();
      } catch (err: any) {
        setError(err.message);
      }
    });
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-5 font-semibold text-foreground">
        {initial ? `Edit — ${initial.name}` : "New Plan"}
      </h3>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Name + Slug */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Plan name <span className="text-red-500">*</span></Label>
            <Input id="name" name="name" placeholder="e.g. Pro" defaultValue={initial?.name} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug <span className="text-red-500">*</span></Label>
            <Input id="slug" name="slug" placeholder="e.g. pro" defaultValue={initial?.slug} required />
          </div>
        </div>

        {/* Price + Billing period */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="price">Price (Rs) <span className="text-red-500">*</span></Label>
            <Input id="price" name="price" type="number" min="0" placeholder="999" defaultValue={initial?.price} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="period">Billing label <span className="text-xs text-muted-foreground">(shown after price)</span></Label>
            <select name="period" id="period" defaultValue={initial?.period ?? "month"}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <option value="month">/ month</option>
              <option value="2 months">/ 2 months</option>
              <option value="3 months">/ 3 months</option>
              <option value="4 months">/ 4 months</option>
              <option value="6 months">/ 6 months</option>
              <option value="8 months">/ 8 months</option>
              <option value="9 months">/ 9 months</option>
              <option value="year">/ year</option>
              <option value="2 years">/ 2 years</option>
              <option value="once">one-time</option>
              <option value="lifetime">lifetime</option>
            </select>
            <p className="text-xs text-muted-foreground">Shows as "Rs 999/<strong>{initial?.period ?? "month"}</strong>" on the pricing card</p>
          </div>
        </div>

        {/* Duration picker */}
        <div className="space-y-2.5">
          <div>
            <Label>Subscription Duration <span className="text-red-500">*</span></Label>
            <p className="mt-0.5 text-xs text-muted-foreground">Select how long access lasts after purchase</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {DURATIONS.map((d) => (
              <button
                key={d.days}
                type="button"
                onClick={() => handleDurationClick(d.days, d.label)}
                className={`flex flex-col items-center rounded-xl border-2 px-2 py-2.5 text-center transition-all ${
                  selectedDays === d.days
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-white text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                <Clock className={`h-3.5 w-3.5 mb-1 ${selectedDays === d.days ? "text-primary" : "text-slate-400"}`} />
                <span className="text-[11px] font-semibold leading-tight">{d.label}</span>
                <span className="text-[9px] text-muted-foreground">{d.days}d</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Selected: <span className="font-semibold text-foreground">{selectedLabel}</span> ({selectedDays} days)
          </p>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Input id="description" name="description" placeholder="e.g. Forever free" defaultValue={initial?.description} />
        </div>

        {/* Features */}
        <div className="space-y-1.5">
          <Label htmlFor="features">
            Features <span className="text-xs text-muted-foreground">(one per line)</span>
          </Label>
          <textarea id="features" name="features" rows={5}
            placeholder={"Unlimited MCQs\nPast papers access\nAnalytics dashboard"}
            defaultValue={initial?.features?.join("\n")}
            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
          />
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input type="checkbox" name="is_popular" value="true"
              defaultChecked={initial?.is_popular ?? false}
              className="h-4 w-4 rounded accent-primary" />
            Mark as popular
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input type="checkbox" name="is_active" value="true"
              defaultChecked={initial?.is_active ?? true}
              className="h-4 w-4 rounded accent-primary" />
            Active (visible on site)
          </label>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t pt-2 sm:flex-row sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending} className="w-full sm:w-auto">Cancel</Button>
          <Button type="submit" disabled={pending} className="w-full gap-2 sm:w-auto sm:min-w-[110px]">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? "Save changes" : "Create plan"}
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   OFFERS
══════════════════════════════════════════════════════════════ */
function OffersPanel({ offers }: { offers: Offer[] }) {
  const [editing, setEditing] = useState<Offer | null>(null);
  const [adding,  setAdding]  = useState(false);
  const [pending, startTransition] = useTransition();

  const closeForm = () => { setEditing(null); setAdding(false); };

  function handleToggle(offer: Offer) {
    startTransition(async () => { await toggleOffer(offer.id, offer.is_active); });
  }
  function handleDelete(offer: Offer) {
    if (!confirm(`Delete offer "${offer.label}"?`)) return;
    startTransition(async () => { await deleteOffer(offer.id); });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Offers & Promotions</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{offers.length} offer{offers.length !== 1 ? "s" : ""}</p>
        </div>
        <Button size="sm" className="gap-2" onClick={() => { setEditing(null); setAdding(true); }}>
          <Plus className="h-4 w-4" /> Add Offer
        </Button>
      </div>

      {offers.length === 0 && !adding && (
        <div className="rounded-xl border border-dashed bg-white p-10 text-center">
          <Tag className="mx-auto h-8 w-8 text-slate-300 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No offers yet</p>
          <p className="text-xs text-muted-foreground mt-1">Create occasion-based offers like Independence Day discounts.</p>
        </div>
      )}

      <div className="space-y-3">
        {offers.map((offer) => {
          const expired  = offer.ends_at   && new Date(offer.ends_at)   < new Date();
          const upcoming = offer.starts_at && new Date(offer.starts_at) > new Date();
          const live = offer.is_active && !expired && !upcoming;

          return (
            <div key={offer.id} className={`rounded-xl border bg-white p-5 shadow-sm ${!offer.is_active || expired ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-foreground">{offer.label}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      expired  ? "bg-slate-100 text-slate-500" :
                      upcoming ? "bg-blue-100 text-blue-700"   :
                      live     ? "bg-green-100 text-green-700" :
                                 "bg-slate-100 text-slate-500"
                    }`}>
                      {expired ? "Expired" : upcoming ? "Upcoming" : live ? "Live" : "Inactive"}
                    </span>
                    {offer.discount_pct > 0 && (
                      <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold text-orange-700">
                        {offer.discount_pct}% OFF
                      </span>
                    )}
                  </div>
                  {offer.banner_text && (
                    <p className="mt-1.5 text-sm text-muted-foreground italic">"{offer.banner_text}"</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {offer.coupon_code && (
                      <span className="font-mono font-bold text-foreground bg-slate-100 px-2 py-0.5 rounded">
                        {offer.coupon_code}
                      </span>
                    )}
                    <span>Applies to: <strong>{offer.applies_to}</strong></span>
                    {offer.starts_at && <span>From: {new Date(offer.starts_at).toLocaleDateString()}</span>}
                    {offer.ends_at   && <span>Until: {new Date(offer.ends_at).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" className="h-7 gap-1 px-2 text-xs"
                    onClick={() => { setEditing(offer); setAdding(false); }}>
                    <Pencil className="h-3 w-3" /> Edit
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 px-2 text-xs"
                    disabled={pending} onClick={() => handleToggle(offer)}>
                    {offer.is_active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button size="sm" variant="outline"
                    className="h-7 px-2 text-xs text-red-600 hover:bg-red-50 hover:border-red-300"
                    disabled={pending} onClick={() => handleDelete(offer)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(adding || editing) && (
        <OfferForm initial={editing ?? undefined} onClose={closeForm} />
      )}
    </div>
  );
}

/* ── Offer form ────────────────────────────────────────────────── */
function OfferForm({ initial, onClose }: { initial?: Offer; onClose: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const toDateInput = (iso: string) => iso ? iso.slice(0, 10) : "";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    if (initial) formData.set("id", initial.id);
    if (!formData.has("is_active")) formData.set("is_active", "false");

    startTransition(async () => {
      try {
        await upsertOffer(formData);
        onClose();
      } catch (err: any) {
        setError(err.message);
      }
    });
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-5 font-semibold text-foreground">
        {initial ? `Edit — ${initial.label}` : "New Offer"}
      </h3>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="label">Offer name <span className="text-red-500">*</span></Label>
            <Input id="label" name="label" placeholder="e.g. Independence Day Sale" defaultValue={initial?.label} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="discount_pct">Discount % <span className="text-red-500">*</span></Label>
            <Input id="discount_pct" name="discount_pct" type="number" min="1" max="100"
              placeholder="20" defaultValue={initial?.discount_pct} required />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="coupon_code">Coupon code <span className="text-xs text-muted-foreground">(optional)</span></Label>
            <Input id="coupon_code" name="coupon_code" placeholder="e.g. AZADI25"
              defaultValue={initial?.coupon_code ?? ""} className="font-mono uppercase" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="applies_to">Applies to</Label>
            <select name="applies_to" id="applies_to" defaultValue={initial?.applies_to ?? "all"}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <option value="all">All plans</option>
              <option value="pro">Pro only</option>
              <option value="annual">Annual only</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="banner_text">Banner message</Label>
          <Input id="banner_text" name="banner_text"
            placeholder="e.g. 🎉 Independence Day — 25% off all plans!"
            defaultValue={initial?.banner_text} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="starts_at">Start date <span className="text-red-500">*</span></Label>
            <Input id="starts_at" name="starts_at" type="date"
              defaultValue={toDateInput(initial?.starts_at ?? "")} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ends_at">End date <span className="text-red-500">*</span></Label>
            <Input id="ends_at" name="ends_at" type="date"
              defaultValue={toDateInput(initial?.ends_at ?? "")} required />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input type="checkbox" name="is_active" value="true"
            defaultChecked={initial?.is_active ?? true}
            className="h-4 w-4 rounded accent-primary" />
          Active (enable this offer)
        </label>

        <div className="flex flex-col-reverse gap-2 border-t pt-2 sm:flex-row sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending} className="w-full sm:w-auto">Cancel</Button>
          <Button type="submit" disabled={pending} className="w-full gap-2 sm:w-auto sm:min-w-[110px]">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {initial ? "Save changes" : "Create offer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
