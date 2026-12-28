import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // The questions page used to be here. Old links still work.
  redirects: async () => [{ source: "/questions", destination: "/", permanent: false }],
};

export default nextConfig;
