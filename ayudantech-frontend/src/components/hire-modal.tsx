"use client"

import { useState } from "react"
import { Shield, Loader2, CheckCircle2 } from "lucide-react"
import { PublicKey } from "@solana/web3.js"
import { useAyudantech } from "@/hooks/use-ayudantech"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Button } from "./ui/button"
import { Textarea } from "./ui/textarea"
import { Label } from "./ui/label"
import { Avatar, AvatarFallback } from "./ui/avatar"

interface Professional {
  id: string
  name: string
  avatar?: string
  specialty: string
  categoryId: number
  publicKey: string
  hourlyRateUSDC: number
}

interface HireModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  professional: Professional | null
}

export function HireModal({ open, onOpenChange, professional }: HireModalProps) {
  const [description, setDescription] = useState("")
  const [selectedService, setSelectedService] = useState<"diagnostico" | "mantenimiento" | "reparacion">(
    "diagnostico"
  )
  const [paymentMethod, setPaymentMethod] = useState<"web2" | "wallet">("web2")
  const [onrampProvider, setOnrampProvider] = useState<"stripe" | "moonpay">("stripe")
  const [isProcessing, setIsProcessing] = useState(false)
  const [step, setStep] = useState<"form" | "processing" | "success">("form")
  const { contractService } = useAyudantech()
  const { toast } = useToast()

  const serviceCatalog = {
    diagnostico: { label: "Diagnóstico", amountUSDC: 25 },
    mantenimiento: { label: "Mantenimiento", amountUSDC: 60 },
    reparacion: { label: "Reparación", amountUSDC: 120 },
  } as const

  const createOnrampSession = async () => {
    // Multi-onramp ready: backend session endpoint soporta estrategia con varios proveedores
    // (Stripe/MoonPay/P2P Gateway) sin cambiar el flujo principal de escrow.
    const response = await fetch("/api/onramp/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        provider: onrampProvider,
        amountUsd: serviceCatalog[selectedService].amountUSDC,
        serviceType: serviceCatalog[selectedService].label,
      }),
    })

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null
      throw new Error(payload?.error ?? "No se pudo iniciar el checkout Web2.")
    }

    return (await response.json()) as { checkoutUrl: string; sessionId: string }
  }

  const handleHire = async () => {
    if (!professional) return

    if (!description.trim()) {
      toast({
        title: "Falta informacion",
        description: "Agrega los detalles del trabajo antes de continuar.",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    setStep("processing")

    try {
      const generatedServiceId = Date.now()
      const tecnico = new PublicKey(professional.publicKey)

      if (paymentMethod === "web2") {
        const onrampSession = await createOnrampSession()
        if (typeof window !== "undefined") {
          window.open(onrampSession.checkoutUrl, "_blank", "noopener,noreferrer")
        }
        toast({
          title: "Checkout Web2 iniciado",
          description:
            "Abrimos el checkout de pago para la demo. Al confirmarse, la app continúa con USDC y escrow on-chain.",
        })
      }

      const result = await contractService({
        idServicio: generatedServiceId,
        montoEstimado: Math.max(1, Math.round(serviceCatalog[selectedService].amountUSDC)),
        idCategoria: professional.categoryId,
        tecnico,
      })

      setStep("success")
      toast({
        title: "Transaccion enviada",
        description: result.acceptanceSignature
          ? "Escrow creado y servicio aceptado por el tecnico."
          : "Escrow creado. El tecnico debe aceptar el servicio con su wallet para registrar su identidad on-chain.",
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo enviar la transaccion."

      setStep("form")
      toast({
        title: "No se pudo crear el servicio",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    setTimeout(() => setStep("form"), 300)
  }

  if (!professional) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden rounded-3xl border-none">
        {step === "form" && (
          <>
            <DialogHeader className="p-6 pb-0">
              <DialogTitle className="text-2xl font-bold">Contratar Profesional</DialogTitle>
              <DialogDescription>
                Los fondos se mantendrán seguros en un Smart Contract hasta que confirmes el trabajo.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/50">
                <Avatar className="h-12 w-12 border-2 border-primary">
                  <AvatarFallback className="bg-primary text-white">
                    {professional.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-foreground">{professional.name}</p>
                  <p className="text-sm text-muted-foreground">{professional.specialty}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-lg font-bold text-emerald">
                    ${serviceCatalog[selectedService].amountUSDC} USDC
                  </p>
                  <p className="text-xs text-muted-foreground">{serviceCatalog[selectedService].label}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Servicio y precio</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(Object.entries(serviceCatalog) as Array<
                    [keyof typeof serviceCatalog, (typeof serviceCatalog)[keyof typeof serviceCatalog]]
                  >).map(([key, service]) => (
                    <Button
                      key={key}
                      type="button"
                      variant={selectedService === key ? "default" : "outline"}
                      className="h-auto flex-col items-start gap-1 rounded-xl px-3 py-3 text-left"
                      onClick={() => setSelectedService(key)}
                    >
                      <span className="font-semibold">{service.label}</span>
                      <span className="text-xs opacity-80">${service.amountUSDC} USDC</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold">Detalles del trabajo</Label>
                <Textarea
                  id="description"
                  placeholder="Describe brevemente qué necesitas..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-xl min-h-[100px] bg-secondary/30"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-border bg-secondary/20 p-4">
                <Label className="text-sm font-semibold">Metodo de pago</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant={paymentMethod === "web2" ? "default" : "outline"}
                    className="h-auto flex-col items-start gap-1 rounded-xl px-3 py-3 text-left"
                    onClick={() => setPaymentMethod("web2")}
                  >
                    <span className="font-semibold">Pagar con Tarjeta de Credito / Apple Pay / Google Pay</span>
                    <span className="text-xs opacity-80">Checkout familiar tipo Web2</span>
                  </Button>
                  <Button
                    type="button"
                    variant={paymentMethod === "wallet" ? "default" : "outline"}
                    className="h-auto flex-col items-start gap-1 rounded-xl px-3 py-3 text-left"
                    onClick={() => setPaymentMethod("wallet")}
                  >
                    <span className="font-semibold">Pagar con saldo USDC</span>
                    <span className="text-xs opacity-80">Flujo directo on-chain</span>
                  </Button>
                </div>

                {paymentMethod === "web2" && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">Simulacion de Onramp</p>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={onrampProvider === "stripe" ? "default" : "outline"}
                          className="h-7 px-2 text-[11px]"
                          onClick={() => setOnrampProvider("stripe")}
                        >
                          Stripe Crypto Checkout
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={onrampProvider === "moonpay" ? "default" : "outline"}
                          className="h-7 px-2 text-[11px]"
                          onClick={() => setOnrampProvider("moonpay")}
                        >
                          MoonPay
                        </Button>
                      </div>
                    </div>
                    <div className="rounded-lg border border-dashed border-primary/30 bg-white p-3">
                      <p className="text-sm font-semibold text-foreground">
                        {onrampProvider === "stripe" ? "Stripe Checkout (Demo UI)" : "MoonPay Onramp (Demo UI)"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Pagas con tu tarjeta habitual y el sistema convierte automaticamente el pago a USDC.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-primary/10 p-4 border border-primary/20">
                <div className="flex items-center gap-2 text-primary">
                  <Shield className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Garantía Ayudantech</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Al confirmar, se creará un PDA en Solana que custodiará los fondos de forma descentralizada.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fondos protegidos. Autoliberacion en 48h tras completar el trabajo si no hay disputa.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Costo de procesamiento estimado: $0.50 USD.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Al pagar con tarjeta, los fondos se transforman automaticamente en Dolares Digitales (USDC) y quedan asegurados por el contrato inteligente.
                </p>
                <p className="mt-1 text-xs font-medium text-foreground">
                  Tu pago Web2 -&gt; USDC en la app -&gt; Escrow on-chain -&gt; Pago final al tecnico. Cero wallets, 100% Solana.
                </p>
              </div>

              <Button 
                className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90"
                onClick={handleHire}
                disabled={isProcessing}
              >
                {paymentMethod === "web2"
                  ? `Pagar y Depositar $${serviceCatalog[selectedService].amountUSDC} USD`
                  : `Confirmar y Depositar ${serviceCatalog[selectedService].amountUSDC} USDC`}
              </Button>
            </div>
          </>
        )}

        {step === "processing" && (
          <div className="p-12 flex flex-col items-center text-center space-y-6">
            <div className="relative">
              <Loader2 className="h-16 w-16 text-primary animate-spin" />
              <Shield className="h-6 w-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Procesando Transacción</h3>
              <p className="text-sm text-muted-foreground mt-2">
                {paymentMethod === "web2"
                  ? "Confirmando pago Web2 y convirtiendo a USDC antes de asegurar el escrow..."
                  : "Interactuando con el programa en Solana..."}
              </p>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="p-12 flex flex-col items-center text-center space-y-6">
            <div className="h-20 w-20 rounded-full bg-emerald/10 flex items-center justify-center">
              <CheckCircle2 className="h-12 w-12 text-emerald" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">¡Fondos Asegurados!</h3>
              <p className="text-muted-foreground mt-2">
                El Escrow en USDC se ha creado correctamente. El profesional ha sido notificado para comenzar.
              </p>
            </div>
            <Button className="w-full rounded-xl" onClick={handleClose}>
              Entendido
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}