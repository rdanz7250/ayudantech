"use client"

import { useCallback, useEffect, useState } from "react"
import { BadgeCheck, Loader2 } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { OpoaBadge } from "./opoa-badge"
import { useToast } from "@/hooks/use-toast"
import { OnchainService, useAyudantech } from "@/hooks/use-ayudantech"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

const formatUsd = (value: string) => Number(value).toFixed(2)

export function ProfessionalPendingRequests() {
  const { publicKey, connected } = useAuthWallet()
  const { toast } = useToast()
  const { getTechnicianPendingRequests, acceptService } = useAyudantech()
  const [isLoading, setIsLoading] = useState(false)
  const [isAccepting, setIsAccepting] = useState<string | null>(null)
  const [requests, setRequests] = useState<OnchainService[]>([])

  const loadRequests = useCallback(async () => {
    if (!publicKey) {
      setRequests([])
      return
    }

    setIsLoading(true)
    try {
      const pending = await getTechnicianPendingRequests(publicKey)
      setRequests(pending)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudieron cargar las solicitudes pendientes."
      toast({
        title: "Error al consultar solicitudes",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [getTechnicianPendingRequests, publicKey, toast])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRequests()
  }, [loadRequests])

  const handleAccept = async (service: OnchainService) => {
    if (!publicKey) return

    setIsAccepting(service.servicioPda.toBase58())
    try {
      await acceptService({
        idServicio: service.idServicio,
        cliente: service.cliente,
        tecnico: publicKey,
      })

      toast({
        title: "Solicitud aceptada",
        description: `El servicio #${service.idServicio.toString()} ya esta En Proceso.`,
      })
      await loadRequests()
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo aceptar la solicitud."
      toast({
        title: "Error al aceptar solicitud",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsAccepting(null)
    }
  }

  return (
    <div className="mt-8 rounded-3xl border border-border bg-surface-elevated/50 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">Solicitudes Pendientes</h3>
          <p className="text-sm text-muted-foreground">
            Acepta servicios asignados a tu wallet para pasarlos a En Proceso.
          </p>
        </div>
        <Badge variant="secondary">{connected ? `${requests.length} pendientes` : "Wallet offline"}</Badge>
      </div>

      <div className="mt-4 space-y-3">
        {!connected && (
          <p className="text-sm text-muted-foreground">Inicia sesion para ver solicitudes asignadas.</p>
        )}

        {connected && isLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando solicitudes...
          </div>
        )}

        {connected && !isLoading && requests.length === 0 && (
          <p className="text-sm text-muted-foreground">No tienes solicitudes pendientes por aceptar.</p>
        )}

        {requests.map((service) => {
          const isCurrent = isAccepting === service.servicioPda.toBase58()
          return (
            <div key={service.servicioPda.toBase58()} className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
              <div>
                <p className="text-sm font-medium text-foreground">Servicio #{service.idServicio.toString()}</p>
                <p className="text-xs text-muted-foreground">
                  Cliente: {service.cliente.toBase58().slice(0, 4)}...{service.cliente.toBase58().slice(-4)} • ${formatUsd(service.monto.toString())} USD
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="text-[11px] text-muted-foreground">
                    Contratado por:{" "}
                    {service.agentId.equals(service.cliente)
                      ? "Cliente Humano"
                      : "Agente de IA (Auto-Scheduler)"}
                  </p>
                  {!service.agentId.equals(service.cliente) && <OpoaBadge />}
                </div>
              </div>
              <Button size="sm" disabled={isCurrent} onClick={() => void handleAccept(service)}>
                {isCurrent ? "Firmando..." : "Aceptar"}
              </Button>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/10 px-3 py-2 text-xs text-emerald">
        <BadgeCheck className="h-4 w-4" />
        Al aceptar, el estado on-chain cambia a En Proceso para cliente y tecnico.
      </div>
    </div>
  )
}
