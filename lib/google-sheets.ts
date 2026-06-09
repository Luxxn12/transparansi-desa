import { randomUUID } from 'node:crypto'
import { google, sheets_v4 } from 'googleapis'
import {
  type ExportFormat,
  type ExportHistory,
  type Galeri,
  type GaleriInput,
  type JenisPemasukan,
  KEGIATAN_STATUS_OPTIONS,
  type Kegiatan,
  type KegiatanInput,
  type KegiatanStatus,
  type Pemasukan,
  type PemasukanInput,
  type Pengeluaran,
  type PengeluaranInput,
} from '@/types'
import { toNumber } from '@/lib/utils'

const PEMASUKAN_HEADERS = [
  'id',
  'tanggal',
  'sumber',
  'jenis_pemasukan',
  'jumlah',
  'keterangan',
  'created_at',
  'updated_at',
]

const PENGELUARAN_HEADERS = [
  'id',
  'tanggal',
  'kategori',
  'jumlah',
  'keterangan',
  'created_at',
  'updated_at',
]

const KEGIATAN_HEADERS = [
  'id',
  'tanggal',
  'judul',
  'lokasi',
  'status',
  'anggaran',
  'foto_url',
  'deskripsi',
  'created_at',
  'updated_at',
]

const GALERI_HEADERS = [
  'id',
  'tanggal',
  'judul',
  'foto_url',
  'keterangan',
  'created_at',
]

const EXPORT_HISTORY_HEADERS = [
  'id',
  'username',
  'format',
  'tipe_data',
  'tanggal_awal',
  'tanggal_akhir',
  'total_data',
  'exported_at',
  'created_at',
]

type SheetKey =
  | 'pemasukan'
  | 'pengeluaran'
  | 'kegiatan'
  | 'galeri'
  | 'riwayat_export'

type RowObject = Record<string, string>

type MockDb = {
  pemasukan: Pemasukan[]
  pengeluaran: Pengeluaran[]
  kegiatan: Kegiatan[]
  galeri: Galeri[]
  exportHistory: ExportHistory[]
}

const JENIS_OPTIONS: JenisPemasukan[] = [
  'Kas Desa',
  'Donasi',
  'Bantuan Pemerintah',
  'CSR',
  'Iuran Warga',
  'Lainnya',
]

declare global {
  var __TRANSPARANSI_MOCK_DB__: MockDb | undefined
}

function nowIso() {
  return new Date().toISOString()
}

function normalizeJenisPemasukan(value: string): JenisPemasukan {
  if (JENIS_OPTIONS.includes(value as JenisPemasukan)) {
    return value as JenisPemasukan
  }

  return 'Lainnya'
}

function normalizeKegiatanStatus(value: string): KegiatanStatus {
  if (KEGIATAN_STATUS_OPTIONS.includes(value as KegiatanStatus)) {
    return value as KegiatanStatus
  }

  return 'Belum Dimulai'
}

function normalizeExportFormat(value: string): ExportFormat {
  if (value === 'csv' || value === 'excel' || value === 'pdf') {
    return value
  }

  return 'csv'
}

function normalizeReportDataType(value: string): ExportHistory['tipe_data'] {
  if (
    value === 'semua' ||
    value === 'pemasukan' ||
    value === 'pengeluaran' ||
    value === 'kegiatan' ||
    value === 'galeri'
  ) {
    return value
  }

  return 'semua'
}

function makeMockDb(): MockDb {
  const created = nowIso()

  return {
    pemasukan: [
      {
        id: randomUUID(),
        tanggal: '2026-01-10',
        sumber: 'Dana Operasional Resident Tahap 1',
        jenis_pemasukan: 'Bantuan Pemerintah',
        jumlah: 150000000,
        keterangan: 'Pencairan awal tahun',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-02-15',
        sumber: 'Kas Rutin Resident',
        jenis_pemasukan: 'Kas Desa',
        jumlah: 25000000,
        keterangan: 'Setoran kas bulanan',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-03-04',
        sumber: 'Donasi Perantau',
        jenis_pemasukan: 'Donasi',
        jumlah: 7500000,
        keterangan: 'Dukungan pembangunan balai warga',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-04-01',
        sumber: 'Iuran RT/RW',
        jenis_pemasukan: 'Iuran Warga',
        jumlah: 5600000,
        keterangan: 'Iuran gotong royong kuartal 2',
        created_at: created,
        updated_at: created,
      },
    ],
    pengeluaran: [
      {
        id: randomUUID(),
        tanggal: '2026-01-22',
        kategori: 'Infrastruktur',
        jumlah: 45000000,
        keterangan: 'Perbaikan jalan lingkungan resident',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-02-28',
        kategori: 'Kesehatan',
        jumlah: 8000000,
        keterangan: 'Program posyandu',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-03-18',
        kategori: 'Sosial',
        jumlah: 12000000,
        keterangan: 'Bantuan warga rentan',
        created_at: created,
        updated_at: created,
      },
    ],
    kegiatan: [
      {
        id: randomUUID(),
        tanggal: '2026-04-12',
        judul: 'Kerja Bakti Lingkungan',
        lokasi: 'Dusun Tengah',
        status: 'Selesai',
        anggaran: 3500000,
        foto_url:
          'https://images.unsplash.com/photo-1521207418485-99c705420785?q=80&w=1200&auto=format&fit=crop',
        deskripsi:
          'Kegiatan gotong royong membersihkan saluran air dan fasilitas umum.',
        created_at: created,
        updated_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-05-03',
        judul: 'Pelatihan UMKM Resident',
        lokasi: 'Balai Resident',
        status: 'Berlangsung',
        anggaran: 9000000,
        foto_url:
          'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop',
        deskripsi:
          'Pelatihan pemasaran digital untuk pelaku UMKM dan pemuda resident.',
        created_at: created,
        updated_at: created,
      },
    ],
    galeri: [
      {
        id: randomUUID(),
        tanggal: '2026-04-12',
        judul: 'Kerja Bakti Dusun Tengah',
        foto_url:
          'https://images.unsplash.com/photo-1497366412874-3415097a27e7?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Warga bergotong royong di akhir pekan.',
        created_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-03-15',
        judul: 'Musyawarah Resident',
        foto_url:
          'https://images.unsplash.com/photo-1540317580384-e5d43867caa6?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Pembahasan prioritas pembangunan semester 2.',
        created_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-02-02',
        judul: 'Posyandu Balita',
        foto_url:
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Pemeriksaan rutin untuk balita dan ibu hamil.',
        created_at: created,
      },
      {
        id: randomUUID(),
        tanggal: '2026-01-22',
        judul: 'Perbaikan Jalan Resident',
        foto_url:
          'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Pengerjaan infrastruktur jalan utama resident.',
        created_at: created,
      },
    ],
    exportHistory: [],
  }
}

function mockDb() {
  if (!globalThis.__TRANSPARANSI_MOCK_DB__) {
    globalThis.__TRANSPARANSI_MOCK_DB__ = makeMockDb()
  }

  return globalThis.__TRANSPARANSI_MOCK_DB__
}

export function isGoogleSheetsConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY &&
      process.env.GOOGLE_SHEET_ID
  )
}

async function getSheetsClient() {
  if (!isGoogleSheetsConfigured()) return null

  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  await auth.authorize()

  return google.sheets({ version: 'v4', auth })
}

async function getRawRows(
  sheets: sheets_v4.Sheets,
  sheetName: SheetKey
): Promise<string[][]> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) return []

  const result = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${sheetName}!A:Z`,
  })

  const rows = (result.data.values ?? []) as string[][]
  return rows
}

async function ensureHeader(
  sheets: sheets_v4.Sheets,
  sheetName: SheetKey,
  expectedHeaders: string[]
) {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) return expectedHeaders

  const rows = await getRawRows(sheets, sheetName)
  const first = rows[0] as string[] | undefined

  if (!first || first.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `${sheetName}!A1`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [expectedHeaders],
      },
    })

    return expectedHeaders
  }

  return first
}

function mapRowsToObjects(rows: string[][], headers: string[]) {
  return rows
    .filter((row) => row.some((cell) => String(cell).trim() !== ''))
    .map((row) => {
      const mapped: RowObject = {}
      headers.forEach((header, index) => {
        mapped[header] = String(row[index] ?? '')
      })
      return mapped
    })
    .filter((row) => row.id)
}

async function readSheet(
  sheetName: SheetKey,
  headers: string[]
): Promise<RowObject[]> {
  const sheets = await getSheetsClient().catch(() => null)
  if (!sheets) return []

  const rows = await getRawRows(sheets, sheetName)
  if (rows.length === 0) return []

  const rowHeaders = rows[0] as string[]
  const body = rows.slice(1) as string[][]
  const finalHeaders = rowHeaders.length > 0 ? rowHeaders : headers

  return mapRowsToObjects(body, finalHeaders)
}

async function appendSheetRow<T extends object>(
  sheetName: SheetKey,
  headers: string[],
  valueByHeader: T
) {
  const sheets = await getSheetsClient().catch(() => null)
  const sheetId = process.env.GOOGLE_SHEET_ID

  if (!sheets || !sheetId) return false

  const currentHeaders = await ensureHeader(sheets, sheetName, headers)

  const row = currentHeaders.map((header) =>
    String(
      (valueByHeader as Record<string, string | number | undefined>)[header] ?? ''
    )
  )

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${sheetName}!A:Z`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [row],
    },
  })

  return true
}

async function findSheetRowById(
  sheetName: SheetKey,
  expectedHeaders: string[],
  id: string
) {
  const sheets = await getSheetsClient().catch(() => null)
  const sheetId = process.env.GOOGLE_SHEET_ID

  if (!sheets || !sheetId) return null

  const rows = await getRawRows(sheets, sheetName)
  if (rows.length === 0) return null

  const headers = (rows[0] as string[]) || expectedHeaders
  const dataRows = rows.slice(1) as string[][]

  for (let index = 0; index < dataRows.length; index += 1) {
    const row = dataRows[index]
    const rowId = String(row[0] ?? '')
    if (rowId === id) {
      return {
        sheets,
        sheetId,
        headers,
        rowNumber: index + 2,
      }
    }
  }

  return null
}

async function updateSheetRowById<T extends object>(
  sheetName: SheetKey,
  expectedHeaders: string[],
  id: string,
  valueByHeader: T
) {
  const found = await findSheetRowById(sheetName, expectedHeaders, id)
  if (!found) return false

  const rowValues = found.headers.map((header) =>
    String(
      (valueByHeader as Record<string, string | number | undefined>)[header] ?? ''
    )
  )

  await found.sheets.spreadsheets.values.update({
    spreadsheetId: found.sheetId,
    range: `${sheetName}!A${found.rowNumber}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [rowValues],
    },
  })

  return true
}

async function deleteSheetRowById(
  sheetName: SheetKey,
  expectedHeaders: string[],
  id: string
) {
  const found = await findSheetRowById(sheetName, expectedHeaders, id)
  if (!found) return false

  await found.sheets.spreadsheets.values.clear({
    spreadsheetId: found.sheetId,
    range: `${sheetName}!A${found.rowNumber}:Z${found.rowNumber}`,
  })

  return true
}

function mapPemasukan(row: RowObject): Pemasukan {
  return {
    id: row.id,
    tanggal: row.tanggal,
    sumber: row.sumber,
    jenis_pemasukan: normalizeJenisPemasukan(row.jenis_pemasukan),
    jumlah: toNumber(row.jumlah),
    keterangan: row.keterangan,
    created_at: row.created_at || nowIso(),
    updated_at: row.updated_at || nowIso(),
  }
}

function mapPengeluaran(row: RowObject): Pengeluaran {
  return {
    id: row.id,
    tanggal: row.tanggal,
    kategori: row.kategori,
    jumlah: toNumber(row.jumlah),
    keterangan: row.keterangan,
    created_at: row.created_at || nowIso(),
    updated_at: row.updated_at || nowIso(),
  }
}

function mapKegiatan(row: RowObject): Kegiatan {
  return {
    id: row.id,
    tanggal: row.tanggal,
    judul: row.judul,
    lokasi: row.lokasi,
    status: normalizeKegiatanStatus(row.status),
    anggaran: toNumber(row.anggaran),
    foto_url: row.foto_url,
    deskripsi: row.deskripsi,
    created_at: row.created_at || nowIso(),
    updated_at: row.updated_at || nowIso(),
  }
}

function mapGaleri(row: RowObject): Galeri {
  return {
    id: row.id,
    tanggal: row.tanggal,
    judul: row.judul,
    foto_url: row.foto_url,
    keterangan: row.keterangan,
    created_at: row.created_at || nowIso(),
  }
}

function mapExportHistory(row: RowObject): ExportHistory {
  return {
    id: row.id,
    username: row.username || 'admin',
    format: normalizeExportFormat(row.format),
    tipe_data: normalizeReportDataType(row.tipe_data),
    tanggal_awal: row.tanggal_awal || '',
    tanggal_akhir: row.tanggal_akhir || '',
    total_data: toNumber(row.total_data),
    exported_at: row.exported_at || nowIso(),
    created_at: row.created_at || nowIso(),
  }
}

export async function getPemasukan() {
  if (!isGoogleSheetsConfigured()) {
    return mockDb().pemasukan
  }

  const rows = await readSheet('pemasukan', PEMASUKAN_HEADERS)
  return rows.map(mapPemasukan)
}

export async function addPemasukan(data: PemasukanInput) {
  const row: Pemasukan = {
    id: randomUUID(),
    tanggal: data.tanggal,
    sumber: data.sumber,
    jenis_pemasukan: data.jenis_pemasukan,
    jumlah: data.jumlah,
    keterangan: data.keterangan,
    created_at: nowIso(),
    updated_at: nowIso(),
  }

  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.pemasukan = [row, ...db.pemasukan]
    return row
  }

  const saved = await appendSheetRow('pemasukan', PEMASUKAN_HEADERS, row)
  if (!saved) throw new Error('Gagal menyimpan pemasukan ke Google Sheets')

  return row
}

export async function updatePemasukan(id: string, data: PemasukanInput) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    const found = db.pemasukan.find((item) => item.id === id)
    if (!found) return null

    found.tanggal = data.tanggal
    found.sumber = data.sumber
    found.jenis_pemasukan = data.jenis_pemasukan
    found.jumlah = data.jumlah
    found.keterangan = data.keterangan
    found.updated_at = nowIso()
    return found
  }

  const existing = (await getPemasukan()).find((item) => item.id === id)
  if (!existing) return null

  const updated: Pemasukan = {
    ...existing,
    ...data,
    updated_at: nowIso(),
  }

  const success = await updateSheetRowById('pemasukan', PEMASUKAN_HEADERS, id, updated)
  if (!success) return null

  return updated
}

export async function deletePemasukan(id: string) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.pemasukan = db.pemasukan.filter((item) => item.id !== id)
    return true
  }

  return deleteSheetRowById('pemasukan', PEMASUKAN_HEADERS, id)
}

export async function getPengeluaran() {
  if (!isGoogleSheetsConfigured()) {
    return mockDb().pengeluaran
  }

  const rows = await readSheet('pengeluaran', PENGELUARAN_HEADERS)
  return rows.map(mapPengeluaran)
}

export async function addPengeluaran(data: PengeluaranInput) {
  const row: Pengeluaran = {
    id: randomUUID(),
    tanggal: data.tanggal,
    kategori: data.kategori,
    jumlah: data.jumlah,
    keterangan: data.keterangan,
    created_at: nowIso(),
    updated_at: nowIso(),
  }

  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.pengeluaran = [row, ...db.pengeluaran]
    return row
  }

  const saved = await appendSheetRow('pengeluaran', PENGELUARAN_HEADERS, row)
  if (!saved) throw new Error('Gagal menyimpan pengeluaran ke Google Sheets')

  return row
}

export async function updatePengeluaran(id: string, data: PengeluaranInput) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    const found = db.pengeluaran.find((item) => item.id === id)
    if (!found) return null

    found.tanggal = data.tanggal
    found.kategori = data.kategori
    found.jumlah = data.jumlah
    found.keterangan = data.keterangan
    found.updated_at = nowIso()
    return found
  }

  const existing = (await getPengeluaran()).find((item) => item.id === id)
  if (!existing) return null

  const updated: Pengeluaran = {
    ...existing,
    ...data,
    updated_at: nowIso(),
  }

  const success = await updateSheetRowById(
    'pengeluaran',
    PENGELUARAN_HEADERS,
    id,
    updated
  )
  if (!success) return null

  return updated
}

export async function deletePengeluaran(id: string) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.pengeluaran = db.pengeluaran.filter((item) => item.id !== id)
    return true
  }

  return deleteSheetRowById('pengeluaran', PENGELUARAN_HEADERS, id)
}

export async function getKegiatan() {
  if (!isGoogleSheetsConfigured()) {
    return mockDb().kegiatan
  }

  const rows = await readSheet('kegiatan', KEGIATAN_HEADERS)
  return rows.map(mapKegiatan)
}

export async function addKegiatan(data: KegiatanInput) {
  const row: Kegiatan = {
    id: randomUUID(),
    tanggal: data.tanggal,
    judul: data.judul,
    lokasi: data.lokasi,
    status: data.status,
    anggaran: data.anggaran,
    foto_url: data.foto_url,
    deskripsi: data.deskripsi,
    created_at: nowIso(),
    updated_at: nowIso(),
  }

  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.kegiatan = [row, ...db.kegiatan]
    return row
  }

  const saved = await appendSheetRow('kegiatan', KEGIATAN_HEADERS, row)
  if (!saved) throw new Error('Gagal menyimpan kegiatan ke Google Sheets')

  return row
}

export async function updateKegiatan(id: string, data: KegiatanInput) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    const found = db.kegiatan.find((item) => item.id === id)
    if (!found) return null

    found.tanggal = data.tanggal
    found.judul = data.judul
    found.lokasi = data.lokasi
    found.status = data.status
    found.anggaran = data.anggaran
    found.foto_url = data.foto_url
    found.deskripsi = data.deskripsi
    found.updated_at = nowIso()
    return found
  }

  const existing = (await getKegiatan()).find((item) => item.id === id)
  if (!existing) return null

  const updated: Kegiatan = {
    ...existing,
    ...data,
    updated_at: nowIso(),
  }

  const success = await updateSheetRowById('kegiatan', KEGIATAN_HEADERS, id, updated)
  if (!success) return null

  return updated
}

export async function deleteKegiatan(id: string) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.kegiatan = db.kegiatan.filter((item) => item.id !== id)
    return true
  }

  return deleteSheetRowById('kegiatan', KEGIATAN_HEADERS, id)
}

export async function getGaleri() {
  if (!isGoogleSheetsConfigured()) {
    return mockDb().galeri
  }

  const rows = await readSheet('galeri', GALERI_HEADERS)
  return rows.map(mapGaleri)
}

export async function addGaleri(data: GaleriInput) {
  const row: Galeri = {
    id: randomUUID(),
    tanggal: data.tanggal,
    judul: data.judul,
    foto_url: data.foto_url,
    keterangan: data.keterangan,
    created_at: nowIso(),
  }

  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.galeri = [row, ...db.galeri]
    return row
  }

  const saved = await appendSheetRow('galeri', GALERI_HEADERS, row)
  if (!saved) throw new Error('Gagal menyimpan galeri ke Google Sheets')

  return row
}

export async function deleteGaleri(id: string) {
  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.galeri = db.galeri.filter((item) => item.id !== id)
    return true
  }

  return deleteSheetRowById('galeri', GALERI_HEADERS, id)
}

export async function getExportHistory() {
  if (!isGoogleSheetsConfigured()) {
    return mockDb().exportHistory
  }

  try {
    const rows = await readSheet('riwayat_export', EXPORT_HISTORY_HEADERS)
    return rows.map(mapExportHistory)
  } catch {
    return []
  }
}

export async function addExportHistory(
  payload: Omit<ExportHistory, 'id' | 'created_at'>
) {
  const row: ExportHistory = {
    ...payload,
    id: randomUUID(),
    created_at: nowIso(),
  }

  if (!isGoogleSheetsConfigured()) {
    const db = mockDb()
    db.exportHistory = [row, ...db.exportHistory]
    return row
  }

  const saved = await appendSheetRow('riwayat_export', EXPORT_HISTORY_HEADERS, row)
  if (!saved) throw new Error('Gagal menyimpan riwayat export ke Google Sheets')

  return row
}
