"use client"

import { useState } from "react"
import { BadgeCheck, Star, MapPin, Shield } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { HireModal } from "./hire-modal"
import { CommunityBadge } from "./community-badge"

interface ProfessionalCardProps {
  professional: {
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
  }
}

export function ProfessionalCard({ professional }: ProfessionalCardProps) {
  const [isHireModalOpen, setIsHireModalOpen] = useState(false)
  const starRating = professional.excellenceCoefficient / 20

  return (
    <div className="group relative rounded-3xl border border-border bg-surface p-5 transition-all hover:shadow-xl hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className="flex gap-4">
          <Avatar className="h-14 w-14 border-2 border-border group-hover:border-primary transition-colors">
            <AvatarFallback className="bg-secondary text-foreground font-bold">
              {professional.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-1">
              <h3 className="font-bold text-foreground">{professional.name}</h3>
              {professional.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
            </div>
            <p className="text-sm text-muted-foreground">{professional.specialty}</p>
            <CommunityBadge completedJobs={professional.reviewCount} starRating={starRating} />
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-amber-500">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-bold">{professional.excellenceCoefficient}</span>
          </div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Coeficiente</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {professional.skills.slice(0, 3).map((skill) => (
          <Badge key={skill} variant="secondary" className="bg-secondary/50 text-[10px] font-medium border-none">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
        <div className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {professional.location}
        </div>
        <div className="flex items-center gap-1">
          <Shield className="h-3 w-3 text-emerald" />
          <span className="text-emerald font-medium">Seguro</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground leading-none">Tarifa</p>
          <span className="text-xl font-bold text-foreground">${professional.hourlyRateUSDC}</span>
          <span className="text-xs text-muted-foreground ml-1">USDC/h</span>
        </div>
        <Button 
          className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-6"
          onClick={() => setIsHireModalOpen(true)}
        >
          Contratar
        </Button>
      </div>

      <HireModal
        open={isHireModalOpen}
        onOpenChange={setIsHireModalOpen}
        professional={professional}
      />
    </div>
  )
}