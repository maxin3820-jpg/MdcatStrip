/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,

  // Allow LAN access from other devices during development
  allowedDevOrigins: ['192.168.56.1'],

  images: {
    unoptimized: true,
  },

  // Faster page transitions — prefetch on hover
  experimental: {
    optimisticClientCache: true,
  },

  // Supabase domain allowed for any future images
  // No headers needed — avoids breaking dev mode
};

export default nextConfig;
