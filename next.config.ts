import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "api.trevorbeats.com",
      pathname: "/trevor/uploads/**",
    },
  ],
},
};

export default nextConfig;
