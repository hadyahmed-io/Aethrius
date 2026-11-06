// ──────────────────────────────────────────
// Aetherius — Real External Book Providers, Import,
// Reading Progress, Bookmarks & Favorites Routes
// Mount: /api/books
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../db.js'
import {
  gutendexProvider,
  openLibraryProvider,
  importExternalBookToArchive,
  type NormalizedBookRecord
} from '../services/bookProviders.service.js'
import { syncRealBookArchive } from '../services/bookSync.service.js'
import { requireAuth } from '../middleware/auth.js'
import { createRateLimiter, sanitizeText } from '../middleware/security.js'

const router = Router()

const importRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 15,
  keyPrefix: 'book-import',
  message: 'Too many book import requests. Please wait a moment before importing additional books.'
})

// ─── GET /external/search — Live search across Gutendex & Open Library ──────
router.get('/external/search', async (req: Request, res: Response) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    const providerParam = typeof req.query.provider === 'string' ? req.query.provider.toUpperCase() : 'ALL'
    const limit = Math.min(Math.max(parseInt(String(req.query.limit || '10'), 10) || 10, 1), 24)

    if (!query) {
      res.status(400).json({ error: 'Search query parameter "q" is required.' })
      return
    }

    const providerStatus: Record<string, { ok: boolean; error?: string }> = {}
    const combinedResults: NormalizedBookRecord[] = []

    const tasks: Promise<void>[] = []

    if (providerParam === 'ALL' || providerParam === 'GUTENDEX') {
      tasks.push(
        gutendexProvider
          .searchBooks(query, limit)
          .then((items) => {
            providerStatus.GUTENDEX = { ok: true }
            combinedResults.push(...items)
          })
          .catch((err: any) => {
            providerStatus.GUTENDEX = { ok: false, error: err?.message || 'Gutendex unavailable' }
          })
      )
    }

    if (providerParam === 'ALL' || providerParam === 'OPEN_LIBRARY') {
      tasks.push(
        openLibraryProvider
          .searchBooks(query, limit)
          .then((items) => {
            providerStatus.OPEN_LIBRARY = { ok: true }
            combinedResults.push(...items)
          })
          .catch((err: any) => {
            providerStatus.OPEN_LIBRARY = { ok: false, error: err?.message || 'Open Library unavailable' }
          })
      )
    }

    await Promise.all(tasks)

    // Cross-reference with already persisted books in our database
    const externalIds = combinedResults.map((r) => r.externalId)
    const existingRecords = externalIds.length
      ? await prisma.novel.findMany({
          where: { externalId: { in: externalIds } },
          select: {
            id: true,
            source: true,
            externalId: true,
            importStatus: true,
            isFullTextAvailable: true,
            _count: { select: { chapters: true } }
          }
        })
      : []

    const existingMap = new Map(existingRecords.map((r) => [`${r.source}:${r.externalId}`, r]))

    const enriched = combinedResults.map((item) => {
      const existing = existingMap.get(`${item.source}:${item.externalId}`)
      return {
        ...item,
        localNovelId: existing?.id || null,
        alreadyInArchive: Boolean(existing),
        importedChaptersCount: existing?._count?.chapters || 0,
        importStatus: existing ? existing.importStatus : item.importStatus
      }
    })

    res.json({
      query,
      results: enriched,
      total: enriched.length,
      providerStatus
    })
  } catch (error) {
    console.error('❌ External book search error:', error)
    res.status(500).json({ error: 'Failed to search external book providers.' })
  }
})

// ─── POST /import — Import a book from Gutendex or Open Library into Aetherius ──────
router.post('/import', importRateLimiter, async (req: Request, res: Response) => {
  try {
    const { source, externalId, importFullText = true } = req.body || {}

    if (!source || !externalId) {
      res.status(400).json({ error: 'Both "source" and "externalId" are required.' })
      return
    }

    const normalizedSource = String(source).toUpperCase()
    if (normalizedSource !== 'GUTENDEX' && normalizedSource !== 'OPEN_LIBRARY') {
      res.status(400).json({
        error: 'Unsupported book source.',
        message: 'Only approved providers (GUTENDEX, OPEN_LIBRARY) are permitted.'
      })
      return
    }

    const cleanExternalId = String(externalId).trim()
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cleanExternalId)) {
      res.status(400).json({ error: 'Invalid externalId format.' })
      return
    }

    const result = await importExternalBookToArchive({
      source: normalizedSource as 'GUTENDEX' | 'OPEN_LIBRARY',
      externalId: cleanExternalId,
      importFullText: Boolean(importFullText)
    })

    res.status(result.alreadyExisted ? 200 : 201).json(result)
  } catch (error: any) {
    console.error('❌ Book import error:', error)
    const msg = error?.message || 'Failed to import book'
    const status = msg.includes('not found') ? 404 : msg.includes('SSRF') ? 400 : 500
    res.status(status).json({ error: msg })
  }
})

// ─── POST /sync — Synchronize curated books from external providers ──────
router.post('/sync', importRateLimiter, async (req: Request, res: Response) => {
  try {
    const force = Boolean(req.body?.force)
    const summary = await syncRealBookArchive({ force })
    res.json(summary)
  } catch (error) {
    console.error('❌ Archive sync error:', error)
    res.status(500).json({ error: 'Failed to synchronize book archive.' })
  }
})

// ─── GET /progress — Get authenticated user's reading progress ──────
router.get('/progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const novelId = typeof req.query.novelId === 'string' ? req.query.novelId : undefined

    const progress = await prisma.readingProgress.findMany({
      where: {
        userId,
        ...(novelId ? { novelId } : {})
      },
      orderBy: { lastReadAt: 'desc' },
      include: {
        novel: {
          select: {
            id: true,
            title: true,
            authorName: true,
            genre: true,
            coverImageUrl: true,
            source: true,
            isFullTextAvailable: true,
            _count: { select: { chapters: true } }
          }
        },
        chapter: {
          select: {
            id: true,
            chapterNumber: true,
            title: true
          }
        }
      }
    })

    res.json({ progress })
  } catch (error) {
    console.error('❌ Error fetching reading progress:', error)
    res.status(500).json({ error: 'Failed to fetch reading progress' })
  }
})

// ─── POST /progress — Save authenticated user's reading progress ──────
router.post('/progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const { novelId, chapterId, paragraphIndex = 0, scrollPercentage = 0, completed = false } = req.body || {}

    if (!novelId || !chapterId) {
      res.status(400).json({ error: 'novelId and chapterId are required.' })
      return
    }

    const chapter = await prisma.chapter.findUnique({
      where: { id: String(chapterId) },
      select: { id: true, novelId: true }
    })

    if (!chapter || chapter.novelId !== String(novelId)) {
      res.status(404).json({ error: 'Chapter or book not found.' })
      return
    }

    const saved = await prisma.readingProgress.upsert({
      where: {
        userId_novelId: {
          userId,
          novelId: String(novelId)
        }
      },
      create: {
        userId,
        novelId: String(novelId),
        chapterId: String(chapterId),
        paragraphIndex: Math.max(0, Number(paragraphIndex) || 0),
        scrollPercentage: Math.min(100, Math.max(0, Number(scrollPercentage) || 0)),
        completed: Boolean(completed),
        lastReadAt: new Date()
      },
      update: {
        chapterId: String(chapterId),
        paragraphIndex: Math.max(0, Number(paragraphIndex) || 0),
        scrollPercentage: Math.min(100, Math.max(0, Number(scrollPercentage) || 0)),
        completed: Boolean(completed),
        lastReadAt: new Date()
      },
      include: {
        chapter: { select: { id: true, chapterNumber: true, title: true } }
      }
    })

    res.json({ progress: saved })
  } catch (error) {
    console.error('❌ Error saving reading progress:', error)
    res.status(500).json({ error: 'Failed to save reading progress' })
  }
})

// ─── GET /bookmarks — List authenticated user's bookmarks ──────
router.get('/bookmarks', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const novelId = typeof req.query.novelId === 'string' ? req.query.novelId : undefined
    const chapterId = typeof req.query.chapterId === 'string' ? req.query.chapterId : undefined

    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId,
        ...(novelId ? { novelId } : {}),
        ...(chapterId ? { chapterId } : {})
      },
      orderBy: { createdAt: 'desc' },
      include: {
        novel: { select: { id: true, title: true, coverImageUrl: true } },
        chapter: { select: { id: true, chapterNumber: true, title: true } }
      }
    })

    res.json({ bookmarks })
  } catch (error) {
    console.error('❌ Error fetching bookmarks:', error)
    res.status(500).json({ error: 'Failed to fetch bookmarks' })
  }
})

// ─── POST /bookmarks — Create a bookmark for authenticated user ──────
router.post('/bookmarks', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const { novelId, chapterId, paragraphIndex = 0, note, excerpt } = req.body || {}

    if (!novelId || !chapterId) {
      res.status(400).json({ error: 'novelId and chapterId are required.' })
      return
    }

    const chapter = await prisma.chapter.findUnique({
      where: { id: String(chapterId) },
      select: { id: true, novelId: true }
    })

    if (!chapter || chapter.novelId !== String(novelId)) {
      res.status(404).json({ error: 'Chapter or book not found.' })
      return
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        userId,
        novelId: String(novelId),
        chapterId: String(chapterId),
        paragraphIndex: Math.max(0, Number(paragraphIndex) || 0),
        note: note ? sanitizeText(note, 500) : null,
        excerpt: excerpt ? sanitizeText(excerpt, 400) : null
      },
      include: {
        novel: { select: { id: true, title: true } },
        chapter: { select: { id: true, chapterNumber: true, title: true } }
      }
    })

    res.status(201).json({ bookmark })
  } catch (error) {
    console.error('❌ Error creating bookmark:', error)
    res.status(500).json({ error: 'Failed to create bookmark' })
  }
})

// ─── DELETE /bookmarks/:id — Delete a bookmark (enforcing user ownership) ──────
router.delete('/bookmarks/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const bookmarkId = String(req.params.id)

    const existing = await prisma.bookmark.findUnique({ where: { id: bookmarkId } })
    if (!existing) {
      res.status(404).json({ error: 'Bookmark not found.' })
      return
    }

    if (existing.userId !== userId) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'You cannot delete another user’s bookmark.'
      })
      return
    }

    await prisma.bookmark.delete({ where: { id: bookmarkId } })
    res.json({ success: true })
  } catch (error) {
    console.error('❌ Error deleting bookmark:', error)
    res.status(500).json({ error: 'Failed to delete bookmark' })
  }
})

// ─── GET /favorites — List authenticated user's favorite books ──────
router.get('/favorites', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        novel: {
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
            _count: { select: { chapters: true } }
          }
        }
      }
    })

    res.json({ favorites })
  } catch (error) {
    console.error('❌ Error fetching favorites:', error)
    res.status(500).json({ error: 'Failed to fetch favorites' })
  }
})

// ─── POST /favorites/:novelId — Toggle favorite status for authenticated user ──────
router.post('/favorites/:novelId', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const novelId = String(req.params.novelId)

    const novel = await prisma.novel.findUnique({ where: { id: novelId } })
    if (!novel) {
      res.status(404).json({ error: 'Book or novel not found.' })
      return
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_novelId: { userId, novelId } }
    })

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } })
      res.json({ favorited: false, novelId })
      return
    }

    const created = await prisma.favorite.create({
      data: { userId, novelId }
    })

    res.status(201).json({ favorited: true, novelId, favoriteId: created.id })
  } catch (error) {
    console.error('❌ Error toggling favorite:', error)
    res.status(500).json({ error: 'Failed to update favorite status' })
  }
})

// ─── GET /shelf — Get authenticated user's complete Personal Bookshelf ──────
router.get('/shelf', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id

    const [progressRecords, favorites, bookmarks] = await Promise.all([
      prisma.readingProgress.findMany({
        where: { userId },
        orderBy: { lastReadAt: 'desc' },
        include: {
          novel: {
            select: {
              id: true,
              title: true,
              authorName: true,
              genre: true,
              coverImageUrl: true,
              source: true,
              isFullTextAvailable: true,
              _count: { select: { chapters: true } }
            }
          },
          chapter: {
            select: {
              id: true,
              chapterNumber: true,
              title: true
            }
          }
        }
      }),
      prisma.favorite.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          novel: {
            select: {
              id: true,
              title: true,
              authorName: true,
              genre: true,
              coverImageUrl: true,
              source: true,
              isFullTextAvailable: true,
              _count: { select: { chapters: true } }
            }
          }
        }
      }),
      prisma.bookmark.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          novel: { select: { id: true, title: true, coverImageUrl: true } },
          chapter: { select: { id: true, chapterNumber: true, title: true } }
        }
      })
    ])

    const currentlyReading = progressRecords.filter(
      (p) => (!p.completed && p.shelfStatus !== 'WANT_TO_READ') || p.shelfStatus === 'READING'
    )
    const completed = progressRecords.filter(
      (p) => p.completed || p.shelfStatus === 'COMPLETED'
    )
    const wantToRead = progressRecords.filter(
      (p) => p.shelfStatus === 'WANT_TO_READ'
    )

    // Calculate aggregated stats
    const totalChaptersRead = progressRecords.reduce((acc, p) => acc + (p.chapter?.chapterNumber || 1), 0)

    res.json({
      currentlyReading,
      completed,
      wantToRead,
      favorites,
      recentBookmarks: bookmarks,
      stats: {
        totalBooksOnShelf: progressRecords.length,
        currentlyReadingCount: currentlyReading.length,
        completedCount: completed.length,
        wantToReadCount: wantToRead.length,
        favoritesCount: favorites.length,
        bookmarksCount: bookmarks.length,
        totalChaptersRead
      }
    })
  } catch (error) {
    console.error('❌ Error fetching shelf:', error)
    res.status(500).json({ error: 'Failed to fetch personal shelf' })
  }
})

// ─── POST /shelf/:novelId — Add book to shelf with specified status ──────
router.post('/shelf/:novelId', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const novelId = String(req.params.novelId)
    const { status = 'READING', rating, notes } = req.body || {}

    const novel = await prisma.novel.findUnique({
      where: { id: novelId },
      include: { chapters: { orderBy: { chapterNumber: 'asc' }, take: 1 } }
    })

    if (!novel) {
      res.status(404).json({ error: 'Book not found' })
      return
    }

    const firstChapterId = novel.chapters[0]?.id

    const validStatus = ['READING', 'COMPLETED', 'WANT_TO_READ', 'ON_HOLD'].includes(status)
      ? status
      : 'READING'

    const existing = await prisma.readingProgress.findUnique({
      where: { userId_novelId: { userId, novelId } }
    })

    const isCompleted = validStatus === 'COMPLETED'

    const item = await prisma.readingProgress.upsert({
      where: { userId_novelId: { userId, novelId } },
      create: {
        userId,
        novelId,
        chapterId: firstChapterId || novelId,
        paragraphIndex: 0,
        scrollPercentage: isCompleted ? 100 : 0,
        completed: isCompleted,
        shelfStatus: validStatus,
        rating: typeof rating === 'number' ? rating : null,
        notes: notes ? sanitizeText(notes, 500) : null,
        lastReadAt: new Date()
      },
      update: {
        shelfStatus: validStatus,
        completed: isCompleted ? true : existing?.completed || false,
        scrollPercentage: isCompleted ? 100 : existing?.scrollPercentage || 0,
        ...(typeof rating === 'number' ? { rating } : {}),
        ...(typeof notes === 'string' ? { notes: sanitizeText(notes, 500) } : {}),
        lastReadAt: new Date()
      },
      include: {
        novel: {
          select: {
            id: true,
            title: true,
            authorName: true,
            genre: true,
            coverImageUrl: true,
            source: true,
            isFullTextAvailable: true,
            _count: { select: { chapters: true } }
          }
        },
        chapter: {
          select: {
            id: true,
            chapterNumber: true,
            title: true
          }
        }
      }
    })

    res.status(200).json({ item })
  } catch (error) {
    console.error('❌ Error updating shelf item:', error)
    res.status(500).json({ error: 'Failed to update bookshelf' })
  }
})

// ─── DELETE /shelf/:novelId — Remove book from personal shelf ──────
router.delete('/shelf/:novelId', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser!.id
    const novelId = String(req.params.novelId)

    const existing = await prisma.readingProgress.findUnique({
      where: { userId_novelId: { userId, novelId } }
    })

    if (!existing) {
      res.status(404).json({ error: 'Book is not on your shelf' })
      return
    }

    await prisma.readingProgress.delete({
      where: { id: existing.id }
    })

    res.json({ success: true, message: 'Removed from bookshelf' })
  } catch (error) {
    console.error('❌ Error removing from shelf:', error)
    res.status(500).json({ error: 'Failed to remove from bookshelf' })
  }
})

export default router
