import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { addPemasukan, getPemasukan } from '@/lib/google-sheets'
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

export async function GET() {
  const data = await getPemasukan()
  return NextResponse.json({ data })
}

export async function POST(request: Request) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = (await request.json()) as Partial<PemasukanInput>
    const error = validatePayload(payload)

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 })
    }

    const created = await addPemasukan({
      tanggal: payload.tanggal!,
      sumber: payload.sumber!.trim(),
      jenis_pemasukan: payload.jenis_pemasukan!,
      jumlah: toNumber(payload.jumlah),
      keterangan: payload.keterangan?.trim() ?? '',
    })

    return NextResponse.json({ data: created, message: 'Pemasukan berhasil ditambahkan.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
