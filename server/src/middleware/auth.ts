// ──────────────────────────────────────────
// Aetherius — Session & Authentication Middleware
// ──────────────────────────────────────────

import crypto from 'crypto'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../index.js'
import { parseCookies } from './security.js'

export interface AuthenticatedUser {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  subscriptionTier: string
  tokenBalance: number
  settings: string
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser
      authSession?: {
        id: string
        csrfToken: string
        expiresAt: Date
        viaCookie: boolean
      }
    }
  }
}

export const SESSION_COOKIE_NAME = 'aetherius_session'
export const CSRF_COOKIE_NAME = 'aetherius_csrf'
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function createUserSession(
  userId: string,
  req: Request,
  res: Response,
  customDurationMs = SESSION_DURATION_MS
) {
  const rawToken = crypto.randomBytes(32).toString('hex')
  const csrfToken = crypto.randomBytes(24).toString('hex')
  const tokenHash = hashSessionToken(rawToken)
  const expiresAt = new Date(Date.now() + customDurationMs)

  const session = await prisma.authSession.create({
    data: {
      tokenHash,
      csrfToken,
      userId,
      userAgent: (req.headers['user-agent'] || '').slice(0, 255),
      ipAddress: (req.ip || req.socket.remoteAddress || '').slice(0, 64),
      expiresAt
    }
  })

  const isProd = process.env.NODE_ENV === 'production'
  const maxAgeSec = Math.max(0, Math.floor(customDurationMs / 1000))

  const sessionCookieParts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`
  ]
  const csrfCookieParts = [
    `${CSRF_COOKIE_NAME}=${encodeURIComponent(csrfToken)}`,
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`
  ]

  if (isProd) {
    sessionCookieParts.push('Secure')
    csrfCookieParts.push('Secure')
  }

  res.setHeader('Set-Cookie', [sessionCookieParts.join('; '), csrfCookieParts.join('; ')])

  return {
    sessionId: session.id,
    token: rawToken,
    csrfToken,
    expiresAt
  }
}

export function clearSessionCookies(res: Response) {
  const isProd = process.env.NODE_ENV === 'production'
  const securePart = isProd ? '; Secure' : ''
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${securePart}`,
    `${CSRF_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0${securePart}`
  ])
}

async function resolveSessionFromRequest(req: Request): Promise<{
  user: AuthenticatedUser
  session: { id: string; csrfToken: string; expiresAt: Date; viaCookie: boolean }
} | null> {
  const cookies = parseCookies(req.headers.cookie)
  const cookieToken = cookies[SESSION_COOKIE_NAME]
  const authHeader = req.headers.authorization
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined

  const rawToken = cookieToken || bearerToken
  if (!rawToken) return null

  const viaCookie = Boolean(cookieToken && !bearerToken)
  const tokenHash = hashSessionToken(rawToken)

  const record = await prisma.authSession.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          avatarUrl: true,
          subscriptionTier: true,
          tokenBalance: true,
          settings: true
        }
      }
    }
  })

  if (!record) return null

  if (record.expiresAt.getTime() <= Date.now()) {
    await prisma.authSession.delete({ where: { id: record.id } }).catch(() => {})
    return null
  }

  return {
    user: record.user,
    session: {
      id: record.id,
      csrfToken: record.csrfToken,
      expiresAt: record.expiresAt,
      viaCookie
    }
  }
}

/**
 * Middleware that attaches `req.authUser` if a valid session exists, otherwise continues as guest.
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const resolved = await resolveSessionFromRequest(req)
    if (resolved) {
      req.authUser = resolved.user
      req.authSession = resolved.session
    }
  } catch (err) {
    console.warn('Warning in optionalAuth:', err)
  }
  next()
}

/**
 * Middleware that enforces authentication and CSRF validation (when using cookie auth on mutating requests).
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const resolved = await resolveSessionFromRequest(req)
    if (!resolved) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please sign in to access this archive resource.'
      })
      return
    }

    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())
    if (isMutating && resolved.session.viaCookie) {
      const csrfHeader = req.headers['x-csrf-token']
      if (!csrfHeader || csrfHeader !== resolved.session.csrfToken) {
        res.status(403).json({
          error: 'CSRF validation failed',
          message: 'Invalid or missing security token (x-csrf-token).'
        })
        return
      }
    }

    req.authUser = resolved.user
    req.authSession = resolved.session
    next()
  } catch (err) {
    console.error('Error in requireAuth:', err)
    res.status(500).json({ error: 'Authentication verification failed' })
  }
}

/**
 * Verify that the authenticated user owns the target resource.
 */
export function verifyUserOwnership(req: Request, targetUserId: string, res: Response): boolean {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required' })
    return false
  }
  if (req.authUser.id !== targetUserId) {
    res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have permission to access or modify another traveler’s records.'
    })
    return false
  }
  return true
}
