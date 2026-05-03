"use client"

import { useState } from "react"
import { ArrowLeft, Image as ImageIcon } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { HireModal } from "./hire-modal"

interface Professional {
  id: string
  name: string
  avatar: string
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
  servicesCompleted: number
  isAvailableNow: boolean
  portfolio: {
    id: string
    image: string
    title: string
    date: string
    category: string
  }[]
}

interface CategoryDirectoryProps {
  categoryId: string
  categoryName: string
  categoryIcon: React.ReactNode
  onBack: () => void
}

export function CategoryDirectory({ categoryId: _categoryId, categoryName, categoryIcon, onBack }: CategoryDirectoryProps) {
  void _categoryId
  const [selectedProfessional] = useState<Professional | null>(null)
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false)
  const [isHireModalOpen, setIsHireModalOpen] = useState(false)

  return (
    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {categoryIcon}
          </div>
          <h2 className="text-2xl font-bold text-foreground">{categoryName}</h2>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Mapeo de profesionales omitido por brevedad, usar estructura de ProfessionalCard */}
      </div>

      <Dialog open={isPortfolioOpen} onOpenChange={setIsPortfolioOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Portafolio de {selectedProfessional?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            {selectedProfessional?.portfolio.map((item) => (
              <div key={item.id} className="group relative overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="aspect-video w-full bg-muted">
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-foreground">{item.title}</h4>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-xs">{item.category}</Badge>
                    <span>{new Date(item.date).toLocaleDateString("es-MX")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button
              className="bg-primary text-primary-foreground"
              onClick={() => {
                setIsPortfolioOpen(false)
                setIsHireModalOpen(true)
              }}
            >
              Contratar a {selectedProfessional?.name.split(" ")[0]}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {selectedProfessional && (
        <HireModal
          open={isHireModalOpen}
          onOpenChange={setIsHireModalOpen}
          professional={{
            id: selectedProfessional.id,
            name: selectedProfessional.name,
            avatar: selectedProfessional.avatar,
            specialty: selectedProfessional.specialty,
          categoryId: selectedProfessional.categoryId,
          publicKey: selectedProfessional.publicKey,
            hourlyRateUSDC: selectedProfessional.hourlyRateUSDC,
          }}
        />
      )}
    </section>
  )
}