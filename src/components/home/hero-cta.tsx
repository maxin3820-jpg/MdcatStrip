"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function HeroCTA() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      setLoggedIn(!!data.user);
      setReady(true);
    });
  }, []);

  if (!ready) {
    return (
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link href="/signup" className="w-full sm:w-auto">
          <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">Start for free <ArrowRight className="h-4 w-4" /></Button>
        </Link>
        <Link href="/login" className="w-full sm:w-auto">
          <Button variant="outline" size="lg" className="w-full sm:w-auto sm:px-8">Log in</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
      {loggedIn ? (
        <Link href="/dashboard" className="w-full sm:w-auto">
          <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">Go to dashboard <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      ) : (
        <>
          <Link href="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">Start for free <ArrowRight className="h-4 w-4" /></Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto sm:px-8">Log in</Button>
          </Link>
        </>
      )}
    </div>
  );
}