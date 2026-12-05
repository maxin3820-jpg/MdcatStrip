import { createClient } from "@/lib/supabase/server";
import { PricingAdmin } from "@/components/admin/pricing-admin";

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  const supabase = await createClient();

  const [{ data: plans, error: plansErr }, { data: offers, error: offersErr }] = await Promise.all([
    supabase.from("pricing_plans").select("*").order("price"),
    supabase.from("pricing_offers").select("*").order("starts_at", { ascending: false }),
  ]);

  console.log("plans error:", plansErr?.message);
  console.log("plans count:", plans?.length);

  return (
    <PricingAdmin
      plans={plans ?? []}
      offers={offers ?? []}
    />
  );
}
