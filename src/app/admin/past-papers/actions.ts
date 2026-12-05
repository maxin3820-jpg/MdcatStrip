"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function upsertPaperSet(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get("id") as string | null;

  const payload = {
    title:          formData.get("title")          as string,
    province:       (formData.get("province") as string) || null,
    year:           Number(formData.get("year")),
    question_count: Number(formData.get("question_count")),
    duration_min:   Number(formData.get("duration_min")),
    access:         formData.get("access")         as string,
    slug:           formData.get("slug")           as string,
    sort_order:     Number(formData.get("sort_order") || 0),
    is_active:      formData.get("is_active") === "true",
  };

  const { error } = id
    ? await supabase.from("paper_sets").update(payload).eq("id", id)
    : await supabase.from("paper_sets").insert(payload);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/past-papers");
  revalidatePath("/past-papers");
  revalidatePath("/");
}

export async function deletePaperSet(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("paper_sets").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/past-papers");
  revalidatePath("/past-papers");
  revalidatePath("/");
}

export async function togglePaperSet(id: string, current: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("paper_sets").update({ is_active: !current }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/past-papers");
  revalidatePath("/past-papers");
  revalidatePath("/");
}
