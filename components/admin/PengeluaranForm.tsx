'use client'

import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/currency-input'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Pengeluaran, PengeluaranInput } from '@/types'

const initialState: PengeluaranInput = {
  tanggal: '',
  kategori: '',
  jumlah: 0,
  keterangan: '',
}

interface PengeluaranFormProps {
  defaultValues?: Pengeluaran
  submitLabel?: string
  onSubmit: (data: PengeluaranInput) => Promise<void>
}

export function PengeluaranForm({
  defaultValues,
  submitLabel = 'Simpan Pengeluaran',
  onSubmit,
}: PengeluaranFormProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<PengeluaranInput>(() =>
    defaultValues
      ? {
          tanggal: defaultValues.tanggal,
          kategori: defaultValues.kategori,
          jumlah: defaultValues.jumlah,
          keterangan: defaultValues.keterangan,
        }
      : initialState
  )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setLoading(true)
    try {
      await onSubmit(form)
      if (!defaultValues) {
        setForm(initialState)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tanggal">
            Tanggal <span className="text-red-500">*</span>
          </Label>
          <Input
            id="tanggal"
            type="date"
            required
            value={form.tanggal}
            onChange={(event) => setForm((prev) => ({ ...prev, tanggal: event.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="jumlah">
            Jumlah <span className="text-red-500">*</span>
          </Label>
          <CurrencyInput
            id="jumlah"
            required
            placeholder="Rp 0"
            value={form.jumlah}
            onValueChange={(value) => setForm((prev) => ({ ...prev, jumlah: value }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="kategori">
          Kategori <span className="text-red-500">*</span>
        </Label>
        <Input
          id="kategori"
          required
          placeholder="Contoh: Infrastruktur"
          value={form.kategori}
          onChange={(event) => setForm((prev) => ({ ...prev, kategori: event.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="keterangan">Keterangan</Label>
        <Textarea
          id="keterangan"
          placeholder="Tambahkan keterangan"
          value={form.keterangan}
          onChange={(event) => setForm((prev) => ({ ...prev, keterangan: event.target.value }))}
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Menyimpan...' : submitLabel}
      </Button>
    </form>
  )
}
