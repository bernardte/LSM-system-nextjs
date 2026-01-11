import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        hostname: "marshal-lms-nextjs.t3.storage.dev",
        port: "",
        protocol: "https"
      }
    ]
  }
};

export default nextConfig;
