import { cache } from 'react';

// Request-level memoization for database queries
// Prevents duplicate fetches within the same request

export const getCachedChapterCount = cache(
  async (supabaseUrl: string, anonKey: string, table: string, subject: string, chapter: string): Promise<number> => {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/${table}?subject=eq.${encodeURIComponent(subject)}&chapter=eq.${encodeURIComponent(chapter)}&select=mcq_id`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          "Prefer": "count=exact",
          "Range-Unit": "items",
          "Range": "0-0",
        },
        next: { revalidate: 600 },
      }
    );
    if (!res.ok && res.status !== 206) return 0;
    const cr = res.headers.get("content-range");
    const m = cr?.match(/\/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  }
);

export const getCachedUserProfile = cache(
  async (supabase: any, userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("is_premium")
      .eq("user_id", userId)
      .single();
    return data;
  }
);
