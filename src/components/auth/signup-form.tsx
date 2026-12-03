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
import { Loader2, User, Mail, Phone, GraduationCap, Lock } from "lucide-react";
import { Logo } from "@/components/logo";

const UNIVERSITIES: { group: string; options: string[] }[] = [
  {
    group: "Punjab",
    options: [
      "KEMU — King Edward Medical University, Lahore",
      "AIMC — Allama Iqbal Medical College, Lahore",
      "FJMU — Fatima Jinnah Medical University, Lahore",
      "Nishtar — Nishtar Medical University, Multan",
      "RMU — Rawalpindi Medical University, Rawalpindi",
    ],
  },
  {
    group: "Sindh",
    options: [
      "DUHS — Dow University of Health Sciences, Karachi",
      "JSMU — Jinnah Sindh Medical University, Karachi",
      "LUMHS — Liaquat University of Medical & Health Sciences, Jamshoro",
      "SMBBMU — Shaheed Mohtarma Benazir Bhutto Medical University, Larkana",
      "AKU — Aga Khan University, Karachi",
    ],
  },
  {
    group: "Other",
    options: [
      "Not decided yet",
    ],
  },
];

export function SignupForm() {
  const router   = useRouter();
  const supabase = createClient();

  const [name,       setName]       = useState("");
  const [email,      setEmail]      = useState("");
  const [whatsapp,   setWhatsapp]   = useState("");
  const [university, setUniversity] = useState("");
  const [password,   setPassword]   = useState("");
  const [confirm,    setConfirm]    = useState("");
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [success,    setSuccess]    = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Client-side validation
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^03\d{9}$/.test(whatsapp)) {
      setError("Enter a valid Pakistani WhatsApp number (e.g. 03001234567).");
      return;
    }
    if (!university) {
      setError("Please select your target university.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name:   name.trim(),
          whatsapp:    whatsapp.trim(),
          university:  university,
        },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10">
        <Card className="w-full max-w-md shadow-lg text-center">
          <CardHeader>
            <div className="flex justify-center mb-2">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <CardTitle className="text-xl">Account created!</CardTitle>
            <CardDescription className="text-sm mt-2">
              We&apos;ve sent a confirmation link to <strong>{email}</strong>.
              Please check your inbox and confirm your email, then log in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full">Go to login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10">
      <Card className="w-full max-w-lg shadow-lg">

        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center">
            <Logo size="lg" showText={false} />
          </div>
          <CardTitle className="text-xl sm:text-2xl">Create your account</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Join 50,000+ students preparing for MDCAT
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Muhammad Ali"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="pl-9 text-sm"
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-9 text-sm"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* WhatsApp */}
            <div className="space-y-1.5">
              <Label htmlFor="whatsapp" className="text-sm font-medium">WhatsApp Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder="03001234567"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                  className="pl-9 text-sm"
                  autoComplete="tel"
                  maxLength={11}
                />
              </div>
              <p className="text-xs text-muted-foreground">Pakistani number starting with 03</p>
            </div>

            {/* Target University */}
            <div className="space-y-1.5">
              <Label htmlFor="university" className="text-sm font-medium">Target University</Label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none z-10" />
                <select
                  id="university"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer text-foreground"
                >
                  <option value="" disabled>Select your target university…</option>
                  {UNIVERSITIES.map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.options.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {/* Dropdown arrow */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="pl-9 text-sm"
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="confirm" className="text-sm font-medium">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  className={`pl-9 text-sm ${confirm && confirm !== password ? "border-red-400 focus-visible:ring-red-400" : confirm && confirm === password ? "border-green-400" : ""}`}
                  autoComplete="new-password"
                />
              </div>
              {confirm && confirm !== password && (
                <p className="text-xs text-red-500">Passwords do not match</p>
              )}
              {confirm && confirm === password && (
                <p className="text-xs text-green-600">✓ Passwords match</p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive sm:text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full text-sm" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create account
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              By signing up you agree to our terms of service.
            </p>
          </form>
        </CardContent>

        <CardFooter className="justify-center text-xs text-muted-foreground sm:text-sm">
          Already have an account?&nbsp;
          <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
