import { createClient } from "@supabase/supabase-js";
import { PaymentsManager } from "@/components/admin/payments-manager";
import type { PaymentRequest } from "@/components/admin/payments-manager";
import { Clock, CheckCircle2, XCircle, CreditCard } from "lucide-react";

export const revalidate = 30; // Cache payment requests for 30 seconds (more dynamic)

function adminSb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export default async function AdminPaymentsPage() {
  const { data } = await adminSb()
    .from("payment_requests")
    .select("*")
    .order("created_at", { ascending: false });

  const requests = (data ?? []) as PaymentRequest[];
  const pending  = requests.filter(r => r.status === "pending").length;
  const approved = requests.filter(r => r.status === "approved").length;
  const rejected = requests.filter(r => r.status === "rejected").length;

  return (
    <div className="mx-auto max-w-4xl space-y-5">

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { label: "Total",    value: requests.length, color: "text-blue-600",  bg: "bg-blue-50",  icon: CreditCard   },
          { label: "Pending",  value: pending,         color: "text-amber-600", bg: "bg-amber-50", icon: Clock        },
          { label: "Approved", value: approved,        color: "text-green-600", bg: "bg-green-50", icon: CheckCircle2 },
          { label: "Rejected", value: rejected,        color: "text-red-600",   bg: "bg-red-50",   icon: XCircle      },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${s.bg}`}>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {pending > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
          <Clock className="h-4 w-4 shrink-0" />
          {pending} payment request{pending !== 1 ? "s" : ""} waiting for review.
        </div>
      )}

      <PaymentsManager initialRequests={requests} />
    </div>
  );
}
