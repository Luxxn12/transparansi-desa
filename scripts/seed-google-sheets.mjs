import process from 'node:process'
import { google } from 'googleapis'

const REQUIRED_ENVS = [
  'GOOGLE_CLIENT_EMAIL',
  'GOOGLE_PRIVATE_KEY',
  'GOOGLE_SHEET_ID',
]

const SHEETS = {
  pemasukan: {
    headers: [
      'id',
      'tanggal',
      'sumber',
      'jenis_pemasukan',
      'jumlah',
      'keterangan',
      'created_at',
      'updated_at',
    ],
    rows: [
      {
        id: 'PM-001',
        tanggal: '2026-01-10',
        sumber: 'Dana Operasional Resident Tahap 1',
        jenis_pemasukan: 'Bantuan Pemerintah',
        jumlah: 150000000,
        keterangan: 'Pencairan awal tahun',
      },
      {
        id: 'PM-002',
        tanggal: '2026-02-15',
        sumber: 'Kas Rutin Resident',
        jenis_pemasukan: 'Kas Desa',
        jumlah: 25000000,
        keterangan: 'Setoran kas bulanan',
      },
      {
        id: 'PM-003',
        tanggal: '2026-03-04',
        sumber: 'Donasi Perantau',
        jenis_pemasukan: 'Donasi',
        jumlah: 7500000,
        keterangan: 'Dukungan pembangunan balai warga',
      },
      {
        id: 'PM-004',
        tanggal: '2026-03-22',
        sumber: 'Iuran RW',
        jenis_pemasukan: 'Iuran Warga',
        jumlah: 5600000,
        keterangan: 'Iuran gotong royong kuartal 1',
      },
      {
        id: 'PM-005',
        tanggal: '2026-04-08',
        sumber: 'Program CSR Mitra',
        jenis_pemasukan: 'CSR',
        jumlah: 12000000,
        keterangan: 'Bantuan pengadaan lampu jalan',
      },
    ],
  },
  pengeluaran: {
    headers: [
      'id',
      'tanggal',
      'kategori',
      'jumlah',
      'keterangan',
      'created_at',
      'updated_at',
    ],
    rows: [
      {
        id: 'PG-001',
        tanggal: '2026-01-22',
        kategori: 'Infrastruktur',
        jumlah: 45000000,
        keterangan: 'Perbaikan jalan utama resident',
      },
      {
        id: 'PG-002',
        tanggal: '2026-02-28',
        kategori: 'Kesehatan',
        jumlah: 8000000,
        keterangan: 'Program posyandu bulanan',
      },
      {
        id: 'PG-003',
        tanggal: '2026-03-18',
        kategori: 'Sosial',
        jumlah: 12000000,
        keterangan: 'Bantuan warga rentan',
      },
      {
        id: 'PG-004',
        tanggal: '2026-04-15',
        kategori: 'Pendidikan',
        jumlah: 6500000,
        keterangan: 'Pelatihan literasi digital pemuda',
      },
    ],
  },
  kegiatan: {
    headers: [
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
    ],
    rows: [
      {
        id: 'KG-001',
        tanggal: '2026-04-12',
        judul: 'Kerja Bakti Lingkungan',
        lokasi: 'Dusun Tengah',
        status: 'Selesai',
        anggaran: 3500000,
        foto_url:
          'https://images.unsplash.com/photo-1521207418485-99c705420785?q=80&w=1200&auto=format&fit=crop',
        deskripsi:
          'Kegiatan gotong royong membersihkan saluran air dan fasilitas umum.',
      },
      {
        id: 'KG-002',
        tanggal: '2026-05-03',
        judul: 'Pelatihan UMKM Resident',
        lokasi: 'Balai Resident',
        status: 'Berlangsung',
        anggaran: 9000000,
        foto_url:
          'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop',
        deskripsi:
          'Pelatihan pemasaran digital untuk pelaku UMKM dan pemuda resident.',
      },
    ],
  },
  galeri: {
    headers: ['id', 'tanggal', 'judul', 'foto_url', 'keterangan', 'created_at'],
    rows: [
      {
        id: 'GL-001',
        tanggal: '2026-04-12',
        judul: 'Kerja Bakti Dusun Tengah',
        foto_url:
          'https://images.unsplash.com/photo-1497366412874-3415097a27e7?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Warga bergotong royong di akhir pekan.',
      },
      {
        id: 'GL-002',
        tanggal: '2026-03-15',
        judul: 'Musyawarah Resident',
        foto_url:
          'https://images.unsplash.com/photo-1540317580384-e5d43867caa6?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Pembahasan prioritas pembangunan semester 2.',
      },
      {
        id: 'GL-003',
        tanggal: '2026-02-02',
        judul: 'Posyandu Balita',
        foto_url:
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop',
        keterangan: 'Pemeriksaan rutin untuk balita dan ibu hamil.',
      },
    ],
  },
}

function nowIso() {
  return new Date().toISOString()
}

function assertEnv() {
  const missing = REQUIRED_ENVS.filter((key) => !process.env[key])
  if (missing.length > 0) {
    throw new Error(`Env belum lengkap: ${missing.join(', ')}`)
  }
}

function mapRow(headers, item, withUpdatedAt = true) {
  const timestamp = nowIso()
  const normalized = {
    ...item,
    created_at: item.created_at ?? timestamp,
    updated_at: withUpdatedAt ? item.updated_at ?? timestamp : undefined,
  }

  return headers.map((header) => String(normalized[header] ?? ''))
}

async function getClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_CLIENT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  await auth.authorize()
  return google.sheets({ version: 'v4', auth })
}

async function ensureSheetExists(sheets, spreadsheetId, sheetName) {
  const metadata = await sheets.spreadsheets.get({ spreadsheetId })
  const exists = metadata.data.sheets?.some(
    (sheet) => sheet.properties?.title === sheetName
  )

  if (exists) return

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [{ addSheet: { properties: { title: sheetName } } }],
    },
  })
}

async function writeHeaders(sheets, spreadsheetId, sheetName, headers) {
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${sheetName}!A1`,
    valueInputOption: 'RAW',
    requestBody: { values: [headers] },
  })
}

async function getDataRowCount(sheets, spreadsheetId, sheetName) {
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A2:A`,
  })

  return (result.data.values ?? []).filter(
    (row) => String(row[0] ?? '').trim() !== ''
  ).length
}

async function clearDataRows(sheets, spreadsheetId, sheetName) {
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${sheetName}!A2:Z`,
  })
}

async function appendRows(sheets, spreadsheetId, sheetName, rows) {
  if (rows.length === 0) return

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A:Z`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows },
  })
}

async function run() {
  assertEnv()

  const spreadsheetId = process.env.GOOGLE_SHEET_ID
  const force = process.argv.includes('--force')
  const sheets = await getClient()

  for (const [sheetName, config] of Object.entries(SHEETS)) {
    await ensureSheetExists(sheets, spreadsheetId, sheetName)
    await writeHeaders(sheets, spreadsheetId, sheetName, config.headers)

    const dataCount = await getDataRowCount(sheets, spreadsheetId, sheetName)

    if (dataCount > 0 && !force) {
      console.log(`[skip] ${sheetName}: sudah ada ${dataCount} baris data.`)
      continue
    }

    if (force) {
      await clearDataRows(sheets, spreadsheetId, sheetName)
      console.log(`[reset] ${sheetName}: data lama dihapus.`)
    }

    const rows = config.rows.map((item) =>
      mapRow(config.headers, item, sheetName !== 'galeri')
    )

    await appendRows(sheets, spreadsheetId, sheetName, rows)
    console.log(`[ok] ${sheetName}: ${rows.length} baris seed ditambahkan.`)
  }

  console.log('\nSelesai seed Google Sheets.')
  console.log('Buka / dan /admin/dashboard untuk verifikasi data tampil.')
}

run().catch((error) => {
  console.error('Gagal seed:', error.message)
  process.exit(1)
})
