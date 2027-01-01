import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
      ...(process.env.SEADRIFT_PREVIEW_ONLY !== "0" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
    ] }];
  },
  async redirects() {
    return [{ source: "/careers-demo.html", destination: "/contact", permanent: false }];
  },
  // Photo uploads from the owner dashboard (phone photos run 5–10 MB).
  experimental: {
    serverActions: {
      bodySizeLimit: "40mb",
    },
    // proxy.ts guards /admin, so uploads pass through it as well.
    proxyClientMaxBodySize: "40mb",
  },
  poweredByHeader: false,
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
