'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRupiah } from '@/lib/utils'
import type { CategoryBreakdownItem, MonthlyFinanceItem } from '@/types'

interface ChartsSectionProps {
  monthlyData: MonthlyFinanceItem[]
  pengeluaranByKategori: CategoryBreakdownItem[]
  pemasukanByJenis: CategoryBreakdownItem[]
}

const PIE_COLORS = ['#059669', '#10b981', '#34d399', '#f59e0b', '#fbbf24', '#6ee7b7']

export function ChartsSection({
  monthlyData,
  pengeluaranByKategori,
  pemasukanByJenis,
}: ChartsSectionProps) {
  return (
    <section id="transparansi" className="grid gap-4 lg:grid-cols-2">
      <Card data-reveal>
        <CardHeader>
          <CardTitle>Pemasukan vs Pengeluaran per Bulan</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]" data-parallax>
          {monthlyData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                <XAxis dataKey="bulan" />
                <YAxis tickFormatter={(value) => `Rp${Math.round(value / 1000000)}jt`} />
                <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                <Legend />
                <Bar dataKey="pemasukan" name="Pemasukan" fill="#059669" radius={[8, 8, 0, 0]} />
                <Bar dataKey="pengeluaran" name="Pengeluaran" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card data-reveal>
        <CardHeader>
          <CardTitle>Distribusi Pengeluaran per Kategori</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]" data-parallax>
          {pengeluaranByKategori.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pengeluaranByKategori}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={2}
                >
                  {pengeluaranByKategori.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card data-reveal className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Distribusi Pemasukan per Jenis</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]" data-parallax>
          {pemasukanByJenis.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pemasukanByJenis}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={2}
                >
                  {pemasukanByJenis.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 text-sm text-emerald-700/80">
      Belum ada data.
    </div>
  )
}
