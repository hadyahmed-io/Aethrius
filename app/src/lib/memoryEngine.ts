// ══════════════════════════════════════════════════════════════
// AETHERIUS MEMORY ENGINE (System 03)
// ══════════════════════════════════════════════════════════════
// Tracks visited realms, reading time, favorites, atmospheres, and exploration style
// to shape visual elements and evolve the reader ledger.
// ══════════════════════════════════════════════════════════════

export interface ReaderProfile {
  title: string
  description: string
  rank: string
  auraColor: string
}

class MemoryEngine {
  static logVisitedRealm(realmId: string) {
    try {
      const visitedStr = localStorage.getItem('aetherius-visited-realms') || '[]'
      const visited = JSON.parse(visitedStr) as string[]
      if (!visited.includes(realmId)) {
        visited.push(realmId)
        localStorage.setItem('aetherius-visited-realms', JSON.stringify(visited))
      }

      // Increment frequency
      const freqStr = localStorage.getItem('aetherius-visited-freq') || '{}'
      const freq = JSON.parse(freqStr) as Record<string, number>
      freq[realmId] = (freq[realmId] || 0) + 1
      localStorage.setItem('aetherius-visited-freq', JSON.stringify(freq))
    } catch (e) {
      console.warn('MemoryEngine: failed to log visited realm', e)
    }
  }

  static getVisitedRealms(): string[] {
    try {
      return JSON.parse(localStorage.getItem('aetherius-visited-realms') || '[]')
    } catch (e) {
      return []
    }
  }

  static getRealmFamiliarity(realmId: string): number {
    try {
      const freq = JSON.parse(localStorage.getItem('aetherius-visited-freq') || '{}')
      return freq[realmId] || 0
    } catch (e) {
      return 0
    }
  }

  static logVisitedStory(storyId: string) {
    try {
      const storiesStr = localStorage.getItem('aetherius-visited-stories') || '[]'
      const stories = JSON.parse(storiesStr) as string[]
      if (!stories.includes(storyId)) {
        stories.push(storyId)
        localStorage.setItem('aetherius-visited-stories', JSON.stringify(stories))
      }
    } catch (e) {
      console.warn('MemoryEngine: failed to log visited story', e)
    }
  }

  static getVisitedStories(): string[] {
    try {
      return JSON.parse(localStorage.getItem('aetherius-visited-stories') || '[]')
    } catch (e) {
      return []
    }
  }

  static isStoryVisited(storyId: string): boolean {
    return this.getVisitedStories().includes(storyId)
  }

  static incrementReadingTime(seconds: number) {
    try {
      const current = parseFloat(localStorage.getItem('aetherius-reading-time') || '0')
      localStorage.setItem('aetherius-reading-time', (current + seconds).toString())
    } catch (e) {
      console.warn('MemoryEngine: failed to increment reading time', e)
    }
  }

  static getReadingTime(): number {
    try {
      return parseFloat(localStorage.getItem('aetherius-reading-time') || '0')
    } catch (e) {
      return 0
    }
  }

  static getReaderProfile(): ReaderProfile {
    const time = this.getReadingTime()
    const realms = this.getVisitedRealms()
    const stories = this.getVisitedStories()

    let title = 'Lost Wanderer'
    let description = 'You have recently stepped across the dimensional boundary, exploring the vast halls of the archive.'
    let rank = 'Seeker First Class'
    let auraColor = '#C9D0D9' // silver dust

    if (time > 300) {
      title = 'Master Chronicler'
      description = 'An ancient soul who lingers in the sanctuary, absorbing the weight of thousands of cosmic years.'
      rank = 'Archivist Adept'
      auraColor = '#D5B26C' // gold
    } else if (time > 60) {
      title = 'Lore Scholar'
      description = 'You study the runes and coordinate alignments, tracing records of dead worlds.'
      rank = 'Scribe Initiate'
      auraColor = '#67DFFF' // cyan
    }

    if (realms.length >= 4) {
      title = 'Dimensional Voyager'
      description = 'Your spirit has crossed into almost all known realms, leaving residues across dimensions.'
      auraColor = '#8B6CFF' // violet
    } else if (stories.length >= 3 && time < 100) {
      title = 'Curious Observer'
      description = 'You move quickly from world to world, searching for forgotten secrets in the margins.'
      auraColor = '#2EE6A6' // teal
    }

    return { title, description, rank, auraColor }
  }

  static getDaysSinceFirstVisit(): number {
    try {
      let first = localStorage.getItem('aetherius-first-visit')
      if (!first) {
        first = new Date().toISOString()
        localStorage.setItem('aetherius-first-visit', first)
      }
      const diffTime = Math.abs(new Date().getTime() - new Date(first).getTime())
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    } catch (e) {
      return 1
    }
  }
}

export default MemoryEngine
