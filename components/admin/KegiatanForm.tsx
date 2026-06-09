'use client'

import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/currency-input'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  KEGIATAN_STATUS_OPTIONS,
  type Kegiatan,
  type KegiatanInput,
  type KegiatanStatus,
} from '@/types'

const initialState: KegiatanInput = {
  tanggal: '',
  judul: '',
  lokasi: '',
  status: 'Belum Dimulai',
  anggaran: 0,
  foto_url: '',
  deskripsi: '',
}

interface KegiatanFormProps {
  defaultValues?: Kegiatan
  submitLabel?: string
  onSubmit: (data: KegiatanInput) => Promise<void>
}

export function KegiatanForm({
  defaultValues,
  submitLabel = 'Simpan Kegiatan',
  onSubmit,
}: KegiatanFormProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<KegiatanInput>(() =>
    defaultValues
      ? {
          tanggal: defaultValues.tanggal,
          judul: defaultValues.judul,
          lokasi: defaultValues.lokasi,
          status: defaultValues.status,
          anggaran: defaultValues.anggaran,
          foto_url: defaultValues.foto_url,
          deskripsi: defaultValues.deskripsi,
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
          <Label htmlFor="anggaran">
            Anggaran <span className="text-red-500">*</span>
          </Label>
          <CurrencyInput
            id="anggaran"
            required
            placeholder="Rp 0"
            value={form.anggaran}
            onValueChange={(value) => setForm((prev) => ({ ...prev, anggaran: value }))}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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

        <div className="space-y-2">
          <Label htmlFor="status">
            Status <span className="text-red-500">*</span>
          </Label>
          <Select
            value={form.status}
            onValueChange={(value) =>
              setForm((prev) => ({ ...prev, status: value as KegiatanStatus }))
            }
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="Pilih status kegiatan" />
            </SelectTrigger>
            <SelectContent>
              {KEGIATAN_STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lokasi">
          Lokasi <span className="text-red-500">*</span>
        </Label>
        <Input
          id="lokasi"
          required
          value={form.lokasi}
          onChange={(event) => setForm((prev) => ({ ...prev, lokasi: event.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="foto_url">Foto URL</Label>
        <Input
          id="foto_url"
          type="url"
          value={form.foto_url}
          onChange={(event) => setForm((prev) => ({ ...prev, foto_url: event.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deskripsi">
          Deskripsi <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="deskripsi"
          required
          value={form.deskripsi}
          onChange={(event) => setForm((prev) => ({ ...prev, deskripsi: event.target.value }))}
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Menyimpan...' : submitLabel}
      </Button>
    </form>
  )
}
