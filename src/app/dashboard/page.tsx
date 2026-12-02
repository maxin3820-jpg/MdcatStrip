import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { SubjectCard } from "@/components/practice/subject-card";
import { subjects } from "@/lib/mcq-data";
import { GraduationCap } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const firstName = user.email?.split("@")[0] ?? "Student";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-4xl">

          {/* Welcome */}
          <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 sm:h-14 sm:w-14">
              <GraduationCap className="h-6 w-6 text-primary sm:h-7 sm:w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">
                Welcome back, {firstName}!
              </h1>
              <p className="text-sm text-muted-foreground">
                Choose a subject below to start practising.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-3 gap-3 sm:mb-8 sm:gap-4">
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Subjects</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">{subjects.length}</p>
            </div>
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Total Qs</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">25</p>
            </div>
            <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Per subject</p>
              <p className="mt-1 text-2xl font-bold text-primary sm:text-3xl">5</p>
            </div>
          </div>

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
