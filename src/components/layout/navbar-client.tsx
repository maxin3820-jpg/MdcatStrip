"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "./navbar";
import type { User } from "@supabase/supabase-js";

// Lightweight wrapper — reads session from local cookie, no server round-trip
export function NavbarClient() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
  }, []);

  // Render navbar immediately with null user (shows Login/Signup),
  // then update once session is confirmed — avoids layout shift on most visits
  return <Navbar user={ready ? user : null} />;
}
