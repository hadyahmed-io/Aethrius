// ──────────────────────────────────────────
// Aetherius — Non-Destructive Database Seed & Real Book Sync Script
// ──────────────────────────────────────────

import 'dotenv/config'
import { prisma } from './db.js'

async function main() {
  console.log('🌌 Initializing Aetherius Archive records (non-destructive)...')

  const devUser = await prisma.user.upsert({
    where: { id: 'dev-user-id' },
    create: {
      id: 'dev-user-id',
      email: 'veilmaster@aetherius.io',
      name: 'Eldrin the Astral Seeker',
      avatarUrl: '/assets/raven-epic.jpg',
      subscriptionTier: 'ARCHITECT',
      tokenBalance: 500
    },
    update: {}
  })

  const lyraUser = await prisma.user.upsert({
    where: { id: 'user-lyra' },
    create: {
      id: 'user-lyra',
      email: 'lyra@aetherius.realm',
      name: 'Lyra Starweaver',
      avatarUrl: '/assets/falcon-epic.jpg',
      subscriptionTier: 'ASCENDED',
      tokenBalance: 150
    },
    update: {}
  })

  const kaelUser = await prisma.user.upsert({
    where: { id: 'user-kael' },
    create: {
      id: 'user-kael',
      email: 'kael@aetherius.realm',
      name: 'Kaelen Voidstrider',
      avatarUrl: '/assets/phoenix-epic.jpg',
      subscriptionTier: 'AWAKENED',
      tokenBalance: 100
    },
    update: {}
  })

  // Ensure initial worlds exist
  const worldCount = await prisma.world.count()
  if (worldCount === 0) {
    console.log('🪐 Creating Foundational Realms...')
    const stardustNexus = await prisma.world.create({
      data: {
        name: 'Stardust Nexus',
        genre: 'Cosmic Ascension',
        premise: 'An infinite ocean of floating stardust libraries and runic archives woven by the First Architects.',
        lore: 'Woven into the high celestial sphere, the Stardust Nexus is where time itself condenses into glowing parchment. Scholars travel across light-bridges between floating citadel observatories, studying the memory of ancient constellations.',
        cosmicRules: JSON.stringify({
          magic: 'Harmonic Resonance & Runic Inscription',
          geography: 'Floating Citadel Observatories',
          tone: 'Solemn, Astral & Reverent',
          timeFlow: 'Sidereal Alignment'
        }),
        heroImageUrl: '/assets/moonlit-ruined-citadel.png',
        views: 142,
        likes: 38,
        creatorId: devUser.id
      }
    })

    const obsidianBastion = await prisma.world.create({
      data: {
        name: 'Obsidian Bastion of Aethelgard',
        genre: 'Dark Fantasy',
        premise: 'Imposing black basalt towers rising from volcanic mountain ridges under a bruised crimson sky.',
        lore: 'Beneath the smoking peak of Mt. Thara, iron-clad wardens guard subterranean vaults where ancient vows and shattered crowns lie preserved in volcanic ash.',
        cosmicRules: JSON.stringify({
          magic: 'Ember Forging & Blood-Iron Wards',
          geography: 'Volcanic Basalt Peaks',
          tone: 'Grimdark & Monumental',
          timeFlow: 'Solar Eclipse Cycles'
        }),
        heroImageUrl: '/assets/knight-gothic-fortress.png',
        views: 198,
        likes: 64,
        creatorId: lyraUser.id
      }
    })

    await prisma.world.create({
      data: {
        name: 'Sunken Spires of Solaria',
        genre: 'Mystery & Magic',
        premise: 'Submerged crystalline archives where geometric runes hum beneath black tidal waters.',
        lore: 'Once the highest observatory of the eastern coast, Solaria sank beneath the Eternal Sea during the Seventh Convergence. Its sealed halls still glow with living glyphs.',
        cosmicRules: JSON.stringify({
          magic: 'Concentric Vector Incantations',
          geography: 'Abyssal Crystalline Trench',
          tone: 'Esoteric & Haunting',
          timeFlow: 'Tidal Resonance'
        }),
        heroImageUrl: '/assets/warrior-blood-moon.png',
        views: 115,
        likes: 29,
        creatorId: kaelUser.id
      }
    })

    await prisma.character.createMany({
      data: [
        {
          worldId: stardustNexus.id,
          name: 'Archivist Thorne',
          role: 'Keeper of the Celestial Vaults',
          background: 'Has guarded the Central Stellar Orrery for three mortal lifetimes.',
          physicalAppearance: 'Wears deep midnight velvet robes adorned with brass astrolabe pendulums.',
          personalityTraits: JSON.stringify(['Meticulous', 'Reverent', 'Vigilant'])
        },
        {
          worldId: obsidianBastion.id,
          name: 'Sirius of Mt. Thara',
          role: 'Exiled Warden',
          background: 'Bearer of the dark steel blade who witnessed the fall of the last iron king.',
          physicalAppearance: 'Clad in scorched obsidian plate with a weathered crimson cloak.',
          personalityTraits: JSON.stringify(['Stoic', 'Relentless', 'Honor-bound'])
        }
      ]
    })
  }

  // Ensure default companion exists for devUser
  const existingComp = await prisma.companion.findUnique({ where: { userId: devUser.id } })
  if (!existingComp) {
    console.log('🦅 Awakening Celestial Phoenix Companion...')
    await prisma.companion.create({
      data: {
        userId: devUser.id,
        name: 'Pyrrhos',
        species: 'CELESTIAL_PHOENIX',
        visualForm: 'BIRD',
        affinityLevel: 3,
        experience: 240,
        curiosity: 32,
        warmth: 42,
        melancholy: 18,
        courage: 38,
        wisdom: 40,
        playfulness: 28,
        protectiveness: 35,
        mystery: 40,
        memories: {
          create: [
            {
              type: 'RITUAL',
              title: 'The Celestial Awakening of Pyrrhos',
              summary: 'From the crucible of stellar embers, the Celestial Phoenix rose with feathers of living golden flame.',
              sentiment: 'REVERENT'
            }
          ]
        },
        activities: {
          create: [
            {
              type: 'STARGAZING',
              description: 'Watched the alignment of the twin silver moons from the Sanctum terrace.',
              affinityGained: 20
            }
          ]
        }
      }
    })
  }

  // Ensure offline canonical masterworks exist
  const countAfterSync = await prisma.novel.count()
  if (countAfterSync === 0) {
    console.log('📖 Seeding offline canonical literary masterworks...')
    const canonicalWorks = [
      {
        title: 'Frankenstein; or, The Modern Prometheus',
        authorName: 'Mary Wollstonecraft Shelley',
        synopsis: 'A gothic masterwork exploring the tragic consequences of unchecked ambition, solitude, and the creation of life from death.',
        genre: 'Gothic Horror',
        coverImageUrl: '/assets/moonlit-ruined-citadel.png',
        source: 'GUTENDEX',
        externalId: '84',
        language: 'en',
        publishedYear: 1818,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Letter I — The Frozen North',
            content: `You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings. I arrived here yesterday, and my first task is to assure my dear sister of my welfare and increasing confidence in the success of my undertaking.

I am already far north of London, and as I walk in the streets of Petersburgh, I feel a cold northern breeze play upon my cheeks, which braces my nerves and fills me with delight. Do you understand this feeling? This breeze, which has travelled from the regions towards which I am advancing, gives me a foretaste of those icy climes.

Inspirited by this wind of promise, my daydreams become more fervent and vivid. I try in vain to be persuaded that the pole is the seat of frost and desolation; it ever presents itself to my imagination as the region of beauty and delight. There, Margaret, the sun is for ever visible, its broad disk just skirting the horizon and diffusing a perpetual splendour. There—for with your leave, my sister, I will put some trust in preceding navigators—there snow and frost are banished; and, sailing over a calm sea, we may be wafted to a land surpassing in wonders and in beauty every region hitherto discovered on the habitable globe.`,
            wordCount: 226,
            isPublished: true
          },
          {
            chapterNumber: 2,
            title: 'Chapter IV — The Creation of Life',
            content: `It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.

How can I describe my emotions at this catastrophe, or how delineate the wretch whom with such infinite pains and care I had endeavoured to form? His limbs were in proportion, and I had selected his features as beautiful. Beautiful! Great God! His yellow skin scarcely covered the work of muscles and arteries beneath; his hair was of a lustrous black, and flowing; his teeth of a pearly whiteness; but these luxuriances only formed a more horrid contrast with his watery eyes, that seemed almost of the same colour as the dun-white sockets in which they were set, his shrivelled complexion and straight black lips.`,
            wordCount: 201,
            isPublished: true
          }
        ]
      },
      {
        title: 'Dracula',
        authorName: 'Bram Stoker',
        synopsis: 'The foundational epistolary horror chronicle recounting Jonathan Harker’s journey into the Carpathian mountains and the dark legacy of Count Dracula.',
        genre: 'Gothic Horror',
        coverImageUrl: '/assets/knight-gothic-fortress.png',
        source: 'GUTENDEX',
        externalId: '345',
        language: 'en',
        publishedYear: 1897,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Chapter I — Jonathan Harker’s Journal (Bistritz to Borgo Pass)',
            content: `3 May. Bistritz.—Left Munich at 8:35 P. M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could see from the streets. I feared to go very far from the station, as we had arrived late and would start as near the correct time as possible.

The impression I had was that we were leaving the West and entering the East; the most western of splendid bridges over the Danube, which was here of noble width and depth, took us among the traditions of Turkish rule.

We left in pretty good time, and came after nightfall to Klausenburgh. Here I stopped for the night at the Hotel Royale. I had for dinner, or rather supper, a chicken done up some way with red pepper, which was very good but thirsty. (Mem., get recipe for Mina.) I asked the waiter, and he said it was called 'paprika hendl,' and that, as it was a national dish, I should be able to get it anywhere along the Carpathians.`,
            wordCount: 206,
            isPublished: true
          }
        ]
      },
      {
        title: 'The Picture of Dorian Gray',
        authorName: 'Oscar Wilde',
        synopsis: 'A philosophical examination of aestheticism, moral decay, and hedonism centered on a portrait that bears the physical toll of sin while its subject stays young.',
        genre: 'Dark Fantasy',
        coverImageUrl: '/assets/warrior-blood-moon.png',
        source: 'GUTENDEX',
        externalId: '174',
        language: 'en',
        publishedYear: 1890,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Chapter I — The Studio of Basil Hallward',
            content: `The artist is the creator of beautiful things. To reveal art and conceal the artist is art's aim. The critic is he who can translate into another manner or a new material his impression of beautiful things.

The highest as the lowest form of criticism is a mode of autobiography. Those who find ugly meanings in beautiful things are corrupt without being charming. This is a fault.

Those who find beautiful meanings in beautiful things are the cultivated. For these there is hope. They are the elect to whom beautiful things mean only beauty. There is no such thing as a moral or an immoral book. Books are well written, or badly written. That is all.`,
            wordCount: 114,
            isPublished: true
          }
        ]
      },
      {
        title: 'The Time Machine',
        authorName: 'H. G. Wells',
        synopsis: 'A pioneering science fantasy romance tracing an inventor’s journey through the fourth dimension to the far future year 802,701 AD.',
        genre: 'Cosmic Ascension',
        coverImageUrl: '/assets/world-sunken-archives.jpg',
        source: 'GUTENDEX',
        externalId: '35',
        language: 'en',
        publishedYear: 1895,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Chapter I — The Fourth Dimension',
            content: `The Time Traveller (for so it will be convenient to speak of him) was expounding a recondite matter to us. His grey eyes shone and twinkled, and his usually pale face was flushed and animated. The fire burnt brightly, and the soft radiance of the incandescent lights in the lilies of silver caught the bubbles that flashed and passed in our glasses.

'You must follow me carefully. I shall have to controvert one or two ideas that are almost universally accepted. The geometry, for instance, they taught you at school is founded on a misconception.'

'Is not that rather a large thing to expect us to begin upon?' said Filby, an argumentative person with red hair.

'I do not mean to ask you to accept anything without reasonable ground for it. You will soon admit as much as I need from you. You know of course that a mathematical line, a line of thickness nil, has no real existence. They taught you that? Neither has a mathematical plane. These things are mere abstractions.'`,
            wordCount: 174,
            isPublished: true
          }
        ]
      },
      {
        title: 'The Strange Case of Dr. Jekyll and Mr. Hyde',
        authorName: 'Robert Louis Stevenson',
        synopsis: 'A gothic study of dual human nature, psychological division, and the dark potion that unleashes an unfiltered alter ego upon London.',
        genre: 'Gothic Horror',
        coverImageUrl: '/assets/death.jpg',
        source: 'GUTENDEX',
        externalId: '43',
        language: 'en',
        publishedYear: 1886,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Chapter I — Story of the Door',
            content: `Mr. Utterson the lawyer was a man of a rugged countenance, that was never lighted by a smile; cold, scanty and embarrassed in discourse; backward in sentiment; lean, long, dusty, dreary, and yet somehow lovable. At friendly meetings, and when the wine was to his taste, something eminently human beaconed from his eye; something indeed which never found its way into his talk, but which spoke not only in these silent symbols of the after-dinner face, but more often and loudly in the acts of his life.

He was austere with himself; drank gin when he was alone, to mortify a taste for vintages; and though he enjoyed the theatre, had not crossed the doors of one for twenty years. But he had an approved tolerance for others; wondering almost with envy at the high pressure of spirits involved in their misdeeds; and in any extremity inclined to help rather than to reprove.`,
            wordCount: 161,
            isPublished: true
          }
        ]
      },
      {
        title: 'The King in Yellow',
        authorName: 'Robert W. Chambers',
        synopsis: 'A seminal collection of weird cosmic horror tales concerning a forbidden play whose text induces madness in all who read its second act.',
        genre: 'Dark Fantasy',
        coverImageUrl: '/assets/world-gilded-cage.jpg',
        source: 'GUTENDEX',
        externalId: '8492',
        language: 'en',
        publishedYear: 1895,
        license: 'Public Domain in the USA',
        isFullTextAvailable: true,
        importStatus: 'IMPORTED',
        importedAt: new Date(),
        isPublished: true,
        authorId: devUser.id,
        chapters: [
          {
            chapterNumber: 1,
            title: 'Chapter I — The Repairer of Reputations',
            content: `Along the shore the cloud waves break,
The twin suns sink behind the lake,
The shadows lengthen
In Carcosa.

Strange is the night where black stars rise,
And strange moons circle through the skies,
But stranger still is
Lost Carcosa.

Songs that the Hyades shall sing,
Where flap the tatters of the King,
Must die unheard in
Dim Carcosa.

Song of my soul, my voice is dead,
Die thou, unsung, as tears unshed
Shall dry and die in
Lost Carcosa.

Cassilda's Song in 'The King in Yellow,' Act I, Scene 2.`,
            wordCount: 97,
            isPublished: true
          }
        ]
      }
    ]

    for (const work of canonicalWorks) {
      const { chapters, ...novelData } = work
      const novel = await prisma.novel.create({
        data: novelData
      })
      for (const ch of chapters) {
        await prisma.chapter.create({
          data: {
            ...ch,
            novelId: novel.id
          }
        })
      }
    }
  }

  const totalNovels = await prisma.novel.count()
  const totalChapters = await prisma.chapter.count()
  console.log(`🏛️ Archive now holds ${totalNovels} books/novels across ${totalChapters} persisted chapters.`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
