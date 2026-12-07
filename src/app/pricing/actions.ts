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
