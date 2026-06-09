import { NextResponse } from 'next/server'
import {
  createSessionToken,
  isValidAdminCredential,
  setAdminSessionCookie,
} from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string
      password?: string
    }

    const username = body.username?.trim() ?? ''
    const password = body.password ?? ''

    if (!username || !password) {
      return NextResponse.json(
        { message: 'Username dan password wajib diisi.' },
        { status: 400 }
      )
    }

    if (!isValidAdminCredential(username, password)) {
      return NextResponse.json(
        { message: 'Username atau password salah.' },
        { status: 401 }
      )
    }

    const token = createSessionToken(username)
    await setAdminSessionCookie(token)

    return NextResponse.json({ message: 'Login berhasil.' })
  } catch {
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    )
  }
}
