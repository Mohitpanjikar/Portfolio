import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static files in `out`, hosted on Cloudflare Pages. No server, so images ship as they are.
  // Static export doesn't support `cacheComponents` or `partialPrefetching`, so leave those off.
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
