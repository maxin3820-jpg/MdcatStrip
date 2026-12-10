import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import { SubjectCard } from "@/components/practice/subject-card";
import { subjects } from "@/lib/mcq-data";
import { GraduationCap, MapPin } from "lucide-react";

export const revalidate = 300; // Cache for 5 minutes - user metadata rarely changes

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const meta       = user.user_metadata;
  const fullName   = meta?.full_name   ?? user.email?.split("@")[0] ?? "Student";
  const firstName  = fullName.split(" ")[0];
  const university = meta?.university  ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-4xl">

          {/* Welcome banner */}
          <div className="mb-6 rounded-2xl border bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:mb-8 sm:p-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 sm:h-14 sm:w-14">
                <GraduationCap className="h-6 w-6 text-primary sm:h-7 sm:w-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold sm:text-2xl">
                  Welcome back, {firstName}! 👋
                </h1>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {fullName}
                </p>
                {university && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">{university}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-3 gap-3 sm:mb-8 sm:gap-4">
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground">Subjects</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">{subjects.length}</p>
            </div>
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground">Chapters</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">Free</p>
            </div>
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground">Track</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">Progress</p>
            </div>
          </div>

          {/* Analytics nudge */}
          <Link
            href="/analytics"
            className="mb-6 flex items-center gap-3 rounded-xl border bg-gradient-to-r from-indigo-50 to-blue-50 p-4 shadow-sm transition-all hover:shadow-md sm:mb-8 sm:gap-4 sm:p-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 sm:h-12 sm:w-12">
              <svg className="h-5 w-5 text-indigo-600 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold sm:text-base">View your Analytics</p>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Track your progress, accuracy, and weak subjects
              </p>
            </div>
            <svg className="h-5 w-5 shrink-0 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>

          {/* Subject cards */}
          <h2 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Select a subject</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {subjects.map((subject) => (
              <SubjectCard key={subject.slug} {...subject} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
