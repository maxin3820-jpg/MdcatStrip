"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { LayoutDashboard, BarChart2, LogOut, ChevronDown, ShieldCheck, X, BookOpen, FileText, Home, Info, Tag, Layers } from "lucide-react";

const ADMIN_EMAIL = "mdcatstrip@gmail.com";

const NAV_LINKS = [
  { label: "Home",         href: "/",            icon: Home     },
  { label: "Practice",     href: "/practice",    icon: BookOpen },
  { label: "Chapter-wise", href: "/chapter-wise",icon: Layers   },
  { label: "Past Papers",  href: "/past-papers", icon: FileText },
  { label: "About",        href: "/about",       icon: Info     },
  { label: "Pricing",      href: "/pricing",     icon: Tag      },
];

export function NavbarClient() {
  const router   = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropOpen,   setDropOpen]   = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    sb.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: { subscription } } = sb.auth.onAuthStateChange((_e, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Close desktop dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  async function handleSignOut() {
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await sb.auth.signOut();
    setUserEmail(null);
    setDropOpen(false);
    setDrawerOpen(false);
    router.push("/");
    router.refresh();
  }

  const isAdmin  = userEmail === ADMIN_EMAIL;
  const loggedIn = !!userEmail;
  const initials = userEmail ? userEmail[0].toUpperCase() : "";

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-sm">
              <svg viewBox="0 0 36 36" fill="none" className="h-[60%] w-[60%]">
                <path d="M4 28V8L12 20L18 10L24 20L32 8V28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="18" cy="6" r="2.5" fill="#93C5FD" />
              </svg>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Mdcat<span className="text-blue-600">Strip</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <Link key={l.label} href={l.href} prefetch={true}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}>
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop auth */}
          <div className="hidden lg:flex items-center gap-2">
            {loggedIn ? (
              <>
                {isAdmin && (
                  <Link href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-600 transition-colors">
                    <ShieldCheck className="h-3.5 w-3.5" /> Admin
                  </Link>
                )}
                <div className="relative" ref={dropRef}>
                  <button
                    onClick={() => setDropOpen((o) => !o)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {initials}
                    </div>
                    <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${dropOpen ? "rotate-180" : ""}`} />
                  </button>
                  {dropOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                      <div className="border-b px-3 pb-2 mb-1">
                        <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
                      </div>
                      <Link href="/dashboard" onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                        <LayoutDashboard className="h-4 w-4 text-slate-400" /> Dashboard
                      </Link>
                      <Link href="/analytics" onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                        <BarChart2 className="h-4 w-4 text-slate-400" /> Analytics
                      </Link>
                      <div className="border-t mt-1 pt-1">
                        <button onClick={handleSignOut}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login"
                  className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                  Log in
                </Link>
                <Link href="/signup"
                  className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile — right side */}
          <div className="flex items-center gap-2 lg:hidden">
            {/* Avatar pill when logged in */}
            {loggedIn && (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shrink-0">
                {initials}
              </div>
            )}
            {/* Hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 active:bg-slate-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />

          {/* Drawer panel — slides in from left */}
          <div
            className="absolute left-0 top-0 h-full w-80 max-w-[88vw] flex flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <Link href="/" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700">
                  <svg viewBox="0 0 36 36" fill="none" className="h-5 w-5">
                    <path d="M4 28V8L12 20L18 10L24 20L32 8V28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-base font-extrabold tracking-tight text-slate-900">
                  Mdcat<span className="text-blue-600">Strip</span>
                </span>
              </Link>
              <button
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex flex-1 flex-col overflow-y-auto">

              {/* User info (when logged in) */}
              {loggedIn && (
                <div className="mx-4 mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-blue-900">Signed in</p>
                      <p className="truncate text-xs text-blue-700/80">{userEmail}</p>
                    </div>
                    {isAdmin && (
                      <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Nav links */}
              <div className="px-3 pt-4 pb-2">
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Navigation
                </p>
                {NAV_LINKS.map((l) => {
                  const active = pathname === l.href;
                  return (
                    <Link
                      key={l.label}
                      href={l.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                        active
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active ? "bg-blue-100" : "bg-slate-100"
                      }`}>
                        <l.icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
                      </span>
                      {l.label}
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-500" />
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Account section */}
              <div className="border-t border-slate-100 px-3 pt-3 pb-2 mt-1">
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Account
                </p>
                {loggedIn ? (
                  <>
                    {isAdmin && (
                      <Link href="/admin" onClick={() => setDrawerOpen(false)}
                        className="flex items-center gap-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-100 transition-colors mb-1">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                          <ShieldCheck className="h-4 w-4 text-amber-600" />
                        </span>
                        Admin Panel
                      </Link>
                    )}
                    <Link href="/dashboard" onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <LayoutDashboard className="h-4 w-4 text-slate-500" />
                      </span>
                      Dashboard
                    </Link>
                    <Link href="/analytics" onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <BarChart2 className="h-4 w-4 text-slate-500" />
                      </span>
                      Analytics
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <LogOut className="h-4 w-4 text-slate-500 rotate-180" />
                      </span>
                      Log in
                    </Link>
                    <Link href="/signup" onClick={() => setDrawerOpen(false)}
                      className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                      Get started — it&apos;s free
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Drawer footer */}
            {loggedIn && (
              <div className="border-t border-slate-100 p-4">
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 transition-colors"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
