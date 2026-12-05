import { createClient } from "@/lib/supabase/server";
import { PaperSetsAdmin } from "@/components/admin/paper-sets-admin";

export const dynamic = "force-dynamic";

export default async function AdminPastPapersPage() {
  const supabase = await createClient();

  const { data: papers } = await supabase
    .from("paper_sets")
    .select("*")
    .order("sort_order")
    .order("year", { ascending: false });

  return <PaperSetsAdmin papers={papers ?? []} />;
}
