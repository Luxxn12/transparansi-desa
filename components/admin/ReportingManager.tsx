'use client'

import { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ExportFormat, ReportDataType } from '@/types'

const DATA_TYPE_OPTIONS: Array<{ value: ReportDataType; label: string }> = [
  { value: 'semua', label: 'Semua Data (Pemasukan + Pengeluaran)' },
  { value: 'pemasukan', label: 'Pemasukan' },
  { value: 'pengeluaran', label: 'Pengeluaran' },
]

function dateToInputValue(date: Date) {
  return date.toISOString().slice(0, 10)
}

function extractFileName(disposition: string | null) {
  if (!disposition) return null

  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)"?/)
  if (!match?.[1]) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

function formatExportLabel(format: ExportFormat) {
  if (format === 'excel') return 'Excel'
  if (format === 'pdf') return 'PDF Ringkasan'
  return 'CSV'
}

export function ReportingManager() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState(dateToInputValue(new Date()))
  const [dataType, setDataType] = useState<ReportDataType>('semua')
  const [loadingFormat, setLoadingFormat] = useState<ExportFormat | null>(null)

  const helperText = useMemo(() => {
    const selected = DATA_TYPE_OPTIONS.find((item) => item.value === dataType)
    return selected ? `Data yang akan diexport: ${selected.label}` : ''
  }, [dataType])

  const handleExport = async (format: ExportFormat) => {
    if (startDate && endDate && startDate > endDate) {
      toast.error('Periode tidak valid. Tanggal awal harus sebelum tanggal akhir.')
      return
    }

    setLoadingFormat(format)

    try {
      const params = new URLSearchParams({
        tipe: dataType,
        format,
      })
      if (startDate) params.set('start', startDate)
      if (endDate) params.set('end', endDate)

      const response = await fetch(`/api/laporan/export?${params.toString()}`)
      if (!response.ok) {
        const json = (await response.json().catch(() => ({}))) as { message?: string }
        throw new Error(json.message || 'Gagal menyiapkan file export.')
      }

      const blob = await response.blob()
      const fallbackExt = format === 'excel' ? 'xls' : format
      const fileName =
        extractFileName(response.headers.get('content-disposition')) || `laporan.${fallbackExt}`

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      toast.success(`Export ${formatExportLabel(format)} berhasil.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan saat export.')
    } finally {
      setLoadingFormat(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reporting Admin</CardTitle>
        <CardDescription>
          Export laporan berdasarkan periode dan kategori data ke CSV, Excel, atau PDF ringkasan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="start-date">Tanggal Awal</Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end-date">Tanggal Akhir</Label>
            <Input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="data-type">Pilihan Data</Label>
            <Select value={dataType} onValueChange={(value) => setDataType(value as ReportDataType)}>
              <SelectTrigger id="data-type">
                <SelectValue placeholder="Pilih data" />
              </SelectTrigger>
              <SelectContent>
                {DATA_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <p className="text-sm text-emerald-800">{helperText}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={() => handleExport('csv')}
              disabled={loadingFormat !== null}
            >
              <Download className="h-4 w-4" />
              {loadingFormat === 'csv' ? 'Menyiapkan CSV...' : 'Export CSV'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleExport('excel')}
              disabled={loadingFormat !== null}
            >
              <FileSpreadsheet className="h-4 w-4" />
              {loadingFormat === 'excel' ? 'Menyiapkan Excel...' : 'Export Excel'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleExport('pdf')}
              disabled={loadingFormat !== null}
            >
              <FileText className="h-4 w-4" />
              {loadingFormat === 'pdf' ? 'Menyiapkan PDF...' : 'PDF Ringkasan'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
