import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const SESSION_COOKIE_NAME = 'transparansi_admin_session'

function sessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${process.env.ADMIN_USERNAME ?? 'admin'}-${process.env.ADMIN_PASSWORD ?? 'admin'}`
  )
}

function base64UrlToBytes(input: string) {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

async function verifyToken(token?: string) {
  if (!token) return false

  const [encodedPayload, signature] = token.split('.')
  if (!encodedPayload || !signature) return false

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(sessionSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )

  const signed = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(encodedPayload)
  )

  const expectedSignature = bytesToBase64Url(new Uint8Array(signed))
  if (expectedSignature !== signature) return false

  try {
    const jsonString = new TextDecoder().decode(base64UrlToBytes(encodedPayload))
    const parsed = JSON.parse(jsonString) as { exp?: number }

    if (!parsed.exp || parsed.exp < Date.now()) {
      return false
    }

    return true
  } catch {
    return false
  }
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const authenticated = await verifyToken(token)

  if (pathname.startsWith('/admin/login')) {
    if (authenticated) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    }

    return NextResponse.next()
  }

  if (pathname.startsWith('/admin') && !authenticated) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
