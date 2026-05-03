"use client"

import { useEffect, useMemo, useState } from "react"
import { ProfessionalCard } from "./professional-card"
import { Skeleton } from "./ui/skeleton"
import { useAyudantech } from "@/hooks/use-ayudantech"
import { useToast } from "@/hooks/use-toast"

const inferCategory = (especialidad: string) => {
  const value = especialidad.toLowerCase()
  if (value.includes("dise") || value.includes("ux") || value.includes("ui")) {
    return { category: "design", categoryId: 3 }
  }
  if (value.includes("clima") || value.includes("refriger")) {
    return { category: "hvac", categoryId: 2 }
  }
  if (value.includes("repar") || value.includes("manten")) {
    return { category: "repairs", categoryId: 4 }
  }
  return { category: "tech", categoryId: 1 }
}

type ProfessionalsListProps = {
  query: string
}

export function ProfessionalsList({ query }: ProfessionalsListProps) {
  const { getAllProfiles, contractReady } = useAyudantech()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [professionals, setProfessionals] = useState<
    Array<{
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
    }>
  >([])

  useEffect(() => {
    if (!contractReady) {
      setIsLoading(false)
      setProfessionals([])
      return
    }

    const loadProfiles = async () => {
      setIsLoading(true)
      try {
        const onchainProfiles = await getAllProfiles()
        const mapped = onchainProfiles.map((profile) => {
          const { category, categoryId } = inferCategory(profile.especialidad)
          const descriptionSkills = profile.descripcion
            .split(/[,.]/)
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 3)

          return {
            id: profile.perfilPda.toBase58(),
            name: profile.nombre,
            avatar: "",
            specialty: profile.especialidad || "Especialidad no definida",
            category,
            categoryId,
            publicKey: profile.user.toBase58(),
            excellenceCoefficient: 90,
            reviewCount: Number(profile.serviciosCompletados.toString()),
            // Kept for compatibility with existing card/hire modal props.
            hourlyRateUSDC: Number(profile.tarifa.toString()),
            isVerified: true,
            location: "On-chain",
            responseTime: "< 24h",
            skills: descriptionSkills.length > 0 ? descriptionSkills : ["Perfil verificado", "On-chain"],
          }
        })
        setProfessionals(mapped)
      } catch (error) {
        toast({
          title: "No se pudieron cargar perfiles",
          description: error instanceof Error ? error.message : "Intenta de nuevo en unos segundos.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    void loadProfiles()
  }, [contractReady, getAllProfiles, toast])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredProfessionals = useMemo(
    () =>
      normalizedQuery
        ? professionals.filter((pro) => {
            const haystack = `${pro.name} ${pro.specialty}`.toLowerCase()
            return haystack.includes(normalizedQuery)
          })
        : professionals,
    [normalizedQuery, professionals]
  )

  return (
    <section className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            Profesionales destacados
          </h2>
          <p className="mt-1 text-muted-foreground">
            {normalizedQuery
              ? `Resultados para "${query}"`
              : "Expertos verificados con las mejores calificaciones on-chain"}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div key={`skeleton-${index}`} className="rounded-3xl border border-border bg-surface p-5">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex gap-4">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-10" />
                </div>
                <div className="mb-4 flex gap-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-14" />
                </div>
                <Skeleton className="mb-6 h-4 w-36" />
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <Skeleton className="h-8 w-28" />
                  <Skeleton className="h-10 w-24 rounded-xl" />
                </div>
              </div>
            ))}
          {!isLoading &&
            filteredProfessionals.map((pro) => (
              <ProfessionalCard key={pro.id} professional={pro} />
            ))}
        </div>
        {filteredProfessionals.length === 0 && (
          <p className="mt-6 text-sm text-muted-foreground">
            {isLoading
              ? "Consultando perfiles on-chain..."
              : "No encontramos profesionales con ese nombre o especialidad en Solana."}
          </p>
        )}
      </div>
    </section>
  )
}