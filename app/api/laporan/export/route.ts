import { NextResponse } from 'next/server'
import { getAdminUsernameFromRequest, isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { getPemasukan, getPengeluaran } from '@/lib/google-sheets'
import type { ExportFormat } from '@/types'
import type { Pemasukan, Pengeluaran } from '@/types'

type AllowedReportType = 'semua' | 'pemasukan' | 'pengeluaran'

const ALLOWED_TYPES: AllowedReportType[] = ['semua', 'pemasukan', 'pengeluaran']
const ALLOWED_FORMATS: ExportFormat[] = ['csv', 'excel', 'pdf']

type CsvRow = {
  jenis_data: string
  id: string
  tanggal: string
  nama: string
  kategori: string
  nominal: number | string
  keterangan: string
  created_at: string
  updated_at: string
}

const CSV_HEADERS: Array<keyof CsvRow> = [
  'jenis_data',
  'id',
  'tanggal',
  'nama',
  'kategori',
  'nominal',
  'keterangan',
  'created_at',
  'updated_at',
]

function isValidDateValue(value: string) {
  if (!value) return false
  return !Number.isNaN(new Date(value).getTime())
}

function isInPeriod(tanggal: string, start?: string, end?: string) {
  const date = new Date(tanggal)
  if (Number.isNaN(date.getTime())) return false

  if (start) {
    const startDate = new Date(`${start}T00:00:00.000`)
    if (date.getTime() < startDate.getTime()) return false
  }

  if (end) {
    const endDate = new Date(`${end}T23:59:59.999`)
    if (date.getTime() > endDate.getTime()) return false
  }

  return true
}

function normalizeText(value: unknown) {
  return String(value ?? '').replace(/\r?\n/g, ' ').trim()
}

function escapeCsvCell(value: unknown) {
  const normalized = normalizeText(value)
  if (/[",;]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`
  }

  return normalized
}

function toCsv(rows: CsvRow[]) {
  const lines = [CSV_HEADERS.join(',')]
  for (const row of rows) {
    const line = CSV_HEADERS.map((header) => escapeCsvCell(row[header])).join(',')
    lines.push(line)
  }

  return lines.join('\n')
}

function escapeXml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toExcelXml(rows: CsvRow[]) {
  const headerRow =
    '<Row>' +
    CSV_HEADERS.map((header) => {
      return `<Cell><Data ss:Type="String">${escapeXml(header)}</Data></Cell>`
    }).join('') +
    '</Row>'

  const bodyRows = rows
    .map((row) => {
      const cells = CSV_HEADERS.map((header) => {
        const value = row[header]
        if (typeof value === 'number' && Number.isFinite(value)) {
          return `<Cell><Data ss:Type="Number">${value}</Data></Cell>`
        }

        return `<Cell><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`
      }).join('')

      return `<Row>${cells}</Row>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Laporan">
  <Table>
   ${headerRow}
   ${bodyRows}
  </Table>
 </Worksheet>
</Workbook>`
}

function escapePdfText(text: string) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\r?\n/g, ' ')
}

function createSimplePdf(lines: string[]) {
  const maxLines = 40
  const safeLines = lines.slice(0, maxLines)
  const textCommands = [
    'BT',
    '/F1 12 Tf',
    '50 792 Td',
    '14 TL',
    ...safeLines.map((line) => `(${escapePdfText(line)}) Tj T*`),
    'ET',
  ]

  const stream = `${textCommands.join('\n')}\n`

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]

  for (let index = 0; index < objects.length; index += 1) {
    offsets[index + 1] = Buffer.byteLength(pdf, 'utf8')
    pdf += objects[index]
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8')

  pdf += 'xref\n'
  pdf += `0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'

  for (let index = 1; index <= objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`
  pdf += `startxref\n${xrefOffset}\n%%EOF`

  return Buffer.from(pdf, 'utf8')
}

function sortByTanggalDesc<T extends { tanggal: string }>(items: T[]) {
  return [...items].sort(
    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
  )
}

function mapPemasukanRows(items: Pemasukan[]): CsvRow[] {
  return items.map((item) => ({
    jenis_data: 'pemasukan',
    id: item.id,
    tanggal: item.tanggal,
    nama: item.sumber,
    kategori: item.jenis_pemasukan,
    nominal: item.jumlah,
    keterangan: item.keterangan,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }))
}

function mapPengeluaranRows(items: Pengeluaran[]): CsvRow[] {
  return items.map((item) => ({
    jenis_data: 'pengeluaran',
    id: item.id,
    tanggal: item.tanggal,
    nama: item.kategori,
    kategori: item.kategori,
    nominal: item.jumlah,
    keterangan: item.keterangan,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }))
}

function toSafeFileNamePart(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, '')
}

function toPdfSummaryLines(params: {
  username: string
  type: AllowedReportType
  start: string
  end: string
  rows: CsvRow[]
}) {
  const { username, type, start, end, rows } = params
  const summaryCount = rows.reduce(
    (acc, row) => {
      if (row.jenis_data === 'pemasukan') acc.pemasukan += 1
      if (row.jenis_data === 'pengeluaran') acc.pengeluaran += 1
      return acc
    },
    { pemasukan: 0, pengeluaran: 0 }
  )

  const totalPemasukan = rows
    .filter((row) => row.jenis_data === 'pemasukan' && typeof row.nominal === 'number')
    .reduce((total, row) => total + Number(row.nominal), 0)

  const totalPengeluaran = rows
    .filter((row) => row.jenis_data === 'pengeluaran' && typeof row.nominal === 'number')
    .reduce((total, row) => total + Number(row.nominal), 0)

  const exportedAt = new Date().toISOString()

  return [
    'Ringkasan Laporan Transparansi Desa',
    '',
    `Diexport oleh: ${username}`,
    `Waktu export (UTC): ${exportedAt}`,
    `Filter tipe data: ${type}`,
    `Filter periode: ${start || '-'} s/d ${end || '-'}`,
    '',
    `Total data terpilih: ${rows.length}`,
    `Jumlah pemasukan: ${summaryCount.pemasukan}`,
    `Jumlah pengeluaran: ${summaryCount.pengeluaran}`,
    '',
    `Total nominal pemasukan: Rp ${totalPemasukan}`,
    `Total nominal pengeluaran: Rp ${totalPengeluaran}`,
    '',
    'Catatan: PDF ini adalah ringkasan. Data detail tersedia melalui export CSV/Excel.',
  ]
}

export async function GET(request: Request) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const type = (searchParams.get('tipe') || 'semua') as AllowedReportType
  const format = (searchParams.get('format') || 'csv') as ExportFormat
  const start = searchParams.get('start') || ''
  const end = searchParams.get('end') || ''

  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ message: 'Tipe laporan tidak valid.' }, { status: 400 })
  }

  if (!ALLOWED_FORMATS.includes(format)) {
    return NextResponse.json({ message: 'Format export tidak valid.' }, { status: 400 })
  }

  if (start && !isValidDateValue(start)) {
    return NextResponse.json({ message: 'Tanggal awal tidak valid.' }, { status: 400 })
  }

  if (end && !isValidDateValue(end)) {
    return NextResponse.json({ message: 'Tanggal akhir tidak valid.' }, { status: 400 })
  }

  if (start && end && new Date(start).getTime() > new Date(end).getTime()) {
    return NextResponse.json(
      { message: 'Periode tidak valid. Tanggal awal harus sebelum tanggal akhir.' },
      { status: 400 }
    )
  }

  let rows: CsvRow[] = []

  if (type === 'semua' || type === 'pemasukan') {
    const pemasukan = (await getPemasukan()).filter((item) =>
      isInPeriod(item.tanggal, start || undefined, end || undefined)
    )
    rows = rows.concat(mapPemasukanRows(sortByTanggalDesc(pemasukan)))
  }

  if (type === 'semua' || type === 'pengeluaran') {
    const pengeluaran = (await getPengeluaran()).filter((item) =>
      isInPeriod(item.tanggal, start || undefined, end || undefined)
    )
    rows = rows.concat(mapPengeluaranRows(sortByTanggalDesc(pengeluaran)))
  }

  rows = sortByTanggalDesc(rows)

  const username = getAdminUsernameFromRequest(request) || 'admin'
  const today = new Date().toISOString().slice(0, 10)
  const baseName = `laporan-${toSafeFileNamePart(type)}-${toSafeFileNamePart(
    start || 'awal'
  )}-${toSafeFileNamePart(end || today)}`

  if (format === 'excel') {
    const excelXml = toExcelXml(rows)

    return new NextResponse(excelXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.ms-excel; charset=utf-8',
        'Content-Disposition': `attachment; filename="${baseName}.xls"`,
        'Cache-Control': 'no-store',
      },
    })
  }

  if (format === 'pdf') {
    const pdfLines = toPdfSummaryLines({ username, type, start, end, rows })
    const pdfBuffer = createSimplePdf(pdfLines)

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${baseName}-ringkasan.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  }

  const csv = toCsv(rows)

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${baseName}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
