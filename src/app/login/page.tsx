"use client";
import { AuthForm } from "@/components/auth/auth-form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LoginPageInner() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  return <AuthForm next={next} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthForm next="/dashboard" />}>
      <LoginPageInner />
    </Suspense>
  );
}
