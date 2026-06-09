export type JenisPemasukan =
  | 'Kas Desa'
  | 'Donasi'
  | 'Bantuan Pemerintah'
  | 'CSR'
  | 'Iuran Warga'
  | 'Lainnya'

export const JENIS_PEMASUKAN_OPTIONS: JenisPemasukan[] = [
  'Kas Desa',
  'Donasi',
  'Bantuan Pemerintah',
  'CSR',
  'Iuran Warga',
  'Lainnya',
]

export interface Pemasukan {
  id: string
  tanggal: string
  sumber: string
  jenis_pemasukan: JenisPemasukan
  jumlah: number
  keterangan: string
  created_at: string
  updated_at: string
}

export interface Pengeluaran {
  id: string
  tanggal: string
  kategori: string
  jumlah: number
  keterangan: string
  created_at: string
  updated_at: string
}

export interface Kegiatan {
  id: string
  tanggal: string
  judul: string
  lokasi: string
  status: KegiatanStatus
  anggaran: number
  foto_url: string
  deskripsi: string
  created_at: string
  updated_at: string
}

export interface Galeri {
  id: string
  tanggal: string
  judul: string
  foto_url: string
  keterangan: string
  created_at: string
}

export type JenisTransaksi = 'pemasukan' | 'pengeluaran'

export interface TransaksiGabungan {
  id: string
  tanggal: string
  jenis: JenisTransaksi
  kategoriAtauSumber: string
  nominal: number
  keterangan: string
}

export interface DashboardSummary {
  totalPemasukan: number
  totalPengeluaran: number
  saldoSaatIni: number
  jumlahKegiatan: number
  totalPemasukanPerJenis: Record<JenisPemasukan, number>
}

export interface MonthlyFinanceItem {
  bulan: string
  pemasukan: number
  pengeluaran: number
}

export interface CategoryBreakdownItem {
  name: string
  value: number
}

export interface PemasukanInput {
  tanggal: string
  sumber: string
  jenis_pemasukan: JenisPemasukan
  jumlah: number
  keterangan: string
}

export interface PengeluaranInput {
  tanggal: string
  kategori: string
  jumlah: number
  keterangan: string
}

export interface KegiatanInput {
  tanggal: string
  judul: string
  lokasi: string
  status: KegiatanStatus
  anggaran: number
  foto_url: string
  deskripsi: string
}

export type KegiatanStatus = 'Belum Dimulai' | 'Berlangsung' | 'Selesai'

export const KEGIATAN_STATUS_OPTIONS: KegiatanStatus[] = [
  'Belum Dimulai',
  'Berlangsung',
  'Selesai',
]

export interface GaleriInput {
  tanggal: string
  judul: string
  foto_url: string
  keterangan: string
}

export type ReportDataType =
  | 'semua'
  | 'pemasukan'
  | 'pengeluaran'
  | 'kegiatan'
  | 'galeri'

export type ExportFormat = 'csv' | 'excel' | 'pdf'

export interface ExportHistory {
  id: string
  username: string
  format: ExportFormat
  tipe_data: ReportDataType
  tanggal_awal: string
  tanggal_akhir: string
  total_data: number
  exported_at: string
  created_at: string
}
