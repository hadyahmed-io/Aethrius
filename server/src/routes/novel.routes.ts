// ──────────────────────────────────────────
// Aetherius — Living Novels & Archive Catalog Routes
// Mount: /api/novels
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../db.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'
import { sanitizeText } from '../middleware/security.js'
import { inferTextMood } from '../services/bookProviders.service.js'

const router = Router()

// ─── GET / — List books & novels with rich filters, sorting & pagination ──────
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const genre = typeof req.query.genre === 'string' && req.query.genre !== 'ALL' ? req.query.genre : undefined
    const source = typeof req.query.source === 'string' && req.query.source !== 'ALL' ? req.query.source : undefined
    const language = typeof req.query.language === 'string' && req.query.language !== 'ALL' ? req.query.language : undefined
    const availability = typeof req.query.availability === 'string' ? req.query.availability.toUpperCase() : undefined
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'popular'
    const authorId = typeof req.query.authorId === 'string' ? req.query.authorId : undefined
    const includeDrafts = req.query.includeDrafts === 'true'
    const limit = Math.min(Math.max(parseInt(String(req.query.limit || '24'), 10) || 24, 1), 100)
    const offset = Math.max(parseInt(String(req.query.offset || '0'), 10) || 0, 0)

    const where: any = {}

    // Only allow viewing unpublished drafts if the authenticated user is querying their own novels
    if (includeDrafts && req.authUser && authorId === req.authUser.id) {
      where.authorId = req.authUser.id
    } else if (authorId) {
      where.authorId = authorId
      where.isPublished = true
    } else {
      where.isPublished = true
    }

    if (genre) where.genre = genre
    if (source) where.source = source
    if (language) where.language = language
    if (availability === 'READABLE') where.isFullTextAvailable = true
    if (availability === 'CATALOG_ONLY') where.isFullTextAvailable = false

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { synopsis: { contains: search } },
        { authorName: { contains: search } },
        { subjects: { contains: search } }
      ]
    }

    let orderBy: any = [{ isFullTextAvailable: 'desc' }, { likes: 'desc' }, { views: 'desc' }]
    if (sort === 'recent') orderBy = { createdAt: 'desc' }
    else if (sort === 'views') orderBy = { views: 'desc' }
    else if (sort === 'title') orderBy = { title: 'asc' }

    const [novels, total, genresRaw] = await Promise.all([
      prisma.novel.findMany({
        where,
        orderBy,
        take: limit,
        skip: offset,
        include: {
          author: { select: { id: true, name: true, avatarUrl: true } },
          chapters: {
            orderBy: { chapterNumber: 'asc' },
            take: 1,
            select: { id: true, chapterNumber: true, title: true }
          },
          _count: { select: { chapters: true } }
        }
      }),
      prisma.novel.count({ where }),
      prisma.novel.findMany({
        where: { isPublished: true },
        select: { genre: true },
        distinct: ['genre']
      })
    ])

    // If user is authenticated, attach favorite & reading progress flags
    let favoriteSet = new Set<string>()
    let progressMap = new Map<string, any>()
    if (req.authUser && novels.length > 0) {
      const novelIds = novels.map((n) => n.id)
      const [favs, progs] = await Promise.all([
        prisma.favorite.findMany({
          where: { userId: req.authUser.id, novelId: { in: novelIds } },
          select: { novelId: true }
        }),
        prisma.readingProgress.findMany({
          where: { userId: req.authUser.id, novelId: { in: novelIds } },
          include: { chapter: { select: { id: true, chapterNumber: true, title: true } } }
        })
      ])
      favoriteSet = new Set(favs.map((f) => f.novelId))
      progressMap = new Map(progs.map((p) => [p.novelId, p]))
    }

    const enrichedNovels = novels.map((novel) => ({
      ...novel,
      firstChapterId: novel.chapters[0]?.id || null,
      isFavorited: favoriteSet.has(novel.id),
      userProgress: progressMap.get(novel.id) || null
    }))

    res.json({
      novels: enrichedNovels,
      total,
      availableGenres: genresRaw.map((g) => g.genre).filter(Boolean)
    })
  } catch (error) {
    console.error('❌ Error fetching novels:', error)
    res.status(500).json({ error: 'Failed to fetch novels' })
  }
})

// ─── GET /:id — Get single book/novel with full chapter list & user state ──────
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.novel.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({ error: 'Book or novel not found' })
      return
    }

    // Check access for unpublished drafts
    if (!existing.isPublished && (!req.authUser || req.authUser.id !== existing.authorId)) {
      res.status(403).json({ error: 'This draft chronicle is private to its author.' })
      return
    }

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
            wordCount: true,
            mood: true,
            audioUrl: true,
            isPublished: true,
            createdAt: true
          }
        }
      }
    })

    let isFavorited = false
    let userProgress = null
    let userBookmarks: any[] = []

    if (req.authUser) {
      const [fav, prog, bms] = await Promise.all([
        prisma.favorite.findUnique({
          where: { userId_novelId: { userId: req.authUser.id, novelId: id } }
        }),
        prisma.readingProgress.findUnique({
          where: { userId_novelId: { userId: req.authUser.id, novelId: id } },
          include: { chapter: { select: { id: true, chapterNumber: true, title: true } } }
        }),
        prisma.bookmark.findMany({
          where: { userId: req.authUser.id, novelId: id },
          orderBy: { createdAt: 'desc' }
        })
      ])
      isFavorited = Boolean(fav)
      userProgress = prog
      userBookmarks = bms
    }

    res.json({
      ...novel,
      isFavorited,
      userProgress,
      userBookmarks
    })
  } catch (error) {
    console.error('❌ Error fetching novel:', error)
    res.status(500).json({ error: 'Failed to fetch novel' })
  }
})

// ─── POST / — Create new novel (with optional initial chapter) ──────
router.post('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const {
      title,
      synopsis,
      genre,
      coverImageUrl,
      authorId,
      authorName,
      isPublished,
      initialChapterTitle,
      initialChapterContent
    } = req.body || {}

    const resolvedAuthorId = req.authUser?.id || authorId
    if (!title || !genre || !resolvedAuthorId) {
      res.status(400).json({ error: 'title, genre, and an authenticated author are required.' })
      return
    }

    // Ensure author user exists
    let authorUser = await prisma.user.findUnique({ where: { id: String(resolvedAuthorId) } })
    if (!authorUser) {
      authorUser = await prisma.user.findFirst()
      if (!authorUser) {
        res.status(400).json({ error: 'Valid author user not found.' })
        return
      }
    }

    const cleanTitle = sanitizeText(title, 200)
    const cleanSynopsis = sanitizeText(synopsis || '', 4000)
    const cleanGenre = sanitizeText(genre, 80)
    const chapterBody = sanitizeText(initialChapterContent || '', 100000)

    const novel = await prisma.novel.create({
      data: {
        title: cleanTitle,
        synopsis: cleanSynopsis,
        genre: cleanGenre,
        coverImageUrl: coverImageUrl || '/assets/knight-gothic-fortress.png',
        authorId: authorUser.id,
        authorName: authorName ? sanitizeText(authorName, 120) : authorUser.name || 'Scribe of Aetherius',
        source: 'AETHERIUS',
        isFullTextAvailable: true,
        importStatus: 'COMPLETED',
        isPublished: isPublished ?? true,
        ...(chapterBody
          ? {
              chapters: {
                create: [
                  {
                    chapterNumber: 1,
                    title: sanitizeText(initialChapterTitle || 'Chapter I — The Awakening', 160),
                    content: chapterBody,
                    wordCount: chapterBody.split(/\s+/).filter(Boolean).length,
                    mood: inferTextMood(chapterBody),
                    isPublished: true
                  }
                ]
              }
            }
          : {})
      },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        chapters: {
          orderBy: { chapterNumber: 'asc' },
          select: { id: true, chapterNumber: true, title: true, wordCount: true, mood: true }
        },
        _count: { select: { chapters: true } }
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

// ─── PUT /:id — Update novel (enforcing ownership when authenticated) ──────
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.novel.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({ error: 'Novel not found' })
      return
    }
    if (existing.authorId !== req.authUser!.id) {
      res.status(403).json({ error: 'Forbidden: You can only edit your own chronicles.' })
      return
    }

    const { title, synopsis, genre, coverImageUrl, isPublished } = req.body || {}
    const novel = await prisma.novel.update({
      where: { id },
      data: {
        ...(title && { title: sanitizeText(title, 200) }),
        ...(synopsis !== undefined && { synopsis: sanitizeText(synopsis, 4000) }),
        ...(genre && { genre: sanitizeText(genre, 80) }),
        ...(coverImageUrl !== undefined && { coverImageUrl }),
        ...(isPublished !== undefined && { isPublished: Boolean(isPublished) })
      }
    })
    res.json(novel)
  } catch (error) {
    console.error('❌ Error updating novel:', error)
    res.status(500).json({ error: 'Failed to update novel' })
  }
})

// ─── DELETE /:id — Delete novel (enforcing ownership) ──────
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.novel.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({ error: 'Novel not found' })
      return
    }
    if (existing.authorId !== req.authUser!.id) {
      res.status(403).json({ error: 'Forbidden: You can only delete your own chronicles.' })
      return
    }

    await prisma.novel.delete({ where: { id } })
    res.json({ message: 'Novel dissolved into stardust' })
  } catch (error) {
    console.error('❌ Error deleting novel:', error)
    res.status(500).json({ error: 'Failed to delete novel' })
  }
})

export default router
