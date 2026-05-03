"use client"

import { useState } from "react"
import { Search, Monitor, Thermometer, Palette, Wrench, ArrowRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CategoryDirectory } from "@/components/category-directory"

const categories = [
  { id: "tech", name: "Soporte Técnico", icon: Monitor, color: "text-primary bg-primary/10", professionals: 234 },
  { id: "hvac", name: "Climatización", icon: Thermometer, color: "text-sky-600 bg-sky-500/10", professionals: 156 },
  { id: "design", name: "Diseño", icon: Palette, color: "text-purple-600 bg-purple-500/10", professionals: 312 },
  { id: "repairs", name: "Reparaciones", icon: Wrench, color: "text-emerald bg-emerald/10", professionals: 428 },
]

type ServiceSearchProps = {
  query: string
  onQueryChange: (query: string) => void
}

export function ServiceSearch({ query, onQueryChange }: ServiceSearchProps) {
  const [activeDirectory, setActiveDirectory] = useState<string | null>(null)

  if (activeDirectory) {
    const cat = categories.find(c => c.id === activeDirectory)
    if (!cat) {
      return null
    }

    return (
      <CategoryDirectory
        categoryId={cat.id}
        categoryName={cat.name}
        categoryIcon={<cat.icon className="h-7 w-7" />}
        onBack={() => setActiveDirectory(null)}
      />
    )
  }

  return (
    <section className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Encuentra al profesional ideal</h1>
          <p className="mt-4 text-lg text-muted-foreground">Expertos verificados on-chain con pagos protegidos por Escrow.</p>
          <p className="mt-2 text-sm font-medium text-primary">
            La primera plataforma de servicios tecnicos en Solana con identidad verificada y pagos en escrow.
          </p>
        </div>

        <div className="mx-auto max-w-2xl relative mb-12">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <div className="flex gap-2">
            <Input
              className="h-14 pl-12 rounded-2xl bg-surface-elevated"
              placeholder="Busca por nombre o especialidad"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
            <Button size="lg" className="h-14 px-8 rounded-2xl">
              Buscar
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveDirectory(cat.id)}
              className="group p-6 rounded-2xl border border-border bg-surface-elevated hover:border-primary/30 transition-all text-center"
            >
              <div className={`mx-auto h-14 w-14 flex items-center justify-center rounded-xl mb-4 group-hover:scale-110 transition-transform ${cat.color}`}>
                <cat.icon className="h-7 w-7" />
              </div>
              <h3 className="font-semibold">{cat.name}</h3>
              <p className="text-xs text-primary mt-2">{cat.professionals} expertos</p>
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-violet-200 bg-violet-50 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">OPOA - Only Possible On Ayudantech</p>
          <p className="mt-2 text-sm text-violet-900">
            Desde una limpieza de local hasta una reparacion tecnica, coordinada por IA, ejecutada por humanos, asegurada por Solana.
          </p>
        </div>
      </div>
    </section>
  )
}