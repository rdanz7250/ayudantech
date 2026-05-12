"use client"

import { Briefcase, ChevronRight } from "lucide-react"
import { Button } from "./ui/button"

export function AvailableJobs() {
  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Briefcase className="h-5 w-5 text-primary" />
          Trabajos Disponibles
        </h2>
        <Button variant="ghost" className="text-sm text-primary">
          Ver todos <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4" />
    </div>
  )
}
