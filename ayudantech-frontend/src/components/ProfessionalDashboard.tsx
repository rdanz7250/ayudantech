"use client"

import { useEffect, useMemo, useState } from "react"
import { TrendingUp, CheckCircle2 } from "lucide-react"
import dynamic from "next/dynamic"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { Progress } from "./ui/progress"
import { AvailableJobs } from "./available-jobs"
import { PerformanceCenter } from "./performance-center"
import { ProfessionalPendingRequests } from "./professional-pending-requests"
import { useAuthWallet } from "@/hooks/use-auth-wallet"
import { OpoaBadge } from "./opoa-badge"

const EarningsChart = dynamic(
  () => import("./earnings-chart").then((mod) => mod.EarningsChart),
  {
    ssr: false,
    loading: () => <div className="h-64 rounded-3xl border border-border bg-surface-elevated/50 p-6" />,
  }
)

type ProfessionalDashboardProps = {
  profile: {
    nombre: string
    descripcion: string
    especialidad: string
    tarifa: string
  }
  isProfileLoading?: boolean
}

export function ProfessionalDashboard({ profile, isProfileLoading = false }: ProfessionalDashboardProps) {
  const { googleProfile } = useAuthWallet()
  const displayName = profile.nombre.trim() || googleProfile.name || "Profesional Ayudantech"
  const roleLabel = profile.especialidad.trim() || "Diseñador de Industria"
  const profileDescription = profile.descripcion.trim()
  const profileRate = Number(profile.tarifa || "0")
  const [vibeCompletedJobs, setVibeCompletedJobs] = useState(0)
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  useEffect(() => {
    const syncFromStorage = () => {
      setVibeCompletedJobs(Number(localStorage.getItem("ayudantech.vibe.completed_jobs") ?? "0"))
    }
    syncFromStorage()
    window.addEventListener("ayudantech:escrow-released", syncFromStorage)
    return () => window.removeEventListener("ayudantech:escrow-released", syncFromStorage)
  }, [])

  const trustScore = useMemo(() => Math.min(100, 80 + vibeCompletedJobs * 3), [vibeCompletedJobs])
  const monthlyGoal = 10
  const worksThisMonth = vibeCompletedJobs
  const worksRemainingForCommunityBonus = Math.max(0, 10 - vibeCompletedJobs)
  const progressPct = Math.min(100, (worksThisMonth / monthlyGoal) * 100)
  const isExpertLevel = worksThisMonth >= monthlyGoal
  const monthlyContributionSol = (worksThisMonth * 0.01).toFixed(2)
  const recentActivity = [
    {
      id: "ai-1",
      title: "Limpieza profunda de local comercial",
      amount: "80 USDC",
      hiredBy: "AI Agent (Auto-Scheduler)",
      isAgent: true,
    },
    {
      id: "human-1",
      title: "Mantenimiento preventivo de oficina",
      amount: "40 USDC",
      hiredBy: "Cliente Humano",
      isAgent: false,
    },
  ]

  return (
    <div className="bg-surface py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 border-2 border-emerald">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                {initials || "AT"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">Bienvenido, {displayName}</h1>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Badge className="gap-1 bg-emerald/10 text-emerald">
                  <CheckCircle2 className="h-3 w-3" /> Identidad verificada
                </Badge>
                {isProfileLoading ? (
                  <span className="inline-block h-4 w-48 animate-pulse rounded bg-muted" />
                ) : (
                  <span>{roleLabel}</span>
                )}
              </p>
              {!isProfileLoading && profileDescription && (
                <p className="mt-2 text-sm text-muted-foreground">{profileDescription}</p>
              )}
            </div>
          </div>
          <Button className="gap-2 bg-emerald text-white hover:bg-emerald/90">
            <TrendingUp className="h-4 w-4" /> Tarifa: ${profileRate.toLocaleString()} USDC
          </Button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Trabajos Completados</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{vibeCompletedJobs}</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface-elevated/60 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Puntuacion de Confianza</p>
            <p className="mt-1 text-2xl font-bold text-emerald">{trustScore}/100</p>
          </div>
        </div>
        <div
          className={`mt-4 rounded-2xl border p-4 ${
            isExpertLevel
              ? "border-amber-300 bg-gradient-to-r from-amber-100/80 via-yellow-100/70 to-amber-100/80"
              : "border-primary/20 bg-primary/5"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs uppercase tracking-wide ${isExpertLevel ? "text-amber-700" : "text-primary"}`}>
              Meta Mensual: Club de los 10
            </p>
            <p className="text-xs font-semibold text-foreground">
              {worksThisMonth}/{monthlyGoal}
            </p>
          </div>
          <Progress
            className={`mt-2 h-2.5 ${isExpertLevel ? "bg-amber-200 [&_[data-slot=progress-indicator]]:bg-amber-500" : ""}`}
            value={progressPct}
          />
          {isExpertLevel ? (
            <p className="mt-2 text-sm font-semibold text-amber-800">
              !Nivel Experto! Calificado para el reparto de comisiones del mes.
            </p>
          ) : (
            <p className="mt-2 text-sm text-foreground">
              Realiza <span className="font-bold">{worksRemainingForCommunityBonus}</span> trabajos mas para calificar al Fondo de Excelencia este mes.
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Tu contribucion al fondo este mes: <span className="font-semibold text-foreground">${monthlyContributionSol} USDC</span>.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Minimo 5 clientes unicos requeridos para calificar.
          </p>
        </div>
        <div className="mt-4 rounded-2xl border border-emerald/30 bg-emerald/5 p-4">
          <p className="text-sm font-semibold text-emerald">
            Tienes un nuevo servicio programado. Los fondos (80 USDC) ya estan bloqueados en el Escrow por el Agente Contratante.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-surface-elevated/60 p-4">
          <h3 className="text-sm font-semibold text-foreground">Actividad reciente</h3>
          <div className="mt-3 space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="rounded-xl border border-border bg-background px-3 py-2">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">Contratado por: {item.hiredBy}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Monto asegurado: {item.amount}</span>
                  {item.isAgent ? <OpoaBadge /> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* El resto de la estructura se mantiene, asegurando que los componentes hijos 
            (AvailableJobs, EarningsChart, etc.) estén en la misma carpeta /components/ */}
        
        <div className="mt-8">
           <EarningsChart />
        </div>

        <ProfessionalPendingRequests />
        
        <div className="mt-10">
           <PerformanceCenter />
        </div>

        <AvailableJobs />
      </div>
    </div>
  )
}