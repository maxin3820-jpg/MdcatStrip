"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addMCQ(formData: FormData) {
  const supabase = await createClient();
  const subject     = formData.get("subject") as string;
  const question    = formData.get("question") as string;
  const optA        = formData.get("optA") as string;
  const optB        = formData.get("optB") as string;
  const optC        = formData.get("optC") as string;
  const optD        = formData.get("optD") as string;
  const correctIndex = Number(formData.get("correctIndex"));
  const explanation  = formData.get("explanation") as string;

  const { error } = await supabase.from("mcqs").insert({
    subject,
    question,
    options: [optA, optB, optC, optD],
    correct_index: correctIndex,
    explanation,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/subjects");
}

export async function deleteMCQ(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("mcqs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/subjects");
}
