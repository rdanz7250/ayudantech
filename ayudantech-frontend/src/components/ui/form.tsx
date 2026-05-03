'use client'

import * as React from 'react'
import { Controller, FormProvider, type ControllerProps, type FieldValues } from 'react-hook-form'

import { cn } from '../../lib/utils'

const Form = FormProvider

const FormField = <TFieldValues extends FieldValues = FieldValues>({
  ...props
}: ControllerProps<TFieldValues>) => {
  return <Controller {...props} />
}

const FormItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('space-y-2', className)} {...props} />
  )
)
FormItem.displayName = 'FormItem'

export { Form, FormField, FormItem }