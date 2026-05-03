"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { Header } from "@/components/Header"
import { ServiceSearch } from "@/components/service-search"
import { ProfessionalsList } from "@/components/professionals-list"
import { EscrowSection } from "@/components/EscrowSection"
import { ProfessionalDashboard } from "@/components/ProfessionalDashboard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useAuthWallet } from "@/hooks/use-auth-wallet"
import { UserType, useAyudantech } from "@/hooks/use-ayudantech"
import { useToast } from "@/hooks/use-toast"

export default function Home() {
  const hasPrivyAppId = Boolean(process.env.NEXT_PUBLIC_PRIVY_APP_ID)
  const { connected, ready, authenticated, loginWithGoogle, googleProfile, walletAddress } = useAuthWallet()
  const { createOrUpdateProfile, getMyProfile, contractReady } = useAyudantech()
  const { toast } = useToast()
  const [mode, setMode] = useState<"client" | "professional">("client")
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [needsOnboarding, setNeedsOnboarding] = useState(false)
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    nombre: "",
    descripcion: "",
    especialidad: "",
    tarifa: "0",
    userType: "cliente" as UserType,
  })

  useEffect(() => {
    if (!connected) {
      if (authenticated) {
        // Privy already authenticated; wait for wallet/program sync instead of bouncing to login UI.
        setIsLoadingProfile(true)
        return
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoadingProfile(false)
      setNeedsOnboarding(false)
      return
    }
    if (!contractReady) {
      // Wait for provider/program before hitting the contract.
      setIsLoadingProfile(true)
      return
    }

    const loadProfile = async () => {
      setIsLoadingProfile(true)
      try {
        const profile = await getMyProfile()
        if (!profile) {
          // Equivalent to setShowRegister(true): force onboarding for authenticated users without profile.
          setNeedsOnboarding(true)
          setProfileForm((prev) => ({
            ...prev,
            nombre: prev.nombre || googleProfile.name || "",
          }))
          return
        }

        setNeedsOnboarding(false)
        setProfileForm({
          nombre: profile.nombre,
          descripcion: profile.descripcion,
          especialidad: profile.especialidad,
          tarifa: profile.tarifa.toString(),
          userType: profile.userType,
        })
        if (profile.userType === "tecnico") setMode("professional")
      } catch {
        setNeedsOnboarding(true)
      } finally {
        setIsLoadingProfile(false)
      }
    }

    void loadProfile()
  }, [authenticated, connected, contractReady, getMyProfile, googleProfile.name])

  const roleLabel = useMemo(
    () => (profileForm.userType === "tecnico" ? "Trabajar" : profileForm.userType === "ambos" ? "Ambos" : "Contratar"),
    [profileForm.userType]
  )

  const handleOnboarding = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmittingProfile(true)
    try {
      await createOrUpdateProfile({
        nombre: profileForm.nombre,
        descripcion: profileForm.descripcion,
        especialidad: profileForm.especialidad,
        tarifa: profileForm.tarifa,
        userType: profileForm.userType,
      })
      setNeedsOnboarding(false)
      if (profileForm.userType === "tecnico") setMode("professional")
      toast({
        title: "Perfil listo",
        description: "Tu cuenta quedo registrada y lista para usar.",
      })
    } catch (error) {
      toast({
        title: "No pudimos crear tu perfil",
        description: error instanceof Error ? error.message : "Hubo un pequeno problema, intenta de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingProfile(false)
    }
  }

  if (!ready) {
    return <div className="min-h-screen bg-background" />
  }

  if (!connected) {
    if (authenticated) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-background p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Conectando tu wallet</CardTitle>
              <CardDescription>
                Tu sesion ya esta autenticada. Estamos terminando la sincronizacion para mostrar tu onboarding.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
      )
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Bienvenida a Ayudantech</CardTitle>
            <CardDescription>
              Sin friccion Web3: inicia con Google y tu wallet se crea automaticamente.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" disabled={!hasPrivyAppId} onClick={() => void loginWithGoogle()}>
              Continuar con Google
            </Button>
            <div className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
              No necesitas wallet. Entra con tu correo y nosotros nos encargamos del resto.
            </div>
            {!hasPrivyAppId && (
              <p className="text-xs text-destructive">
                Configura `NEXT_PUBLIC_PRIVY_APP_ID` para habilitar el login social.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              No necesitas entender wallets ni claves para empezar.
            </p>
          </CardContent>
        </Card>
      </main>
    )
  }

  if (!contractReady) {
    return <div className="min-h-screen bg-background" />
  }

  if (isLoadingProfile) {
    return <div className="min-h-screen bg-background" />
  }

  if (needsOnboarding) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Que quieres hacer hoy: Trabajar o Contratar?</CardTitle>
            <CardDescription>
              Completa tu perfil una sola vez. Wallet conectada: {walletAddress?.slice(0, 4)}...{walletAddress?.slice(-4)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={(event) => void handleOnboarding(event)}>
              <div className="grid gap-2">
                <Label htmlFor="nombre">Nombre</Label>
                <Input
                  id="nombre"
                  value={profileForm.nombre}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, nombre: event.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="descripcion">Descripcion</Label>
                <Textarea
                  id="descripcion"
                  value={profileForm.descripcion}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, descripcion: event.target.value }))
                  }
                  placeholder="Cuéntanos en qué te especializas"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="especialidad">Especialidad</Label>
                <Input
                  id="especialidad"
                  value={profileForm.especialidad}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, especialidad: event.target.value }))
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tarifa">Tarifa estimada (USDC)</Label>
                <Input
                  id="tarifa"
                  type="number"
                  min="0"
                  value={profileForm.tarifa}
                  onChange={(event) =>
                    setProfileForm((prev) => ({ ...prev, tarifa: event.target.value }))
                  }
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={profileForm.userType === "tecnico" ? "default" : "outline"}
                  onClick={() => setProfileForm((prev) => ({ ...prev, userType: "tecnico" }))}
                >
                  Trabajar
                </Button>
                <Button
                  type="button"
                  variant={profileForm.userType === "cliente" ? "default" : "outline"}
                  onClick={() => setProfileForm((prev) => ({ ...prev, userType: "cliente" }))}
                >
                  Contratar
                </Button>
                <Button
                  type="button"
                  variant={profileForm.userType === "ambos" ? "default" : "outline"}
                  onClick={() => setProfileForm((prev) => ({ ...prev, userType: "ambos" }))}
                >
                  Ambos
                </Button>
              </div>
              <Button disabled={isSubmittingProfile} type="submit" className="w-full">
                {isSubmittingProfile ? "Creando perfil..." : "Continuar en modo " + roleLabel}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header mode={mode} onModeChange={setMode} />

      {mode === "client" ? (
        <>
          <ServiceSearch query={searchQuery} onQueryChange={setSearchQuery} />
          <ProfessionalsList query={searchQuery} />
          <EscrowSection />
        </>
      ) : (
        <>
          <ProfessionalDashboard profile={profileForm} isProfileLoading={isLoadingProfile} />
          <EscrowSection />
        </>
      )}

      {/* Footer */}
      <footer className="border-t border-border bg-surface-elevated py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <img 
                src="/images/ayudantech-logo.jpg" 
                alt="Ayudantech Logo" 
                className="h-8 w-8 rounded-full object-cover"
              />
              <span className="font-semibold text-foreground">Ayudantech</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Pagos protegidos por Smart Contract • Identidades verificadas on-chain
            </p>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                Términos
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Privacidad
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                Ayuda
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}