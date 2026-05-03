"use client"

import { MapPin, Clock, DollarSign, Briefcase, ChevronRight } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"

// ... (Data de availableJobs se mantiene igual)

export function AvailableJobs() {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Briefcase className="h-5 w-5 text-primary" />
          Trabajos Disponibles
        </h2>
        <Button variant="ghost" className="text-sm text-primary">
          Ver todos <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      <div className="space-y-4">
        {/* Aquí mapeamos los jobs usando la estructura que ya tenías pero 
            apuntando a tus componentes UI corregidos */}
      </div>
    </div>
  )
}