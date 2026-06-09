'use client'

import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Galeri, GaleriInput } from '@/types'

const initialState: GaleriInput = {
  tanggal: '',
  judul: '',
  foto_url: '',
  keterangan: '',
}

interface GaleriFormProps {
  defaultValues?: Galeri
  submitLabel?: string
  onSubmit: (data: GaleriInput) => Promise<void>
}

export function GaleriForm({
  defaultValues,
  submitLabel = 'Simpan Foto',
  onSubmit,
}: GaleriFormProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<GaleriInput>(() =>
    defaultValues
      ? {
          tanggal: defaultValues.tanggal,
          judul: defaultValues.judul,
          foto_url: defaultValues.foto_url,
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
          <Label htmlFor="judul">
            Judul <span className="text-red-500">*</span>
          </Label>
          <Input
            id="judul"
            required
            value={form.judul}
            onChange={(event) => setForm((prev) => ({ ...prev, judul: event.target.value }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="foto_url">
          Foto URL <span className="text-red-500">*</span>
        </Label>
        <Input
          id="foto_url"
          type="url"
          required
          value={form.foto_url}
          onChange={(event) => setForm((prev) => ({ ...prev, foto_url: event.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="keterangan">Keterangan</Label>
        <Textarea
          id="keterangan"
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
