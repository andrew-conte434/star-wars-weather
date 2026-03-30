import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "starwars-visualguide.com",
      },
    ],
  },
};

export default nextConfig;
