"use client"

import { Bell, Shield, Truck, CheckCircle2, Clock, X, DollarSign } from "lucide-react"
import { Button } from "./ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet"
import { Badge } from "./ui/badge"

export function NotificationsPanel() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-secondary">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md border-l border-border bg-surface-elevated">
        <SheetHeader className="pb-6 border-b border-border">
          <SheetTitle className="text-xl font-bold">Notificaciones</SheetTitle>
        </SheetHeader>
        <div className="py-4 space-y-4">
          <div className="group relative flex gap-4 p-4 rounded-2xl bg-secondary/30 border border-transparent hover:border-primary/20 transition-all">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald/10 text-emerald">
              <DollarSign className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">Pago en Escrow</span>
                <span className="text-xs text-muted-foreground">5 min</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Se han depositado 250 USDC para el servicio de Reparación Eléctrica.
              </p>
            </div>
          </div>
          {/* Aquí se pueden mapear más notificaciones dinámicamente */}
        </div>
      </SheetContent>
    </Sheet>
  )
}