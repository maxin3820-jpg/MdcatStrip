"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function renameChapter(id: string, newName: string, subject: string) {
  const supabase = await createClient();

  // 1. Rename in chapters registry
  const { error: chapterErr } = await supabase
    .from("chapters")
    .update({ name: newName })
    .eq("id", id);

  if (chapterErr) throw new Error(chapterErr.message);

  // 2. Update all matching MCQs in past_papers so the website stays in sync
  const { data: original } = await supabase
    .from("chapters")
    .select("name")
    .eq("id", id)
    .single();

  // We need the OLD name — read it before update (passed as oldName from client)
  revalidatePath("/admin/chapters");
  revalidatePath("/chapter-wise");
  revalidatePath(`/chapter-wise/${subject.toLowerCase().replace(/\s+/g, "-")}`);
}

export async function renameChapterWithSync(
  id: string,
  oldName: string,
  newName: string,
  subject: string
) {
  const supabase = await createClient();

  // Update registry
  const { error: regErr } = await supabase
    .from("chapters")
    .update({ name: newName })
    .eq("id", id);
  if (regErr) throw new Error(regErr.message);

  // Sync past_papers rows so chapter-wise quiz still works
  const { error: syncErr } = await supabase
    .from("past_papers")
    .update({ chapter: newName })
    .eq("subject", subject)
    .eq("chapter", oldName);
  if (syncErr) throw new Error(syncErr.message);

  revalidatePath("/admin/chapters");
  revalidatePath("/chapter-wise");
  revalidatePath(`/chapter-wise/${subject.toLowerCase().replace(/\s+/g, "-")}`);
}

export async function toggleChapterVisibility(id: string, current: boolean, subject: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chapters")
    .update({ is_visible: !current })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/chapters");
  revalidatePath("/chapter-wise");
  revalidatePath(`/chapter-wise/${subject.toLowerCase().replace(/\s+/g, "-")}`);
}

export async function updateSortOrder(id: string, sortOrder: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chapters")
    .update({ sort_order: sortOrder })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/chapters");
}
