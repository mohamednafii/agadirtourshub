import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The website has one root layout per language group: app/global-not-found.tsx serves unknown addresses.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  // English has no prefix: a single address per page.
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path+", destination: "/:path+", permanent: true },
  ],
  // Node packages used by the API routes (app/api), loaded from node_modules at runtime.
  serverExternalPackages: ["mysql2", "nodemailer"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    // 1440 and 2560 fill the big gaps in the default list, so phones do not jump to 1920 and 3840.
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2560, 3840],
    // Photos uploaded from the admin when STORAGE=cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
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
