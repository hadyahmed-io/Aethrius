// ──────────────────────────────────────────
// Aetherius — AI Vision Canvas Generation Routes
// Mount: /api/visuals
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../index.js'
import { generateSketch, generateFinalImage } from '../services/image.service.js'

const router = Router()

// ─── POST /generate — Start asynchronous visual generation ──────
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { userId, prompt } = req.body

    if (!userId || !prompt) {
      return res.status(400).json({ error: 'userId and prompt are required' })
    }

    const record = await prisma.visualGeneration.create({
      data: {
        userId,
        prompt,
        status: 'PENDING',
        phase: 'PENDING'
      }
    })

    // Run async generation in background
    ;(async () => {
      try {
        await prisma.visualGeneration.update({
          where: { id: record.id },
          data: { status: 'PROCESSING', phase: 'SKETCH' }
        })

        const sketch = await generateSketch(prompt)
        await prisma.visualGeneration.update({
          where: { id: record.id },
          data: { sketchUrl: sketch.imageUrl, phase: 'COLOR' }
        })

        const final = await generateFinalImage(prompt)
        await prisma.visualGeneration.update({
          where: { id: record.id },
          data: {
            finalUrl: final.imageUrl,
            phase: 'FINAL',
            status: 'COMPLETED'
          }
        })
      } catch (genError) {
        console.error('❌ Error in visual generation pipeline:', genError)
        await prisma.visualGeneration.update({
          where: { id: record.id },
          data: { status: 'FAILED' }
        })
      }
    })()

    res.status(202).json({ generationId: record.id, status: 'PENDING' })
  } catch (error) {
    console.error('❌ Error creating visual generation record:', error)
    res.status(500).json({ error: 'Failed to start visual generation' })
  }
})

// ─── GET /status/:generationId — Check visual generation status ──────
router.get('/status/:generationId', async (req: Request, res: Response) => {
  try {
    const generationId = String(req.params.generationId)
    const record = await prisma.visualGeneration.findUnique({
      where: { id: generationId }
    })

    if (!record) {
      return res.status(404).json({ error: 'Generation record not found' })
    }

    res.json({
      generationId: record.id,
      phase: record.phase,
      status: record.status,
      sketchUrl: record.sketchUrl,
      colorUrl: record.colorUrl,
      detailUrl: record.detailUrl,
      finalUrl: record.finalUrl
    })
  } catch (error) {
    console.error('❌ Error fetching generation status:', error)
    res.status(500).json({ error: 'Failed to fetch status' })
  }
})

// ─── GET /user/:userId — Get all generations for a user ──────
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId)
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50)
    const offset = parseInt(req.query.offset as string) || 0

    const generations = await prisma.visualGeneration.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    res.json(generations)
  } catch (error) {
    console.error('❌ Error fetching user generations:', error)
    res.status(500).json({ error: 'Failed to fetch user generations' })
  }
})

// ─── GET /:generationId — Get full details of generation ──────
router.get('/:generationId', async (req: Request, res: Response) => {
  try {
    const generationId = String(req.params.generationId)
    const record = await prisma.visualGeneration.findUnique({
      where: { id: generationId }
    })

    if (!record) {
      return res.status(404).json({ error: 'Generation record not found' })
    }

    res.json(record)
  } catch (error) {
    console.error('❌ Error fetching visual generation:', error)
    res.status(500).json({ error: 'Failed to fetch generation' })
  }
})

export default router