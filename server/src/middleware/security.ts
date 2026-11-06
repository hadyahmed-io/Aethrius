// ──────────────────────────────────────────
// Aetherius — Security & Rate Limiting Middleware
// ──────────────────────────────────────────

import type { Request, Response, NextFunction } from 'express'

/**
 * Parse HTTP Cookie header into key-value object without external dependencies.
 */
export function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {}
  if (!cookieHeader) return cookies

  const pairs = cookieHeader.split(';')
  for (const pair of pairs) {
    const idx = pair.indexOf('=')
    if (idx === -1) continue
    const key = pair.slice(0, idx).trim()
    const rawVal = pair.slice(idx + 1).trim()
    try {
      cookies[key] = decodeURIComponent(rawVal)
    } catch {
      cookies[key] = rawVal
    }
  }
  return cookies
}

/**
 * Apply hardened HTTP security headers (Helmet-equivalent).
 */
export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }

  next()
}

interface RateBucket {
  count: number
  resetAt: number
}

const rateBuckets = new Map<string, RateBucket>()

/**
 * Configurable in-memory rate limiter per IP + route prefix.
 */
export function createRateLimiter(options: {
  windowMs: number
  maxRequests: number
  keyPrefix: string
  message?: string
}) {
  const { windowMs, maxRequests, keyPrefix, message = 'Too many requests, please wait before trying again.' } = options

  return (req: Request, res: Response, next: NextFunction) => {
    // Allow high throughput during automated test runs unless specifically testing rate limiting
    if (process.env.NODE_ENV === 'test' && req.headers['x-test-rate-limit'] !== 'true') {
      return next()
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown'
    const key = `${keyPrefix}:${ip}`
    const now = Date.now()

    const existing = rateBuckets.get(key)
    if (!existing || existing.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
      return next()
    }

    existing.count += 1
    if (existing.count > maxRequests) {
      const retryAfterSec = Math.ceil((existing.resetAt - now) / 1000)
      res.setHeader('Retry-After', String(retryAfterSec))
      res.status(429).json({
        error: 'Rate limit exceeded',
        message,
        retryAfterSeconds: retryAfterSec
      })
      return
    }

    next()
  }
}

/**
 * Sanitize user-supplied text/HTML to strip executable scripts or dangerous attributes.
 */
export function sanitizeText(input: unknown, maxLength = 50000): string {
  if (typeof input !== 'string') return ''
  return input
    .slice(0, maxLength)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
}
