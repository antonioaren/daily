import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@daily/shared", "@daily/database"],
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
