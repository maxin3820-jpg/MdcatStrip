/**
 * Shared pricing data fetcher.
 * Always fetches fresh from DB — no cache — so admin panel changes
 * reflect immediately on every page that shows pricing.
 */

import type { Plan, Offer } from "@/app/pricing/page";

const SUPABASE_URL      = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function fetchActivePlans(): Promise<Plan[]> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/pricing_plans?is_active=eq.true&order=price.asc&select=*`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        cache: "no-store", // always fresh — admin changes apply instantly
      }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function fetchActiveOffer(): Promise<Offer | null> {
  try {
    const now = new Date().toISOString();
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/pricing_offers?is_active=eq.true&starts_at=lte.${encodeURIComponent(now)}&ends_at=gte.${encodeURIComponent(now)}&select=*&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const offers: Offer[] = await res.json();
    return offers[0] ?? null;
  } catch {
    return null;
  }
}
