import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NavbarClient } from "@/components/layout/navbar-client";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarClient />

      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl font-bold sm:text-3xl">Your Analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Track your MDCAT preparation progress across all subjects
            </p>
          </div>

          <AnalyticsDashboard />
        </div>
      </main>
    </div>
  );
}
