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
  async headers() {
    return process.env.SEADRIFT_PREVIEW_ONLY === "1" ? [{source: "/:path*", headers: [{key: "X-Robots-Tag", value: "noindex, nofollow"}]}] : [];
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
