"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  BookOpen, CheckCircle2, XCircle, Target,
  Clock, ArrowRight, BarChart2,
  Trophy, AlertTriangle, ChevronDown, ChevronUp,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────
interface Attempt {
  id: string;
  subject: string;
  subject_name: string;
  chapter: string | null;
  score: number;
  total: number;
  source: string;
  completed_at: string;
}

interface Answer {
  attempt_id: string;
  subject: string;
  chapter: string | null;
  correct: boolean;
}

interface Props {
  attempts: Attempt[];
  answers: Answer[];
}

// ── Meta ─────────────────────────────────────────────────────────────────────
const SUBJECT_META: Record<string, { icon: string; slug: string; color: string; bg: string; bar: string; ring: string }> = {
  "Biology":          { icon: "🧬", slug: "biology",           color: "text-green-700",  bg: "bg-green-50  border-green-200",  bar: "bg-green-500",  ring: "text-green-600"  },
  "Chemistry":        { icon: "⚗️",  slug: "chemistry",         color: "text-blue-700",   bg: "bg-blue-50   border-blue-200",   bar: "bg-blue-500",   ring: "text-blue-600"   },
  "Physics":          { icon: "⚛️",  slug: "physics",           color: "text-purple-700", bg: "bg-purple-50 border-purple-200", bar: "bg-purple-500", ring: "text-purple-600" },
  "English":          { icon: "📖", slug: "english",           color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200", bar: "bg-yellow-500", ring: "text-yellow-600" },
  "Logical Reasoning":{ icon: "🧩", slug: "logical-reasoning", color: "text-red-700",    bg: "bg-red-50    border-red-200",    bar: "bg-red-500",    ring: "text-red-600"    },
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function acc(correct: number, total: number) {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}
function fmtShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short" });
}
function accColor(pct: number) {
  return pct >= 80 ? "text-green-600" : pct >= 50 ? "text-yellow-600" : "text-red-500";
}
function accBg(pct: number) {
  return pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-yellow-500" : "bg-red-500";
}
function accBadge(pct: number) {
  return pct >= 80
    ? "bg-green-100 text-green-700"
    : pct >= 50
    ? "bg-yellow-100 text-yellow-700"
    : "bg-red-100 text-red-600";
}

// ── Accuracy ring SVG ────────────────────────────────────────────────────────
function AccuracyRing({ pct }: { pct: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;
  const color = pct >= 80 ? "#22c55e" : pct >= 50 ? "#eab308" : "#ef4444";
  return (
    <svg viewBox="0 0 88 88" className="h-24 w-24 sm:h-28 sm:w-28 -rotate-90">
      <circle cx="44" cy="44" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle cx="44" cy="44" r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
      <text x="44" y="44" dominantBaseline="middle" textAnchor="middle"
        style={{ transform: "rotate(90deg)", transformOrigin: "44px 44px", fill: color, fontSize: "16px", fontWeight: 700 }}>
        {pct}%
      </text>
    </svg>
  );
}

// ── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, accent }: {
  icon: React.ReactNode; label: string; value: string | number; sub?: string; accent?: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">{icon}</div>
      <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold sm:text-3xl", accent)}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ── Chapter accuracy row ──────────────────────────────────────────────────────
function ChapterRow({ chapter, correct, total }: { chapter: string; correct: number; total: number }) {
  const pct = acc(correct, total);
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-xs font-medium truncate">{chapter}</p>
          <span className={cn("text-xs font-bold shrink-0", accColor(pct))}>{pct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className={cn("h-full rounded-full transition-all", accBg(pct))} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-0.5 text-[10px] text-muted-foreground">{correct} correct / {total} total</p>
      </div>
    </div>
  );
}

// ── Subject card with expandable chapter breakdown ────────────────────────────
function SubjectCard({
  subject, correct, total, sessions, bestScore, lastAttempted, chapters,
}: {
  subject: string; correct: number; total: number; sessions: number;
  bestScore: number; lastAttempted: string | null;
  chapters: { name: string; correct: number; total: number }[];
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = SUBJECT_META[subject];
  const pct = acc(correct, total);

  return (
    <div className={cn("rounded-xl border p-4 sm:p-5", meta?.bg ?? "bg-slate-50 border-slate-200")}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{meta?.icon ?? "📚"}</span>
          <div>
            <p className="text-sm font-semibold">{subject}</p>
            <p className="text-xs text-muted-foreground">
              {sessions} session{sessions !== 1 ? "s" : ""} · best {bestScore}%
            </p>
          </div>
        </div>
        <span className={cn("text-xl font-bold", meta?.ring ?? "text-slate-700")}>{pct}%</span>
      </div>

      {/* accuracy bar */}
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/60">
        <div className={cn("h-full rounded-full transition-all duration-500", accBg(pct))} style={{ width: `${pct}%` }} />
      </div>

      <div className="flex gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-green-500" />{correct} correct</span>
        <span className="flex items-center gap-1"><XCircle className="h-3.5 w-3.5 text-red-400" />{total - correct} wrong</span>
        <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5 text-slate-400" />{total} total</span>
      </div>

      {lastAttempted && (
        <p className="mt-2 text-xs text-muted-foreground">Last: {fmtDate(lastAttempted)}</p>
      )}

      {/* Chapter breakdown toggle */}
      {chapters.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setExpanded((e) => !e)}
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? "Hide" : "Show"} chapter breakdown ({chapters.length})
          </button>
          {expanded && (
            <div className="mt-2 divide-y divide-white/50">
              {chapters
                .sort((a, b) => acc(b.correct, b.total) - acc(a.correct, a.total) || b.total - a.total)
                .map((c) => (
                  <ChapterRow key={c.name} chapter={c.name} correct={c.correct} total={c.total} />
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Activity chart ────────────────────────────────────────────────────────────
function ActivityChart({ data }: { data: { date: string; sessions: number }[] }) {
  const max = Math.max(...data.map((d) => d.sessions), 1);
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
      <p className="mb-4 text-sm font-semibold">Activity — last 14 days</p>
      <div className="flex h-24 sm:h-20 items-end gap-1">
        {data.map((day) => {
          const h = Math.round((day.sessions / max) * 100);
          return (
            <div key={day.date} className="group relative flex flex-1 flex-col items-center">
              <div
                className={cn("w-full rounded-t transition-all", day.sessions > 0 ? "bg-primary" : "bg-slate-100")}
                style={{ height: day.sessions > 0 ? `${Math.max(h, 10)}%` : "10%" }}
              />
              {day.sessions > 0 && (
                <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white group-hover:block">
                  {fmtShort(day.date)}: {day.sessions} session{day.sessions > 1 ? "s" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{fmtShort(data[0]?.date ?? "")}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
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
      <Link href="/practice" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors">
        Start practising <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────
export function AnalyticsDashboard({ attempts, answers }: Props) {
  if (attempts.length === 0) return <EmptyState />;

  // ── Aggregate totals ──────────────────────────────────────────────────────
  // Primary: count from individual answers (most accurate per-question tracking)
  // Fallback: sum score/total from attempts (when answers table is empty/not yet created)
  const totalAttempted = answers.length > 0
    ? answers.length
    : attempts.reduce((s, a) => s + a.total, 0);
  const totalCorrect = answers.length > 0
    ? answers.filter((a) => a.correct).length
    : attempts.reduce((s, a) => s + a.score, 0);
  const totalIncorrect = totalAttempted - totalCorrect;
  const overallAcc     = acc(totalCorrect, totalAttempted);

  // ── Per-subject stats from answers ───────────────────────────────────────
  const subjectAnswerMap = new Map<string, { correct: number; total: number }>();
  for (const a of answers) {
    const s = subjectAnswerMap.get(a.subject) ?? { correct: 0, total: 0 };
    s.total++;
    if (a.correct) s.correct++;
    subjectAnswerMap.set(a.subject, s);
  }

  // ── Per-subject session stats from attempts ───────────────────────────────
  const subjectSessionMap = new Map<string, { sessions: number; bestScore: number; lastAttempted: string }>();
  for (const at of attempts) {
    const existing = subjectSessionMap.get(at.subject) ?? { sessions: 0, bestScore: 0, lastAttempted: at.completed_at };
    existing.sessions++;
    const pct = at.total > 0 ? Math.round((at.score / at.total) * 100) : 0;
    if (pct > existing.bestScore) existing.bestScore = pct;
    if (at.completed_at > existing.lastAttempted) existing.lastAttempted = at.completed_at;
    subjectSessionMap.set(at.subject, existing);
  }

  // ── Per-chapter stats per subject ────────────────────────────────────────
  // key: "Subject|||Chapter"
  const chapterMap = new Map<string, { correct: number; total: number }>();
  for (const a of answers) {
    if (!a.chapter) continue;
    const key = `${a.subject}|||${a.chapter}`;
    const c = chapterMap.get(key) ?? { correct: 0, total: 0 };
    c.total++;
    if (a.correct) c.correct++;
    chapterMap.set(key, c);
  }

  // ── Build per-subject list ────────────────────────────────────────────────
  const subjects = Array.from(new Set([
    ...Array.from(subjectAnswerMap.keys()),
    ...Array.from(subjectSessionMap.keys()),
  ]));

  const bySubject = subjects.map((subject) => {
    const ans  = subjectAnswerMap.get(subject) ?? { correct: 0, total: 0 };
    const sess = subjectSessionMap.get(subject) ?? { sessions: 0, bestScore: 0, lastAttempted: "" };

    // chapters for this subject
    const chapters: { name: string; correct: number; total: number }[] = [];
    for (const [key, val] of chapterMap.entries()) {
      const [sub, chap] = key.split("|||");
      if (sub === subject && chap) {
        chapters.push({ name: chap, correct: val.correct, total: val.total });
      }
    }

    return {
      subject,
      correct:       ans.correct,
      total:         ans.total,
      sessions:      sess.sessions,
      bestScore:     sess.bestScore,
      lastAttempted: sess.lastAttempted || null,
      chapters,
    };
  }).sort((a, b) => b.total - a.total);

  // ── Weak chapters (accuracy < 50%, ≥ 5 attempts) ─────────────────────────
  const weakChapters: { subject: string; chapter: string; correct: number; total: number }[] = [];
  for (const [key, val] of chapterMap.entries()) {
    if (val.total >= 5 && acc(val.correct, val.total) < 50) {
      const [subject, chapter] = key.split("|||");
      weakChapters.push({ subject, chapter, correct: val.correct, total: val.total });
    }
  }
  weakChapters.sort((a, b) => acc(a.correct, a.total) - acc(b.correct, b.total));

  // ── Recent sessions (newest first, 10) ───────────────────────────────────
  const recentSessions = attempts.slice(0, 10);

  // ── Activity by day (last 14 days) ───────────────────────────────────────
  const dayMap = new Map<string, number>();
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dayMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const at of attempts) {
    const key = at.completed_at.slice(0, 10);
    if (dayMap.has(key)) dayMap.set(key, (dayMap.get(key) ?? 0) + 1);
  }
  const activityByDay = Array.from(dayMap.entries()).map(([date, sessions]) => ({ date, sessions }));

  // ── Streak ────────────────────────────────────────────────────────────────
  let streak = 0;
  const activeDays = new Set(attempts.map((a) => a.completed_at.slice(0, 10)));
  const todayStr = today.toISOString().slice(0, 10);
  // Start from today; if today has no activity, check if yesterday does (don't break streak overnight)
  const startOffset = activeDays.has(todayStr) ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (activeDays.has(d.toISOString().slice(0, 10))) streak++;
    else break;
  }

  return (
    <div className="space-y-6 sm:space-y-8">

      {/* ── Overview: ring + stat cards ── */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-white p-6 shadow-sm lg:col-span-1">
          <AccuracyRing pct={overallAcc} />
          <div className="text-center">
            <p className="text-sm font-semibold">Overall Accuracy</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {overallAcc >= 80 ? "Excellent — keep it up! 🎉" : overallAcc >= 50 ? "Good — keep practising 💪" : "Keep going — consistency wins 📚"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-2 sm:gap-4">
          <StatCard icon={<BookOpen className="h-4 w-4 text-primary" />} label="MCQs Attempted" value={totalAttempted.toLocaleString()} sub="questions answered" />
          <StatCard icon={<CheckCircle2 className="h-4 w-4 text-green-500" />} label="Correct" value={totalCorrect.toLocaleString()} sub={`out of ${totalAttempted.toLocaleString()}`} accent="text-green-600" />
          <StatCard icon={<XCircle className="h-4 w-4 text-red-400" />} label="Incorrect" value={totalIncorrect.toLocaleString()} sub="questions to review" accent="text-red-500" />
          <StatCard icon={<Target className="h-4 w-4 text-indigo-500" />} label="Sessions" value={attempts.length} sub={`${streak > 0 ? `🔥 ${streak}-day streak` : "quizzes completed"}`} accent="text-indigo-600" />
        </div>
      </div>

      {/* ── Activity chart ── */}
      <ActivityChart data={activityByDay} />

      {/* ── Subject breakdown ── */}
      <div>
        <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Subject breakdown</h2>
        {bySubject.length === 0 ? (
          <p className="text-sm text-muted-foreground">No subjects attempted yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {bySubject.map((s) => (
              <SubjectCard key={s.subject} {...s} />
            ))}
          </div>
        )}
      </div>

      {/* ── Weak chapters ── */}
      {weakChapters.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <p className="text-sm font-semibold text-red-800">Weak chapters (below 50%)</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {weakChapters.slice(0, 8).map((w) => {
              const pct = acc(w.correct, w.total);
              const meta = SUBJECT_META[w.subject];
              const slug = meta?.slug ?? w.subject.toLowerCase();
              return (
                <Link key={`${w.subject}|||${w.chapter}`} href={`/chapter-wise/${slug}/${encodeURIComponent(w.chapter)}`}>
                  <div className="flex items-center justify-between rounded-lg bg-white border border-red-100 px-3 py-2.5 hover:border-red-300 transition-colors">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{w.chapter}</p>
                      <p className="text-[10px] text-muted-foreground">{meta?.icon} {w.subject} · {w.total} attempts</p>
                    </div>
                    <span className={cn("ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-bold", accBadge(pct))}>{pct}%</span>
                  </div>
                </Link>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-red-700">Click a chapter to practise it again.</p>
        </div>
      )}

      {/* ── Recent sessions ── */}
      <div>
        <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Recent sessions</h2>
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs text-muted-foreground">
                  <th className="px-4 py-3 text-left font-medium">Subject / Chapter</th>
                  <th className="px-4 py-3 text-left font-medium">Score</th>
                  <th className="px-4 py-3 text-left font-medium">Accuracy</th>
                  <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Source</th>
                  <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentSessions.map((s) => {
                  const meta = SUBJECT_META[s.subject];
                  const pct  = s.total > 0 ? Math.round((s.score / s.total) * 100) : 0;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{meta?.icon ?? "📚"}</span>
                          <div className="min-w-0 max-w-[120px] sm:max-w-none">
                            <p className="font-medium leading-tight truncate">{s.subject}</p>
                            {s.chapter && <p className="text-xs text-muted-foreground truncate max-w-[110px] sm:max-w-[200px]">{s.chapter}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums">{s.score} / {s.total}</td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", accBadge(pct))}>{pct}%</span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-600">{s.source}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{fmtDate(s.completed_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Top performing chapters ── */}
      {(() => {
        const strong = Array.from(chapterMap.entries())
          .map(([key, val]) => {
            const [subject, chapter] = key.split("|||");
            return { subject, chapter, ...val, pct: acc(val.correct, val.total) };
          })
          .filter((c) => c.total >= 5 && c.pct >= 80)
          .sort((a, b) => b.pct - a.pct)
          .slice(0, 6);

        if (strong.length === 0) return null;
        return (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-green-600" />
              <p className="text-sm font-semibold text-green-800">Strong chapters (80%+)</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {strong.map((c) => {
                const meta = SUBJECT_META[c.subject];
                return (
                  <span key={`${c.subject}|||${c.chapter}`} className="inline-flex items-center gap-1 rounded-full bg-white border border-green-200 px-3 py-1 text-xs font-medium text-green-800">
                    {meta?.icon} {c.chapter} <span className="font-bold text-green-600">{c.pct}%</span>
                  </span>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ── Practice nudge ── */}
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-gradient-to-br from-blue-50 to-indigo-50 px-6 py-8 text-center sm:gap-4">
        <Clock className="h-8 w-8 text-primary" />
        <div>
          <p className="font-semibold">Keep the streak going</p>
          <p className="mt-1 text-sm text-muted-foreground">Regular practice is the fastest path to a high MDCAT score.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/practice" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors">
            Practice now <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/chapter-wise" className="inline-flex items-center gap-2 rounded-lg border bg-white px-6 py-2.5 text-sm font-medium hover:bg-slate-50 transition-colors">
            Chapter-wise <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

    </div>
  );
}
