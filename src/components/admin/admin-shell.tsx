"use client";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, BarChart3, MessageSquare,
  BookOpen, FileText, Info, Settings, Tag, Library,
  LogOut, ShieldCheck, Menu, X, Database, Crown, CreditCard,
} from "lucide-react";

const links = [
  { href: "/admin",               label: "Overview",        icon: LayoutDashboard },
  { href: "/admin/students",      label: "Students",        icon: Users           },
  { href: "/admin/analytics",     label: "Analytics",       icon: BarChart3       },
  { href: "/admin/complaints",    label: "Complaints",      icon: MessageSquare   },
  { href: "/admin/payments",      label: "Payments",        icon: CreditCard      },
  { href: "/admin/subscriptions", label: "Subscriptions",   icon: Crown           },
  { href: "/admin/questions",     label: "Questions",       icon: Database        },
  { href: "/admin/subjects",      label: "Subjects & MCQs", icon: BookOpen        },
  { href: "/admin/past-papers",   label: "Past Papers",     icon: FileText        },
  { href: "/admin/chapters",      label: "Chapters",        icon: Library         },
  { href: "/admin/pricing",       label: "Pricing",         icon: Tag             },
  { href: "/admin/about",         label: "About Section",   icon: Info            },
  { href: "/admin/settings",      label: "Settings",        icon: Settings        },
];

const titles: Record<string, string> = {
  "/admin":               "Overview",
  "/admin/students":      "Students",
  "/admin/analytics":     "Analytics",
  "/admin/complaints":    "Complaints",
  "/admin/payments":      "Payments",
  "/admin/subscriptions": "Subscriptions",
  "/admin/questions":     "Questions",
  "/admin/subjects":      "Subjects & MCQs",
  "/admin/past-papers":   "Past Papers",
  "/admin/chapters":      "Chapters",
  "/admin/pricing":       "Pricing",
  "/admin/about":         "About Section",
  "/admin/settings":      "Settings",
};

interface AdminShellProps {
  email: string;
  children: React.ReactNode;
}

export function AdminShell({ email, children }: AdminShellProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const title = Object.entries(titles)
    .filter(([href]) => pathname === href || pathname.startsWith(href + "/"))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] ?? "Admin";

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
  }

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));
        return (
          <Link key={href} href={href} onClick={onClick}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground"
            )}>
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 shrink-0 flex-col border-r bg-white sticky top-0 h-screen">
        <div className="flex items-center gap-2 border-b px-5 py-4">
          <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />
          <span className="text-sm font-bold text-foreground">MdcatStrip</span>
          <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Admin</span>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Management</p>
          <NavLinks />
        </nav>
        <div className="border-t px-3 py-3">
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-slate-100 hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col min-w-0">

        {/* Topbar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="flex shrink-0 items-center justify-center rounded-md p-1.5 text-muted-foreground hover:bg-slate-100 md:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" />
              <h1 className="truncate text-sm font-semibold text-foreground">{title}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden max-w-[160px] truncate text-xs text-muted-foreground sm:block">{email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-slate-100 hover:text-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto px-3 py-5 sm:px-6 sm:py-8">{children}</main>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <nav
            className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                <span className="text-sm font-bold">MdcatStrip Admin</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Management</p>
              <NavLinks onClick={() => setOpen(false)} />
            </div>
            <div className="border-t px-5 py-4">
              <p className="mb-3 truncate text-xs text-muted-foreground">{email}</p>
              <button
                onClick={signOut}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
