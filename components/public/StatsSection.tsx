import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRupiah } from '@/lib/utils'
import type { DashboardSummary } from '@/types'

interface StatsSectionProps {
  summary: DashboardSummary
}

export function StatsSection({ summary }: StatsSectionProps) {
  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Saldo Saat Ini" value={formatRupiah(summary.saldoSaatIni)} />
        <StatCard title="Total Pemasukan" value={formatRupiah(summary.totalPemasukan)} />
        <StatCard title="Total Pengeluaran" value={formatRupiah(summary.totalPengeluaran)} />
        <StatCard title="Jumlah Kegiatan" value={`${summary.jumlahKegiatan} kegiatan`} />
      </div>

      <Card data-reveal>
        <CardHeader>
          <CardTitle>Statistik Pemasukan Berdasarkan Jenis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(summary.totalPemasukanPerJenis).map(([jenis, total]) => (
              <div key={jenis} data-reveal className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <p className="text-xs uppercase tracking-wide text-emerald-700/80">{jenis}</p>
                <p className="mt-1 text-lg font-bold text-emerald-900">{formatRupiah(total)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card data-reveal>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm text-emerald-700">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-extrabold text-emerald-900">{value}</p>
      </CardContent>
    </Card>
  )
}
