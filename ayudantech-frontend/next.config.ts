import type { NextConfig } from "next"
import path from "path"

const farcasterMiniAppSolanaStub = path.resolve(
  process.cwd(),
  "src/lib/stubs/farcaster-mini-app-solana.tsx"
)

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  // Hostnames only (Next matches Origin/Referer host, not host:port). Add LAN hosts locally if needed.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  turbopack: {
    root: process.cwd(),
    resolveAlias: {
      "@farcaster/mini-app-solana": "./src/lib/stubs/farcaster-mini-app-solana.tsx",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@farcaster/mini-app-solana": farcasterMiniAppSolanaStub,
    }
    return config
  },
}

export default nextConfig
