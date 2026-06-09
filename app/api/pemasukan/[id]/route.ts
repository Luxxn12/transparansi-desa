import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { deletePemasukan, updatePemasukan } from '@/lib/google-sheets'
import { isValidDateString, toNumber } from '@/lib/utils'
import { JENIS_PEMASUKAN_OPTIONS, type PemasukanInput } from '@/types'

function validatePayload(payload: Partial<PemasukanInput>) {
  if (!payload.tanggal || !isValidDateString(payload.tanggal)) {
    return 'Tanggal wajib diisi dengan format valid.'
  }
  if (!payload.sumber?.trim()) {
    return 'Sumber wajib diisi.'
  }
  if (!payload.jenis_pemasukan) {
    return 'Jenis pemasukan wajib diisi.'
  }
  if (!JENIS_PEMASUKAN_OPTIONS.includes(payload.jenis_pemasukan)) {
    return 'Jenis pemasukan tidak valid.'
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
    const payload = (await request.json()) as Partial<PemasukanInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const updated = await updatePemasukan(id, {
      tanggal: payload.tanggal!,
      sumber: payload.sumber!.trim(),
      jenis_pemasukan: payload.jenis_pemasukan!,
      jumlah: toNumber(payload.jumlah),
      keterangan: payload.keterangan?.trim() ?? '',
    })

    if (!updated) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ data: updated, message: 'Pemasukan berhasil diperbarui.' })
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
    const deleted = await deletePemasukan(id)
    if (!deleted) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Pemasukan berhasil dihapus.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
