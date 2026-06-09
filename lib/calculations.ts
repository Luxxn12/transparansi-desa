import {
  JENIS_PEMASUKAN_OPTIONS,
  type CategoryBreakdownItem,
  type DashboardSummary,
  type Galeri,
  type JenisPemasukan,
  type Kegiatan,
  type MonthlyFinanceItem,
  type Pemasukan,
  type Pengeluaran,
  type TransaksiGabungan,
} from '@/types'

export function calculateDashboardSummary(
  pemasukan: Pemasukan[],
  pengeluaran: Pengeluaran[],
  kegiatan: Kegiatan[]
): DashboardSummary {
  const totalPemasukan = pemasukan.reduce((total, item) => total + item.jumlah, 0)
  const totalPengeluaran = pengeluaran.reduce(
    (total, item) => total + item.jumlah,
    0
  )

  const totalPemasukanPerJenis = JENIS_PEMASUKAN_OPTIONS.reduce(
    (acc, jenis) => {
      acc[jenis] = 0
      return acc
    },
    {} as Record<JenisPemasukan, number>
  )

  for (const item of pemasukan) {
    totalPemasukanPerJenis[item.jenis_pemasukan] += item.jumlah
  }

  return {
    totalPemasukan,
    totalPengeluaran,
    saldoSaatIni: totalPemasukan - totalPengeluaran,
    jumlahKegiatan: kegiatan.length,
    totalPemasukanPerJenis,
  }
}

export function buildMonthlyFinanceData(
  pemasukan: Pemasukan[],
  pengeluaran: Pengeluaran[]
): MonthlyFinanceItem[] {
  const grouped = new Map<string, MonthlyFinanceItem>()

  const apply = (
    tanggal: string,
    amount: number,
    key: 'pemasukan' | 'pengeluaran'
  ) => {
    const date = new Date(tanggal)
    if (Number.isNaN(date.getTime())) return

    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

    if (!grouped.has(monthKey)) {
      grouped.set(monthKey, {
        bulan: new Intl.DateTimeFormat('id-ID', {
          month: 'short',
          year: 'numeric',
        }).format(date),
        pemasukan: 0,
        pengeluaran: 0,
      })
    }

    const current = grouped.get(monthKey)
    if (!current) return
    current[key] += amount
  }

  for (const item of pemasukan) {
    apply(item.tanggal, item.jumlah, 'pemasukan')
  }

  for (const item of pengeluaran) {
    apply(item.tanggal, item.jumlah, 'pengeluaran')
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value)
}

export function buildPengeluaranCategoryData(
  pengeluaran: Pengeluaran[]
): CategoryBreakdownItem[] {
  const grouped = new Map<string, number>()

  for (const item of pengeluaran) {
    grouped.set(item.kategori, (grouped.get(item.kategori) ?? 0) + item.jumlah)
  }

  return [...grouped.entries()].map(([name, value]) => ({ name, value }))
}

export function buildPemasukanJenisData(
  pemasukan: Pemasukan[]
): CategoryBreakdownItem[] {
  const grouped = new Map<string, number>()

  for (const item of pemasukan) {
    grouped.set(
      item.jenis_pemasukan,
      (grouped.get(item.jenis_pemasukan) ?? 0) + item.jumlah
    )
  }

  return [...grouped.entries()].map(([name, value]) => ({ name, value }))
}

export function buildRecentTransactions(
  pemasukan: Pemasukan[],
  pengeluaran: Pengeluaran[],
  limit = 8
): TransaksiGabungan[] {
  const merged: TransaksiGabungan[] = [
    ...pemasukan.map((item) => ({
      id: item.id,
      tanggal: item.tanggal,
      jenis: 'pemasukan' as const,
      kategoriAtauSumber: `${item.jenis_pemasukan} - ${item.sumber}`,
      nominal: item.jumlah,
      keterangan: item.keterangan,
    })),
    ...pengeluaran.map((item) => ({
      id: item.id,
      tanggal: item.tanggal,
      jenis: 'pengeluaran' as const,
      kategoriAtauSumber: item.kategori,
      nominal: item.jumlah,
      keterangan: item.keterangan,
    })),
  ]

  return merged
    .sort((a, b) => {
      const left = new Date(a.tanggal).getTime()
      const right = new Date(b.tanggal).getTime()
      return right - left
    })
    .slice(0, limit)
}

export function pickLatest<T extends { tanggal: string }>(items: T[], limit = 6) {
  return [...items]
    .sort(
      (a, b) =>
        new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
    )
    .slice(0, limit)
}

export function hasPublicContent(
  pemasukan: Pemasukan[],
  pengeluaran: Pengeluaran[],
  kegiatan: Kegiatan[],
  galeri: Galeri[]
) {
  return (
    pemasukan.length > 0 ||
    pengeluaran.length > 0 ||
    kegiatan.length > 0 ||
    galeri.length > 0
  )
}
