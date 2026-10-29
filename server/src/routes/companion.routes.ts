/// ──────────────────────────────────────────
// Aetherius — Celestial Companion & Sanctum Routes
// Mount: /api/companions
// ──────────────────────────────────────────

import { Router, type Request, type Response } from 'express'
import { prisma } from '../index.js'
import {
  createCompanion,
  getCompanionSanctum,
  getSpeciesTitle,
  recordActivity,
  recordMemory,
  SPECIES_CONFIG
} from '../services/companion.service.js'

const router = Router()
const VALID_SPECIES = Object.keys(SPECIES_CONFIG)

// ─── POST /ritual — Seal the celestial bond ──────
router.post('/ritual', async (req: Request, res: Response) => {
  try {
    const { userId, companionName, species } = req.body

    if (!userId || !companionName) {
      return res.status(400).json({ error: 'userId and companionName are required' })
    }

    const chosenSpecies = VALID_SPECIES.includes(species) ? species : 'COSMIC_RAVEN'

    const result = await createCompanion(userId, companionName.trim(), chosenSpecies)
    res.status(201).json(result)
  } catch (error: any) {
    console.error('❌ Error forming celestial bond:', error)
    res.status(400).json({ error: error.message || 'Failed to seal bond' })
  }
})

// ─── GET /user/:userId — Get companion by user ID ──────
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId)
    const companion = await prisma.companion.findUnique({
      where: { userId },
      include: {
        memories: { orderBy: { createdAt: 'desc' }, take: 20 },
        activities: { orderBy: { createdAt: 'desc' }, take: 10 }
      }
    })

    if (!companion) {
      return res.status(404).json({ error: 'No celestial companion found for user' })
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
router.get('/sanctum/:userId', async (req: Request, res: Response) => {
  try {
    const userId = String(req.params.userId)
    const sanctumData = await getCompanionSanctum(userId)

    if (!sanctumData) {
      return res.status(404).json({ error: 'Sanctum not awakened yet' })
    }

    res.json(sanctumData)
  } catch (error) {
    console.error('❌ Error fetching sanctum:', error)
    res.status(500).json({ error: 'Failed to fetch sanctum' })
  }
})

// ─── POST /activity — Record an activity & gain affinity ──────
router.post('/activity', async (req: Request, res: Response) => {
  try {
    const { companionId, type, description, affinityGained } = req.body

    if (!companionId || !type) {
      return res.status(400).json({ error: 'companionId and type are required' })
    }

    const activity = await recordActivity(
      companionId,
      type,
      description || `Engaged in ${type.toLowerCase()} in the sanctum.`,
      affinityGained || 15
    )

    res.status(201).json(activity)
  } catch (error) {
    console.error('❌ Error recording companion activity:', error)
    res.status(500).json({ error: 'Failed to record activity' })
  }
})

// ─── POST /memory — Inscribe a new memory ledger entry ──────
router.post('/memory', async (req: Request, res: Response) => {
  try {
    const { companionId, type, title, summary, sentiment } = req.body

    if (!companionId || !title || !summary) {
      return res.status(400).json({ error: 'companionId, title, and summary are required' })
    }

    const memory = await recordMemory(
      companionId,
      type || 'DISCOVERY',
      title,
      summary,
      sentiment || 'NEUTRAL'
    )

    res.status(201).json(memory)
  } catch (error) {
    console.error('❌ Error inscribing companion memory:', error)
    res.status(500).json({ error: 'Failed to record memory' })
  }
})

// ─── GET /species-info — Species metadata for selection ritual ──────
router.get('/species-info', (_req: Request, res: Response) => {
  res.json(SPECIES_CONFIG)
})

export default router