import { createClient } from "@/lib/supabase/server";
import { PricingAdmin } from "@/components/admin/pricing-admin";

export const revalidate = 120; // Cache pricing plans for 2 minutes

export default async function AdminPricingPage() {
  const supabase = await createClient();

  const [{ data: plans }, { data: offers }] = await Promise.all([
    supabase.from("pricing_plans").select("*").order("price"),
    supabase.from("pricing_offers").select("*").order("starts_at", { ascending: false }),
  ]);

  return (
    <PricingAdmin
      plans={plans ?? []}
      offers={offers ?? []}
    />
  );
}
