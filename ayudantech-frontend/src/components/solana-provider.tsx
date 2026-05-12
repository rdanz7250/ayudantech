'use client'

import { type ReactNode, useMemo } from "react"
import { PrivyProvider, type PrivyClientConfig } from "@privy-io/react-auth"
import {
  defaultSolanaRpcsPlugin,
  toSolanaWalletConnectors,
} from "@privy-io/react-auth/solana"
import {
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  devnet,
} from "@solana/kit"
import { PRIVY_APP_ID } from "@/lib/privy-app-id"

const DEVNET_HTTP = "https://api.devnet.solana.com"
const DEVNET_WS = "wss://api.devnet.solana.com"

type SolanaProviderProps = {
  children: ReactNode
}

export function SolanaProvider({ children }: SolanaProviderProps) {
  const privyConfig = useMemo(
    (): PrivyClientConfig => ({
      appearance: {
        walletChainType: "solana-only",
      },
      loginMethods: ["email", "google", "wallet"],
      plugins: [defaultSolanaRpcsPlugin()],
      solana: {
        rpcs: {
          "solana:devnet": {
            rpc: createSolanaRpc(devnet(DEVNET_HTTP)),
            rpcSubscriptions: createSolanaRpcSubscriptions(devnet(DEVNET_WS)),
            blockExplorerUrl: "https://explorer.solana.com?cluster=devnet",
          },
        },
      },
      embeddedWallets: {
        solana: {
          createOnLogin: "users-without-wallets",
        },
      },
      externalWallets: {
        solana: {
          connectors: toSolanaWalletConnectors({
            shouldAutoConnect: false,
          }),
        },
      },
    }),
    []
  )

  if (!PRIVY_APP_ID.trim()) {
    return <>{children}</>
  }

  return (
    <PrivyProvider appId={PRIVY_APP_ID} config={privyConfig}>
      {children}
    </PrivyProvider>
  )
}
