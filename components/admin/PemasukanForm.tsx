'use client'

import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/currency-input'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  JENIS_PEMASUKAN_OPTIONS,
  type JenisPemasukan,
  type Pemasukan,
  type PemasukanInput,
} from '@/types'

const initialState: PemasukanInput = {
  tanggal: '',
  sumber: '',
  jenis_pemasukan: 'Kas Desa',
  jumlah: 0,
  keterangan: '',
}

interface PemasukanFormProps {
  defaultValues?: Pemasukan
  submitLabel?: string
  onSubmit: (data: PemasukanInput) => Promise<void>
}

export function PemasukanForm({
  defaultValues,
  submitLabel = 'Simpan Pemasukan',
  onSubmit,
}: PemasukanFormProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<PemasukanInput>(() =>
    defaultValues
      ? {
          tanggal: defaultValues.tanggal,
          sumber: defaultValues.sumber,
          jenis_pemasukan: defaultValues.jenis_pemasukan,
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
        <Label htmlFor="sumber">
          Sumber <span className="text-red-500">*</span>
        </Label>
        <Input
          id="sumber"
          required
          placeholder="Contoh: Dana operasional Griya Chandra Resident"
          value={form.sumber}
          onChange={(event) => setForm((prev) => ({ ...prev, sumber: event.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label>
          Jenis Pemasukan <span className="text-red-500">*</span>
        </Label>
        <Select
          value={form.jenis_pemasukan}
          onValueChange={(value) =>
            setForm((prev) => ({ ...prev, jenis_pemasukan: value as JenisPemasukan }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih jenis pemasukan" />
          </SelectTrigger>
          <SelectContent>
            {JENIS_PEMASUKAN_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
