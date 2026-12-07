"use client";

import { useState, useMemo } from "react";
import { Mail, CheckCircle2, XCircle, ArrowUpDown, ArrowUp, ArrowDown, Search, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

export type StudentRow = {
  id: string;
  email: string;
  full_name: string | null;
  whatsapp: string | null;
  university: string | null;
  email_confirmed_at: string | null;
  last_sign_in_at: string | null;
  created_at: string;
  is_premium: boolean | null;
};

type SortKey =
  | "created_at"
  | "last_sign_in_at"
  | "full_name"
  | "email"
  | "university"
  | "status"
  | "premium"
  | "whatsapp";

type SortDir = "asc" | "desc";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "created_at",      label: "Joined (newest)"   },
  { key: "last_sign_in_at", label: "Last active"        },
  { key: "full_name",       label: "Name A→Z"           },
  { key: "email",           label: "Email A→Z"          },
  { key: "university",      label: "University A→Z"     },
  { key: "status",          label: "Status (confirmed)" },
  { key: "premium",         label: "Premium first"      },
  { key: "whatsapp",        label: "Has WhatsApp"       },
];

function sortValue(s: StudentRow, key: SortKey): string | number {
  switch (key) {
    case "created_at":      return s.created_at ?? "";
    case "last_sign_in_at": return s.last_sign_in_at ?? "";
    case "full_name":       return (s.full_name ?? s.email ?? "").toLowerCase();
    case "email":           return s.email.toLowerCase();
    case "university":      return (s.university ?? "zzz").toLowerCase();
    case "status":          return s.email_confirmed_at ? 0 : 1;
    case "premium":         return s.is_premium ? 0 : 1;
    case "whatsapp":        return s.whatsapp ? 0 : 1;
  }
}

interface Props {
  students: StudentRow[];
}

export function StudentsTable({ students }: Props) {
  const [sortKey, setSortKey]   = useState<SortKey>("created_at");
  const [sortDir, setSortDir]   = useState<SortDir>("desc");
  const [search, setSearch]     = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "confirmed" | "pending">("all");
  const [filterPremium, setFilterPremium] = useState<"all" | "premium" | "free">("all");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const filtered = useMemo(() => {
    let list = [...students];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        (s.full_name ?? "").toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.whatsapp ?? "").includes(q) ||
        (s.university ?? "").toLowerCase().includes(q)
      );
    }

    // Status filter
    if (filterStatus === "confirmed") list = list.filter(s => s.email_confirmed_at);
    if (filterStatus === "pending")   list = list.filter(s => !s.email_confirmed_at);

    // Premium filter
    if (filterPremium === "premium") list = list.filter(s => s.is_premium);
    if (filterPremium === "free")    list = list.filter(s => !s.is_premium);

    // Sort
    list.sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      let cmp = 0;
      if (av < bv) cmp = -1;
      else if (av > bv) cmp = 1;
      return sortDir === "asc" ? cmp : -cmp;
    });

    return list;
  }, [students, search, filterStatus, filterPremium, sortKey, sortDir]);

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ArrowUpDown className="h-3 w-3 opacity-30" />;
    return sortDir === "asc"
      ? <ArrowUp className="h-3 w-3 text-primary" />
      : <ArrowDown className="h-3 w-3 text-primary" />;
  };

  return (
    <div className="space-y-4">

      {/* Controls */}
      <div className="rounded-xl border bg-white p-3 shadow-sm space-y-3 sm:p-4">

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, university, WhatsApp…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {/* Sort dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground shrink-0">Sort:</span>
            <select
              value={sortKey}
              onChange={e => { setSortKey(e.target.value as SortKey); setSortDir("desc"); }}
              className="h-8 rounded-lg border border-input bg-background px-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
            <button
              onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-input bg-background text-muted-foreground hover:bg-slate-50 transition-colors"
              title={sortDir === "asc" ? "Ascending" : "Descending"}
            >
              {sortDir === "asc"
                ? <ArrowUp className="h-3.5 w-3.5" />
                : <ArrowDown className="h-3.5 w-3.5" />
              }
            </button>
          </div>

          {/* Status filter */}
          <div className="flex gap-1">
            {(["all", "confirmed", "pending"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilterStatus(f)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-semibold capitalize transition-colors",
                  filterStatus === f
                    ? f === "confirmed" ? "border-green-300 bg-green-100 text-green-700"
                      : f === "pending" ? "border-amber-300 bg-amber-100 text-amber-700"
                      : "border-primary bg-primary/10 text-primary"
                    : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
                )}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Premium filter */}
          <div className="flex gap-1">
            {(["all", "premium", "free"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilterPremium(f)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-semibold capitalize transition-colors",
                  filterPremium === f
                    ? f === "premium" ? "border-amber-300 bg-amber-100 text-amber-700"
                      : "border-primary bg-primary/10 text-primary"
                    : "border-slate-200 bg-white text-muted-foreground hover:bg-slate-50"
                )}
              >
                {f === "premium" ? "⭐ Pro" : f}
              </button>
            ))}
          </div>

          <span className="ml-auto text-xs text-muted-foreground shrink-0">
            {filtered.length} / {students.length}
          </span>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground w-10">#</th>

                {/* Sortable column headers */}
                {([
                  { label: "Name",       key: "full_name"       },
                  { label: "Email",      key: "email"           },
                  { label: "WhatsApp",   key: "whatsapp"        },
                  { label: "University", key: "university"      },
                  { label: "Status",     key: "status"          },
                  { label: "Premium",    key: "premium"         },
                  { label: "Last Seen",  key: "last_sign_in_at" },
                  { label: "Joined",     key: "created_at"      },
                ] as { label: string; key: SortKey }[]).map(col => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none hover:text-foreground transition-colors"
                    onClick={() => handleSort(col.key)}
                  >
                    <span className="flex items-center gap-1.5">
                      {col.label}
                      <SortIcon k={col.key} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length > 0 ? filtered.map((s, i) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-xs text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        s.is_premium ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
                      )}>
                        {(s.full_name ?? s.email ?? "?")[0].toUpperCase()}
                      </div>
                      <span className="font-medium text-foreground">{s.full_name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="text-xs">{s.email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.whatsapp ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[160px] truncate">{s.university ?? "—"}</td>
                  <td className="px-4 py-3">
                    {s.email_confirmed_at ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                        <CheckCircle2 className="h-3 w-3" /> Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        <XCircle className="h-3 w-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {s.is_premium ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        <Crown className="h-3 w-3" /> Pro
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Free</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {s.last_sign_in_at
                      ? new Date(s.last_sign_in_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })
                      : "Never"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(s.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No users match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="sm:hidden space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-xl border bg-white px-4 py-10 text-center text-sm text-muted-foreground shadow-sm">
            No users match your filters.
          </div>
        ) : filtered.map((s, i) => (
          <div key={s.id} className="rounded-xl border bg-white shadow-sm px-4 py-4 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                s.is_premium ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
              )}>
                {(s.full_name ?? s.email ?? "?")[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground truncate">{s.full_name ?? "—"}</p>
                <p className="text-xs text-muted-foreground truncate">{s.email}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-xs text-muted-foreground">#{i + 1}</span>
                {s.is_premium && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                    <Crown className="h-2.5 w-2.5" /> Pro
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">WhatsApp</p>
                <p className="font-medium text-foreground mt-0.5">{s.whatsapp ?? "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <div className="mt-0.5">
                  {s.email_confirmed_at ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                      <CheckCircle2 className="h-3 w-3" /> Confirmed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      <XCircle className="h-3 w-3" /> Pending
                    </span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">Joined</p>
                <p className="font-medium text-foreground mt-0.5">
                  {new Date(s.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Last seen</p>
                <p className="font-medium text-foreground mt-0.5">
                  {s.last_sign_in_at
                    ? new Date(s.last_sign_in_at).toLocaleDateString("en-PK", { day: "numeric", month: "short" })
                    : "Never"}
                </p>
              </div>
            </div>
            {s.university && (
              <div className="text-xs">
                <p className="text-muted-foreground">University</p>
                <p className="font-medium text-foreground mt-0.5 truncate">{s.university}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
