"use client"

import { TrendingUp, Award, Sparkles, CircleDollarSign, Users, ArrowRight } from "lucide-react"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip"

export function PerformanceCenter() {
  const poolParticipation = "$0.00 USD"
  const accumulatedCommission = "$0.00 USD"

  return (
    <div className="rounded-3xl border border-border bg-surface-elevated/50 p-6 shadow-sm overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Sparkles className="h-32 w-32 text-primary" />
      </div>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-foreground">Centro de Rendimiento</h3>
          <p className="text-sm text-muted-foreground">Tu camino a la excelencia y beneficios del pool</p>
        </div>
        <Badge className="bg-primary/20 text-primary border-none py-1 px-3">
          Nivel Pro
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Coeficiente de Excelencia</span>
            <span className="text-lg font-bold text-primary">94/100</span>
          </div>
          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary w-[94%] transition-all duration-1000" />
          </div>
          <p className="text-xs text-muted-foreground">
            Estás en el top 5% de profesionales. Mantén este ritmo para acceder al yield del pool.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-emerald/5 border border-emerald/10">
            <TrendingUp className="h-5 w-5 text-emerald mb-2" />
            <p className="text-xs text-muted-foreground">Participación Pool</p>
            <p className="text-lg font-bold text-emerald">{poolParticipation}</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
            <Award className="h-5 w-5 text-amber-500 mb-2" />
            <p className="text-xs text-muted-foreground">Próximo Bonus</p>
            <p className="text-lg font-bold text-amber-500">15 Mayo</p>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CircleDollarSign className="h-4 w-4" />
          <span>Comisión acumulada: {accumulatedCommission}</span>
        </div>
        <Button variant="ghost" className="gap-2 text-primary hover:text-primary/80">
          Ver detalles del pool <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}