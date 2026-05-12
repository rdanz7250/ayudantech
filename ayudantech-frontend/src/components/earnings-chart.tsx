"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { useToast } from "@/hooks/use-toast"
import { OnchainService, useAyudantech } from "@/hooks/use-ayudantech"
import { useAuthWallet } from "@/hooks/use-auth-wallet"

const weeklyData = [
  { day: "Lun", earnings: 0, jobs: 0 },
  { day: "Mar", earnings: 0, jobs: 0 },
  { day: "Mie", earnings: 0, jobs: 0 },
  { day: "Jue", earnings: 0, jobs: 0 },
  { day: "Vie", earnings: 0, jobs: 0 },
  { day: "Sab", earnings: 0, jobs: 0 },
  { day: "Dom", earnings: 0, jobs: 0 },
]

const totalWeeklyEarnings = weeklyData.reduce((sum, day) => sum + day.earnings, 0)
const totalJobs = weeklyData.reduce((sum, day) => sum + day.jobs, 0)
const averagePerJob = totalJobs > 0 ? totalWeeklyEarnings / totalJobs : 0
const CHART_BAR_COLOR = "#7C3AED"
const CHART_TOOLTIP_BG = "#F8FAFC"

const formatUsd = (value: string) => Number(value).toFixed(2)

const vibeCounterKey = "ayudantech.vibe.completed_jobs"

export function EarningsChart() {
  const { publicKey, connected } = useAuthWallet()
  const { toast } = useToast()
  const { getClientServices, completePayment, cancelPendingService } = useAyudantech()
  const [isLoading, setIsLoading] = useState(false)
  const [clientServices, setClientServices] = useState<OnchainService[]>([])
  const [showCelebration, setShowCelebration] = useState(false)

  const loadPendingServices = useCallback(async () => {
    if (!publicKey) {
      setClientServices([])
      return
    }

    setIsLoading(true)
    try {
      const services = await getClientServices(publicKey)
      setClientServices(services)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudieron cargar los servicios pendientes."
      toast({
        title: "Error al consultar servicios",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [getClientServices, publicKey, toast])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPendingServices()
  }, [loadPendingServices])

  const onchainPendingAmount = useMemo(() => {
    return clientServices
      .filter((service) => service.status === "in_progress")
      .reduce((sum, service) => sum + Number(service.monto.toString()), 0)
  }, [clientServices])

  const pendingPaymentServices = useMemo(
    () => clientServices.filter((service) => service.status === "in_progress"),
    [clientServices]
  )

  const statusLabel = (service: OnchainService) => {
    if (service.status === "pending_assignment") return "Pendiente"
    if (service.status === "expired_unaccepted") return "Expirado"
    if (service.status === "in_progress") return "En Proceso"
    if (service.status === "disputed") return "En disputa"
    return "Completado"
  }

  const escrowFlowLabel = (service: OnchainService) => {
    if (service.status === "completed") return "PAGO LIBERADO"
    if (service.status === "in_progress") return "TRABAJO EN PROCESO"
    if (service.status === "disputed") return "FONDOS EN RESGUARDO (DISPUTA)"
    return "FONDOS EN RESGUARDO"
  }

  const handleCompletePayment = async (service: OnchainService) => {
    try {
      await completePayment({
        idServicio: service.idServicio,
        cliente: service.cliente,
        tecnico: service.tecnico,
      })

      toast({
        title: "Pago liberado",
        description: `Servicio #${service.idServicio.toString()} liquidado correctamente.`,
      })
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 4000)

      const previousValue = Number(localStorage.getItem(vibeCounterKey) ?? "0")
      localStorage.setItem(vibeCounterKey, String(previousValue + 1))
      window.dispatchEvent(new CustomEvent("ayudantech:escrow-released", { detail: { increment: 1 } }))

      await loadPendingServices()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo ejecutar el pago del servicio."
      toast({
        title: "Error al pagar servicio",
        description: message,
        variant: "destructive",
      })
    }
  }

  const handleRecoverFunds = async (service: OnchainService) => {
    try {
      await cancelPendingService({
        idServicio: service.idServicio,
        cliente: service.cliente,
      })

      toast({
        title: "Fondos recuperados",
        description: `Servicio #${service.idServicio.toString()} cancelado correctamente.`,
      })

      await loadPendingServices()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudieron recuperar los fondos."
      toast({
        title: "Error al recuperar fondos",
        description: message,
        variant: "destructive",
      })
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-surface-elevated/50 p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground">Rendimiento Semanal</h3>
          <p className="text-sm text-muted-foreground">Basado en servicios completados</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total Semanal</p>
            <p className="text-xl font-bold text-emerald">${formatUsd(String(totalWeeklyEarnings))} USD</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Promedio/Job</p>
            <p className="text-xl font-bold text-foreground">${formatUsd(String(averagePerJob))} USD</p>
          </div>
        </div>
      </div>
      {showCelebration && (
        <div className="mt-4 rounded-xl border border-emerald/30 bg-emerald/10 px-3 py-2 text-sm font-semibold text-emerald">
          🎉 Pago liberado con exito. Estado del escrow actualizado.
        </div>
      )}

      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData} barCategoryGap="20%">
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              tickFormatter={(value) => `$${formatUsd(String(value))}`}
            />
            <Tooltip
              cursor={{ fill: "#E2E8F0", opacity: 0.5 }}
              contentStyle={{ backgroundColor: CHART_TOOLTIP_BG, border: "1px solid #CBD5E1", borderRadius: 10 }}
            />
            <Bar
              dataKey="earnings"
              fill={CHART_BAR_COLOR}
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-background/50 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-foreground">Mis trabajos pendientes (on-chain)</h4>
            <p className="text-xs text-muted-foreground">
              Servicios en estado pendiente de pago para tu wallet conectada.
            </p>
            <p className="mt-2 text-[11px] font-semibold text-primary">
              FONDOS EN RESGUARDO -&gt; TRABAJO EN PROCESO -&gt; PAGO LIBERADO
            </p>
            <p className="text-[11px] text-muted-foreground">
              Fondos protegidos. Autoliberacion en 48h tras completar el trabajo si no hay disputa.
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Los fondos viven en una PDA no-custodia por trabajo.
            </p>
          </div>
          <Badge variant="secondary">{connected ? `${clientServices.length} servicios` : "Wallet offline"}</Badge>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Monto pendiente total: <span className="font-semibold text-foreground">${formatUsd(String(onchainPendingAmount))} USD</span>
        </p>

        <div className="mt-4 space-y-3">
          {!connected && <p className="text-sm text-muted-foreground">Inicia sesion para ver y liquidar servicios.</p>}

          {connected && isLoading && <p className="text-sm text-muted-foreground">Cargando servicios pendientes...</p>}

          {connected && !isLoading && clientServices.length === 0 && (
            <p className="text-sm text-muted-foreground">No hay servicios creados para esta wallet.</p>
          )}

          {clientServices.map((service) => (
            <div key={service.servicioPda.toBase58()} className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
              <div>
                <p className="text-sm font-medium text-foreground">Servicio #{service.idServicio.toString()}</p>
                <p className="text-xs text-muted-foreground">
                  Tecnico: {service.tecnico.toBase58().slice(0, 4)}...{service.tecnico.toBase58().slice(-4)} • ${formatUsd(service.monto.toString())} USD
                </p>
                <p className="text-[11px] font-medium text-primary">{escrowFlowLabel(service)}</p>
                <p className="text-[11px] text-muted-foreground">
                  PDA Escrow: {service.servicioPda.toBase58().slice(0, 6)}...{service.servicioPda.toBase58().slice(-6)}
                </p>
                <a
                  className="text-[11px] text-primary underline"
                  href={`https://explorer.solana.com/address/${service.servicioPda.toBase58()}?cluster=devnet`}
                  rel="noreferrer"
                  target="_blank"
                >
                  Verificar resguardo de fondos en la Blockchain (Seguridad No-Custodia)
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={service.status === "in_progress" ? "default" : "secondary"}>
                  {statusLabel(service)}
                </Badge>
                {service.status === "in_progress" ? (
                  <Button size="sm" onClick={() => void handleCompletePayment(service)}>
                    Liberar pago
                  </Button>
                ) : (service.status === "pending_assignment" || service.status === "expired_unaccepted") ? (
                  <Button size="sm" variant="outline" onClick={() => void handleRecoverFunds(service)}>
                    Recuperar fondos
                  </Button>
                ) : (
                  <Button size="sm" disabled>
                    Sin accion
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {connected && !isLoading && pendingPaymentServices.length === 0 && clientServices.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Aun no hay servicios En Proceso para liberar pago.
          </p>
        )}
      </div>
    </div>
  )
}

