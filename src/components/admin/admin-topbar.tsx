"use client";

import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut, ShieldCheck, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, BarChart3, MessageSquare,
  BookOpen, FileText, Info, Settings,
} from "lucide-react";

const links = [
  { href: "/admin",             label: "Overview",        icon: LayoutDashboard },
  { href: "/admin/students",    label: "Students",        icon: Users           },
  { href: "/admin/analytics",   label: "Analytics",       icon: BarChart3       },
  { href: "/admin/complaints",  label: "Complaints",      icon: MessageSquare   },
  { href: "/admin/subjects",    label: "Subjects & MCQs", icon: BookOpen        },
  { href: "/admin/past-papers", label: "Past Papers",     icon: FileText        },
  { href: "/admin/about",       label: "About Section",   icon: Info            },
  { href: "/admin/settings",    label: "Settings",        icon: Settings        },
];

// Page title map
const titles: Record<string, string> = {
  "/admin":             "Overview",
  "/admin/students":    "Students",
  "/admin/analytics":   "Analytics",
  "/admin/complaints":  "Complaints",
  "/admin/subjects":    "Subjects & MCQs",
  "/admin/past-papers": "Past Papers",
  "/admin/about":       "About Section",
  "/admin/settings":    "Settings",
};

interface AdminTopbarProps {
  email: string;
}

export function AdminTopbar({ email }: AdminTopbarProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  const title = titles[pathname] ?? "Admin";

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-white px-4 sm:px-6">
        {/* Mobile menu + title */}
        <div className="flex items-center gap-3">
          <button
            className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground hover:bg-slate-100 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />
            <h1 className="text-sm font-semibold text-foreground">{title}</h1>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:block">{email}</span>
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-1.5 text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </div>
      </header>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/20" />
          <nav className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="border-b px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Admin Panel</p>
            </div>
            <div className="flex flex-col gap-0.5 px-3 py-4">
              {links.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link key={href} href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
                    )}>
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </div>
            <div className="border-t px-5 py-4">
              <button onClick={handleSignOut}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
