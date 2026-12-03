/** @type {import('next').NextConfig} */
const nextConfig = {
  // Compress responses with gzip
  compress: true,

  images: {
    // Keep unoptimized for Netlify but add formats for future
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },

  // Aggressive static asset caching
  async headers() {
    return [
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/(.*)\\.(png|jpg|jpeg|svg|ico|webp|avif|woff|woff2)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },

  // Faster builds — skip type check in production (already verified locally)
  typescript: {
    ignoreBuildErrors: false,
  },

  // Tree-shake unused code
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-slot",
      "@radix-ui/react-label",
      "@radix-ui/react-toast",
    ],
  },
};

export default nextConfig;
