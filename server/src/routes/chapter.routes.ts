/// ──────────────────────────────────────────
// Aetherius — Novel Chapter Management Routes
// Mount: /api/chapters
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../index.js'

const router = Router()

// ─── GET /novel/:novelId — List all chapters for a novel ──────
router.get('/novel/:novelId', async (req: Request, res: Response) => {
  try {
    const novelId = String(req.params.novelId)
    const chapters = await prisma.chapter.findMany({
      where: { novelId },
      orderBy: { chapterNumber: 'asc' },
      select: {
        id: true,
        chapterNumber: true,
        title: true,
        audioUrl: true,
        isPublished: true,
        createdAt: true
      }
    })
    res.json(chapters)
  } catch (error) {
    console.error('❌ Error fetching novel chapters:', error)
    res.status(500).json({ error: 'Failed to fetch chapters' })
  }
})

// ─── GET /:id — Get single chapter with full text content ──────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const chapter = await prisma.chapter.findUnique({
      where: { id },
      include: {
        novel: {
          select: {
            id: true,
            title: true,
            genre: true,
            author: { select: { id: true, name: true } }
          }
        }
      }
    })

    if (!chapter) {
      return res.status(404).json({ error: 'Chapter not found' })
    }

    res.json(chapter)
  } catch (error) {
    console.error('❌ Error fetching chapter:', error)
    res.status(500).json({ error: 'Failed to fetch chapter' })
  }
})

// ─── POST / — Create chapter ──────
router.post('/', async (req: Request, res: Response) => {
  try {
    const { novelId, chapterNumber, title, content, audioUrl, isPublished } = req.body

    if (!novelId || !title || !content) {
      return res.status(400).json({ error: 'novelId, title, and content are required' })
    }

    const num = chapterNumber || (await prisma.chapter.count({ where: { novelId } })) + 1

    const chapter = await prisma.chapter.create({
      data: {
        novelId,
        chapterNumber: num,
        title,
        content,
        audioUrl: audioUrl || null,
        isPublished: isPublished ?? true
      }
    })

    res.status(201).json(chapter)
  } catch (error) {
    console.error('❌ Error creating chapter:', error)
    res.status(500).json({ error: 'Failed to create chapter' })
  }
})

// ─── PUT /:id — Update chapter ──────
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { title, content, audioUrl, isPublished } = req.body
    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(audioUrl !== undefined && { audioUrl }),
        ...(isPublished !== undefined && { isPublished })
      }
    })
    res.json(chapter)
  } catch (error) {
    console.error('❌ Error updating chapter:', error)
    res.status(500).json({ error: 'Failed to update chapter' })
  }
})

// ─── DELETE /:id — Delete chapter ──────
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.chapter.delete({ where: { id } })
    res.json({ message: 'Chapter returned to cosmic silence' })
  } catch (error) {
    console.error('❌ Error deleting chapter:', error)
    res.status(500).json({ error: 'Failed to delete chapter' })
  }
})

export default router