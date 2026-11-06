// ──────────────────────────────────────────
// Aetherius — Celestial Companion & Sanctum Routes
// Mount: /api/companions (and /api/companion)
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../db.js'
import {
  createCompanion,
  getCompanionSanctum,
  getSpeciesTitle,
  recordActivity,
  recordMemory,
  getReaderCompanionReaction,
  SPECIES_CONFIG
} from '../services/companion.service.js'
import { optionalAuth } from '../middleware/auth.js'
import { sanitizeText } from '../middleware/security.js'

const router = Router()
const VALID_SPECIES = Object.keys(SPECIES_CONFIG)

// ─── POST /ritual — Seal the celestial bond ──────
router.post('/ritual', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { userId: bodyUserId, companionName, species } = req.body || {}
    // If authenticated, always bind to authenticated user; otherwise use provided or dev fallback
    const targetUserId = req.authUser?.id || (bodyUserId && bodyUserId !== 'dev-user-id' ? bodyUserId : 'dev-user-id')

    if (!targetUserId || !companionName) {
      res.status(400).json({ error: 'userId and companionName are required' })
      return
    }

    // Ensure user exists in database
    let user = await prisma.user.findUnique({ where: { id: String(targetUserId) } })
    if (!user) {
      user = await prisma.user.create({
        data: {
          id: String(targetUserId),
          email: `${String(targetUserId)}@aetherius.realm`,
          name: 'Traveler of Aetherius'
        }
      })
    }

    const chosenSpecies = VALID_SPECIES.includes(species) ? species : 'ETHEREAL_OWL'

    // If user already has a companion, update its name & species cleanly instead of failing
    const existing = await prisma.companion.findUnique({
      where: { userId: user.id },
      include: { memories: true, activities: true }
    })

    if (existing) {
      const updated = await prisma.companion.update({
        where: { id: existing.id },
        data: {
          name: sanitizeText(companionName, 60),
          species: chosenSpecies
        },
        include: {
          memories: { orderBy: { createdAt: 'desc' }, take: 20 },
          activities: { orderBy: { createdAt: 'desc' }, take: 10 }
        }
      })
      const config = SPECIES_CONFIG[chosenSpecies] || SPECIES_CONFIG.ETHEREAL_OWL
      res.status(200).json({
        companion: {
          ...updated,
          speciesTitle: getSpeciesTitle(updated.species, updated.affinityLevel)
        },
        firstWords: config.firstWords.replace('{NAME}', updated.name)
      })
      return
    }

    const result = await createCompanion(user.id, sanitizeText(companionName, 60), chosenSpecies)
    res.status(201).json(result)
  } catch (error: any) {
    console.error('❌ Error forming celestial bond:', error)
    res.status(400).json({ error: error.message || 'Failed to seal bond' })
  }
})

// ─── GET /user/:userId — Get companion by user ID ──────
router.get('/user/:userId', optionalAuth, async (req: Request, res: Response) => {
  try {
    const rawUserId = String(req.params.userId)
    const userId =
      req.authUser && (rawUserId === 'me' || rawUserId === 'dev-user-id')
        ? req.authUser.id
        : rawUserId === 'me'
          ? 'dev-user-id'
          : rawUserId

    if (req.authUser && req.authUser.id !== userId) {
      res.status(403).json({ error: 'Forbidden: Companion records are private to each traveler.' })
      return
    }

    const companion = await prisma.companion.findUnique({
      where: { userId },
      include: {
        memories: { orderBy: { createdAt: 'desc' }, take: 20 },
        activities: { orderBy: { createdAt: 'desc' }, take: 10 }
      }
    })

    if (!companion) {
      res.status(404).json({ error: 'No celestial companion found for user' })
      return
    }

    res.json({
      ...companion,
      speciesTitle: getSpeciesTitle(companion.species, companion.affinityLevel)
    })
  } catch (error) {
    console.error('❌ Error fetching companion:', error)
    res.status(500).json({ error: 'Failed to fetch companion' })
  }
})

// ─── GET /sanctum/:userId — Full sanctum dashboard data ──────
router.get('/sanctum/:userId', optionalAuth, async (req: Request, res: Response) => {
  try {
    const rawUserId = String(req.params.userId)
    const userId =
      req.authUser && (rawUserId === 'me' || rawUserId === 'dev-user-id')
        ? req.authUser.id
        : rawUserId === 'me'
          ? 'dev-user-id'
          : rawUserId

    let sanctumData = await getCompanionSanctum(userId)

    // Auto-awaken default companion if user exists and visits Sanctum for the first time
    if (!sanctumData) {
      let user = await prisma.user.findUnique({ where: { id: userId } })
      if (!user) {
        user = await prisma.user.create({
          data: {
            id: userId,
            email: `${userId}@aetherius.realm`,
            name: 'Traveler of Aetherius'
          }
        })
      }
      await createCompanion(user.id, 'Nocturna', 'ETHEREAL_OWL')
      sanctumData = await getCompanionSanctum(userId)
    }

    if (!sanctumData) {
      res.status(404).json({ error: 'Sanctum not awakened yet' })
      return
    }

    res.json(sanctumData)
  } catch (error) {
    console.error('❌ Error fetching sanctum:', error)
    res.status(500).json({ error: 'Failed to fetch sanctum' })
  }
})

// ─── POST /activity — Record an activity & gain affinity ──────
router.post('/activity', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { companionId, type, description, affinityGained } = req.body || {}

    if (!companionId || !type) {
      res.status(400).json({ error: 'companionId and type are required' })
      return
    }

    const existing = await prisma.companion.findUnique({ where: { id: String(companionId) } })
    if (!existing) {
      res.status(404).json({ error: 'Companion not found' })
      return
    }

    if (req.authUser && existing.userId !== req.authUser.id) {
      res.status(403).json({ error: 'Forbidden: Cannot record activity on another traveler’s companion.' })
      return
    }

    const result = await recordActivity(
      String(companionId),
      sanitizeText(type, 40),
      sanitizeText(description || `Engaged in ${String(type).toLowerCase()} in the sanctum.`, 300),
      Math.min(50, Math.max(5, Number(affinityGained) || 15))
    )

    res.status(201).json(result)
  } catch (error: any) {
    console.error('❌ Error recording companion activity:', error)
    res.status(400).json({ error: error?.message || 'Failed to record activity' })
  }
})

// ─── GET /reaction — Predefined companion response for Reader milestones ──────
router.get('/reaction', optionalAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.authUser?.id || (typeof req.query.userId === 'string' && req.query.userId ? req.query.userId : 'dev-user-id')
    const event = (req.query.event as string) || 'READING_START'
    const novelTitle = typeof req.query.novelTitle === 'string' ? req.query.novelTitle : undefined
    const chapterNumber = parseInt(String(req.query.chapterNumber || '1'), 10) || 1
    const scrollPercentage = parseFloat(String(req.query.scrollPercentage || '0')) || 0

    const reaction = await getReaderCompanionReaction(
      userId,
      event as 'READING_START' | 'READING_MILESTONE' | 'BOOK_COMPLETED',
      { novelTitle, chapterNumber, scrollPercentage }
    )

    res.json({ reaction })
  } catch (error) {
    console.error('❌ Error getting companion reaction:', error)
    res.status(500).json({ error: 'Failed to retrieve companion reaction' })
  }
})

// ─── POST /memory — Inscribe a new memory ledger entry ──────
router.post('/memory', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { companionId, type, title, summary, sentiment } = req.body || {}

    if (!companionId || !title || !summary) {
      res.status(400).json({ error: 'companionId, title, and summary are required' })
      return
    }

    const existing = await prisma.companion.findUnique({ where: { id: String(companionId) } })
    if (!existing) {
      res.status(404).json({ error: 'Companion not found' })
      return
    }

    if (req.authUser && existing.userId !== req.authUser.id) {
      res.status(403).json({ error: 'Forbidden: Cannot inscribe memories on another traveler’s companion.' })
      return
    }

    const memory = await recordMemory(
      String(companionId),
      sanitizeText(type || 'DISCOVERY', 40),
      sanitizeText(title, 120),
      sanitizeText(summary, 600),
      sanitizeText(sentiment || 'NEUTRAL', 30)
    )

    res.status(201).json(memory)
  } catch (error) {
    console.error('❌ Error inscribing companion memory:', error)
    res.status(500).json({ error: 'Failed to record memory' })
  }
})

// ─── PATCH /:companionId/species — Switch companion form & update name if provided ──────
router.patch('/:companionId/species', optionalAuth, async (req: Request, res: Response) => {
  try {
    const companionId = String(req.params.companionId)
    const { species, name } = req.body || {}
    if (!VALID_SPECIES.includes(species)) {
      res.status(400).json({ error: 'Invalid species' })
      return
    }

    const existing = await prisma.companion.findUnique({ where: { id: companionId } })
    if (!existing) {
      res.status(404).json({ error: 'Companion not found' })
      return
    }

    if (req.authUser && existing.userId !== req.authUser.id) {
      res.status(403).json({ error: 'Forbidden: Cannot transmute another traveler’s companion.' })
      return
    }

    const updated = await prisma.companion.update({
      where: { id: companionId },
      data: {
        species,
        ...(typeof name === 'string' && name.trim() ? { name: sanitizeText(name, 60) } : {})
      },
      include: {
        memories: { orderBy: { createdAt: 'desc' }, take: 20 },
        activities: { orderBy: { createdAt: 'desc' }, take: 10 }
      }
    })
    res.json({
      ...updated,
      speciesTitle: getSpeciesTitle(updated.species, updated.affinityLevel)
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to update companion form' })
  }
})

// ─── GET /species-info — Species metadata for selection ritual ──────
router.get('/species-info', (_req: Request, res: Response) => {
  res.json(SPECIES_CONFIG)
})

export default router
