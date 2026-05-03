'use client'

import * as React from 'react'
import { cn } from '../../lib/utils'
import { Label } from './label'

function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-group"
      className={cn('group/field-group flex w-full flex-col gap-2', className)}
      {...props}
    />
  )
}

export { FieldGroup }