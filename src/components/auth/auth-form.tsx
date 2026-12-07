"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card, CardContent, CardDescription,
  CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Loader2, Mail, Lock } from "lucide-react";
import { Logo } from "@/components/logo";

/** Translate raw Supabase error messages into plain English. */
function friendlyError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials") || m.includes("invalid credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (m.includes("email not confirmed")) {
    return "Your email address has not been confirmed yet. Please check your inbox for the confirmation link we sent when you signed up.";
  }
  if (m.includes("user not found")) {
    return "No account found with that email address. Please sign up first.";
  }
  if (m.includes("too many requests") || m.includes("rate limit")) {
    return "Too many login attempts. Please wait a few minutes and try again.";
  }
  if (m.includes("network") || m.includes("fetch")) {
    return "Network error. Please check your internet connection and try again.";
  }
  // fall back to raw message if nothing matched
  return msg;
}

export function AuthForm({ next = "/dashboard" }: { next?: string }) {
  const router   = useRouter();
  const supabase = createClient();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(friendlyError(error.message));
      setLoading(false);
      return;
    }

    // Hard redirect instead of router.push to ensure cookies propagate
    window.location.href = next;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10">
      <Card className="w-full max-w-md shadow-lg">

        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center">
            <Logo size="lg" showText={false} />
          </div>
          <CardTitle className="text-xl sm:text-2xl">Welcome back</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Sign in to continue your MDCAT preparation
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="pl-9 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  className="pl-9 text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive sm:text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full text-sm" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-2 text-center text-xs text-muted-foreground sm:text-sm">
          <p>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Sign up free
            </Link>
          </p>
          <p className="text-xs text-muted-foreground">
            Signed up but email not confirmed?{" "}
            <ResendConfirmation email={email} supabase={supabase} />
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

/** Inline helper so users can resend the confirmation email. */
function ResendConfirmation({
  email,
  supabase,
}: {
  email: string;
  supabase: ReturnType<typeof createClient>;
}) {
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);

  async function resend() {
    if (!email) return;
    setLoading(true);
    await supabase.auth.resend({ type: "signup", email });
    setLoading(false);
    setSent(true);
  }

  if (sent) return <span className="text-green-600">Confirmation email sent!</span>;

  return (
    <button
      type="button"
      onClick={resend}
      disabled={loading || !email}
      className="font-medium text-primary hover:underline disabled:opacity-50"
    >
      {loading ? "Sending…" : "Resend confirmation email"}
    </button>
  );
}
