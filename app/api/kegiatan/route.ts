import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { addKegiatan, getKegiatan } from '@/lib/google-sheets'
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

export async function GET() {
  const data = await getKegiatan()
  return NextResponse.json({ data })
}

export async function POST(request: Request) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = (await request.json()) as Partial<KegiatanInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const created = await addKegiatan({
      tanggal: payload.tanggal!,
      judul: payload.judul!.trim(),
      lokasi: payload.lokasi!.trim(),
      status: payload.status!,
      anggaran: toNumber(payload.anggaran),
      foto_url: payload.foto_url?.trim() ?? '',
      deskripsi: payload.deskripsi?.trim() ?? '',
    })

    return NextResponse.json({ data: created, message: 'Kegiatan berhasil ditambahkan.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
