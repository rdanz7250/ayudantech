"use client"

import { Shield, Lock, CheckCircle2, FileCode2 } from "lucide-react"

export function EscrowSection() {
  return (
    <section className="bg-surface-elevated py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald/10">
            <Shield className="h-7 w-7 text-emerald" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pagos Protegidos por Smart Contracts
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Implementamos un sistema de Escrow on-chain descentralizado para garantizar que cada transacción sea justa y transparente.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          <div className="flex flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <p className="mt-3 font-semibold text-foreground">100% Seguro</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {/* PDA (Program Derived Address) garantiza la custodia sin llaves privadas intermedias */}
              Fondos en custodia programática segura
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald/10">
              <Lock className="h-6 w-6 text-emerald" />
            </div>
            <p className="mt-3 font-semibold text-foreground">Sin Intermediarios</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Ejecución autónoma mediante lógica de Anchor
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10">
              <CheckCircle2 className="h-6 w-6 text-amber-500" />
            </div>
            <p className="mt-3 font-semibold text-foreground">Resolución de Disputas</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Lógica de arbitraje integrada en el programa
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}