"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/* ── Plans ──────────────────────────────────────────────────────── */

export async function upsertPlan(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string | null;
  const payload = {
    slug:           formData.get("slug")          as string,
    name:           formData.get("name")          as string,
    price:          Number(formData.get("price")),
    period:         formData.get("period")        as string,
    duration_days:  Number(formData.get("duration_days")),
    duration_label: formData.get("duration_label") as string,
    description:    formData.get("description")   as string,
    features:       (formData.get("features") as string).split("\n").map(f => f.trim()).filter(Boolean),
    is_popular:     formData.get("is_popular") === "true",
    is_active:      formData.get("is_active")  === "true",
  };

  const { error } = id
    ? await supabase.from("pricing_plans").update(payload).eq("id", id)
    : await supabase.from("pricing_plans").insert(payload);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}

export async function deletePlan(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("pricing_plans").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}

export async function togglePlan(id: string, current: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("pricing_plans").update({ is_active: !current }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}

/* ── Offers ─────────────────────────────────────────────────────── */

export async function upsertOffer(formData: FormData) {
  const supabase = await createClient();
  const id    = formData.get("id") as string | null;
  const payload = {
    label:          formData.get("label")          as string,
    discount_pct:   Number(formData.get("discount_pct")),
    coupon_code:    (formData.get("coupon_code") as string).toUpperCase().trim() || null,
    banner_text:    formData.get("banner_text")    as string,
    starts_at:      formData.get("starts_at")      as string,
    ends_at:        formData.get("ends_at")        as string,
    is_active:      formData.get("is_active") === "true",
    applies_to:     formData.get("applies_to")     as string,
  };

  const { error } = id
    ? await supabase.from("pricing_offers").update(payload).eq("id", id)
    : await supabase.from("pricing_offers").insert(payload);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}

export async function deleteOffer(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("pricing_offers").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}

export async function toggleOffer(id: string, current: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("pricing_offers").update({ is_active: !current }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
}
