"use client"

import { ShieldCheck } from "lucide-react"
import { Badge } from "./ui/badge"

type CommunityBadgeProps = {
  completedJobs: number
  starRating: number
}

export function CommunityBadge({ completedJobs, starRating }: CommunityBadgeProps) {
  const isEligible = completedJobs > 10 && starRating >= 4.5
  if (!isEligible) return null

  return (
    <Badge className="mt-2 inline-flex items-center gap-1 border-none bg-emerald/15 text-emerald">
      <ShieldCheck className="h-3.5 w-3.5" />
      Tecnico Verificado - Beneficiario del Fondo de Excelencia
    </Badge>
  )
}
