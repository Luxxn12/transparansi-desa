'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog'
import { PemasukanForm } from '@/components/admin/PemasukanForm'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatRupiah, formatTanggalIndonesia } from '@/lib/utils'
import type { Pemasukan, PemasukanInput } from '@/types'

function sortByTanggal(items: Pemasukan[]) {
  return [...items].sort(
    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
  )
}

const ITEMS_PER_PAGE = 8

async function parseJsonResponse(response: Response) {
  const json = (await response.json()) as { message?: string }
  if (!response.ok) {
    throw new Error(json.message || 'Terjadi kesalahan')
  }

  return json
}

export function PemasukanManager({ initialData }: { initialData: Pemasukan[] }) {
  const [items, setItems] = useState<Pemasukan[]>(sortByTanggal(initialData))
  const [selected, setSelected] = useState<Pemasukan | null>(null)
  const [openEdit, setOpenEdit] = useState(false)
  const [openCreate, setOpenCreate] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Pemasukan | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const total = useMemo(
    () => items.reduce((acc, item) => acc + item.jumlah, 0),
    [items]
  )
  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    const end = start + ITEMS_PER_PAGE
    return items.slice(start, end)
  }, [items, safeCurrentPage])
  const handleAdd = async (data: PemasukanInput) => {
    try {
      const response = await fetch('/api/pemasukan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = (await parseJsonResponse(response)) as { data: Pemasukan }
      setItems((prev) => sortByTanggal([result.data, ...prev]))
      setCurrentPage(1)
      setOpenCreate(false)
      toast.success('Data pemasukan berhasil ditambahkan.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleUpdate = async (data: PemasukanInput) => {
    if (!selected) return

    try {
      const response = await fetch(`/api/pemasukan/${selected.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = (await parseJsonResponse(response)) as { data: Pemasukan }
      setItems((prev) =>
        sortByTanggal(
          prev.map((item) => (item.id === result.data.id ? result.data : item))
        )
      )
      setOpenEdit(false)
      setSelected(null)
      toast.success('Data pemasukan berhasil diperbarui.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/pemasukan/${deleteTarget.id}`, { method: 'DELETE' })
      await parseJsonResponse(response)

      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Data pemasukan berhasil dihapus.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Tabel Pemasukan</CardTitle>
          <p className="text-sm text-emerald-700/80">Total: {formatRupiah(total)}</p>
        </div>

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Pemasukan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tambah Pemasukan</DialogTitle>
              <DialogDescription>
                Tambahkan data pemasukan baru Griya Chandra Resident.
              </DialogDescription>
            </DialogHeader>
            <PemasukanForm onSubmit={handleAdd} />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm text-emerald-700">
            Belum ada data.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Sumber</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{formatTanggalIndonesia(item.tanggal)}</TableCell>
                  <TableCell>{item.jenis_pemasukan}</TableCell>
                  <TableCell>{item.sumber}</TableCell>
                  <TableCell className="font-semibold text-emerald-900">
                    {formatRupiah(item.jumlah)}
                  </TableCell>
                  <TableCell>{item.keterangan || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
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
                            size="icon"
                            onClick={() => {
                              setSelected(item)
                              setOpenEdit(true)
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Pemasukan</DialogTitle>
                            <DialogDescription>
                              Perbarui data pemasukan Griya Chandra Resident.
                            </DialogDescription>
                          </DialogHeader>
                          {selected && (
                            <PemasukanForm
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
                        size="icon"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {items.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-emerald-700/80">
              Menampilkan{' '}
              {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}
              -
              {Math.min(safeCurrentPage * ITEMS_PER_PAGE, items.length)} dari {items.length}{' '}
              data
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              >
                Sebelumnya
              </Button>
              <div className="hidden items-center gap-1 sm:flex">
                {Array.from({ length: totalPages }, (_, index) => {
                  const page = index + 1
                  return (
                    <Button
                      key={page}
                      size="sm"
                      variant={page === safeCurrentPage ? 'default' : 'outline'}
                      onClick={() => setCurrentPage(page)}
                      className="h-8 min-w-8 px-2"
                    >
                      {page}
                    </Button>
                  )
                })}
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={safeCurrentPage === totalPages}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
              >
                Berikutnya
              </Button>
            </div>
          </div>
        )}
      </CardContent>
      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        description={`Hapus data pemasukan dari "${deleteTarget?.sumber ?? '-'}"?`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </Card>
  )
}
