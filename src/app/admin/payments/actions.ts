"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

// ✅ Validation schemas
const uuidSchema = z.string().uuid("Invalid ID format");

function sb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function approvePayment(requestId: string, userId: string) {
  try {
    uuidSchema.parse(requestId);
    uuidSchema.parse(userId);
  } catch (err) {
    throw new Error("Invalid payment request or user ID");
  }

  const client = sb();
  
  // Mark request approved
  const { error: e1 } = await client
    .from("payment_requests")
    .update({ status: "approved" })
    .eq("id", requestId);
  if (e1) throw new Error(e1.message);

  // Grant premium
  const { error: e2 } = await client
    .from("profiles")
    .update({ is_premium: true })
    .eq("id", userId);
  if (e2) throw new Error(e2.message);
}

export async function rejectPayment(requestId: string) {
  try {
    uuidSchema.parse(requestId);
  } catch (err) {
    throw new Error("Invalid payment request ID");
  }

  const { error } = await sb()
    .from("payment_requests")
    .update({ status: "rejected" })
    .eq("id", requestId);
  if (error) throw new Error(error.message);
}
