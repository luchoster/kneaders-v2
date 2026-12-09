import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@kneaders/content"],
  // Articles moved from /journal to /blog (the address the old site used).
  redirects: async () => [
    { source: "/journal", destination: "/blog", permanent: true },
    { source: "/journal/:slug", destination: "/blog/:slug", permanent: true },
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
};

export default nextConfig;
