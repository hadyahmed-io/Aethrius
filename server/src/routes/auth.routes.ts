// ──────────────────────────────────────────
// Aetherius — Authentication & Session Routes
// Mount: /api/auth
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { prisma } from '../db.js'
import {
  createUserSession,
  clearSessionCookies,
  requireAuth,
  hashSessionToken,
  SESSION_COOKIE_NAME
} from '../middleware/auth.js'
import { createRateLimiter, parseCookies, sanitizeText } from '../middleware/security.js'

const router = Router()

const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 25,
  keyPrefix: 'auth',
  message: 'Too many authentication attempts. Please wait a minute before trying again.'
})

function isDevAuthAllowed(): boolean {
  if (process.env.NODE_ENV === 'production') return false
  if (process.env.ENABLE_DEV_AUTH === 'false') return false
  return true
}

const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com'])

interface VerifiedGoogleIdentity {
  sub: string
  email: string
  name: string
  picture?: string | null
}

async function verifyGoogleCredential(payload: {
  idToken?: string
  credential?: string
  accessToken?: string
}): Promise<VerifiedGoogleIdentity> {
  const clientId = process.env.GOOGLE_CLIENT_ID || ''
  const rawIdToken = payload.idToken || payload.credential

  // Path A: Standard Google OIDC ID Token verification
  if (rawIdToken) {
    if (!clientId) {
      throw new Error('Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID).')
    }
    const client = new OAuth2Client(clientId)
    const ticket = await client.verifyIdToken({
      idToken: rawIdToken,
      audience: clientId
    })
    const tokenPayload = ticket.getPayload()
    if (!tokenPayload || !tokenPayload.sub || !tokenPayload.email) {
      throw new Error('Invalid Google ID token payload.')
    }
    if (!tokenPayload.iss || !VALID_ISSUERS.has(tokenPayload.iss)) {
      throw new Error('Invalid Google token issuer.')
    }
    if (tokenPayload.email_verified === false) {
      throw new Error('Google account email is not verified.')
    }

    return {
      sub: tokenPayload.sub,
      email: tokenPayload.email.toLowerCase(),
      name: tokenPayload.name || tokenPayload.email.split('@')[0],
      picture: tokenPayload.picture || null
    }
  }

  // Path B: Server-side verification of Google OAuth2 accessToken
  if (payload.accessToken) {
    if (!clientId) {
      throw new Error('Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID).')
    }

    const tokenInfoRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(payload.accessToken)}`,
      { signal: AbortSignal.timeout(8000) }
    )
    if (!tokenInfoRes.ok) {
      throw new Error('Invalid or expired Google access token.')
    }
    const tokenInfo = (await tokenInfoRes.json()) as {
      aud?: string
      azp?: string
      sub?: string
      email?: string
      email_verified?: string | boolean
    }

    if (tokenInfo.aud !== clientId && tokenInfo.azp !== clientId) {
      throw new Error('Google access token audience mismatch.')
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${payload.accessToken}` },
      signal: AbortSignal.timeout(8000)
    })
    if (!userInfoRes.ok) {
      throw new Error('Failed to retrieve verified profile from Google.')
    }
    const profile = (await userInfoRes.json()) as {
      sub?: string
      email?: string
      name?: string
      picture?: string
    }

    const sub = profile.sub || tokenInfo.sub
    const email = (profile.email || tokenInfo.email || '').toLowerCase()
    if (!sub || !email) {
      throw new Error('Google profile did not include required identity claims.')
    }

    return {
      sub,
      email,
      name: profile.name || email.split('@')[0],
      picture: profile.picture || null
    }
  }

  throw new Error('A valid Google idToken or accessToken is required.')
}

// ─── GET /config — Return public authentication capabilities ─────
router.get('/config', (_req: Request, res: Response) => {
  res.json({
    googleConfigured: Boolean(process.env.GOOGLE_CLIENT_ID),
    devAuthEnabled: isDevAuthAllowed(),
    environment: process.env.NODE_ENV || 'development'
  })
})

// ─── POST /google — Verify Google credential on the server & create session ─────
router.post('/google', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const { idToken, credential, accessToken } = req.body || {}

    if (!idToken && !credential && !accessToken) {
      res.status(401).json({
        error: 'Missing Google authentication credential',
        message: 'Server-side verification requires a valid Google idToken or accessToken.'
      })
      return
    }

    let verified: VerifiedGoogleIdentity
    try {
      verified = await verifyGoogleCredential({ idToken, credential, accessToken })
    } catch (verifyErr: any) {
      res.status(401).json({
        error: 'Invalid Google credential',
        message: verifyErr?.message || 'Google token verification failed.'
      })
      return
    }

    // Find user by googleId first, then by email for safe account linking
    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId: verified.sub }, { email: verified.email }]
      }
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: verified.email,
          googleId: verified.sub,
          name: sanitizeText(verified.name, 120) || 'Traveler',
          avatarUrl: verified.picture || null
        }
      })
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || verified.sub,
          name: user.name || sanitizeText(verified.name, 120) || 'Traveler',
          avatarUrl: verified.picture || user.avatarUrl
        }
      })
    }

    const session = await createUserSession(user.id, req, res)

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        subscriptionTier: user.subscriptionTier,
        tokenBalance: user.tokenBalance,
        settings: user.settings
      },
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt.toISOString()
    })
  } catch (error) {
    console.error('❌ Google Auth Error:', error)
    res.status(500).json({ error: 'Authentication failed' })
  }
})

// ─── POST /dev-login — Local development sign-in (strictly disabled in production) ─────
router.post('/dev-login', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const rawName = typeof req.body?.name === 'string' ? sanitizeText(req.body.name, 80) : ''

    if (!isDevAuthAllowed()) {
      res.status(403).json({
        error: 'Development sign-in is disabled in production.',
        message: 'Please choose an approved demo archivist persona.'
      })
      return
    }

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      res.status(400).json({ error: 'A valid email address is required.' })
      return
    }

    const displayName = rawName || rawEmail.split('@')[0]

    let user = await prisma.user.findUnique({
      where: { email: rawEmail }
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: rawEmail,
          name: displayName,
          avatarUrl: '/assets/raven-epic.jpg'
        }
      })
    } else if (rawName && user.name !== displayName) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { name: displayName }
      })
    }

    const session = await createUserSession(user.id, req, res)

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        subscriptionTier: user.subscriptionTier,
        tokenBalance: user.tokenBalance,
        settings: user.settings
      },
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt.toISOString()
    })
  } catch (error) {
    console.error('❌ Dev Auth Error:', error)
    res.status(500).json({ error: 'Development sign-in failed' })
  }
})

// ─── GET /me — Restore & verify active session ─────
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: req.authUser,
    csrfToken: req.authSession?.csrfToken,
    expiresAt: req.authSession?.expiresAt.toISOString()
  })
})

// ─── PATCH /settings — Update authenticated user preferences ─────
router.patch('/settings', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const { name, settings } = req.body || {}

    let currentSettings: Record<string, unknown> = {}
    try {
      currentSettings = JSON.parse(req.authUser!.settings || '{}')
    } catch {
      currentSettings = {}
    }

    const mergedSettings =
      settings && typeof settings === 'object' && !Array.isArray(settings)
        ? { ...currentSettings, ...settings }
        : currentSettings

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(typeof name === 'string' && name.trim() ? { name: sanitizeText(name, 80) } : {}),
        settings: JSON.stringify(mergedSettings)
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        subscriptionTier: true,
        tokenBalance: true,
        settings: true
      }
    })

    res.json({ user: updated })
  } catch (error) {
    console.error('❌ Error updating user settings:', error)
    res.status(500).json({ error: 'Failed to update user settings' })
  }
})

// ─── POST /logout — Invalidate session & clear cookies ─────
router.post('/logout', async (req: Request, res: Response) => {
  try {
    const cookies = parseCookies(req.headers.cookie)
    const cookieToken = cookies[SESSION_COOKIE_NAME]
    const authHeader = req.headers.authorization
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined
    const rawToken = cookieToken || bearerToken

    if (rawToken) {
      const tokenHash = hashSessionToken(rawToken)
      await prisma.authSession.deleteMany({ where: { tokenHash } })
    }

    clearSessionCookies(res)
    res.json({ success: true, message: 'Session terminated.' })
  } catch (error) {
    console.error('❌ Error during logout:', error)
    clearSessionCookies(res)
    res.status(500).json({ error: 'Failed to complete logout' })
  }
})

export default router
