import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is built into plain files in out/, which Cloudflare Pages serves. There is no server.
  output: 'export',
  // With no server there is nothing to resize pictures, so they are served as they are
  images: { unoptimized: true },
};

export default nextConfig;
