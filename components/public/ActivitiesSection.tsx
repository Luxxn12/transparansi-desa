import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRupiah, formatTanggalIndonesia } from '@/lib/utils'
import type { Kegiatan } from '@/types'

interface ActivitiesSectionProps {
  kegiatan: Kegiatan[]
}

export function ActivitiesSection({ kegiatan }: ActivitiesSectionProps) {
  return (
    <section id="kegiatan" className="space-y-4">
      <div>
        <h2 data-reveal className="text-2xl font-bold text-emerald-950">Kegiatan Terbaru</h2>
        <p data-reveal className="text-sm text-emerald-700/80">
          Program dan aktivitas Griya Chandra Resident yang sedang berjalan.
        </p>
      </div>

      {kegiatan.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {kegiatan.map((item) => (
            <Card key={item.id} data-reveal className="overflow-hidden">
              <Image
                src={item.foto_url}
                alt={item.judul}
                width={1200}
                height={720}
                className="h-44 w-full object-cover"
                data-parallax
              />
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base">{item.judul}</CardTitle>
                  <Badge>{item.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-emerald-800/90">
                <p><span className="font-semibold">Tanggal:</span> {formatTanggalIndonesia(item.tanggal)}</p>
                <p><span className="font-semibold">Lokasi:</span> {item.lokasi}</p>
                <p><span className="font-semibold">Anggaran:</span> {formatRupiah(item.anggaran)}</p>
                <p className="line-clamp-3">{item.deskripsi}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}

function EmptyState() {
  return (
    <div data-reveal className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
      Belum ada data.
    </div>
  )
}
