/// ──────────────────────────────────────────
// Aetherius — Living Novels Routes
// Mount: /api/novels
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../index.js'

const router = Router()

// ─── GET / — List novels with filters and pagination ──────
router.get('/', async (req: Request, res: Response) => {
  try {
    const genre = req.query.genre as string | undefined
    const search = req.query.search as string | undefined
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100)
    const offset = parseInt(req.query.offset as string) || 0

    const where: any = { isPublished: true }
    if (genre) where.genre = genre
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { synopsis: { contains: search } }
      ]
    }

    const [novels, total] = await Promise.all([
      prisma.novel.findMany({
        where,
        orderBy: { likes: 'desc' },
        take: limit,
        skip: offset,
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
          _count: { select: { chapters: true } }
        }
      }),
      prisma.novel.count({ where })
    ])

    res.json({ novels, total })
  } catch (error) {
    console.error('❌ Error fetching novels:', error)
    res.status(500).json({ error: 'Failed to fetch novels' })
  }
})

// ─── GET /:id — Get single novel with chapters ──────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const novel = await prisma.novel.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        chapters: {
          orderBy: { chapterNumber: 'asc' },
          select: {
            id: true,
            chapterNumber: true,
            title: true,
            audioUrl: true,
            isPublished: true,
            createdAt: true
          }
        }
      }
    })

    if (!novel) {
      return res.status(404).json({ error: 'Novel not found' })
    }

    res.json(novel)
  } catch (error) {
    console.error('❌ Error fetching novel:', error)
    res.status(500).json({ error: 'Failed to fetch novel' })
  }
})

// ─── POST / — Create new novel ──────
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, synopsis, genre, coverImageUrl, authorId, isPublished } = req.body

    if (!title || !genre || !authorId) {
      return res.status(400).json({ error: 'title, genre, and authorId are required' })
    }

    const novel = await prisma.novel.create({
      data: {
        title,
        synopsis: synopsis || '',
        genre,
        coverImageUrl: coverImageUrl || null,
        authorId,
        isPublished: isPublished ?? true
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } }
      }
    })

    res.status(201).json(novel)
  } catch (error) {
    console.error('❌ Error creating novel:', error)
    res.status(500).json({ error: 'Failed to create novel' })
  }
})

// ─── POST /:id/like — Like a novel ──────
router.post('/:id/like', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const novel = await prisma.novel.update({
      where: { id },
      data: { likes: { increment: 1 } }
    })
    res.json(novel)
  } catch (error) {
    console.error('❌ Error liking novel:', error)
    res.status(500).json({ error: 'Failed to like novel' })
  }
})

// ─── PUT /:id — Update novel ──────
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const { title, synopsis, genre, coverImageUrl, isPublished } = req.body
    const novel = await prisma.novel.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(synopsis !== undefined && { synopsis }),
        ...(genre && { genre }),
        ...(coverImageUrl !== undefined && { coverImageUrl }),
        ...(isPublished !== undefined && { isPublished })
      }
    })
    res.json(novel)
  } catch (error) {
    console.error('❌ Error updating novel:', error)
    res.status(500).json({ error: 'Failed to update novel' })
  }
})

// ─── DELETE /:id — Delete novel ──────
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    await prisma.novel.delete({ where: { id } })
    res.json({ message: 'Novel dissolved into stardust' })
  } catch (error) {
    console.error('❌ Error deleting novel:', error)
    res.status(500).json({ error: 'Failed to delete novel' })
  }
})

export default router