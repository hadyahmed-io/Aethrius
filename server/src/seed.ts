// ──────────────────────────────────────────
// Aetherius — Database Seed Script
// ──────────────────────────────────────────

import { prisma } from './index.js'

async function main() {
  console.log('🌌 Clearing existing astral records...')
  await prisma.companionActivity.deleteMany()
  await prisma.companionMemory.deleteMany()
  await prisma.companion.deleteMany()
  await prisma.storyLog.deleteMany()
  await prisma.storySession.deleteMany()
  await prisma.character.deleteMany()
  await prisma.chapter.deleteMany()
  await prisma.novel.deleteMany()
  await prisma.visualGeneration.deleteMany()
  await prisma.world.deleteMany()
  await prisma.user.deleteMany()

  console.log('✨ Creating Users...')
  const devUser = await prisma.user.create({
    data: {
      id: 'dev-user-id',
      email: 'traveler@aetherius.realm',
      name: 'Eldrin the Astral Seeker',
      avatarUrl: '/assets/raven-epic.jpg',
      subscriptionTier: 'ARCHITECT',
      tokenBalance: 500
    }
  })

  const users = await Promise.all([
    prisma.user.create({
      data: {
        id: 'user-lyra',
        email: 'lyra@aetherius.realm',
        name: 'Lyra Starweaver',
        avatarUrl: '/assets/falcon-epic.jpg',
        subscriptionTier: 'ASCENDED',
        tokenBalance: 150
      }
    }),
    prisma.user.create({
      data: {
        id: 'user-kael',
        email: 'kael@aetherius.realm',
        name: 'Kaelen Voidstrider',
        avatarUrl: '/assets/phoenix-epic.jpg',
        subscriptionTier: 'AWAKENED',
        tokenBalance: 50
      }
    })
  ])

  console.log('🪐 Creating Worlds...')
  const stardustNexus = await prisma.world.create({
    data: {
      name: 'Stardust Nexus',
      genre: 'Cosmic Fantasy',
      premise: 'An infinite ocean of floating stardust libraries and runic archives woven by the First Architects.',
      lore: 'Woven into the high celestial sphere, the Stardust Nexus is where time itself condenses into glowing paper. Scholars travel across light-bridges between floating citadel observatories, studying the memory of unborn galaxies.',
      cosmicRules: JSON.stringify({ gravity: 'Harmonic resonance', celestialCurrents: 'Solar tides', forbiddenMagic: 'Chronos decay' }),
      heroImageUrl: '/assets/world-aethelgard.jpg',
      views: 1420,
      likes: 384,
      creatorId: devUser.id
    }
  })

  const verdantAbyss = await prisma.world.create({
    data: {
      name: 'Verdant Abyss',
      genre: 'Biopunk Dark Fantasy',
      premise: 'Colossal bioluminescent roots descending through layers of toxic spore clouds into a living planetary core.',
      lore: 'Deep beneath the canopy of ancient ironwood trees, the roots hum with living sap that can cure or mutate mortal flesh. Nomadic tribes ride giant fungal skimmers across spore seas.',
      cosmicRules: JSON.stringify({ photosynthesis: 'Luminescent spores', atmosphere: 'Sulfur-rich', sacredLaw: 'Never strike an elder root' }),
      heroImageUrl: '/assets/world-ashes-eden.jpg',
      views: 980,
      likes: 215,
      creatorId: users[0].id
    }
  })

  const clockworkEternity = await prisma.world.create({
    data: {
      name: 'Clockwork Eternity',
      genre: 'Aetherpunk & Steampunk',
      premise: 'A mechanical universe orbiting a burning chronos core where gears govern destiny.',
      lore: 'Constructed by an ancient order of horologists, every continent is an interlocking titanium wheel. Clock-tides shift the geography every solstice, creating new trade canals or sealing entire valleys.',
      cosmicRules: JSON.stringify({ chronology: 'Fixed gear rotation', magic: 'Spring-wound mana', entropy: 'Friction corrosion' }),
      heroImageUrl: '/assets/world-gilded-cage.jpg',
      views: 1120,
      likes: 290,
      creatorId: users[1].id
    }
  })

  console.log('👤 Creating Characters...')
  await prisma.character.create({
    data: {
      worldId: stardustNexus.id,
      name: 'Archivist Thorne',
      role: 'Keeper of the Celestial Vaults',
      background: 'Has guarded the Central Stellar Orrery for three mortal lifetimes.',
      physicalAppearance: 'Wears deep midnight velvet robes adorned with brass astrolabe pendulums.',
      personalityTraits: JSON.stringify(['Meticulous', 'Reverent', 'Vigilant'])
    }
  })

  await prisma.character.create({
    data: {
      worldId: verdantAbyss.id,
      name: 'Spore-Walker Sylas',
      role: 'Pathfinder of the Under-Roots',
      background: 'Born with symbiotic fungal vision, capable of discerning ancient pathways.',
      physicalAppearance: 'Armored in chitin plates and breathing through a glowing lichen mask.',
      personalityTraits: JSON.stringify(['Daring', 'Quiet', 'Instinctive'])
    }
  })

  console.log('📖 Creating Living Novels & Chapters...')
  await prisma.novel.create({
    data: {
      id: 'eclipse-aethelgard',
      title: 'The Eclipse of Aethelgard',
      synopsis: 'Sirius draws his dark steel blade under the bruised crimson sky of Mt. Thara, tracing the remnants of fallen kings.',
      genre: 'Dark Fantasy',
      coverImageUrl: '/assets/world-shattered-veil.jpg',
      views: 3120,
      likes: 890,
      isPublished: true,
      authorId: devUser.id,
      chapters: {
        create: [
          {
            chapterNumber: 1,
            title: 'The Shattered Crown',
            content: `The sky was not blue; it was a bruised crimson, suffocated by the heavy ash drifting from the roaring peak of Mt. Thara. Below, the ancient stones of Aethelgard lay silent, weeping under the shadow of the great solar eclipse. Every breath tasted of iron and memories.

Sirius stepped over the charred remains of a colossal obsidian gate. In the dust, he found the shattered iron crown of the last king, its cold metal half-melted by volcanic magma. He brushed away the soot, exposing runic engravings that had not seen light in three centuries.

As his fingers traced the cold steel, the engravings flared with a faint, sickly purple luminescence. A low vibration shuddered through the hilt of his sword. Whisperings, like dry leaves scraping against stone, echoed in his mind. "The crown demands a throne of embers," they chanted.`,
            audioUrl: '/audio/celestial-resonance.mp3',
            isPublished: true
          }
        ]
      }
    }
  })

  await prisma.novel.create({
    data: {
      id: 'eternal-sea',
      title: 'Chronicles of the Eternal Sea',
      synopsis: 'A lonely navigator seeks the lost Citadel of Dawn across endless starlight oceans.',
      genre: 'Cosmic Fantasy',
      coverImageUrl: '/assets/eternal-sea-map.png',
      views: 2450,
      likes: 670,
      isPublished: true,
      authorId: users[0].id,
      chapters: {
        create: [
          {
            chapterNumber: 1,
            title: 'The Starlight Horizon',
            content: `The skiff parted the luminous black waters with a soft, singing chime. Above, constellations drifted like silver fireflies trapped in a dome of obsidian velvet.

Captain Ethan gripped the brass compass. The needle spun twice, hesitated, then locked toward the north star that should not exist. In the dark between the worlds, old maps meant nothing. Only the pulse of the sea and the whisper of the stars remained true.

"Keep your eyes on the mist," Ethan warned his crew. "The tide is turning, and the waters remember who dared trespass before."`,
            audioUrl: '/audio/celestial-resonance.mp3',
            isPublished: true
          }
        ]
      }
    }
  })

  await prisma.novel.create({
    data: {
      id: 'waking-runes',
      title: 'Waking the Runes',
      synopsis: 'Sacred incantations trace concentric vector fields to unlock the transdimensional geometric portals of Solaria.',
      genre: 'Mystery & Magic',
      coverImageUrl: '/assets/world-neon-jannah.jpg',
      views: 1890,
      likes: 450,
      isPublished: true,
      authorId: users[1].id,
      chapters: {
        create: [
          {
            chapterNumber: 1,
            title: 'The Resonant Spire',
            content: `Circles within circles carved into the white jade floor began to sing at dawn. The harmonics vibrated through the scholar's boots, a frequency so pure it made the air shimmer like heat over summer sand.

Zaira dipped her bronze stylus into the vial of liquid stardust. One line drawn incorrectly would unravel the dimensional fold, collapsing the tower into a single grain of infinite mass.`,
            audioUrl: '/audio/celestial-resonance.mp3',
            isPublished: true
          }
        ]
      }
    }
  })

  console.log('🦅 Awakening Celestial Companion for dev user...')
  await prisma.companion.create({
    data: {
      userId: devUser.id,
      name: 'Corvus',
      species: 'COSMIC_RAVEN',
      visualForm: 'BIRD',
      affinityLevel: 2,
      experience: 160,
      curiosity: 30,
      warmth: 20,
      melancholy: 25,
      courage: 25,
      wisdom: 40,
      playfulness: 15,
      protectiveness: 25,
      mystery: 40,
      memories: {
        create: [
          {
            type: 'RITUAL',
            title: 'The Celestial Awakening of Corvus',
            summary: 'The Cosmic Raven descended from the cold starlight void, its obsidian feathers shimmering with constellations long forgotten by mortal eyes.',
            sentiment: 'REVERENT'
          },
          {
            type: 'DISCOVERY',
            title: 'Charted the Stardust Nexus',
            summary: 'Corvus circled the floating libraries, guiding the traveler through forgotten star-gates.',
            sentiment: 'WARM'
          }
        ]
      },
      activities: {
        create: [
          {
            type: 'STARGAZING',
            description: 'Watched the alignment of the twin silver moons from the Sanctum terrace.',
            affinityGained: 20
          },
          {
            type: 'LORE_WEAVING',
            description: 'Assisted in translating an ancient stellar fragment found in the ocean archives.',
            affinityGained: 15
          }
        ]
      }
    }
  })

  console.log('✅ Aetherius Database successfully seeded!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })