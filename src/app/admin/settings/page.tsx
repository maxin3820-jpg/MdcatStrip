import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/admin";
import { ShieldCheck, Mail } from "lucide-react";

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="mx-auto max-w-2xl space-y-5">

      {/* Admin account */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-foreground">Admin Account</h2>
        <div className="flex items-center justify-between rounded-lg border bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="text-sm font-medium text-foreground">{user?.email}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin
          </span>
        </div>
      </div>

      {/* Config */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-foreground">Configuration</h2>
        <div className="space-y-2.5">
          {[
            { key: "Admin Email",  value: ADMIN_EMAIL,                                        file: "src/lib/admin.ts"  },
            { key: "Site URL",     value: process.env.NEXT_PUBLIC_SITE_URL ?? "Not set",      file: ".env.local"        },
            { key: "Next.js",      value: "16.5.0",                                          file: "package.json"      },
          ].map((c) => (
            <div key={c.key} className="rounded-lg border bg-slate-50 px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{c.key}</p>
                  <p className="text-sm font-medium text-foreground break-all">{c.value}</p>
                </div>
                <code className="shrink-0 text-xs text-muted-foreground">{c.file}</code>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DB note */}
      <div className="rounded-xl border border-dashed p-5">
        <p className="text-sm font-semibold text-foreground mb-1">Database Setup</p>
        <p className="text-sm text-muted-foreground">
          Run the SQL from the README in Supabase SQL Editor to create the <code className="text-primary">profiles</code> table.
        </p>
      </div>
    </div>
  );
}
