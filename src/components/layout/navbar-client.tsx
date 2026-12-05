"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

const ADMIN_EMAIL = "mdcatstrip@gmail.com";
const NAV_LINKS = [
  { label: "Home",          href: "/"              },
  { label: "Practice",      href: "/practice"      },
  { label: "Chapter-wise",  href: "/chapter-wise"  },
  { label: "Past Papers",   href: "/past-papers"   },
  { label: "About",         href: "/about"         },
  { label: "Pricing",       href: "/pricing"       },
];

export function NavbarClient() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [menuOpen, setMenuOpen]   = useState(false);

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

  async function handleSignOut() {
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await sb.auth.signOut();
    setUserEmail(null);
    router.push("/");
    router.refresh();
  }

  const isAdmin  = userEmail === ADMIN_EMAIL;
  const loggedIn = !!userEmail;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-md">
            <svg viewBox="0 0 36 36" fill="none" className="h-[62%] w-[62%]">
              <path d="M4 28V8L12 20L18 10L24 20L32 8V28" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="18" cy="6" r="2.5" fill="#93C5FD" />
            </svg>
            <div className="absolute inset-0 rounded-xl bg-white/10" />
          </div>
          <span className="text-xl font-extrabold leading-none tracking-tight text-slate-900">
            Mdcat<span className="text-blue-600">Strip</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.label} href={l.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900">
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth */}
        <div className="hidden items-center gap-2 md:flex">
          {loggedIn ? (
            <>
              {isAdmin && (
                <Link href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600 transition-colors">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Admin Panel
                </Link>
              )}
              <Link href="/analytics"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Analytics
              </Link>
              <Link href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Dashboard
              </Link>
              <button onClick={handleSignOut}
                className="inline-flex items-center rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login"
                className="inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Log in
              </Link>
              <Link href="/signup"
                className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen
            ? <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            : <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          }
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t bg-white px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-1 pt-3">
            {NAV_LINKS.map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                {l.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t pt-3">
              {loggedIn ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md bg-amber-500 px-3 py-2 text-sm font-medium text-white">
                      Admin Panel
                    </Link>
                  )}
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                    className="flex items-center rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Dashboard
                  </Link>
                  <Link href="/analytics" onClick={() => setMenuOpen(false)}
                    className="flex items-center rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    Analytics
                  </Link>
                  <button onClick={handleSignOut}
                    className="flex items-center justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600">
                    Log in
                  </Link>
                  <Link href="/signup" onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white">
                    Get started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
