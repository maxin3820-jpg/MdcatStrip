"use server";

import { createClient } from "@supabase/supabase-js";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function setUserPremium(userId: string, isPremium: boolean) {
  const { error } = await adminClient()
    .from("profiles")
    .update({ is_premium: isPremium })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}
