"use client"

import type { ReactNode } from "react"

/**
 * Stub for `@farcaster/mini-app-solana`: the published package declares `engines.node >= 22.11`,
 * while this app targets Node 20. Privy lists the module as an optional peer; we only need
 * the module graph to resolve. Ayudantech does not use Farcaster Mini App flows.
 */
export function FarcasterSolanaProvider({
  children,
}: {
  endpoint: string
  children: ReactNode
}) {
  return <>{children}</>
}

export class FarcasterSolanaWallet {}
