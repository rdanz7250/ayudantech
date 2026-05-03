"use client"

import { useState } from "react"
import { Camera, CheckCircle2, Calendar, ExternalLink, X, ChevronLeft, ChevronRight } from "lucide-react"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"

// Mock data: In prod these hashes point to IPFS/Arweave links on-chain
const workProofs = [
  {
    id: "1",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    title: "Instalación de cableado estructurado",
    date: "12 Mar 2026",
    category: "Redes",
    txHash: "0x7f9a...3e4a",
    verified: true,
  },
]

export function ProofOfWork() {
  const [selectedProof, setSelectedProof] = useState<typeof workProofs[0] | null>(null)

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Camera className="h-4 w-4 text-primary" /> Proof of Work (PoW)
        </h3>
        <Badge variant="secondary" className="text-xs">{workProofs.length} Verificados</Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {workProofs.map((proof) => (
          <button
            key={proof.id}
            onClick={() => setSelectedProof(proof)}
            className="group relative aspect-square overflow-hidden rounded-xl border border-border transition-all hover:border-primary/30"
          >
            <img src={proof.imageUrl} alt={proof.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
            <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald/90 text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
          </button>
        ))}
      </div>

      <Dialog open={!!selectedProof} onOpenChange={() => setSelectedProof(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden bg-surface-elevated">
          {selectedProof && (
            <div className="flex flex-col">
              <div className="relative aspect-video bg-black">
                <img src={selectedProof.imageUrl} className="h-full w-full object-contain" />
              </div>
              <div className="p-6">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    {selectedProof.title}
                    <Badge className="bg-emerald/10 text-emerald">Verificado on-chain</Badge>
                  </DialogTitle>
                </DialogHeader>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="p-3 bg-secondary/50 rounded-xl">
                    <p className="text-xs text-muted-foreground">Fecha</p>
                    <p className="text-sm font-medium">{selectedProof.date}</p>
                  </div>
                  <div className="p-3 bg-secondary/50 rounded-xl">
                    <p className="text-xs text-muted-foreground">TX Hash</p>
                    <p className="text-sm font-mono truncate text-primary">{selectedProof.txHash}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}