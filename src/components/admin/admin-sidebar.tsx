"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import {
  LayoutDashboard, Users, BarChart3, MessageSquare,
  BookOpen, FileText, Info, Settings, LogOut, ShieldCheck,
} from "lucide-react";

const links = [
  { href: "/admin",              label: "Overview",         icon: LayoutDashboard },
  { href: "/admin/students",     label: "Students",         icon: Users           },
  { href: "/admin/analytics",    label: "Analytics",        icon: BarChart3       },
  { href: "/admin/complaints",   label: "Complaints",       icon: MessageSquare   },
  { href: "/admin/subjects",     label: "Subjects & MCQs",  icon: BookOpen        },
  { href: "/admin/past-papers",  label: "Past Papers",      icon: FileText        },
  { href: "/admin/about",        label: "About Section",    icon: Info            },
  { href: "/admin/settings",     label: "Settings",         icon: Settings        },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-900 sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
        <ShieldCheck className="h-5 w-5 text-amber-400 shrink-0" />
        <span className="font-bold text-amber-400 text-sm">Admin Panel</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-amber-500/20 text-amber-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}>
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="border-t border-slate-800 p-3">
        <button onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
