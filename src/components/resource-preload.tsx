/**
 * Preload critical resources for faster page loads
 * This component should be placed in layouts that need fast data access
 */

export function ResourcePreload() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  
  if (!supabaseUrl) return null;

  return (
    <>
      {/* Preconnect to Supabase - saves 100-300ms on first request */}
      <link rel="preconnect" href={supabaseUrl} crossOrigin="anonymous" />
      <link rel="dns-prefetch" href={supabaseUrl} />
      
      {/* Preload critical API endpoints (most frequently accessed) */}
      <link
        rel="prefetch"
        href={`${supabaseUrl}/rest/v1/chapters?select=name,sort_order`}
        as="fetch"
        crossOrigin="anonymous"
      />
    </>
  );
}
