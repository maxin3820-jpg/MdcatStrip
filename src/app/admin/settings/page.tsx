import { createClient } from "@/lib/supabase/server";
import { Settings, ShieldCheck, Mail } from "lucide-react";
import { ADMIN_EMAIL } from "@/lib/admin";

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-700">
          <Settings className="h-5 w-5 text-slate-300" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-sm text-slate-400">Admin account & configuration</p>
        </div>
      </div>

      {/* Admin account */}
      <div className="mb-5 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 font-semibold text-white">Admin Account</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Admin Email</p>
                <p className="text-sm font-medium text-white">{user?.email}</p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </span>
          </div>
        </div>
      </div>

      {/* Config info */}
      <div className="mb-5 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 font-semibold text-white">Configuration</h2>
        <div className="space-y-3 text-sm">
          {[
            { key: "Admin Email",    value: ADMIN_EMAIL,                      file: "src/lib/admin.ts"            },
            { key: "Supabase URL",   value: "Set in .env.local",               file: ".env.local"                  },
            { key: "Site URL",       value: process.env.NEXT_PUBLIC_SITE_URL ?? "Not set", file: ".env.local"     },
            { key: "Next.js",        value: "15.5.29",                         file: "package.json"                },
          ].map((c) => (
            <div key={c.key} className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3">
              <div>
                <p className="text-xs text-slate-400">{c.key}</p>
                <p className="font-medium text-white">{c.value}</p>
              </div>
              <code className="text-xs text-slate-500">{c.file}</code>
            </div>
          ))}
        </div>
      </div>

      {/* Supabase SQL */}
      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900 p-5">
        <p className="text-sm font-semibold text-slate-300 mb-2">Database Setup</p>
        <p className="text-sm text-slate-400">
          Run the SQL from the README in Supabase SQL Editor to create the <code className="text-amber-400">profiles</code> table.
          Without it, the Students and Analytics pages will show no data.
        </p>
      </div>
    </div>
  );
}
