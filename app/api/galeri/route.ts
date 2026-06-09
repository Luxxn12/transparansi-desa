import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { addGaleri, getGaleri } from '@/lib/google-sheets'
import { isValidDateString } from '@/lib/utils'
import type { GaleriInput } from '@/types'

function validatePayload(payload: Partial<GaleriInput>) {
  if (!payload.tanggal || !isValidDateString(payload.tanggal)) {
    return 'Tanggal wajib diisi dengan format valid.'
  }
  if (!payload.judul?.trim()) {
    return 'Judul wajib diisi.'
  }
  if (!payload.foto_url?.trim()) {
    return 'Foto URL wajib diisi.'
  }

  return null
}

export async function GET() {
  const data = await getGaleri()
  return NextResponse.json({ data })
}

export async function POST(request: Request) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = (await request.json()) as Partial<GaleriInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const created = await addGaleri({
      tanggal: payload.tanggal!,
      judul: payload.judul!.trim(),
      foto_url: payload.foto_url!.trim(),
      keterangan: payload.keterangan?.trim() ?? '',
    })

    return NextResponse.json({ data: created, message: 'Foto galeri berhasil ditambahkan.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
