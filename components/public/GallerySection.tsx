import Image from 'next/image'
import { formatTanggalIndonesia } from '@/lib/utils'
import type { Galeri } from '@/types'

interface GallerySectionProps {
  galeri: Galeri[]
}

export function GallerySection({ galeri }: GallerySectionProps) {
  return (
    <section id="galeri" className="space-y-4">
      <div>
        <h2 data-reveal className="text-2xl font-bold text-emerald-950">Galeri Kegiatan</h2>
        <p data-reveal className="text-sm text-emerald-700/80">
          Dokumentasi kegiatan dan perkembangan Griya Chandra Resident.
        </p>
      </div>

      {galeri.length === 0 ? (
        <div data-reveal className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
          Belum ada data.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {galeri.map((item) => (
            <article key={item.id} data-reveal className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
              <Image
                src={item.foto_url}
                alt={item.judul}
                width={1000}
                height={700}
                className="h-40 w-full object-cover transition duration-300 group-hover:scale-105"
                data-parallax
              />
              <div className="space-y-1 p-3">
                <p className="line-clamp-1 text-sm font-semibold text-emerald-900">{item.judul}</p>
                <p className="text-xs text-emerald-700/80">{formatTanggalIndonesia(item.tanggal)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
