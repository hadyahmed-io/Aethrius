// ──────────────────────────────────────────
// Aetherius Frontend — Canonical Literature Offline Fallback
// Guarantees zero-network resilience for portfolio previews & offline reading
// ──────────────────────────────────────────

import type { Novel, Chapter } from './api'

export const CANONICAL_BOOKS: Novel[] = [
  {
    id: 'novel-frankenstein',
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
    isPublished: true,
    views: 482,
    likes: 124,
    chapters: [
      {
        id: 'chap-frankenstein-1',
        chapterNumber: 1,
        title: 'Letter I — The Frozen North',
        content: `You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings. I arrived here yesterday, and my first task is to assure my dear sister of my welfare and increasing confidence in the success of my undertaking.

I am already far north of London, and as I walk in the streets of Petersburgh, I feel a cold northern breeze play upon my cheeks, which braces my nerves and fills me with delight. Do you understand this feeling? This breeze, which has travelled from the regions towards which I am advancing, gives me a foretaste of those icy climes.

Inspirited by this wind of promise, my daydreams become more fervent and vivid. I try in vain to be persuaded that the pole is the seat of frost and desolation; it ever presents itself to my imagination as the region of beauty and delight. There, Margaret, the sun is for ever visible, its broad disk just skirting the horizon and diffusing a perpetual splendour. There—for with your leave, my sister, I will put some trust in preceding navigators—there snow and frost are banished; and, sailing over a calm sea, we may be wafted to a land surpassing in wonders and in beauty every region hitherto discovered on the habitable globe.

Its productions and features may be without example, as the phenomena of the heavenly bodies undoubtedly are in those undiscovered solitudes. What may not be expected in a country of eternal light? I may there discover the wondrous power which attracts the needle and may regulate a thousand celestial observations that require only this voyage to render their seemings consistent forever.`,
        wordCount: 284,
        isPublished: true,
        novelId: 'novel-frankenstein',
      },
      {
        id: 'chap-frankenstein-2',
        chapterNumber: 2,
        title: 'Chapter IV — The Infusion of Life',
        content: `It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.

How can I describe my emotions at this catastrophe, or how delineate the wretch whom with such infinite pains and care I had endeavoured to form? His limbs were in proportion, and I had selected his features as beautiful. Beautiful! Great God! His yellow skin scarcely covered the work of muscles and arteries beneath; his hair was of a lustrous black, and flowing; his teeth of a pearly whiteness; but these luxuriances only formed a more horrid contrast with his watery eyes, that seemed almost of the same colour as the dun-white sockets in which they were set, his shrivelled complexion and straight black lips.`,
        wordCount: 201,
        isPublished: true,
        novelId: 'novel-frankenstein',
      },
    ],
    _count: { chapters: 2 },
  },
  {
    id: 'novel-dracula',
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
    isPublished: true,
    views: 612,
    likes: 198,
    chapters: [
      {
        id: 'chap-dracula-1',
        chapterNumber: 1,
        title: 'Chapter I — Jonathan Harker’s Journal (Bistritz to Borgo Pass)',
        content: `3 May. Bistritz.—Left Munich at 8:35 P. M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could see from the streets. I feared to go very far from the station, as we had arrived late and would start as near the correct time as possible.

The impression I had was that we were leaving the West and entering the East; the most western of splendid bridges over the Danube, which was here of noble width and depth, took us among the traditions of Turkish rule.

We left in pretty good time, and came after nightfall to Klausenburgh. Here I stopped for the night at the Hotel Royale. I had for dinner, or rather supper, a chicken done up some way with red pepper, which was very good but thirsty. (Mem., get recipe for Mina.) I asked the waiter, and he said it was called 'paprika hendl,' and that, as it was a national dish, I should be able to get it anywhere along the Carpathians.

I found my smattering of German very useful; indeed, I don't know how I should be able to get on without it. Having had some time at my disposal when in London, I had visited the British Museum, and made search among the books and maps in the library regarding Transylvania; it had struck me that some foreknowledge of the country could hardly fail to have some importance in dealing with a nobleman of that country.`,
        wordCount: 268,
        isPublished: true,
        novelId: 'novel-dracula',
      },
    ],
    _count: { chapters: 1 },
  },
  {
    id: 'novel-dorian-gray',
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
    isPublished: true,
    views: 395,
    likes: 142,
    chapters: [
      {
        id: 'chap-dorian-1',
        chapterNumber: 1,
        title: 'Chapter I — The Studio of Basil Hallward',
        content: `The artist is the creator of beautiful things. To reveal art and conceal the artist is art's aim. The critic is he who can translate into another manner or a new material his impression of beautiful things.

The highest as the lowest form of criticism is a mode of autobiography. Those who find ugly meanings in beautiful things are corrupt without being charming. This is a fault.

Those who find beautiful meanings in beautiful things are the cultivated. For these there is hope. They are the elect to whom beautiful things mean only beauty. There is no such thing as a moral or an immoral book. Books are well written, or badly written. That is all.

The studio was filled with the rich odour of roses, and when the light summer wind stirred amidst the trees of the garden, there came through the open door the heavy scent of the lilac, or the more delicate perfume of the pink-flowering thorn.`,
        wordCount: 162,
        isPublished: true,
        novelId: 'novel-dorian-gray',
      },
    ],
    _count: { chapters: 1 },
  },
  {
    id: 'novel-time-machine',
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
    isPublished: true,
    views: 520,
    likes: 180,
    chapters: [
      {
        id: 'chap-time-1',
        chapterNumber: 1,
        title: 'Chapter I — The Fourth Dimension',
        content: `The Time Traveller (for so it will be convenient to speak of him) was expounding a recondite matter to us. His grey eyes shone and twinkled, and his usually pale face was flushed and animated. The fire burnt brightly, and the soft radiance of the incandescent lights in the lilies of silver caught the bubbles that flashed and passed in our glasses.

'You must follow me carefully. I shall have to controvert one or two ideas that are almost universally accepted. The geometry, for instance, they taught you at school is founded on a misconception.'

'Is not that rather a large thing to expect us to begin upon?' said Filby, an argumentative person with red hair.

'I do not mean to ask you to accept anything without reasonable ground for it. You will soon admit as much as I need from you. You know of course that a mathematical line, a line of thickness nil, has no real existence. They taught you that? Neither has a mathematical plane. These things are mere abstractions.'`,
        wordCount: 174,
        isPublished: true,
        novelId: 'novel-time-machine',
      },
    ],
    _count: { chapters: 1 },
  },
  {
    id: 'novel-jekyll-hyde',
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
    isPublished: true,
    views: 310,
    likes: 95,
    chapters: [
      {
        id: 'chap-jekyll-1',
        chapterNumber: 1,
        title: 'Chapter I — Story of the Door',
        content: `Mr. Utterson the lawyer was a man of a rugged countenance, that was never lighted by a smile; cold, scanty and embarrassed in discourse; backward in sentiment; lean, long, dusty, dreary, and yet somehow lovable. At friendly meetings, and when the wine was to his taste, something eminently human beaconed from his eye; something indeed which never found its way into his talk, but which spoke not only in these silent symbols of the after-dinner face, but more often and loudly in the acts of his life.

He was austere with himself; drank gin when he was alone, to mortify a taste for vintages; and though he enjoyed the theatre, had not crossed the doors of one for twenty years. But he had an approved tolerance for others; wondering almost with envy at the high pressure of spirits involved in their misdeeds; and in any extremity inclined to help rather than to reprove.`,
        wordCount: 161,
        isPublished: true,
        novelId: 'novel-jekyll-hyde',
      },
    ],
    _count: { chapters: 1 },
  },
  {
    id: 'novel-king-in-yellow',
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
    isPublished: true,
    views: 440,
    likes: 167,
    chapters: [
      {
        id: 'chap-king-1',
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
        isPublished: true,
        novelId: 'novel-king-in-yellow',
      },
    ],
    _count: { chapters: 1 },
  },
]

export function findFallbackNovel(idOrExternalId: string): Novel | undefined {
  return CANONICAL_BOOKS.find(
    (n) => n.id === idOrExternalId || n.externalId === idOrExternalId
  )
}

export function findFallbackChapter(chapterId: string): Chapter | undefined {
  for (const novel of CANONICAL_BOOKS) {
    if (novel.chapters) {
      const ch = novel.chapters.find((c) => c.id === chapterId)
      if (ch) {
        return {
          ...ch,
          novel: novel,
        }
      }
    }
  }
  return undefined
}
