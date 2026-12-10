/**
 * Resource Hints Component - Mobile Performance Optimized
 * CRITICAL: Removed Supabase preconnect - causes 872ms TTFB delay on mobile
 * Auth queries now happen client-side after paint
 */

export function ResourceHints() {
  return (
    <>
      {/* REMOVED: Supabase preconnect - too slow on mobile networks
          Homepage no longer fetches from Supabase on initial load */}
      
      {/* Mobile viewport optimization */}
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
      
      {/* Preload critical CSS for LCP */}
      <link rel="preload" href="/_next/static/css/app/layout.css" as="style" />
    </>
  );
}
