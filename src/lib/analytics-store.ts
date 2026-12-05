/**
 * Client-side analytics store using localStorage.
 * Shape is designed to be a drop-in for a future Supabase user_progress table.
 *
 * Table shape (future):
 *   user_progress (id, user_id, subject, score, total, answered_correctly[], answered_incorrectly[], completed_at)
 */

export interface QuizSession {
  id: string;             // nanoid — unique per attempt
  subject: string;        // e.g. "biology"
  subjectName: string;    // e.g. "Biology"
  score: number;          // number of correct answers
  total: number;          // total questions in the quiz
  answers: {
    questionId: number;
    correct: boolean;
  }[];
  completedAt: string;    // ISO 8601
}

const STORAGE_KEY = "mdcatstrip_quiz_sessions";

function readAll(): QuizSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QuizSession[]) : [];
  } catch {
    return [];
  }
}

function writeAll(sessions: QuizSession[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

/** Persist a completed quiz session. */
export function saveSession(session: Omit<QuizSession, "id" | "completedAt">): void {
  const sessions = readAll();
  const entry: QuizSession = {
    ...session,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    completedAt: new Date().toISOString(),
  };
  sessions.push(entry);
  writeAll(sessions);
}

/** Return every saved session, newest first. */
export function getAllSessions(): QuizSession[] {
  return readAll().slice().reverse();
}

/** Aggregate stats grouped by subject. */
export interface SubjectStats {
  subject: string;
  subjectName: string;
  attempted: number;        // total questions attempted across all sessions
  correct: number;
  incorrect: number;
  sessions: number;         // number of quiz sessions completed
  bestScore: number;        // best percentage score
  lastAttempted: string | null;
}

export interface OverallStats {
  totalAttempted: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalSessions: number;
  overallAccuracy: number;  // 0–100
  bySubject: SubjectStats[];
  recentSessions: QuizSession[];
  activityByDay: { date: string; sessions: number; correct: number; attempted: number }[];
}

export function getOverallStats(): OverallStats {
  const sessions = readAll();

  if (sessions.length === 0) {
    return {
      totalAttempted: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      totalSessions: 0,
      overallAccuracy: 0,
      bySubject: [],
      recentSessions: [],
      activityByDay: [],
    };
  }

  // --- per-subject aggregation ---
  const subjectMap = new Map<string, SubjectStats>();

  for (const s of sessions) {
    if (!subjectMap.has(s.subject)) {
      subjectMap.set(s.subject, {
        subject: s.subject,
        subjectName: s.subjectName,
        attempted: 0,
        correct: 0,
        incorrect: 0,
        sessions: 0,
        bestScore: 0,
        lastAttempted: null,
      });
    }
    const stat = subjectMap.get(s.subject)!;
    stat.attempted  += s.total;
    stat.correct    += s.score;
    stat.incorrect  += s.total - s.score;
    stat.sessions   += 1;
    const pct = Math.round((s.score / s.total) * 100);
    if (pct > stat.bestScore) stat.bestScore = pct;
    if (!stat.lastAttempted || s.completedAt > stat.lastAttempted) {
      stat.lastAttempted = s.completedAt;
    }
  }

  const bySubject = Array.from(subjectMap.values());

  // --- totals ---
  const totalAttempted = bySubject.reduce((n, s) => n + s.attempted, 0);
  const totalCorrect   = bySubject.reduce((n, s) => n + s.correct,   0);
  const totalIncorrect = bySubject.reduce((n, s) => n + s.incorrect, 0);
  const totalSessions  = sessions.length;
  const overallAccuracy = totalAttempted > 0
    ? Math.round((totalCorrect / totalAttempted) * 100)
    : 0;

  // --- recent sessions (newest first, capped at 10) ---
  const recentSessions = sessions
    .slice()
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, 10);

  // --- activity by day (last 14 days) ---
  const dayMap = new Map<string, { sessions: number; correct: number; attempted: number }>();
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, { sessions: 0, correct: 0, attempted: 0 });
  }
  for (const s of sessions) {
    const key = s.completedAt.slice(0, 10);
    if (dayMap.has(key)) {
      const day = dayMap.get(key)!;
      day.sessions  += 1;
      day.correct   += s.score;
      day.attempted += s.total;
    }
  }
  const activityByDay = Array.from(dayMap.entries()).map(([date, v]) => ({
    date, ...v,
  }));

  return {
    totalAttempted,
    totalCorrect,
    totalIncorrect,
    totalSessions,
    overallAccuracy,
    bySubject,
    recentSessions,
    activityByDay,
  };
}
