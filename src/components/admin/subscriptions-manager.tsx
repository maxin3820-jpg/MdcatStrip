"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Crown, Mail, Search, ShieldCheck, UserX } from "lucide-react";
import { setUserPremium } from "@/app/admin/subscriptions/actions";
import { cn } from "@/lib/utils";
import type { UserRow } from "@/app/admin/subscriptions/page";

interface Props {
  initialUsers: UserRow[];
}

export function SubscriptionsManager({ initialUsers }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState<"all" | "premium" | "free">("all");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const filtered = initialUsers.filter(u => {
    const matchFilter =
      filter === "all" ? true :
      filter === "premium" ? u.is_premium :
      !u.is_premium;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (u.full_name ?? "").toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  async function handleToggle(user: UserRow) {
    setLoadingId(user.id);
    startTransition(async () => {
      try {
        await setUserPremium(user.id, !user.is_premium);
        router.refresh();
      } catch (e) {
        alert("Failed: " + (e as Error).message);
      } finally {
        setLoadingId(null);
      }
    });
  }

  return (
    <div className="space-y-4">

      {/* Filters */}
      <div className="rounded-xl border bg-white p-3 shadow-sm space-y-3 sm:p-4">
        {/* Filter pills */}
        <div className="flex gap-2">
          {(["all", "premium", "free"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-colors",
                filter === f
                  ? f === "premium" ? "border-amber-300 bg-amber-100 text-amber-700 ring-2 ring-amber-200"
                    : "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                  : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
              )}>
              {f === "premium" ? "⭐ Premium" : f === "free" ? "Free" : "All"}
            </button>
          ))}
        </div>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="border-b px-5 py-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Users</p>
          <p className="text-xs text-muted-foreground">{filtered.length} shown</p>
        </div>
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                {["#","Name","Email","WhatsApp","University","Status","Action"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((u, i) => {
                const isLoading = loadingId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-muted-foreground">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          u.is_premium ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
                        )}>
                          {(u.full_name ?? u.email)[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-foreground">{u.full_name ?? "—"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate max-w-[180px]">{u.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{u.whatsapp ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px] truncate">{u.university ?? "—"}</td>
                    <td className="px-4 py-3">
                      {u.is_premium ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          <Crown className="h-3 w-3" /> Premium
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          Free
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(u)}
                        disabled={isLoading || isPending}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                          u.is_premium
                            ? "border-slate-200 text-slate-600 hover:bg-slate-50"
                            : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100",
                          (isLoading || isPending) && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {u.is_premium
                          ? <><UserX className="h-3.5 w-3.5" /> Remove</>
                          : <><Crown className="h-3.5 w-3.5" /> Grant Pro</>
                        }
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile cards */}
      <div className="sm:hidden space-y-2">
        <div className="rounded-xl border bg-white px-4 py-3 shadow-sm flex items-center justify-between">
          <p className="text-sm font-semibold">Users</p>
          <p className="text-xs text-muted-foreground">{filtered.length} shown</p>
        </div>
        {filtered.length === 0 ? (
          <div className="rounded-xl border bg-white px-4 py-10 text-center text-sm text-muted-foreground shadow-sm">
            No users found.
          </div>
        ) : filtered.map((u, i) => {
          const isLoading = loadingId === u.id;
          return (
            <div key={u.id} className="rounded-xl border bg-white px-4 py-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    u.is_premium ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
                  )}>
                    {(u.full_name ?? u.email)[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{u.full_name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                </div>
                {u.is_premium ? (
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    <Crown className="h-3 w-3" /> Pro
                  </span>
                ) : (
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    Free
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">WhatsApp</p>
                  <p className="font-medium mt-0.5">{u.whatsapp ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Joined</p>
                  <p className="font-medium mt-0.5">
                    {new Date(u.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(u)}
                disabled={isLoading || isPending}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-colors",
                  u.is_premium
                    ? "border-slate-200 text-slate-600 hover:bg-slate-50"
                    : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100",
                  (isLoading || isPending) && "opacity-50 cursor-not-allowed"
                )}
              >
                {u.is_premium
                  ? <><UserX className="h-4 w-4" /> Remove Premium</>
                  : <><Crown className="h-4 w-4" /> Grant Premium</>
                }
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
