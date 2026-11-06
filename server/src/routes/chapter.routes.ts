// ──────────────────────────────────────────
// Aetherius — Novel & Book Chapter Routes
// Mount: /api/chapters
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../db.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'
import { sanitizeText } from '../middleware/security.js'
import { inferTextMood } from '../services/bookProviders.service.js'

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
        novelId: true,
        chapterNumber: true,
        title: true,
        wordCount: true,
        mood: true,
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

// ─── GET /:id — Get single chapter (or first/resumed chapter if :id is a novelId) ──────
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const rawId = String(req.params.id)

    let chapter = await prisma.chapter.findUnique({
      where: { id: rawId },
      include: {
        novel: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            chapters: {
              orderBy: { chapterNumber: 'asc' },
              select: {
                id: true,
                chapterNumber: true,
                title: true,
                wordCount: true,
                mood: true
              }
            }
          }
        }
      }
    })

    // If rawId wasn't a chapter ID, check if it's a novelId and resolve to the user's resumed chapter or Chapter 1
    if (!chapter) {
      let targetChapterId: string | null = null
      if (req.authUser) {
        const progress = await prisma.readingProgress.findUnique({
          where: {
            userId_novelId: {
              userId: req.authUser.id,
              novelId: rawId
            }
          }
        })
        if (progress) targetChapterId = progress.chapterId
      }

      if (targetChapterId) {
        chapter = await prisma.chapter.findUnique({
          where: { id: targetChapterId },
          include: {
            novel: {
              include: {
                author: { select: { id: true, name: true, avatarUrl: true } },
                chapters: {
                  orderBy: { chapterNumber: 'asc' },
                  select: {
                    id: true,
                    chapterNumber: true,
                    title: true,
                    wordCount: true,
                    mood: true
                  }
                }
              }
            }
          }
        })
      }

      if (!chapter) {
        chapter = await prisma.chapter.findFirst({
          where: { novelId: rawId },
          orderBy: { chapterNumber: 'asc' },
          include: {
            novel: {
              include: {
                author: { select: { id: true, name: true, avatarUrl: true } },
                chapters: {
                  orderBy: { chapterNumber: 'asc' },
                  select: {
                    id: true,
                    chapterNumber: true,
                    title: true,
                    wordCount: true,
                    mood: true
                  }
                }
              }
            }
          }
        })
      }
    }

    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found in archive.' })
      return
    }

    const siblingChapters = chapter.novel.chapters || []
    const currentIndex = siblingChapters.findIndex((c) => c.id === chapter!.id)
    const prevChapter = currentIndex > 0 ? siblingChapters[currentIndex - 1] : null
    const nextChapter =
      currentIndex >= 0 && currentIndex + 1 < siblingChapters.length
        ? siblingChapters[currentIndex + 1]
        : null

    let userProgress = null
    let chapterBookmarks: any[] = []

    if (req.authUser) {
      const [prog, bms] = await Promise.all([
        prisma.readingProgress.findUnique({
          where: {
            userId_novelId: {
              userId: req.authUser.id,
              novelId: chapter.novelId
            }
          }
        }),
        prisma.bookmark.findMany({
          where: {
            userId: req.authUser.id,
            chapterId: chapter.id
          },
          orderBy: { paragraphIndex: 'asc' }
        })
      ])
      userProgress = prog
      chapterBookmarks = bms
    }

    res.json({
      ...chapter,
      prevChapterId: prevChapter?.id || null,
      nextChapterId: nextChapter?.id || null,
      allChapters: siblingChapters,
      userProgress,
      chapterBookmarks
    })
  } catch (error) {
    console.error('❌ Error fetching chapter:', error)
    res.status(500).json({ error: 'Failed to fetch chapter' })
  }
})

// ─── POST / — Create chapter ──────
router.post('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { novelId, chapterNumber, title, content, audioUrl, isPublished } = req.body || {}

    if (!novelId || !title || !content) {
      res.status(400).json({ error: 'novelId, title, and content are required' })
      return
    }

    const novel = await prisma.novel.findUnique({ where: { id: String(novelId) } })
    if (!novel) {
      res.status(404).json({ error: 'Target novel not found' })
      return
    }

    if (req.authUser && novel.authorId !== req.authUser.id) {
      res.status(403).json({ error: 'Forbidden: Only the chronicle author can add chapters.' })
      return
    }

    const cleanTitle = sanitizeText(title, 200)
    const cleanContent = sanitizeText(content, 200000)
    const wordCount = cleanContent.split(/\s+/).filter(Boolean).length
    const mood = inferTextMood(cleanContent)

    const num =
      typeof chapterNumber === 'number' && chapterNumber > 0
        ? chapterNumber
        : (await prisma.chapter.count({ where: { novelId: String(novelId) } })) + 1

    const chapter = await prisma.chapter.create({
      data: {
        novelId: String(novelId),
        chapterNumber: num,
        title: cleanTitle,
        content: cleanContent,
        wordCount,
        mood,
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
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.chapter.findUnique({
      where: { id },
      include: { novel: { select: { authorId: true } } }
    })
    if (!existing) {
      res.status(404).json({ error: 'Chapter not found' })
      return
    }
    if (existing.novel.authorId !== req.authUser!.id) {
      res.status(403).json({ error: 'Forbidden: You can only edit chapters of your own chronicles.' })
      return
    }

    const { title, content, audioUrl, isPublished } = req.body || {}
    const cleanContent = content ? sanitizeText(content, 200000) : undefined

    const chapter = await prisma.chapter.update({
      where: { id },
      data: {
        ...(title && { title: sanitizeText(title, 200) }),
        ...(cleanContent !== undefined && {
          content: cleanContent,
          wordCount: cleanContent.split(/\s+/).filter(Boolean).length,
          mood: inferTextMood(cleanContent)
        }),
        ...(audioUrl !== undefined && { audioUrl }),
        ...(isPublished !== undefined && { isPublished: Boolean(isPublished) })
      }
    })
    res.json(chapter)
  } catch (error) {
    console.error('❌ Error updating chapter:', error)
    res.status(500).json({ error: 'Failed to update chapter' })
  }
})

// ─── DELETE /:id — Delete chapter ──────
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.chapter.findUnique({
      where: { id },
      include: { novel: { select: { authorId: true } } }
    })
    if (!existing) {
      res.status(404).json({ error: 'Chapter not found' })
      return
    }
    if (existing.novel.authorId !== req.authUser!.id) {
      res.status(403).json({ error: 'Forbidden: You can only delete chapters of your own chronicles.' })
      return
    }

    await prisma.chapter.delete({ where: { id } })
    res.json({ message: 'Chapter returned to cosmic silence' })
  } catch (error) {
    console.error('❌ Error deleting chapter:', error)
    res.status(500).json({ error: 'Failed to delete chapter' })
  }
})

export default router
