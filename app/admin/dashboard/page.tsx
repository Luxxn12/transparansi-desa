import { AdminLayout } from '@/components/admin/AdminLayout'
import { StatCard } from '@/components/admin/StatCard'
import { ChartsSection } from '@/components/public/ChartsSection'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  buildMonthlyFinanceData,
  buildPemasukanJenisData,
  buildPengeluaranCategoryData,
  buildRecentTransactions,
  calculateDashboardSummary,
} from '@/lib/calculations'
import { getKegiatan, getPemasukan, getPengeluaran } from '@/lib/google-sheets'
import { formatRupiah, formatTanggalIndonesia } from '@/lib/utils'

export default async function AdminDashboardPage() {
  const [pemasukan, pengeluaran, kegiatan] = await Promise.all([
    getPemasukan(),
    getPengeluaran(),
    getKegiatan(),
  ])

  const summary = calculateDashboardSummary(pemasukan, pengeluaran, kegiatan)
  const monthlyData = buildMonthlyFinanceData(pemasukan, pengeluaran)
  const pengeluaranByKategori = buildPengeluaranCategoryData(pengeluaran)
  const pemasukanByJenis = buildPemasukanJenisData(pemasukan)
  const recentTransactions = buildRecentTransactions(pemasukan, pengeluaran, 10)

  return (
    <AdminLayout title="Dashboard Admin">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Pemasukan" value={formatRupiah(summary.totalPemasukan)} />
        <StatCard title="Total Pengeluaran" value={formatRupiah(summary.totalPengeluaran)} />
        <StatCard title="Saldo Saat Ini" value={formatRupiah(summary.saldoSaatIni)} />
        <StatCard title="Jumlah Kegiatan" value={`${summary.jumlahKegiatan} kegiatan`} />
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-4">
        <h2 className="mb-4 text-lg font-bold text-emerald-950">Total Pemasukan per Jenis</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(summary.totalPemasukanPerJenis).map(([jenis, total]) => (
            <div key={jenis} className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
              <p className="text-xs uppercase tracking-wide text-emerald-700/80">{jenis}</p>
              <p className="mt-1 text-xl font-bold text-emerald-900">{formatRupiah(total)}</p>
            </div>
          ))}
        </div>
      </div>

      <ChartsSection
        monthlyData={monthlyData}
        pengeluaranByKategori={pengeluaranByKategori}
        pemasukanByJenis={pemasukanByJenis}
      />

      <section className="rounded-2xl border border-emerald-100 bg-white p-4">
        <h2 className="mb-4 text-lg font-bold text-emerald-950">Transaksi Terbaru</h2>
        {recentTransactions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
            Belum ada data.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Kategori / Sumber</TableHead>
                <TableHead>Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((item) => (
                <TableRow key={`${item.jenis}-${item.id}`}>
                  <TableCell>{formatTanggalIndonesia(item.tanggal)}</TableCell>
                  <TableCell className="capitalize">{item.jenis}</TableCell>
                  <TableCell>{item.kategoriAtauSumber}</TableCell>
                  <TableCell className="font-semibold text-emerald-900">
                    {formatRupiah(item.nominal)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </AdminLayout>
  )
}
