import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
  // Photo uploads from the owner dashboard (phone photos run 5–10 MB).
  experimental: {
    serverActions: {
      bodySizeLimit: "40mb",
    },
    // proxy.ts guards /admin, so uploads pass through it as well.
    proxyClientMaxBodySize: "40mb",
  },
  images: {
    qualities: [75, 90],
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
