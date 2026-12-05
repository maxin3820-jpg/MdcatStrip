"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getOverallStats, type OverallStats } from "@/lib/analytics-store";
import { cn } from "@/lib/utils";
import {
  BookOpen, CheckCircle2, XCircle, Target,
  TrendingUp, Clock, ArrowRight, BarChart2,
} from "lucide-react";

const SUBJECT_META: Record<string, { icon: string; color: string; ring: string; bar: string }> = {
  biology:          { icon: "🧬", color: "bg-green-50  border-green-200",  ring: "text-green-600",  bar: "bg-green-500"  },
  chemistry:        { icon: "⚗️",  color: "bg-blue-50   border-blue-200",   ring: "text-blue-600",   bar: "bg-blue-500"   },
  physics:          { icon: "⚛️",  color: "bg-purple-50 border-purple-200", ring: "text-purple-600", bar: "bg-purple-500" },
  english:          { icon: "📖", color: "bg-yellow-50 border-yellow-200", ring: "text-yellow-600", bar: "bg-yellow-500" },
  "logical-reasoning": { icon: "🧩", color: "bg-red-50 border-red-200",    ring: "text-red-600",    bar: "bg-red-500"    },
};

function accuracy(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-PK", { day: "numeric", month: "short" });
}

// ─── Stat card ──────────────────────────────────────────────────────────────
function StatCard({
  icon, label, value, sub, accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
        {icon}
      </div>
      <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold sm:text-3xl", accent)}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ─── Activity bar chart (14 days) ───────────────────────────────────────────
function ActivityChart({ data }: { data: OverallStats["activityByDay"] }) {
  const maxSessions = Math.max(...data.map((d) => d.sessions), 1);

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
      <p className="mb-4 text-sm font-semibold">Activity — last 14 days</p>
      <div className="flex h-20 items-end gap-1">
        {data.map((day) => {
          const heightPct = Math.round((day.sessions / maxSessions) * 100);
          const hasActivity = day.sessions > 0;
          return (
            <div
              key={day.date}
              className="group relative flex flex-1 flex-col items-center"
            >
              <div
                className={cn(
                  "w-full rounded-t transition-all",
                  hasActivity ? "bg-primary" : "bg-slate-100"
                )}
                style={{ height: hasActivity ? `${Math.max(heightPct, 10)}%` : "10%" }}
              />
              {/* tooltip */}
              {hasActivity && (
                <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white group-hover:block">
                  {formatShortDate(day.date)}: {day.sessions} session{day.sessions > 1 ? "s" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{formatShortDate(data[0]?.date ?? "")}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

// ─── Subject accuracy bar ───────────────────────────────────────────────────
function SubjectRow({ stat }: { stat: OverallStats["bySubject"][number] }) {
  const meta  = SUBJECT_META[stat.subject] ?? SUBJECT_META["biology"];
  const acc   = accuracy(stat.correct, stat.attempted);
  const color = acc >= 80 ? "bg-green-500" : acc >= 50 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className={cn("rounded-xl border p-4 sm:p-5", meta.color)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{meta.icon}</span>
          <div>
            <p className="text-sm font-semibold">{stat.subjectName}</p>
            <p className="text-xs text-muted-foreground">
              {stat.sessions} session{stat.sessions !== 1 ? "s" : ""} · best {stat.bestScore}%
            </p>
          </div>
        </div>
        <span className={cn("text-xl font-bold", meta.ring)}>{acc}%</span>
      </div>

      {/* accuracy bar */}
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/60">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${acc}%` }}
        />
      </div>

      <div className="flex gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> {stat.correct} correct
        </span>
        <span className="flex items-center gap-1">
          <XCircle className="h-3.5 w-3.5 text-red-400" /> {stat.incorrect} wrong
        </span>
        <span className="flex items-center gap-1">
          <BookOpen className="h-3.5 w-3.5 text-slate-400" /> {stat.attempted} total
        </span>
      </div>

      {stat.lastAttempted && (
        <p className="mt-2 text-xs text-muted-foreground">
          Last attempted: {formatDate(stat.lastAttempted)}
        </p>
      )}
    </div>
  );
}

// ─── Accuracy ring ──────────────────────────────────────────────────────────
function AccuracyRing({ pct }: { pct: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;
  const color =
    pct >= 80 ? "#22c55e"
    : pct >= 50 ? "#eab308"
    : "#ef4444";

  return (
    <svg viewBox="0 0 88 88" className="h-24 w-24 sm:h-28 sm:w-28 -rotate-90">
      <circle cx="44" cy="44" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle
        cx="44" cy="44" r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
      <text
        x="44" y="44"
        dominantBaseline="middle"
        textAnchor="middle"
        className="rotate-90"
        style={{
          transform: "rotate(90deg)",
          transformOrigin: "44px 44px",
          fill: color,
          fontSize: "16px",
          fontWeight: 700,
        }}
      >
        {pct}%
      </text>
    </svg>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <BarChart2 className="h-8 w-8 text-slate-400" />
      </div>
      <div>
        <p className="text-base font-semibold text-slate-700">No data yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Complete at least one MCQ quiz and your analytics will appear here automatically.
        </p>
      </div>
      <Link
        href="/practice"
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
      >
        Start practising <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

// ─── Main dashboard ──────────────────────────────────────────────────────────
export function AnalyticsDashboard() {
  const [stats, setStats] = useState<OverallStats | null>(null);

  useEffect(() => {
    setStats(getOverallStats());
  }, []);

  // while hydrating
  if (stats === null) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (stats.totalSessions === 0) return <EmptyState />;

  const acc = stats.overallAccuracy;

  return (
    <div className="space-y-6 sm:space-y-8">

      {/* ── Overview cards + accuracy ring ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Ring */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-white p-6 shadow-sm lg:col-span-1">
          <AccuracyRing pct={acc} />
          <div className="text-center">
            <p className="text-sm font-semibold">Overall Accuracy</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {acc >= 80 ? "Excellent — keep it up! 🎉" : acc >= 50 ? "Good — keep practising 💪" : "Keep going — consistency wins 📚"}
            </p>
          </div>
        </div>

        {/* 4 stat cards */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-2 sm:gap-4">
          <StatCard
            icon={<BookOpen className="h-4 w-4 text-primary" />}
            label="Total attempted"
            value={stats.totalAttempted}
            sub="questions answered"
          />
          <StatCard
            icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
            label="Correct"
            value={stats.totalCorrect}
            sub={`out of ${stats.totalAttempted}`}
            accent="text-green-600"
          />
          <StatCard
            icon={<XCircle className="h-4 w-4 text-red-400" />}
            label="Incorrect"
            value={stats.totalIncorrect}
            sub="to review"
            accent="text-red-500"
          />
          <StatCard
            icon={<Target className="h-4 w-4 text-indigo-500" />}
            label="Sessions"
            value={stats.totalSessions}
            sub="quizzes completed"
            accent="text-indigo-600"
          />
        </div>
      </div>

      {/* ── Activity chart ── */}
      <ActivityChart data={stats.activityByDay} />

      {/* ── Per-subject breakdown ── */}
      <div>
        <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Subject breakdown</h2>
        {stats.bySubject.length === 0 ? (
          <p className="text-sm text-muted-foreground">No subjects attempted yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {stats.bySubject.map((s) => (
              <SubjectRow key={s.subject} stat={s} />
            ))}
          </div>
        )}
      </div>

      {/* ── Recent sessions ── */}
      <div>
        <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Recent sessions</h2>
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium">Subject</th>
                  <th className="px-4 py-3 text-left font-medium">Score</th>
                  <th className="px-4 py-3 text-left font-medium">Accuracy</th>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stats.recentSessions.map((session) => {
                  const meta = SUBJECT_META[session.subject] ?? SUBJECT_META["biology"];
                  const pct  = Math.round((session.score / session.total) * 100);
                  const pctColor =
                    pct >= 80 ? "text-green-600 bg-green-50"
                    : pct >= 50 ? "text-yellow-600 bg-yellow-50"
                    : "text-red-600 bg-red-50";
                  return (
                    <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span>{meta.icon}</span>
                          <span className="font-medium">{session.subjectName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {session.score} / {session.total}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", pctColor)}>
                          {pct}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(session.completedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Weak subjects callout ── */}
      {(() => {
        const weak = stats.bySubject.filter((s) => accuracy(s.correct, s.attempted) < 50);
        if (weak.length === 0) return null;
        return (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <div className="mb-2 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-600" />
              <p className="text-sm font-semibold text-amber-800">Focus areas</p>
            </div>
            <p className="mb-3 text-xs text-amber-700 sm:text-sm">
              Your accuracy is below 50% in {weak.map((s) => s.subjectName).join(", ")}. More practice there will boost your overall score.
            </p>
            <div className="flex flex-wrap gap-2">
              {weak.map((s) => {
                const meta = SUBJECT_META[s.subject];
                return (
                  <Link
                    key={s.subject}
                    href={`/practice/${s.subject}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-amber-300 px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    {meta?.icon} {s.subjectName} <ArrowRight className="h-3 w-3" />
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ── Practice more nudge ── */}
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-gradient-to-br from-blue-50 to-indigo-50 px-6 py-8 text-center sm:gap-4">
        <Clock className="h-8 w-8 text-primary" />
        <div>
          <p className="font-semibold">Keep the streak going</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Regular practice is the fastest path to a high MDCAT score.
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
        >
          Practice now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

    </div>
  );
}
