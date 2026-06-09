import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { addPengeluaran, getPengeluaran } from '@/lib/google-sheets'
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

export async function GET() {
  const data = await getPengeluaran()
  return NextResponse.json({ data })
}

export async function POST(request: Request) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = (await request.json()) as Partial<PengeluaranInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const created = await addPengeluaran({
      tanggal: payload.tanggal!,
      kategori: payload.kategori!.trim(),
      jumlah: toNumber(payload.jumlah),
      keterangan: payload.keterangan?.trim() ?? '',
    })

    return NextResponse.json({ data: created, message: 'Pengeluaran berhasil ditambahkan.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
