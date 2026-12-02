/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Netlify — disables the standalone output mode
  // so @netlify/plugin-nextjs can handle routing properly
  output: undefined,

  images: {
    // Allow Netlify's image CDN
    unoptimized: false,
  },

  // Silence the metadataBase warning
  experimental: {},
};

export default nextConfig;
