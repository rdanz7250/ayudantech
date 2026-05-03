"use client"

import { useMemo, useState } from "react"
import { 
  User,
  Phone,
  Mail,
  Shield,
  Copy,
  Check,
  ExternalLink,
  BadgeCheck,
  AlertCircle
} from "lucide-react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

interface UserSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UserSettings({ open, onOpenChange }: UserSettingsProps) {
  const [copied, setCopied] = useState(false)
  const { googleProfile, publicKey } = useAuthWallet()
  const profileData = useMemo(() => ({
    name: googleProfile.name || "Usuario Ayudantech",
    email: "No disponible",
    phone: "No disponible",
  }), [googleProfile.name])
  
  const initials = useMemo(() => {
    return profileData.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("")
  }, [profileData.name])
  
  const walletAddress = publicKey?.toBase58() ?? "Sin wallet conectada"

  const copyToClipboard = () => {
    navigator.clipboard.writeText(walletAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-surface-elevated border-none rounded-3xl p-8 overflow-y-auto max-h-[90vh]">
        <DialogHeader className="mb-8">
          <DialogTitle className="text-2xl font-bold">Configuración de Cuenta</DialogTitle>
        </DialogHeader>

        <div className="space-y-8">
          <div className="flex items-center gap-6 p-6 rounded-2xl bg-secondary/30 border border-border">
            <Avatar className="h-20 w-20 border-2 border-primary">
              <AvatarImage src={googleProfile.imageUrl} alt={profileData.name} />
              <AvatarFallback className="bg-primary text-white text-2xl font-bold">{initials || "AT"}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-xl font-bold">{profileData.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-emerald/10 text-emerald border-none">Cliente Verificado</Badge>
                <BadgeCheck className="h-4 w-4 text-emerald" />
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={profileData.email} readOnly className="pl-10 bg-secondary/20" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Teléfono</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={profileData.phone} readOnly className="pl-10 bg-secondary/20" />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20">
            <h4 className="flex items-center gap-2 font-bold text-primary mb-4">
              <Shield className="h-5 w-5" /> Wallet Vinculada (Solana)
            </h4>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-surface-elevated border border-border">
              <code className="flex-1 text-xs font-mono text-muted-foreground truncate">{walletAddress}</code>
              <Button size="icon" variant="ghost" onClick={copyToClipboard} className="h-8 w-8">
                {copied ? <Check className="h-4 w-4 text-emerald" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Esta es tu dirección pública on-chain. Úsala para depositar fondos en tu Escrow.
            </p>
          </div>

          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
            <h3 className="flex items-center gap-2 font-semibold text-destructive mb-2">
              <AlertCircle className="h-5 w-5" /> Zona Crítica
            </h3>
            <p className="text-xs text-muted-foreground mb-4">Estas acciones no se pueden deshacer on-chain.</p>
            <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10">
              Desactivar Cuenta
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}