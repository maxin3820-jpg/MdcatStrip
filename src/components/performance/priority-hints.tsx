/**
 * Priority Hints Component
 * Tells browser what to prioritize for fastest LCP
 */
export function PriorityHints() {
  return (
    <>
      {/* Priority hint for hero heading (LCP element) */}
      <link
        rel="preload"
        as="font"
        href="/_next/static/media/inter-latin.woff2"
        type="font/woff2"
        crossOrigin="anonymous"
        // @ts-ignore - fetchpriority is valid
        fetchpriority="high"
      />
      
      {/* Prefetch critical navigation */}
      <link rel="prefetch" href="/practice" />
      <link rel="prefetch" href="/past-papers" />
    </>
  );
}
