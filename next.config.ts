import type { NextConfig } from "next";

/** FastAPI backend (backend/). Browser calls to /api/... and /uploads/... are forwarded to it. */
const apiUrl = process.env.API_URL?.trim().replace(/\/$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    // Photos uploaded from the admin (STORAGE=cloudinary).
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  async rewrites() {
    if (!apiUrl) return [];
    // Default (afterFiles) rewrites: the site's own routes, such as
    // /api/revalidate, are matched first.
    return [
      { source: "/api/:path*", destination: `${apiUrl}/api/:path*` },
      { source: "/uploads/:path*", destination: `${apiUrl}/uploads/:path*` },
    ];
  },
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
