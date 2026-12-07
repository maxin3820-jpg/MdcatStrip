"use server";

import { createClient } from "@supabase/supabase-js";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function toggleMCQStatus(
  mcqId: string,
  table: "mcqs" | "past_papers",
  currentStatus: string
) {
  const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
  const { error } = await adminClient()
    .from(table)
    .update({ status: newStatus })
    .eq("mcq_id", mcqId);
  if (error) throw new Error(error.message);
}

export async function deleteMCQ(
  mcqId: string,
  table: "mcqs" | "past_papers"
) {
  const { error } = await adminClient()
    .from(table)
    .delete()
    .eq("mcq_id", mcqId);
  if (error) throw new Error(error.message);
}
