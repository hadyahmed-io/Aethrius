// ──────────────────────────────────────────
// Aetherius — Media Asset Upload Routes
// Mount: /api/upload
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'

const router = Router()

// ─── POST / — Handle simulated / base64 media upload ──────
router.post('/', async (req: Request, res: Response) => {
  try {
    const { dataUrl, filename } = req.body

    if (!dataUrl) {
      return res.status(400).json({ error: 'dataUrl is required' })
    }

    // In local development, dataUrl (base64) acts directly as media URL
    res.json({
      url: dataUrl,
      filename: filename || 'celestial-media.png',
      status: 'uploaded'
    })
  } catch (error) {
    console.error('❌ Error uploading media:', error)
    res.status(500).json({ error: 'Failed to upload media' })
  }
})

export default router