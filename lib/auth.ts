import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'

const SESSION_COOKIE_NAME = 'transparansi_admin_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8

function base64urlEncode(value: string) {
  return Buffer.from(value).toString('base64url')
}

function base64urlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf-8')
}

function sessionSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${process.env.ADMIN_USERNAME ?? 'admin'}-${process.env.ADMIN_PASSWORD ?? 'admin'}`
  )
}

function sign(payload: string) {
  return createHmac('sha256', sessionSecret()).update(payload).digest('base64url')
}

function getSessionTokenFromRequest(request: Request | NextRequest): string | null {
  const fromNextRequest = (request as NextRequest).cookies?.get(SESSION_COOKIE_NAME)?.value
  if (fromNextRequest) return fromNextRequest

  const cookieHeader = request.headers.get('cookie')
  if (!cookieHeader) return null

  const pair = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`))

  if (!pair) return null
  return pair.split('=').slice(1).join('=')
}

export function isValidAdminCredential(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME
  const expectedPassword = process.env.ADMIN_PASSWORD

  if (!expectedUsername || !expectedPassword) {
    return false
  }

  return username === expectedUsername && password === expectedPassword
}

export function createSessionToken(username: string) {
  const payload = JSON.stringify({
    username,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  })
  const encoded = base64urlEncode(payload)
  const signature = sign(encoded)
  return `${encoded}.${signature}`
}

export function verifySessionToken(token?: string | null) {
  if (!token) return false

  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return false

  const expected = sign(encoded)

  const left = Buffer.from(signature)
  const right = Buffer.from(expected)

  if (left.length !== right.length) return false
  if (!timingSafeEqual(left, right)) return false

  try {
    const decoded = JSON.parse(base64urlDecode(encoded)) as {
      username?: string
      exp?: number
    }

    if (!decoded?.username || !decoded?.exp) return false
    if (decoded.exp < Date.now()) return false

    return true
  } catch {
    return false
  }
}

function readTokenPayload(token?: string | null) {
  if (!token) return null
  if (!verifySessionToken(token)) return null

  try {
    const [encoded] = token.split('.')
    if (!encoded) return null

    const decoded = JSON.parse(base64urlDecode(encoded)) as {
      username?: string
      exp?: number
    }

    if (!decoded?.username || !decoded?.exp) return null
    return decoded
  } catch {
    return null
  }
}

export async function setAdminSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export function isAdminAuthenticatedFromRequest(
  request: Request | NextRequest
): boolean {
  const token = getSessionTokenFromRequest(request)
  return verifySessionToken(token)
}

export function getAdminUsernameFromRequest(
  request: Request | NextRequest
): string | null {
  const token = getSessionTokenFromRequest(request)
  const payload = readTokenPayload(token)
  return payload?.username ?? null
}

export const authCookieName = SESSION_COOKIE_NAME
