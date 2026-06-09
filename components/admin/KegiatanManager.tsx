'use client'

import { useState } from 'react'
import Image from 'next/image'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog'
import { KegiatanForm } from '@/components/admin/KegiatanForm'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { formatRupiah, formatTanggalIndonesia } from '@/lib/utils'
import type { Kegiatan, KegiatanInput } from '@/types'

function sortByTanggal(items: Kegiatan[]) {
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

export function KegiatanManager({ initialData }: { initialData: Kegiatan[] }) {
  const [items, setItems] = useState<Kegiatan[]>(sortByTanggal(initialData))
  const [selected, setSelected] = useState<Kegiatan | null>(null)
  const [openEdit, setOpenEdit] = useState(false)
  const [openCreate, setOpenCreate] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Kegiatan | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleAdd = async (data: KegiatanInput) => {
    try {
      const response = await fetch('/api/kegiatan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = (await parseJsonResponse(response)) as { data: Kegiatan }
      setItems((prev) => sortByTanggal([result.data, ...prev]))
      setOpenCreate(false)
      toast.success('Data kegiatan berhasil ditambahkan.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleUpdate = async (data: KegiatanInput) => {
    if (!selected) return

    try {
      const response = await fetch(`/api/kegiatan/${selected.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = (await parseJsonResponse(response)) as { data: Kegiatan }
      setItems((prev) =>
        sortByTanggal(prev.map((item) => (item.id === result.data.id ? result.data : item)))
      )
      setOpenEdit(false)
      setSelected(null)
      toast.success('Data kegiatan berhasil diperbarui.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/kegiatan/${deleteTarget.id}`, {
        method: 'DELETE',
      })
      await parseJsonResponse(response)

      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Data kegiatan berhasil dihapus.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-emerald-950">Daftar Kegiatan</h2>

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Kegiatan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Kegiatan</DialogTitle>
              <DialogDescription>
                Tambahkan kegiatan baru Griya Chandra Resident.
              </DialogDescription>
            </DialogHeader>
            <KegiatanForm onSubmit={handleAdd} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
                width={1200}
                height={720}
                className="h-44 w-full object-cover"
              />
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-2 text-base">{item.judul}</CardTitle>
                  <Badge>{item.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-emerald-900">
                <p>{formatTanggalIndonesia(item.tanggal)}</p>
                <p>{item.lokasi}</p>
                <p className="font-semibold">{formatRupiah(item.anggaran)}</p>
                <p className="line-clamp-2 text-emerald-800/80">{item.deskripsi}</p>

                <div className="flex items-center gap-2 pt-2">
                  <Dialog
                    open={openEdit && selected?.id === item.id}
                    onOpenChange={(value) => {
                      setOpenEdit(value)
                      if (!value) setSelected(null)
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelected(item)
                          setOpenEdit(true)
                        }}
                      >
                        <Pencil className="mr-1 h-4 w-4" /> Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Kegiatan</DialogTitle>
                        <DialogDescription>
                          Perbarui data kegiatan Griya Chandra Resident.
                        </DialogDescription>
                      </DialogHeader>
                      {selected && (
                        <KegiatanForm
                          key={selected.id}
                          defaultValues={selected}
                          submitLabel="Simpan Perubahan"
                          onSubmit={handleUpdate}
                        />
                      )}
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="mr-1 h-4 w-4" /> Hapus
                  </Button>
                </div>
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
        description={`Hapus kegiatan "${deleteTarget?.judul ?? '-'}"?`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
