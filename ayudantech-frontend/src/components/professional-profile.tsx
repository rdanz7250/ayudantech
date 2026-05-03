"use client"

import { useState } from "react"
import {
  BadgeCheck,
  Star,
  Shield,
  MessageSquare,
  ChevronLeft,
  Award,
} from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback } from "./ui/avatar"
import {
  Dialog,
  DialogContent,
} from "./ui/dialog"
import { HireModal } from "./hire-modal"
import { ProofOfWork } from "./proof-of-work"

interface Professional {
  id: string
  name: string
  avatar?: string
  specialty: string
  category: string
  categoryId: number
  publicKey: string
  excellenceCoefficient: number
  reviewCount: number
  hourlyRateUSDC: number
  isVerified: boolean
  location: string
  responseTime: string
  skills: string[]
  bio?: string
  completedJobs?: number
  memberSince?: string
}

interface ProfessionalProfileProps {
  professional: Professional
  open: boolean
  onOpenChange: (open: boolean) => void
}

const USDC_TO_MXN = 17.5

const reviews = [
  {
    id: "1",
    author: "TechCorp Solutions",
    rating: 5,
    comment: "Excelente trabajo en la configuracion de nuestra red. Muy profesional y puntual.",
    date: "Hace 2 dias",
    txHash: "0x7f9a...3e4a", // On-chain verifiable transaction
  },
  {
    id: "2",
    author: "Maria Fernandez",
    rating: 5,
    comment: "Instalo nuestro sistema de seguridad perfectamente. Lo recomiendo ampliamente.",
    date: "Hace 1 semana",
    txHash: "0x8b2c...9f1d",
  },
]

export function ProfessionalProfile({
  professional,
  open,
  onOpenChange,
}: ProfessionalProfileProps) {
  const [isHireModalOpen, setIsHireModalOpen] = useState(false)
  const localRate = professional.hourlyRateUSDC * USDC_TO_MXN

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 border-none bg-surface-elevated">
          <div className="sticky top-0 z-10 border-b border-border bg-surface-elevated/80 backdrop-blur-md p-4 flex items-center justify-between">
            <Button variant="ghost" size="sm" className="gap-1" onClick={() => onOpenChange(false)}>
              <ChevronLeft className="h-4 w-4" /> Volver
            </Button>
            <Button variant="ghost" size="sm" className="gap-2 text-primary">
              <MessageSquare className="h-4 w-4" /> Mensaje
            </Button>
          </div>

          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <Avatar className="h-24 w-24 rounded-2xl border-2 border-border">
                <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                  {professional.name.split(" ").map((n) => n[0]).join("")}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-foreground">{professional.name}</h2>
                  {professional.isVerified && <BadgeCheck className="h-6 w-6 text-emerald" />}
                </div>
                <p className="text-muted-foreground">{professional.specialty}</p>
                {professional.isVerified && (
                  <Badge className="mt-2 gap-1.5 border-emerald/20 bg-emerald/10 px-2.5 py-1 text-emerald">
                    <Shield className="h-3.5 w-3.5" /> Identidad Verificada on-chain
                  </Badge>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-secondary/50 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{professional.completedJobs || 47}</p>
                <p className="text-xs text-muted-foreground">Completados</p>
              </div>
              <div className="rounded-xl bg-secondary/50 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{professional.reviewCount}</p>
                <p className="text-xs text-muted-foreground">Reviews</p>
              </div>
              <div className="rounded-xl bg-secondary/50 p-4 text-center">
                <p className="text-2xl font-bold text-foreground">100%</p>
                <p className="text-xs text-muted-foreground">Éxito</p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold text-foreground">Acerca de</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {professional.bio || "Profesional verificado en Ayudantech con historial on-chain impecable."}
              </p>
            </div>

            <ProofOfWork />

            <div className="mt-6 space-y-4">
              <h3 className="flex items-center gap-2 font-semibold text-foreground">
                <Award className="h-5 w-5 text-primary" /> Reviews Inmutables
              </h3>
              {reviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-border bg-secondary/30 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-foreground">{review.author}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-mono">{review.txHash}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{review.comment}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 sticky bottom-0 rounded-2xl border border-border bg-surface-elevated p-4 flex items-center justify-between shadow-lg">
              <div>
                <p className="text-xs text-muted-foreground">Tarifa por hora</p>
                <p className="text-xl font-bold text-foreground">${localRate.toLocaleString()} MXN</p>
              </div>
              <Button className="gap-2 rounded-xl bg-primary px-6" onClick={() => setIsHireModalOpen(true)}>
                <Shield className="h-4 w-4" /> Contratar Ahora
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <HireModal
        open={isHireModalOpen}
        onOpenChange={setIsHireModalOpen}
        professional={professional}
      />
    </>
  )
}