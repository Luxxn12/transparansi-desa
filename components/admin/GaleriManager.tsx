'use client'

import { useState } from 'react'
import Image from 'next/image'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog'
import { GaleriForm } from '@/components/admin/GaleriForm'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { formatTanggalIndonesia } from '@/lib/utils'
import type { Galeri, GaleriInput } from '@/types'

function sortByTanggal(items: Galeri[]) {
  return [...items].sort(
    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
  )
}

async function parseJsonResponse(response: Response) {
  const json = (await response.json()) as { message?: string }
  if (!response.ok) {
    throw new Error(json.message || 'Terjadi kesalahan')
  }

  return json
}

export function GaleriManager({ initialData }: { initialData: Galeri[] }) {
  const [items, setItems] = useState<Galeri[]>(sortByTanggal(initialData))
  const [openCreate, setOpenCreate] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Galeri | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleAdd = async (data: GaleriInput) => {
    try {
      const response = await fetch('/api/galeri', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = (await parseJsonResponse(response)) as { data: Galeri }
      setItems((prev) => sortByTanggal([result.data, ...prev]))
      setOpenCreate(false)
      toast.success('Foto galeri berhasil ditambahkan.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/galeri/${deleteTarget.id}`, { method: 'DELETE' })
      await parseJsonResponse(response)

      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Foto galeri berhasil dihapus.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-emerald-950">Galeri Kegiatan</h2>

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Foto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Foto Galeri</DialogTitle>
              <DialogDescription>
                Tambahkan dokumentasi baru ke galeri Griya Chandra Resident.
              </DialogDescription>
            </DialogHeader>
            <GaleriForm onSubmit={handleAdd} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {items.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
            Belum ada data.
          </div>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <Image
                src={item.foto_url}
                alt={item.judul}
                width={1000}
                height={700}
                className="h-40 w-full object-cover"
              />
              <CardContent className="space-y-1 p-3">
                <p className="line-clamp-1 text-sm font-semibold text-emerald-900">
                  {item.judul}
                </p>
                <p className="text-xs text-emerald-700/80">
                  {formatTanggalIndonesia(item.tanggal)}
                </p>
                <p className="line-clamp-2 text-xs text-emerald-700/80">
                  {item.keterangan || '-'}
                </p>

                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="mr-1 h-4 w-4" /> Hapus
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        description={`Hapus foto "${deleteTarget?.judul ?? '-'}" dari galeri?`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
