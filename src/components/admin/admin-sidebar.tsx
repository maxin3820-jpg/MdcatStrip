"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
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

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-56 shrink-0 flex-col border-r border-border bg-white sticky top-0 h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b px-5 py-4">
        <Logo size="sm" />
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Management
        </p>
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
              )}>
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t px-5 py-3">
        <p className="text-xs text-muted-foreground">MdcatStrip Admin</p>
      </div>
    </aside>
  );
}
