import { NextResponse } from 'next/server'
import { isAdminAuthenticatedFromRequest } from '@/lib/auth'
import { deleteGaleri } from '@/lib/google-sheets'

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthenticatedFromRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params

  try {
    const deleted = await deleteGaleri(id)
    if (!deleted) {
      return NextResponse.json({ message: 'Data tidak ditemukan.' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Foto galeri berhasil dihapus.' })
  } catch {
    return NextResponse.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 })
  }
}
