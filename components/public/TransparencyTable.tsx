import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatRupiah, formatTanggalIndonesia } from '@/lib/utils'
import type { TransaksiGabungan } from '@/types'

interface TransparencyTableProps {
  transaksi: TransaksiGabungan[]
}

export function TransparencyTable({ transaksi }: TransparencyTableProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 data-reveal className="text-2xl font-bold text-emerald-950">Transaksi Transparansi Terbaru</h2>
        <p data-reveal className="text-sm text-emerald-700/80">
          Daftar pemasukan dan pengeluaran terbaru Griya Chandra Resident.
        </p>
      </div>

      {transaksi.length === 0 ? (
        <div data-reveal className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
          Belum ada data.
        </div>
      ) : (
        <Table data-reveal>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Kategori / Sumber</TableHead>
              <TableHead>Nominal</TableHead>
              <TableHead>Keterangan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transaksi.map((item) => (
              <TableRow key={`${item.jenis}-${item.id}`} data-reveal>
                <TableCell>{formatTanggalIndonesia(item.tanggal)}</TableCell>
                <TableCell>
                  <Badge variant={item.jenis === 'pemasukan' ? 'default' : 'secondary'}>
                    {item.jenis}
                  </Badge>
                </TableCell>
                <TableCell>{item.kategoriAtauSumber}</TableCell>
                <TableCell className="font-semibold text-emerald-900">{formatRupiah(item.nominal)}</TableCell>
                <TableCell>{item.keterangan}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}
