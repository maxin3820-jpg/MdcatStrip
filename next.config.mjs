/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,

  // Allow LAN access from other devices during development
  allowedDevOrigins: ['192.168.56.1'],

  // Image optimization enabled
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Production optimizations
  reactStrictMode: true, // Catch performance issues early

  // Faster page transitions & better performance
  experimental: {
    optimisticClientCache: true,
    // Optimize server actions
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  // Cache static assets aggressively
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          // Security headers
          {
            key: "X-Frame-Options",
            value: "DENY", // Prevent clickjacking
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // Prevent MIME sniffing
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      // Note: /_next/static is handled automatically by Next.js
      // Custom headers here can break dev mode
    ];
  },
};

export default nextConfig;
