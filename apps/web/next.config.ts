import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/* Next.js injects inline bootstrap scripts, so script-src needs 'unsafe-inline' unless nonces are
   adopted (which would force dynamic rendering). Dev additionally needs 'unsafe-eval' for HMR. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://images.unsplash.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.sanity.io https://*.api.sanity.io",
  "media-src 'self' https://cdn.sanity.io",
  // Recipe videos in blog posts are YouTube embeds (privacy-enhanced domain).
  "frame-src 'self' https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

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
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
