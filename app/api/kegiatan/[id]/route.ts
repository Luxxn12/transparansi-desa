import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { deleteKegiatan, updateKegiatan } from '@/lib/google-sheets'
import { isValidDateString, toNumber } from '@/lib/utils'
import { KEGIATAN_STATUS_OPTIONS, type KegiatanInput } from '@/types'

function validatePayload(payload: Partial<KegiatanInput>) {
  if (!payload.tanggal || !isValidDateString(payload.tanggal)) {
    return 'Tanggal wajib diisi dengan format valid.'
  }
  if (!payload.judul?.trim()) {
    return 'Judul wajib diisi.'
  }
  if (!payload.lokasi?.trim()) {
    return 'Lokasi wajib diisi.'
  }
  if (!payload.status?.trim()) {
    return 'Status wajib diisi.'
  }
  if (!KEGIATAN_STATUS_OPTIONS.includes(payload.status)) {
    return 'Status kegiatan tidak valid.'
  }

  const anggaran = toNumber(payload.anggaran, NaN)
  if (!Number.isFinite(anggaran) || anggaran < 0) {
    return 'Anggaran harus berupa angka.'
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
    const payload = (await request.json()) as Partial<KegiatanInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const updated = await updateKegiatan(id, {
      tanggal: payload.tanggal!,
      judul: payload.judul!.trim(),
      lokasi: payload.lokasi!.trim(),
      status: payload.status!,
      anggaran: toNumber(payload.anggaran),
      foto_url: payload.foto_url?.trim() ?? '',
      deskripsi: payload.deskripsi?.trim() ?? '',
    })

    if (!updated) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ data: updated, message: 'Kegiatan berhasil diperbarui.' })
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
    const deleted = await deleteKegiatan(id)
    if (!deleted) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Kegiatan berhasil dihapus.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
