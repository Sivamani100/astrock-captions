import type { NextConfig } from "next";

const STUDIO_ISOLATION_HEADERS = [
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin",
  },
  {
    key: "Cross-Origin-Embedder-Policy",
    value: "require-corp",
  },
];

const WORKER_ASSET_HEADERS = [
  {
    key: "Cross-Origin-Embedder-Policy",
    value: "require-corp",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
];

const nextConfig: NextConfig = {
  turbopack: {
    root: import.meta.dirname,
  },
  async headers() {
    return [
      {
        source: "/studio",
        headers: STUDIO_ISOLATION_HEADERS,
      },
      {
        source: "/studio/:path*",
        headers: STUDIO_ISOLATION_HEADERS,
      },
      {
        source: "/_next/static/:path*",
        headers: WORKER_ASSET_HEADERS,
      },
      {
        source: "/ffmpeg/:path*",
        headers: WORKER_ASSET_HEADERS,
      },
    ];
  },
};

export default nextConfig;
