'use client'

import { type ReactNode } from "react"
import { PrivyProvider } from "@privy-io/react-auth"
import { toSolanaWalletConnectors } from "@privy-io/react-auth/solana"

type SolanaProviderProps = {
  children: ReactNode
}

export function SolanaProvider({ children }: SolanaProviderProps) {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID ?? ""

  if (!appId) {
    return <>{children}</>
  }

  return (
    <PrivyProvider
      appId={appId}
      config={{
        appearance: {
          walletChainType: "solana-only",
        },
        loginMethods: ["email", "google", "wallet"],
        embeddedWallets: {
          createOnLogin: "users-without-wallets",
        },
        externalWallets: {
          solana: {
            connectors: toSolanaWalletConnectors({
              shouldAutoConnect: false,
            }),
          },
        },
      }}
    >
      {children}
    </PrivyProvider>
  )
}
