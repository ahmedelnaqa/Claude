import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These run only on the server and must not be bundled.
  serverExternalPackages: ["@react-pdf/renderer", "mammoth"],
};

export default nextConfig;
