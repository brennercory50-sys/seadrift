import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photo uploads from the owner dashboard (phone photos run 5–10 MB).
  experimental: {
    serverActions: {
      bodySizeLimit: "40mb",
    },
    // proxy.ts guards /admin, so uploads pass through it as well.
    proxyClientMaxBodySize: "40mb",
  },
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        ...(process.env.SEADRIFT_PREVIEW_ONLY === "1"
          ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
          : []),
      ],
    }];
  },
  images: {
    // The free Cloudflare demo serves original assets without a paid image binding.
    unoptimized: process.env.SEADRIFT_CLOUDFLARE_PREVIEW === "1",
    qualities: [60, 75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.seadriftobs.com",
        pathname: "/wp-content/**",
      },
    ],
  },
};

export default nextConfig;
