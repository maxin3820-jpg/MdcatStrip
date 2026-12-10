"use server";

import { createClient } from "@/lib/supabase/server";
import { createClient as adminClient } from "@supabase/supabase-js";

export async function submitPaymentRequest(data: {
  planName: string;
  amount: number;
  durationLabel: string;
  transactionId: string;
  note: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "You must be logged in." };

  // ✅ RATE LIMITING: Check if user has pending request in last 24 hours
  const { data: existingPending } = await supabase
    .from("payment_requests")
    .select("id, created_at")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .gte("created_at", new Date(Date.now() - 86400000).toISOString())
    .maybeSingle();

  if (existingPending) {
    return { 
      error: "You already have a pending payment request. Please wait for admin approval or contact support." 
    };
  }

  // ✅ SPAM PREVENTION: Check total requests in last 24 hours
  const { count } = await supabase
    .from("payment_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", new Date(Date.now() - 86400000).toISOString());

  if (count && count >= 3) {
    return { 
      error: "Too many payment requests. Please contact support at mdcatstrip@gmail.com." 
    };
  }

  // ✅ INPUT VALIDATION: Transaction ID
  if (!data.transactionId || data.transactionId.trim().length < 5) {
    return { error: "Please enter a valid transaction ID (minimum 5 characters)." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const sb = adminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { error } = await sb.from("payment_requests").insert({
    user_id:        user.id,
    user_email:     user.email,
    full_name:      profile?.full_name ?? null,
    plan_name:      `${data.planName} (${data.durationLabel})`,
    amount:         data.amount,
    transaction_id: data.transactionId.trim(),
    note:           data.note.trim() || null,
    status:         "pending",
  });

  if (error) return { error: error.message };
  return { success: true };
}
