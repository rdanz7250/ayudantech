"use client"

import { useMemo } from "react"
import { usePrivy } from "@privy-io/react-auth"
import { useWallets } from "@privy-io/react-auth/solana"
import { PublicKey, Transaction, VersionedTransaction } from "@solana/web3.js"
import { hasPrivyAppId } from "@/lib/privy-app-id"

const DEVNET_CHAIN_CAIP = "solana:devnet"

const extractGoogleProfile = (user: unknown) => {
  const linkedAccounts = ((user as { linkedAccounts?: unknown[] })?.linkedAccounts ?? []) as Array<{
    type?: string
    name?: string
    profilePictureUrl?: string
  }>
  const googleAccount = linkedAccounts.find((account) => account.type?.includes("google"))

  return {
    name: googleAccount?.name ?? "",
    imageUrl: googleAccount?.profilePictureUrl ?? "",
  }
}

export function useAuthWallet() {
  let privyValues:
    | {
        ready: boolean
        authenticated: boolean
        user: unknown
        login: (input?: { loginMethods?: string[] }) => Promise<void>
        logout: () => Promise<void>
      }
    | null = null
  let wallets: Array<Record<string, unknown>> = []

  if (hasPrivyAppId) {
    try {
      const { ready, authenticated, user, login, logout } = usePrivy()
      privyValues = {
        ready,
        authenticated,
        user,
        login: login as (input?: { loginMethods?: string[] }) => Promise<void>,
        logout: logout as () => Promise<void>,
      }
      wallets = useWallets().wallets as unknown as Array<Record<string, unknown>>
    } catch {
      privyValues = null
    }
  }

  const ready = privyValues?.ready ?? !hasPrivyAppId
  const authenticated = privyValues?.authenticated ?? false
  const user = privyValues?.user ?? null
  const login = privyValues?.login
  const logout = privyValues?.logout

  const activeWallet = useMemo(() => {
    const privyWallet = wallets.find(
      (wallet) =>
        (wallet as { walletClientType?: string }).walletClientType === "privy" ||
        (wallet as { standardWallet?: { name?: string } }).standardWallet?.name === "Privy"
    )
    return privyWallet ?? wallets[0] ?? null
  }, [wallets])

  const publicKey = useMemo(() => {
    if (!activeWallet) return null
    try {
      return new PublicKey((activeWallet as { address: string }).address)
    } catch {
      return null
    }
  }, [activeWallet])

  const anchorWallet = useMemo(() => {
    if (!activeWallet || !publicKey) return null

    const signOne = async <T extends Transaction | VersionedTransaction>(tx: T): Promise<T> => {
      const serialized = tx.serialize({
        requireAllSignatures: false,
        verifySignatures: false,
      })
      const result = await (activeWallet as unknown as {
        signTransaction?: (input: {
          chain: string
          transaction: Uint8Array
        }) => Promise<{ signedTransaction?: Uint8Array } | Uint8Array>
      }).signTransaction?.({
        chain: DEVNET_CHAIN_CAIP,
        transaction: new Uint8Array(serialized),
      })

      const signedBytes =
        result && "signedTransaction" in (result as { signedTransaction?: Uint8Array })
          ? (result as { signedTransaction?: Uint8Array }).signedTransaction
          : (result as Uint8Array | undefined)

      if (!signedBytes || signedBytes.length === 0) {
        throw new Error("No se pudo firmar la transaccion.")
      }

      if (tx instanceof VersionedTransaction) {
        return VersionedTransaction.deserialize(Buffer.from(signedBytes)) as T
      }
      return Transaction.from(Buffer.from(signedBytes)) as T
    }

    return {
      publicKey,
      signTransaction: signOne,
      signAllTransactions: async <T extends Transaction | VersionedTransaction>(txs: T[]) =>
        Promise.all(txs.map((tx) => signOne(tx))),
    }
  }, [activeWallet, publicKey])

  const googleProfile = useMemo(() => extractGoogleProfile(user), [user])

  return {
    ready,
    authenticated,
    connected: Boolean(authenticated && publicKey),
    user,
    publicKey,
    walletAddress: publicKey?.toBase58() ?? null,
    anchorWallet,
    loginWithGoogle: async () => {
      if (!login || authenticated) return
      await login({
        loginMethods: ["google"],
      })
    },
    logout: async () => {
      if (!logout) return
      await logout()
    },
    googleProfile,
  }
}
