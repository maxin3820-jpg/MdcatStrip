import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { SubscriptionsManager } from "@/components/admin/subscriptions-manager";

export const revalidate = 120; // Cache subscriptions for 2 minutes

function adminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  whatsapp: string | null;
  university: string | null;
  created_at: string;
  is_premium: boolean;
};

export default async function AdminSubscriptionsPage() {
  const sb = adminClient();

  const { data } = await sb
    .from("admin_users")
    .select("id, email, full_name, whatsapp, university, created_at, is_premium")
    .order("created_at", { ascending: false });

  const users = (data ?? []) as UserRow[];
  const premiumCount = users.filter(u => u.is_premium).length;
  const freeCount    = users.length - premiumCount;

  return (
    <div className="mx-auto max-w-5xl space-y-5">

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total Users",   value: users.length, color: "text-blue-600"   },
          { label: "Premium",       value: premiumCount, color: "text-amber-600"  },
          { label: "Free",          value: freeCount,    color: "text-slate-600"  },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-white p-4 text-center shadow-sm sm:p-5">
            <p className={`text-2xl font-extrabold sm:text-3xl ${s.color}`}>{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <SubscriptionsManager initialUsers={users} />
    </div>
  );
}
