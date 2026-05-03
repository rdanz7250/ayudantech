"use client"

import { Button } from "@/components/ui/button"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

export function WalletButton() {
  const { connected, ready, loginWithGoogle, logout } = useAuthWallet()
  const hasPrivyAppId = Boolean(process.env.NEXT_PUBLIC_PRIVY_APP_ID)

  if (!ready) {
    return (
      <Button disabled className="rounded-lg px-4 py-2 text-sm">
        Cargando...
      </Button>
    )
  }

  if (!hasPrivyAppId) {
    return (
      <Button disabled variant="outline" className="rounded-lg px-4 py-2 text-sm">
        Configura NEXT_PUBLIC_PRIVY_APP_ID
      </Button>
    )
  }

  return connected ? (
    <Button
      variant="outline"
      className="rounded-lg px-4 py-2 text-sm"
      onClick={() => void logout()}
    >
      Cerrar sesion
    </Button>
  ) : (
    <Button
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      onClick={() => void loginWithGoogle()}
    >
      Continuar con Google
    </Button>
  )
}
