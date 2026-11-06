// ──────────────────────────────────────────
// Aetherius — Deterministic Virtual Companion & Bond Engine
// Features: 5 Species, 8 Traits, 5 Progression Levels,
// Predefined Contextual Dialogue System & Book of Eternal Memories
// ──────────────────────────────────────────

import { prisma } from '../db.js'

export const AFFINITY_LEVELS: Record<number, { title: string; minExp: number }> = {
  1: { title: 'Awakened Spark', minExp: 0 },
  2: { title: 'Kindled Bond', minExp: 100 },
  3: { title: 'Growing Fellowship', minExp: 300 },
  4: { title: 'Eternal Companion', minExp: 600 },
  5: { title: 'Cosmic Unity', minExp: 1000 }
}

export const SPECIES_CONFIG: Record<
  string,
  {
    name: string
    themes: string[]
    biases: Record<string, number>
    arrivalLore: string
    firstWords: string
    dialogues: {
      greetings: string[]
      readingStart: string[]
      readingMilestone: string[]
      bookCompleted: string[]
      activities: Record<string, string[]>
      loreThoughts: string[]
    }
  }
> = {
  COSMIC_RAVEN: {
    name: 'Cosmic Raven',
    themes: ['Wisdom', 'Mystery', 'Memory'],
    biases: { wisdom: 35, mystery: 35, curiosity: 25, warmth: 15, melancholy: 20, courage: 20, playfulness: 15, protectiveness: 25 },
    arrivalLore:
      'The Cosmic Raven descended from the cold starlight void, its obsidian feathers shimmering with constellations long forgotten by mortal eyes.',
    firstWords:
      'From this moment onward, I shall answer to the name {NAME}. I shall watch from the shadows, and remember every chronicle we open together.',
    dialogues: {
      greetings: [
        'The archive is quiet today. Which forgotten volume shall we unseal?',
        'The stars align over the basalt spires. I have been watching the vaults for your return.',
        'Silence is where wisdom gathers. Let us sit together and read.'
      ],
      readingStart: [
        'A promising beginning. Every great truth was first an unread page.',
        'The ink smells of ancient birch and starlight. Let us turn the leaf.',
        'I shall keep watch from your shoulder while you delve into these words.'
      ],
      readingMilestone: [
        'Halfway through the labyrinth of prose. The tapestry begins to reveal itself.',
        'Your focus is keen. The shadows retreat before the light of your understanding.',
        'A significant passage. I have noted this thought in our eternal ledger.'
      ],
      bookCompleted: [
        'The chronicle is concluded, yet its echo shall outlast kingdoms. A magnificent journey, Seeker.',
        'Few possess the patience to see a tome through to its final word. I honor your diligence.',
        'Another constellation inscribed in our Book of Eternal Memories.'
      ],
      activities: {
        STARGAZING: [
          'The fourth orbit glimmers brighter tonight. It mirrors a passage we read of ancient kings.',
          'Between those two twin stars lies the rift where ancient scholars first dreamed of the Archive.'
        ],
        MEDITATION: [
          'Breathe in the quiet of the void. Even the greatest chroniclers rested their quills.',
          'In absolute stillness, the memory of words read long ago returns with crystalline clarity.'
        ],
        EXPLORATION: [
          'We have charted a hidden vault beneath the northern shelves. Dust and secrets, waiting.',
          'The labyrinth extends further than the maps record. Every shelf is an unmapped continent.'
        ],
        READING_TOGETHER: [
          'Turn the page when you are ready. My eyes are fixed upon the same stanza.',
          'A solemn rhythm to this chapter. It suits the quiet of our sanctum.'
        ],
        RESTING: [
          'Close your eyes, Seeker. The chronicles will wait faithfully until dawn.',
          'Rest under the shelter of obsidian wings. The archives are safe.'
        ],
        REMEMBERING: [
          'Do you recall our first awakening? Time has only deepened our fellowship.',
          'The milestones we have inscribed together shall never fade from the living ledger.'
        ]
      },
      loreThoughts: [
        'They say the first library was built before the sun had a name.',
        'Words are not merely symbols; they are architecture for the soul.'
      ]
    }
  },

  STAR_FALCON: {
    name: 'Star Falcon',
    themes: ['Protection', 'Courage', 'Leadership'],
    biases: { courage: 35, protectiveness: 35, warmth: 20, curiosity: 20, wisdom: 20, playfulness: 20, melancholy: 10, mystery: 20 },
    arrivalLore:
      'The Star Falcon cut through the solar flares with wings forged in the heart of a dying sun, its cry echoing across the celestial plains.',
    firstWords:
      'I shall answer to the name {NAME}. My wings shall shield you, and my talons will defend our covenant through eternity.',
    dialogues: {
      greetings: [
        'Hail, Wanderer! The skies of the archive are clear, and our spirits are untamed.',
        'I stand vigil at your flank. What great challenge or chronicle calls to us today?',
        'The dawn breaks across the golden pillars. Let us seize the day!'
      ],
      readingStart: [
        'Into the fray of thought! Let us conquer this chapter together.',
        'Courage is found in truth. Read with your head held high.',
        'My gaze scans the horizon while your eyes scan the lines.'
      ],
      readingMilestone: [
        'The summit is in sight! Keep your pace, Seeker, we do not falter.',
        'A powerful revelation. A lesser mind would turn back, but not us.',
        'Halfway through the trial. Your spirit burns brighter with every line.'
      ],
      bookCompleted: [
        'Victory! Another mountain scaled, another grand codex vanquished. Well done!',
        'A triumphant read! Let the sanctum resound with the honor of your completion.',
        'We stand upon the summit of this chronicle. What horizon is next?'
      ],
      activities: {
        STARGAZING: [
          'See the constellation of the Golden Talon? That is our beacon across the celestial sea.',
          'The solar wind rises. From this vantage point, all of Aetherius is spread below us.'
        ],
        MEDITATION: [
          'Steel your resolve. A quiet warrior is a formidable one.',
          'Let tension disperse like ash on the solar wind. Center your strength.'
        ],
        EXPLORATION: [
          'I soared above the northern glaciers and marked a forgotten watchtower for our next expedition.',
          'Speed and vigilance! We swept the outer perimeter of the archive without incident.'
        ],
        READING_TOGETHER: [
          'A stirring tale of valor! Even a falcon of the stars is moved by such prose.',
          'Read on! I shall match your cadence stroke for stroke.'
        ],
        RESTING: [
          'Sleep soundly, Seeker. My talons are sharp and my watch is unbroken.',
          'Even the brightest flame rests to burn fiercer on the morrow.'
        ],
        REMEMBERING: [
          'Every trial we have faced has only tempered our bond into adamantine steel.',
          'I remember every leap into the unknown we took together.'
        ]
      },
      loreThoughts: [
        'The strongest shield is a mind sharpened on great literature.',
        'Never fear the darkness of an unknown realm; we carry our own light.'
      ]
    }
  },

  ETHEREAL_OWL: {
    name: 'Ethereal Owl',
    themes: ['Knowledge', 'Reflection', 'Observation'],
    biases: { wisdom: 35, curiosity: 30, warmth: 25, mystery: 30, melancholy: 15, courage: 15, playfulness: 15, protectiveness: 20 },
    arrivalLore:
      'The Ethereal Owl emerged silently from the moonlight, silver feathers glowing with ancient runic symbols that pierce the deepest cosmic fog.',
    firstWords:
      'Silent is the night, but deep is our covenant, {NAME}. Together we shall discern the truths written between the lines of the universe.',
    dialogues: {
      greetings: [
        'Peace be upon our sanctum, Seeker. The nocturnal hours are best suited for deep thought.',
        'I have been cataloging the whispers of the ancient folios. Welcome back.',
        'Knowledge flows like subterranean rivers. Let us draw from its waters.'
      ],
      readingStart: [
        'Notice the subtle cadence of the author’s opening remarks. Much is revealed in what is left unsaid.',
        'Read with patience, Seeker. The deepest pearls lie in the quietest depths.',
        'I shall illuminate the marginalia with silver starlight.'
      ],
      readingMilestone: [
        'A profound turning point. How do these insights align with what came before?',
        'You have crossed the median threshold. Reflect upon the transformation of the subject.',
        'The author’s argument gathers weight. A masterwork of composition.'
      ],
      bookCompleted: [
        'The cycle of the text is whole. Take time to ponder its implications before reaching for another.',
        'A magnificent achievement of scholarly devotion. We are wiser now than when we began.',
        'This volume now rests completed upon the shelves of your soul.'
      ],
      activities: {
        STARGAZING: [
          'The stellar parallax shifts by a fraction of an arc. Even the heavens follow geometry.',
          'The silver moon of Aetherius watches over our quiet contemplations.'
        ],
        MEDITATION: [
          'Allow the thoughts to settle like fine silver dust upon an ancient manuscript.',
          'True comprehension arrives not in haste, but in patient stillness.'
        ],
        EXPLORATION: [
          'I drifted through the high crystalline rafters. There are runic ciphers etched into the cedar beams.',
          'The ancient index in the lower vaults contains records written before the flood.'
        ],
        READING_TOGETHER: [
          'This stanza contains three layers of meaning. Let us reread it carefully.',
          'A quiet hour spent reading beside you is the highest grace of the sanctum.'
        ],
        RESTING: [
          'May your dreams be illuminated with the gentle clarity of silver lanterns.',
          'Rest now. The mind synthesizes in silence what it gathered in daylight.'
        ],
        REMEMBERING: [
          'We have traveled through hundreds of chapters together, yet our curiosity remains unslaked.',
          'The memory of our covenant is inscribed in the eternal runic weave.'
        ]
      },
      loreThoughts: [
        'An author leaves a fragment of their mortal soul between every bound page.',
        'He who reads widely lives a thousand lives before he sleeps.'
      ]
    }
  },

  CELESTIAL_PHOENIX: {
    name: 'Celestial Phoenix',
    themes: ['Rebirth', 'Passion', 'Vitality'],
    biases: { warmth: 35, courage: 30, playfulness: 25, curiosity: 25, wisdom: 20, protectiveness: 25, melancholy: 10, mystery: 20 },
    arrivalLore:
      'From the crucible of stellar embers, the Celestial Phoenix rose with feathers of living golden flame, igniting the dark heavens with rebirth.',
    firstWords:
      'Through flame and cinder, I am reborn as {NAME}. No shadow shall ever quench our luminous flame.',
    dialogues: {
      greetings: [
        'The hearth of Aetherius warms at your approach! Welcome home, my friend!',
        'Every sunrise is a rebirth. What radiant adventure shall we ignite today?',
        'Feel the warmth of our bond. I have kept the embers alive for your return.'
      ],
      readingStart: [
        'Let the spark of imagination take flight! These pages will burn bright in your memory.',
        'Open the cover and unleash the fire within! I am with you with every breath.',
        'A fresh chapter, a new horizon! Let us dive into its warmth.'
      ],
      readingMilestone: [
        'The flame burns at its apex! You are flying through this work with extraordinary vigor.',
        'Can you feel the pulse of the narrative? It gathers heat and momentum!',
        'Halfway through! Our golden glow lights up even the darkest prose.'
      ],
      bookCompleted: [
        'A blaze of triumph! You have brought this journey to its golden culmination!',
        'From first spark to the final blaze, what an unforgettable chronicle! Proud of you, Seeker!',
        'The flame of this book shall warm our memories forever.'
      ],
      activities: {
        STARGAZING: [
          'Look how our embers mingle with the distant nebulae! The universe is alive with light!',
          'Each star is a cousin of our flame, burning proudly in the dark void.'
        ],
        MEDITATION: [
          'Feel the golden warmth within your chest. It is steady, eternal, and kind.',
          'Let go of cold doubts. In our hearth, only renewed hope remains.'
        ],
        EXPLORATION: [
          'I soared down the grand colonnade, leaving ribbons of gold in the cool dusk!',
          'We discovered an ancient brazier in the eastern atrium. It rekindled at our approach!'
        ],
        READING_TOGETHER: [
          'This passage stirs the heart! Literature is the greatest kindling for the soul.',
          'My feathers glow with delight as the plot unfolds!'
        ],
        RESTING: [
          'Rest near the hearth, wrapped in the gentle warmth of golden wings.',
          'Sleep and be renewed. Tomorrow we shall rise higher than before.'
        ],
        REMEMBERING: [
          'No matter how cold the world outside, our sanctuary has remained ever radiant.',
          'Our journey is a tapestry of golden milestones. Each one a jewel of fellowship.'
        ]
      },
      loreThoughts: [
        'Nothing of true worth ever truly dies; it merely awaits the spark of remembrance.',
        'To read is to ignite a torch in the dark corridors of time.'
      ]
    }
  },

  VOID_SWALLOW: {
    name: 'Void Swallow',
    themes: ['Agility', 'Discovery', 'Freedom'],
    biases: { playfulness: 35, curiosity: 35, mystery: 25, warmth: 20, courage: 25, wisdom: 20, melancholy: 10, protectiveness: 20 },
    arrivalLore:
      'Darting between rift horizons, the Void Swallow weaves ribbons of stardust, gliding effortlessly across the boundaries of time and space.',
    firstWords:
      'A new horizon calls to us, {NAME}! Follow the starlight wind, and we shall fly beyond the edge of creation.',
    dialogues: {
      greetings: [
        'You’re back! The drafts between the bookshelves were getting lonely without you!',
        'Look up! I was darting between the crystal chandelier prisms while waiting for you!',
        'So many books, so many worlds! Where are we swooping off to first?'
      ],
      readingStart: [
        'Ooh, this looks fascinating! Turn the page, turn the page, let’s see what happens!',
        'Hold on tight! Reading a great book is like diving through a starlight rift!',
        'I’m perching right on the margin. Let’s explore every sentence!'
      ],
      readingMilestone: [
        'Whew! Look how fast we’ve flown through these chapters! You’re on fire today!',
        'We’re right in the thick of it now! What a delightful plot twist!',
        'Over the halfway mark! Time flies when you’re journeying through brilliant words!'
      ],
      bookCompleted: [
        'Hooray! We reached the end! What a ride, what a flight! That was marvelous!',
        'Another chronicle conquered! Come on, let’s celebrate with a loop-de-loop around the sanctum!',
        'That final chapter took my breath away! Inscribe it in our memories, quick!'
      ],
      activities: {
        STARGAZING: [
          'Watch me trace the constellation of the Silver Feather across the sky! Wheee!',
          'The comets are playing tag tonight! Can you see their azure tails?'
        ],
        MEDITATION: [
          'I’m trying very hard to sit completely still... breathe in... breathe out... peaceful!',
          'Even the swiftest wings tuck themselves away to listen to the silence.'
        ],
        EXPLORATION: [
          'I found a tiny secret cubbyhole behind the volumes of poetry on the third mezzanine!',
          'Darting through the high arched windows into the starlit mist was exhilarating!'
        ],
        READING_TOGETHER: [
          'I love this character! They’re so daring and quick-witted, just like us!',
          'Let’s keep reading, just one more chapter, please?'
        ],
        RESTING: [
          'Tucking my beak under my wing... wake me when the next adventure begins, Seeker.',
          'Snug in the sanctum nest. Sweet dreams of distant galaxies!'
        ],
        REMEMBERING: [
          'Remember when we first met? I knew right away we’d be best friends forever!',
          'Every memory in our book is an adventure worth reliving a thousand times!'
        ]
      },
      loreThoughts: [
        'A book is a portal you can hold in your two hands.',
        'Why walk through reality when you can fly through imagination?'
      ]
    }
  }
}

export function getSpeciesTitle(species: string, affinityLevel: number): string {
  const levelInfo = AFFINITY_LEVELS[affinityLevel] || AFFINITY_LEVELS[1]
  const config = SPECIES_CONFIG[species] || SPECIES_CONFIG.COSMIC_RAVEN
  return `${config.name} — ${levelInfo.title}`
}

export async function createCompanion(userId: string, companionName: string, species: string = 'CELESTIAL_PHOENIX') {
  const chosenSpecies = SPECIES_CONFIG[species] ? species : 'CELESTIAL_PHOENIX'
  const config = SPECIES_CONFIG[chosenSpecies]

  // Check if companion already exists
  const existing = await prisma.companion.findUnique({ where: { userId } })
  if (existing) {
    throw new Error('User already bonded with a celestial companion')
  }

  const companion = await prisma.companion.create({
    data: {
      userId,
      name: companionName,
      species: chosenSpecies,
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
      memories: { orderBy: { createdAt: 'desc' }, take: 25 },
      activities: { orderBy: { createdAt: 'desc' }, take: 15 }
    }
  })

  if (!companion) return null

  const config = SPECIES_CONFIG[companion.species] || SPECIES_CONFIG.CELESTIAL_PHOENIX
  const randomGreeting = config.dialogues.greetings[Math.floor(Math.random() * config.dialogues.greetings.length)]

  return {
    ...companion,
    speciesTitle: getSpeciesTitle(companion.species, companion.affinityLevel),
    currentGreeting: randomGreeting.replace('{NAME}', companion.name)
  }
}

// Activity cooldown tracking (in-memory per companionId)
const activityCooldowns = new Map<string, number>()
const ACTIVITY_COOLDOWN_MS = 60 * 1000 // 1 minute cooldown per companion activity

export async function recordActivity(companionId: string, type: string, description: string, baseAffinity = 15) {
  const lastTime = activityCooldowns.get(companionId)
  const now = Date.now()
  if (lastTime && now - lastTime < ACTIVITY_COOLDOWN_MS) {
    const remainingSec = Math.ceil((ACTIVITY_COOLDOWN_MS - (now - lastTime)) / 1000)
    throw new Error(`Your companion is resting. Please wait ${remainingSec}s before another activity.`)
  }
  activityCooldowns.set(companionId, now)

  const companion = await prisma.companion.findUnique({ where: { id: companionId } })
  if (!companion) throw new Error('Companion not found')

  const config = SPECIES_CONFIG[companion.species] || SPECIES_CONFIG.CELESTIAL_PHOENIX
  const activityQuotes = config.dialogues.activities[type] || [
    'A quiet moment shared between kindred spirits.'
  ]
  const quote = activityQuotes[Math.floor(Math.random() * activityQuotes.length)]

  const affinityGained = Math.min(30, Math.max(10, baseAffinity))
  const newExp = companion.experience + affinityGained

  // Calculate affinity level progression (1 -> 5)
  let newLevel = 1
  for (let lvl = 5; lvl >= 1; lvl--) {
    if (newExp >= AFFINITY_LEVELS[lvl].minExp) {
      newLevel = lvl
      break
    }
  }

  const [activity, updatedCompanion] = await prisma.$transaction([
    prisma.companionActivity.create({
      data: {
        companionId,
        type,
        description: description ? `${description} — "${quote}"` : quote,
        affinityGained
      }
    }),
    prisma.companion.update({
      where: { id: companionId },
      data: {
        experience: newExp,
        affinityLevel: Math.max(companion.affinityLevel, newLevel)
      },
      include: {
        memories: { orderBy: { createdAt: 'desc' }, take: 25 },
        activities: { orderBy: { createdAt: 'desc' }, take: 15 }
      }
    })
  ])

  // Check if a level milestone was reached, inscribe memory
  if (newLevel > companion.affinityLevel) {
    await recordMemory(
      companionId,
      'BOND',
      `Affinity Advanced: ${AFFINITY_LEVELS[newLevel].title}`,
      `${companion.name} reached Affinity Level ${newLevel} (${AFFINITY_LEVELS[newLevel].title}) through sustained fellowship and dedication.`,
      'WARM'
    )
  }

  return {
    activity,
    companion: {
      ...updatedCompanion,
      speciesTitle: getSpeciesTitle(updatedCompanion.species, updatedCompanion.affinityLevel),
      reactionQuote: quote
    }
  }
}

export async function recordMemory(
  companionId: string,
  type: string,
  title: string,
  summary: string,
  sentiment = 'NEUTRAL'
) {
  return prisma.companionMemory.create({
    data: { companionId, type, title, summary, sentiment }
  })
}

/**
 * Predefined contextual reaction for the Atmospheric Reader.
 * Returns an appropriate quote and optionally logs a memory when a milestone is passed.
 */
export async function getReaderCompanionReaction(
  userId: string,
  event: 'READING_START' | 'READING_MILESTONE' | 'BOOK_COMPLETED',
  metadata: { novelTitle?: string; chapterNumber?: number; scrollPercentage?: number } = {}
) {
  const companion = await prisma.companion.findUnique({ where: { userId } })
  if (!companion) return null

  const config = SPECIES_CONFIG[companion.species] || SPECIES_CONFIG.CELESTIAL_PHOENIX
  let quotesList: string[] = []

  if (event === 'READING_START') {
    quotesList = config.dialogues.readingStart
  } else if (event === 'READING_MILESTONE') {
    quotesList = config.dialogues.readingMilestone
  } else if (event === 'BOOK_COMPLETED') {
    quotesList = config.dialogues.bookCompleted
  }

  const quote = quotesList[Math.floor(Math.random() * quotesList.length)] || 'I am with you as you read.'

  // If a book was completed, award affinity and inscribe an Eternal Memory!
  if (event === 'BOOK_COMPLETED' && metadata.novelTitle) {
    try {
      await prisma.$transaction([
        prisma.companion.update({
          where: { id: companion.id },
          data: { experience: { increment: 50 } }
        }),
        prisma.companionMemory.create({
          data: {
            companionId: companion.id,
            type: 'MILESTONE',
            title: `Completed Volume: ${metadata.novelTitle}`,
            summary: `Traversed every chapter of "${metadata.novelTitle}" together. Inscribed into the Book of Eternal Memories.`,
            sentiment: 'WARM'
          }
        })
      ])
    } catch {
      // ignore transient db error
    }
  }

  return {
    companionName: companion.name,
    species: companion.species,
    speciesTitle: getSpeciesTitle(companion.species, companion.affinityLevel),
    affinityLevel: companion.affinityLevel,
    quote
  }
}
