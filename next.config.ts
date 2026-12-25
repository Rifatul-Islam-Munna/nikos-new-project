import type { NextConfig } from "next";

const storagePublicUrl = process.env.STORAGE_PUBLIC_URL?.trim();
const r2UploadsUrls = [
  process.env.R2_IMAGE_UPLOADS_URL?.trim(),
  storagePublicUrl ? `${storagePublicUrl.replace(/\/+$/, "")}/uploads` : undefined,
];
const r2Images: URL[] = [];
for (const r2UploadsUrl of r2UploadsUrls) {
  if (!r2UploadsUrl) continue;
  const url = URL.parse(r2UploadsUrl);
  if (!url || url.protocol !== "https:" || url.port || url.username || url.password ||
      url.search || url.hash || !/^[a-z0-9.-]+$/i.test(url.hostname) ||
      !/^(?:\/[a-z0-9_-]+)*\/uploads\/?$/i.test(url.pathname)) {
    throw new Error("R2_IMAGE_UPLOADS_URL or STORAGE_PUBLIC_URL must resolve to an HTTPS uploads directory.");
  }
  r2Images.push(new URL(url.pathname.replace(/\/$/, "") + "/**", url.origin));
}

const nextConfig: NextConfig = {
  ...(process.env.DOCKER_BUILD === "1" ? { output: "standalone" as const } : {}),
  ...(r2Images.length ? { images: { remotePatterns: r2Images } } : {}),
  experimental: {
    serverActions: {
      allowedOrigins: ["nikosarvanitidis.com"],
    },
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
