// ──────────────────────────────────────────
// Aetherius — World Management Routes
// Mount: /api/worlds
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../index.js'
import { generateWorldLore } from '../services/gemini.service.js'
import { generateWorldImage } from '../services/image.service.js'

const router = Router()

// ─── GET / — List all public worlds ──────
router.get('/', async (req: Request, res: Response) => {
  try {
    const genre = req.query.genre as string | undefined
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100)
    const offset = parseInt(req.query.offset as string) || 0

    const where = {
      isPublic: true,
      ...(genre && { genre })
    }

    const [worlds, total] = await Promise.all([
      prisma.world.findMany({
        where,
        orderBy: { likes: 'desc' },
        take: limit,
        skip: offset,
        include: {
          creator: { select: { id: true, name: true, avatarUrl: true } }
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

// ─── GET /stats — Aggregate platform stats ──────
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [totalWorlds, totalStories, totalCharacters, genreResult] = await Promise.all([
      prisma.world.count(),
      prisma.storySession.count(),
      prisma.character.count(),
      prisma.world.findMany({ select: { genre: true }, distinct: ['genre'] })
    ])

    res.json({
      totalWorlds,
      totalStories,
      totalCharacters,
      totalGenres: genreResult.length
    })
  } catch (error) {
    console.error('❌ Error fetching world stats:', error)
    res.status(500).json({ error: 'Failed to fetch world stats' })
  }
})

// ─── GET /:id — Get single world with creator and character count ──────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id)
    const world = await prisma.world.update({
      where: { id },
      data: { views: { increment: 1 } },
      include: {
        creator: { select: { id: true, name: true, avatarUrl: true } },
        characters: true,
        _count: { select: { storySessions: true } }
      }
    })

    if (!world) {
      return res.status(404).json({ error: 'World not found' })
    }

    res.json(world)
  } catch (error) {
    console.error('❌ Error fetching world:', error)
    res.status(500).json({ error: 'Failed to fetch world' })
  }
})

// ─── POST / — Create a new world with AI lore and image ──────
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, genre, premise, creatorId } = req.body

    if (!name || !genre || !premise || !creatorId) {
      return res.status(400).json({ error: 'name, genre, premise, and creatorId are required' })
    }

    // Generate lore & image in parallel
    const [loreData, imageData] = await Promise.all([
      generateWorldLore(name, genre, premise),
      generateWorldImage(`${name} ${genre} ${premise}`)
    ])

    const world = await prisma.world.create({
      data: {
        name,
        genre,
        premise,
        lore: loreData.lore,
        cosmicRules: JSON.stringify(loreData.cosmicRules),
        heroImageUrl: imageData.imageUrl,
        creatorId
      },
      include: {
        creator: { select: { id: true, name: true, avatarUrl: true } }
      }
    })

    res.status(201).json(world)
  } catch (error) {
    console.error('❌ Error creating world:', error)
    res.status(500).json({ error: 'Failed to create world' })
  }
})

// ─── POST /:id/like — Like a world ──────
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
router.post('/:id/characters', async (req: Request, res: Response) => {
  try {
    const worldId = String(req.params.id)
    const { name, role, background, physicalAppearance, personalityTraits, avatarUrl } = req.body

    if (!name || !role) {
      return res.status(400).json({ error: 'name and role are required' })
    }

    const character = await prisma.character.create({
      data: {
        worldId,
        name,
        role,
        background: background || '',
        physicalAppearance: physicalAppearance || '',
        personalityTraits: JSON.stringify(personalityTraits || []),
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