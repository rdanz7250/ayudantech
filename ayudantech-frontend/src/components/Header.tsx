"use client"

import { Wallet } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { NotificationsPanel } from "@/components/notifications-panel"
import { WalletButton } from "@/components/WalletButton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

interface HeaderProps {
  mode: "client" | "professional"
  onModeChange: (mode: "client" | "professional") => void
}

export function Header({ mode, onModeChange }: HeaderProps) {
  const { connected, publicKey, googleProfile } = useAuthWallet()
  const walletLabel = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : "Sin conectar"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface-elevated/95 backdrop-blur supports-[backdrop-filter]:bg-surface-elevated/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">A</div>
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Ayudantech
          </span>
        </div>

        <div className="hidden items-center gap-4 rounded-full bg-secondary px-4 py-2 md:flex">
          <span className={`text-sm font-medium transition-colors ${mode === "client" ? "text-primary" : "text-muted-foreground"}`}>
            Modo: Contratar
          </span>
          <Switch
            checked={mode === "professional"}
            onCheckedChange={(checked) => onModeChange(checked ? "professional" : "client")}
          />
          <span className={`text-sm font-medium transition-colors ${mode === "professional" ? "text-emerald" : "text-muted-foreground"}`}>
            Modo: Ofrecer Servicios
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-border px-4 py-2 sm:flex">
            <Wallet className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">{walletLabel}</span>
            <span className={`text-xs ${connected ? "text-emerald" : "text-muted-foreground"}`}>
              {connected ? "Devnet" : "Offline"}
            </span>
          </div>
          <WalletButton />
          <NotificationsPanel />
          <Avatar className="h-8 w-8">
            <AvatarImage src={googleProfile.imageUrl} alt={googleProfile.name || "Usuario"} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {googleProfile.name ? googleProfile.name.slice(0, 2).toUpperCase() : "AT"}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}