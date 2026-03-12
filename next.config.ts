import withSerwist from "@serwist/next";

const withSerwistConfig = withSerwist({
  swSrc: "workers/serwist-worker.ts",
  swDest: "public/sw.js",
  // Only run serwist during production builds to avoid Turbopack conflicts in dev
  disable: process.env.NODE_ENV !== "production",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Declare empty turbopack config so Next.js 16 doesn't error when serwist adds a webpack config
  turbopack: {},
  images: {
    remotePatterns: [
      {
        protocol: "https" as const,
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/sign/**",
      },
      {
        protocol: "https" as const,
        hostname: "res.cloudinary.com",
      },
    ],
  },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default withSerwistConfig(nextConfig);
