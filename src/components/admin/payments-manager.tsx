"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock, Crown, Mail, Hash } from "lucide-react";
import { approvePayment, rejectPayment } from "@/app/admin/payments/actions";
import { cn } from "@/lib/utils";

export type PaymentRequest = {
  id: string;
  user_id: string;
  user_email: string;
  full_name: string | null;
  plan_name: string;
  amount: number;
  transaction_id: string;
  status: "pending" | "approved" | "rejected";
  note: string | null;
  created_at: string;
};

const STATUS_STYLES = {
  pending:  { bg: "bg-amber-100",  text: "text-amber-700",  icon: Clock,        label: "Pending"  },
  approved: { bg: "bg-green-100",  text: "text-green-700",  icon: CheckCircle2, label: "Approved" },
  rejected: { bg: "bg-red-100",    text: "text-red-700",    icon: XCircle,      label: "Rejected" },
};

interface Props {
  initialRequests: PaymentRequest[];
}

export function PaymentsManager({ initialRequests }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");

  const filtered = initialRequests.filter(r =>
    filter === "all" ? true : r.status === filter
  );

  const pendingCount  = initialRequests.filter(r => r.status === "pending").length;
  const approvedCount = initialRequests.filter(r => r.status === "approved").length;
  const rejectedCount = initialRequests.filter(r => r.status === "rejected").length;

  async function handleApprove(req: PaymentRequest) {
    if (!window.confirm(`Approve payment from ${req.full_name ?? req.user_email} and grant ${req.plan_name}?`)) return;
    setLoadingId(req.id);
    startTransition(async () => {
      try {
        await approvePayment(req.id, req.user_id);
        router.refresh();
      } catch (e) {
        alert("Error: " + (e as Error).message);
      } finally {
        setLoadingId(null);
      }
    });
  }

  async function handleReject(req: PaymentRequest) {
    if (!window.confirm(`Reject payment request from ${req.full_name ?? req.user_email}?`)) return;
    setLoadingId(req.id);
    startTransition(async () => {
      try {
        await rejectPayment(req.id);
        router.refresh();
      } catch (e) {
        alert("Error: " + (e as Error).message);
      } finally {
        setLoadingId(null);
      }
    });
  }

  return (
    <div className="space-y-4">

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {([
          { key: "pending",  label: `Pending (${pendingCount})`   },
          { key: "approved", label: `Approved (${approvedCount})` },
          { key: "rejected", label: `Rejected (${rejectedCount})` },
          { key: "all",      label: `All (${initialRequests.length})` },
        ] as const).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === key
                ? key === "pending"  ? "border-amber-300 bg-amber-100 text-amber-700"
                  : key === "approved" ? "border-green-300 bg-green-100 text-green-700"
                  : key === "rejected" ? "border-red-200 bg-red-100 text-red-700"
                  : "border-primary bg-primary/10 text-primary"
                : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="rounded-xl border bg-white px-5 py-14 text-center shadow-sm">
          <Clock className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-muted-foreground">
            No {filter === "all" ? "" : filter} payment requests yet.
          </p>
        </div>
      )}

      {/* Request cards */}
      <div className="space-y-3">
        {filtered.map((req) => {
          const s = STATUS_STYLES[req.status];
          const isLoading = loadingId === req.id;

          return (
            <div key={req.id} className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                {/* Left — user info */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {(req.full_name ?? req.user_email)[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{req.full_name ?? "—"}</p>
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", s.bg, s.text)}>
                        <s.icon className="h-3 w-3" />{s.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{req.user_email}</span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span className="font-medium text-foreground">{req.plan_name}</span>
                        &nbsp;· Rs {req.amount.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Hash className="h-3.5 w-3.5 shrink-0" />
                        <span className="font-mono font-medium text-foreground">{req.transaction_id}</span>
                      </span>
                    </div>
                    {req.note && (
                      <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 italic">
                        "{req.note}"
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(req.created_at).toLocaleDateString("en-PK", {
                        day: "numeric", month: "short", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                {/* Right — actions (only for pending) */}
                {req.status === "pending" && (
                  <div className="flex shrink-0 gap-2 sm:flex-col">
                    <button
                      onClick={() => handleApprove(req)}
                      disabled={isLoading || isPending}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-green-300 bg-green-50 px-4 py-2 text-xs font-bold text-green-700 hover:bg-green-100 transition-colors sm:flex-none",
                        (isLoading || isPending) && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleReject(req)}
                      disabled={isLoading || isPending}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors sm:flex-none",
                        (isLoading || isPending) && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
