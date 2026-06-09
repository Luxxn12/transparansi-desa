'use client'

import type * as React from 'react'
import { Input } from '@/components/ui/input'
import { formatRupiah } from '@/lib/utils'

function parseCurrencyValue(value: string) {
  const numeric = value.replace(/\D/g, '')
  if (!numeric) return 0

  const parsed = Number(numeric)
  return Number.isFinite(parsed) ? parsed : 0
}

type CurrencyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange'
> & {
  value: number
  onValueChange: (value: number) => void
}

export function CurrencyInput({ value, onValueChange, ...props }: CurrencyInputProps) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      value={value > 0 ? formatRupiah(value) : ''}
      onChange={(event) => onValueChange(parseCurrencyValue(event.target.value))}
    />
  )
}
