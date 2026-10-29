// ──────────────────────────────────────────
// Aetherius — Companion & Celestial Bond Service
// ──────────────────────────────────────────

import { prisma } from '../index.js'

export const SPECIES_CONFIG: Record<string, {
  name: string
  themes: string[]
  biases: Record<string, number>
  arrivalLore: string
  firstWords: string
  titleEvolution: Record<number, string>
}> = {
  COSMIC_RAVEN: {
    name: 'Cosmic Raven',
    themes: ['Wisdom', 'Mystery', 'Memory'],
    biases: { wisdom: 35, mystery: 35, curiosity: 25 },
    arrivalLore: 'The Cosmic Raven descended from the cold starlight void, its obsidian feathers shimmering with constellations long forgotten by mortal eyes.',
    firstWords: 'From this moment onward, I shall answer to the name {NAME}. I shall watch from the shadows, and remember every road we travel together.',
    titleEvolution: { 1: 'Cosmic Raven', 3: 'Astral Raven', 5: 'Ancient Cosmic Raven', 6: 'Eternal Raven of Aetherius' }
  },
  STAR_FALCON: {
    name: 'Star Falcon',
    themes: ['Protection', 'Courage', 'Leadership'],
    biases: { courage: 35, protectiveness: 35, warmth: 20 },
    arrivalLore: 'The Star Falcon cut through the solar flares with wings forged in the heart of a dying sun, its cry echoing across the celestial plains.',
    firstWords: 'I shall answer to the name {NAME}. My wings shall shield you, and my talons will defend our bond through eternity.',
    titleEvolution: { 1: 'Star Falcon', 3: 'Solar Falcon', 5: 'Celestial Guardian Falcon', 6: 'Eternal Falcon of Aetherius' }
  },
  ETHEREAL_OWL: {
    name: 'Ethereal Owl',
    themes: ['Knowledge', 'Reflection', 'Observation'],
    biases: { wisdom: 35, curiosity: 30, warmth: 25 },
    arrivalLore: 'The Ethereal Owl emerged silently from the moonlight, silver feathers glowing with ancient runic symbols that pierce the deepest cosmic fog.',
    firstWords: 'Silent is the night, but deep is our covenant, {NAME}. Together we shall discern the truths written between the stars.',
    titleEvolution: { 1: 'Ethereal Owl', 3: 'Lunar Observer', 5: 'Sage Owl of the Void', 6: 'Eternal Owl of Aetherius' }
  },
  CELESTIAL_PHOENIX: {
    name: 'Celestial Phoenix',
    themes: ['Rebirth', 'Passion', 'Vitality'],
    biases: { warmth: 35, courage: 30, playfulness: 25 },
    arrivalLore: 'From the crucible of stellar embers, the Celestial Phoenix rose with feathers of living golden flame, igniting the dark heavens with rebirth.',
    firstWords: 'Through flame and cinder, I am reborn as {NAME}. No shadow shall ever quench our luminous flame.',
    titleEvolution: { 1: 'Celestial Phoenix', 3: 'Empyrean Phoenix', 5: 'Solar Fire Sovereign', 6: 'Eternal Phoenix of Aetherius' }
  },
  VOID_SWALLOW: {
    name: 'Void Swallow',
    themes: ['Agility', 'Discovery', 'Freedom'],
    biases: { playfulness: 35, curiosity: 35, mystery: 25 },
    arrivalLore: 'Darting between rift horizons, the Void Swallow weaves ribbons of stardust, gliding effortlessly across the boundaries of time and space.',
    firstWords: 'A new horizon calls to us, {NAME}! Follow the starlight wind, and we shall fly beyond the edge of creation.',
    titleEvolution: { 1: 'Void Swallow', 3: 'Rift Skimmer', 5: 'Astral Windstrider', 6: 'Eternal Swallow of Aetherius' }
  }
}

export function getSpeciesTitle(species: string, affinityLevel: number): string {
  const config = SPECIES_CONFIG[species] || SPECIES_CONFIG.COSMIC_RAVEN
  const levels = Object.keys(config.titleEvolution).map(Number).sort((a, b) => b - a)
  for (const lvl of levels) {
    if (affinityLevel >= lvl) {
      return config.titleEvolution[lvl]
    }
  }
  return config.name
}

export async function createCompanion(userId: string, companionName: string, species: string = 'COSMIC_RAVEN') {
  const config = SPECIES_CONFIG[species] || SPECIES_CONFIG.COSMIC_RAVEN

  // Check if companion already exists
  const existing = await prisma.companion.findUnique({ where: { userId } })
  if (existing) {
    throw new Error('User already bonded with a celestial companion')
  }

  const companion = await prisma.companion.create({
    data: {
      userId,
      name: companionName,
      species,
      visualForm: 'BIRD',
      affinityLevel: 1,
      experience: 0,
      curiosity: config.biases.curiosity || 20,
      warmth: config.biases.warmth || 20,
      melancholy: config.biases.melancholy || 15,
      courage: config.biases.courage || 20,
      wisdom: config.biases.wisdom || 25,
      playfulness: config.biases.playfulness || 20,
      protectiveness: config.biases.protectiveness || 20,
      mystery: config.biases.mystery || 25,
      memories: {
        create: [
          {
            type: 'RITUAL',
            title: `The Celestial Awakening of ${companionName}`,
            summary: config.arrivalLore,
            sentiment: 'REVERENT'
          }
        ]
      }
    },
    include: {
      memories: true,
      activities: true
    }
  })

  const firstWords = config.firstWords.replace('{NAME}', companionName)

  return {
    companion: {
      ...companion,
      speciesTitle: getSpeciesTitle(companion.species, companion.affinityLevel)
    },
    firstWords
  }
}

export async function getCompanionSanctum(userId: string) {
  const companion = await prisma.companion.findUnique({
    where: { userId },
    include: {
      memories: { orderBy: { createdAt: 'desc' }, take: 20 },
      activities: { orderBy: { createdAt: 'desc' }, take: 10 }
    }
  })

  if (!companion) return null

  return {
    ...companion,
    speciesTitle: getSpeciesTitle(companion.species, companion.affinityLevel)
  }
}

export async function recordActivity(companionId: string, type: string, description: string, affinityGained = 15) {
  const [activity, updatedCompanion] = await prisma.$transaction([
    prisma.companionActivity.create({
      data: { companionId, type, description, affinityGained }
    }),
    prisma.companion.update({
      where: { id: companionId },
      data: {
        experience: { increment: affinityGained },
        // Level up if experience exceeds threshold
        affinityLevel: {
          increment: 0 // logic handled in application
        }
      }
    })
  ])

  // Recalculate level
  const newLevel = Math.min(6, Math.floor(updatedCompanion.experience / 100) + 1)
  if (newLevel > updatedCompanion.affinityLevel) {
    await prisma.companion.update({
      where: { id: companionId },
      data: { affinityLevel: newLevel }
    })
  }

  return activity
}

export async function recordMemory(companionId: string, type: string, title: string, summary: string, sentiment = 'NEUTRAL') {
  return prisma.companionMemory.create({
    data: { companionId, type, title, summary, sentiment }
  })
}