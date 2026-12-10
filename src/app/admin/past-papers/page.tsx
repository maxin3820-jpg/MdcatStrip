import { createClient } from "@/lib/supabase/server";
import { PaperSetsAdmin } from "@/components/admin/paper-sets-admin";

export const revalidate = 120; // Cache past papers for 2 minutes

export default async function AdminPastPapersPage() {
  const supabase = await createClient();

  const { data: papers } = await supabase
    .from("paper_sets")
    .select("*")
    .order("sort_order")
    .order("year", { ascending: false });

  return <PaperSetsAdmin papers={papers ?? []} />;
}
