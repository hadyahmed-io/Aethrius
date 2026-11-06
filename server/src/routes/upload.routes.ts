// ──────────────────────────────────────────
// Aetherius — Hardened Media Asset Upload Routes
// Mount: /api/upload
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import { createRateLimiter } from '../middleware/security.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

const ALLOWED_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES }
})

const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  keyPrefix: 'upload'
})

function verifyImageMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png'
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg'
  }
  // WebP: "RIFF" .... "WEBP"
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp'
  }
  return null
}

function sanitizeFilename(raw?: string): string {
  if (!raw || typeof raw !== 'string') return 'chronicle-cover.png'
  const base = raw.split(/[\\/]/).pop() || 'chronicle-cover.png'
  return base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)
}

// ─── POST / — Handle multipart file upload OR base64 dataUrl with validation ──────
router.post('/', uploadRateLimiter, requireAuth, (req: Request, res: Response) => {
  const contentType = req.headers['content-type'] || ''

  if (contentType.includes('multipart/form-data')) {
    upload.single('file')(req, res, (err: any) => {
      if (err) {
        res.status(400).json({ error: err.message || 'File upload failed or exceeded 5MB limit.' })
        return
      }
      const file = req.file
      if (!file) {
        res.status(400).json({ error: 'No image file provided.' })
        return
      }
      if (!ALLOWED_MIMES.has(file.mimetype)) {
        res.status(400).json({ error: 'Unsupported file type. Only PNG, JPEG, and WebP images are permitted.' })
        return
      }
      const detectedMime = verifyImageMagicBytes(file.buffer)
      if (!detectedMime) {
        res.status(400).json({ error: 'File signature validation failed. Uploaded file is not a valid image.' })
        return
      }

      const dataUrl = `data:${detectedMime};base64,${file.buffer.toString('base64')}`
      res.json({
        url: dataUrl,
        filename: sanitizeFilename(file.originalname),
        mimeType: detectedMime,
        size: file.size,
        status: 'uploaded'
      })
    })
    return
  }

  // JSON dataUrl fallback
  try {
    const { dataUrl, filename } = req.body || {}
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'A valid image file or dataUrl is required.' })
      return
    }

    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)
    if (!match) {
      res.status(400).json({ error: 'Invalid image dataUrl format. Only PNG, JPEG, and WebP are permitted.' })
      return
    }

    const buf = Buffer.from(match[2], 'base64')
    if (buf.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image exceeds maximum 5MB size limit.' })
      return
    }

    const detectedMime = verifyImageMagicBytes(buf)
    if (!detectedMime) {
      res.status(400).json({ error: 'Image binary signature verification failed.' })
      return
    }

    res.json({
      url: dataUrl,
      filename: sanitizeFilename(filename),
      mimeType: detectedMime,
      size: buf.length,
      status: 'uploaded'
    })
  } catch (error) {
    console.error('❌ Error uploading media:', error)
    res.status(500).json({ error: 'Failed to upload media' })
  }
})

export default router
