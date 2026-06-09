import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { deletePengeluaran, updatePengeluaran } from '@/lib/google-sheets'
import { isValidDateString, toNumber } from '@/lib/utils'
import type { PengeluaranInput } from '@/types'

function validatePayload(payload: Partial<PengeluaranInput>) {
  if (!payload.tanggal || !isValidDateString(payload.tanggal)) {
    return 'Tanggal wajib diisi dengan format valid.'
  }
  if (!payload.kategori?.trim()) {
    return 'Kategori wajib diisi.'
  }

  const jumlah = toNumber(payload.jumlah, NaN)
  if (!Number.isFinite(jumlah) || jumlah < 0) {
    return 'Jumlah harus berupa angka.'
  }

  return null
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params

  try {
    const payload = (await request.json()) as Partial<PengeluaranInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const updated = await updatePengeluaran(id, {
      tanggal: payload.tanggal!,
      kategori: payload.kategori!.trim(),
      jumlah: toNumber(payload.jumlah),
      keterangan: payload.keterangan?.trim() ?? '',
    })

    if (!updated) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ data: updated, message: 'Pengeluaran berhasil diperbarui.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params

  try {
    const deleted = await deletePengeluaran(id)
    if (!deleted) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Pengeluaran berhasil dihapus.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
