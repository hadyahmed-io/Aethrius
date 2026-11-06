// ──────────────────────────────────────────
// Aetherius — Literary World & Cartography Routes
// Mount: /api/worlds
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../db.js'
import { optionalAuth } from '../middleware/auth.js'
import { createRateLimiter, sanitizeText } from '../middleware/security.js'

const router = Router()

const worldCreateRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  keyPrefix: 'world-create'
})

// ─── GET / — List all public literary realms ──────
router.get('/', async (req: Request, res: Response) => {
  try {
    const genre = req.query.genre as string | undefined
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100)
    const offset = parseInt(req.query.offset as string) || 0

    const where = {
      isPublic: true,
      ...(genre && genre !== 'ALL' ? { genre } : {})
    }

    const [worlds, total] = await Promise.all([
      prisma.world.findMany({
        where,
        orderBy: { likes: 'desc' },
        take: limit,
        skip: offset,
        include: {
          creator: { select: { id: true, name: true, avatarUrl: true } },
          characters: { take: 6, orderBy: { createdAt: 'desc' } },
          _count: { select: { characters: true } }
        }
      }),
      prisma.world.count({ where })
    ])

    res.json({ worlds, total })
  } catch (error) {
    console.error('❌ Error fetching worlds:', error)
    res.status(500).json({ error: 'Failed to fetch worlds' })
  }
})

// ─── GET /stats — Real aggregate platform stats from the database ──────
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [
      totalWorlds,
      totalCharacters,
      totalBooks,
      totalReadableBooks,
      totalChapters,
      genreResult
    ] = await Promise.all([
      prisma.world.count(),
      prisma.character.count(),
      prisma.novel.count({ where: { isPublished: true } }),
      prisma.novel.count({ where: { isPublished: true, isFullTextAvailable: true } }),
      prisma.chapter.count({ where: { isPublished: true } }),
      prisma.novel.findMany({ where: { isPublished: true }, select: { genre: true }, distinct: ['genre'] })
    ])

    res.json({
      totalWorlds,
      totalCharacters,
      totalBooks,
      totalReadableBooks,
      totalChapters,
      totalGenres: Math.max(genreResult.length, 1)
    })
  } catch (error) {
    console.error('❌ Error fetching world stats:', error)
    res.status(500).json({ error: 'Failed to fetch world stats' })
  }
})

// ─── GET /:id — Get single realm with creator and characters ──────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const existing = await prisma.world.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({ error: 'World not found' })
      return
    }

    const world = await prisma.world.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: {
        creator: { select: { id: true, name: true, avatarUrl: true } },
        characters: true
      }
    })

    res.json(world)
  } catch (error) {
    console.error('❌ Error fetching world:', error)
    res.status(500).json({ error: 'Failed to fetch world' })
  }
})

// ─── POST / — Create an editorial/curated realm ──────
router.post('/', optionalAuth, worldCreateRateLimiter, async (req: Request, res: Response) => {
  try {
    const {
      name,
      genre,
      premise,
      lore,
      creatorId: bodyCreatorId,
      initialCharacterName,
      initialCharacterRole,
      heroImageUrl
    } = req.body || {}

    const creatorId = req.authUser?.id || bodyCreatorId
    if (!name || !genre || !premise || !creatorId) {
      res.status(400).json({ error: 'name, genre, premise, and creatorId are required' })
      return
    }

    let creator = await prisma.user.findUnique({ where: { id: String(creatorId) } })
    if (!creator) {
      creator = await prisma.user.create({
        data: {
          id: String(creatorId),
          email: `${String(creatorId)}@aetherius.realm`,
          name: 'Realm Chronicler'
        }
      })
    }

    const cleanName = sanitizeText(name, 120)
    const cleanGenre = sanitizeText(genre, 80)
    const cleanPremise = sanitizeText(premise, 2000)
    const cleanLore = sanitizeText(lore || cleanPremise, 3000)

    const world = await prisma.world.create({
      data: {
        name: cleanName,
        genre: cleanGenre,
        premise: cleanPremise,
        lore: cleanLore,
        heroImageUrl: heroImageUrl || '/assets/dark-fantasy/cover-1.jpg',
        creatorId: creator.id,
        ...(initialCharacterName
          ? {
              characters: {
                create: [
                  {
                    name: sanitizeText(initialCharacterName, 100),
                    role: sanitizeText(initialCharacterRole || 'Sovereign Warden', 100),
                    background: `Founding figure of ${cleanName}.`,
                    physicalAppearance: 'Cloaked in obsidian and gold vestments.',
                    personalityTraits: JSON.stringify(['Vigilant', 'Resolute'])
                  }
                ]
              }
            }
          : {})
      },
      include: {
        creator: { select: { id: true, name: true, avatarUrl: true } },
        characters: true
      }
    })

    res.status(201).json(world)
  } catch (error) {
    console.error('❌ Error creating world:', error)
    res.status(500).json({ error: 'Failed to create world' })
  }
})

// ─── POST /:id/like — Like a realm ──────
router.post('/:id/like', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const world = await prisma.world.update({
      where: { id },
      data: { likes: { increment: 1 } }
    })
    res.json(world)
  } catch (error) {
    console.error('❌ Error liking world:', error)
    res.status(500).json({ error: 'Failed to like world' })
  }
})

// ─── GET /:id/characters — List world characters ──────
router.get('/:id/characters', async (req: Request, res: Response) => {
  try {
    const worldId = String(req.params.id)
    const characters = await prisma.character.findMany({
      where: { worldId },
      orderBy: { createdAt: 'desc' }
    })
    res.json(characters)
  } catch (error) {
    console.error('❌ Error fetching world characters:', error)
    res.status(500).json({ error: 'Failed to fetch characters' })
  }
})

// ─── POST /:id/characters — Create character in world ──────
router.post('/:id/characters', optionalAuth, async (req: Request, res: Response) => {
  try {
    const worldId = String(req.params.id)
    const { name, role, background, physicalAppearance, personalityTraits, avatarUrl } = req.body || {}

    if (!name || !role) {
      res.status(400).json({ error: 'name and role are required' })
      return
    }

    const character = await prisma.character.create({
      data: {
        worldId,
        name: sanitizeText(name, 100),
        role: sanitizeText(role, 100),
        background: sanitizeText(background || '', 1000),
        physicalAppearance: sanitizeText(physicalAppearance || '', 1000),
        personalityTraits: JSON.stringify(Array.isArray(personalityTraits) ? personalityTraits : []),
        avatarUrl: avatarUrl || null
      }
    })

    res.status(201).json(character)
  } catch (error) {
    console.error('❌ Error creating character:', error)
    res.status(500).json({ error: 'Failed to create character' })
  }
})

export default router
