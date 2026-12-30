/** @type {import('next').NextConfig} */
const nextConfig = {
  // Listing/category images come from free-to-use sources (Unsplash)
  // and user uploads (ImgBB) — allow both hosts for next/image.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
    ],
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

module.exports = nextConfig;
