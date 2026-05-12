"use client"

import { Bot } from "lucide-react"
import { Badge } from "./ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"

export function OpoaBadge() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge className="cursor-help border-none bg-violet-100 text-violet-700">
            <Bot className="mr-1 h-3.5 w-3.5" />
            OPOA
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          Coordinado y asegurado 100% mediante protocolo autonomo.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
