"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface HeroCTAProps {
  isLoggedIn: boolean;
}

export function HeroCTA({ isLoggedIn }: HeroCTAProps) {
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
      {isLoggedIn ? (
        <Link href="/dashboard" className="w-full sm:w-auto">
          <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">
            Go to dashboard <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      ) : (
        <>
          <Link href="/signup" className="w-full sm:w-auto">
            <Button size="lg" className="w-full gap-2 sm:w-auto sm:px-8">
              Start for free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto sm:px-8">
              Log in
            </Button>
          </Link>
        </>
      )}
    </div>
  );
}