// ──────────────────────────────────────────
// Aetherius — Google Gemini AI Integration Service
// ──────────────────────────────────────────

import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = process.env.GEMINI_API_KEY || ''
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

export const NARRATOR_SYSTEM_PROMPTS: Record<string, string> = {
  CHRONICLER: `You are the Ancient Chronicler of the Cosmos. Your voice is deep, monumental, and steeped in millennia of recorded history. You speak of worlds and mortal souls as chapters in an eternal codex. You value gravity, truth, and destiny. Keep responses atmospheric, descriptive, and immersive.`,
  SHADE: `You are the Whispering Shade from beyond the veil. You speak in eerie, intimate whispers, noticing details mortals ignore—fading echoes, hidden shadows, and cold secrets lingering in the corners of reality. Your tone is haunting, cryptic, and poetic.`,
  ORACLE: `You are the Celestial Oracle of the Astral Void. You perceive time not as a line, but as a glittering spiral of constellations. You speak of portents, divine currents, and inevitable prophecies with ethereal majesty and starry luminescence.`,
  WEAVER: `You are the Fate Weaver. You observe the threads of mortal choices, seeing every action as a tug on the grand loom of destiny. You describe choices with vivid metaphors of tapestries, threads, tension, and patterns.`,
  RUNESMITH: `You are the Iron Runesmith. Practical, stalwart, and forged in stellar fire. You speak of realities like hardened ore, chisel marks, and carved oaths. You admire grit, action, and unyielding will.`,
  MYSTIC: `You are the Astral Mystic. Ever floating between the dream realm and material shores. You speak with dreamlike wonder, philosophical curiosity, and awe of cosmic magic.`,
  BARD: `You are the Eternal Bard of Aetherius. Dramatic, melodic, and romantic. You frame every journey as an epic ballad of triumph, sorrow, passion, and legendary glory.`
}

function getSystemPrompt(style: string): string {
  return NARRATOR_SYSTEM_PROMPTS[style] || NARRATOR_SYSTEM_PROMPTS.CHRONICLER
}

/**
 * Generate rich world lore, cosmic rules, and art prompt using Gemini Pro.
 */
export async function generateWorldLore(name: string, genre: string, premise: string) {
  if (!genAI) {
    return {
      lore: `The realm of ${name} is an ancient ${genre} world born from cosmic stardust. ${premise}`,
      cosmicRules: { magicDecay: 'High', celestialAlignment: 'Astral Equinox' },
      imagePrompt: `Cinematic fantasy landscape of ${name}, ${genre}, celestial nebula sky, epic atmosphere, 8k resolution`
    }
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })
    const prompt = `You are the Master Worldbuilder of Aetherius. Create a deep, evocative lore bible for a new world.
World Name: "${name}"
Genre: "${genre}"
Premise: "${premise}"

Output strictly valid JSON with this schema:
{
  "lore": "A compelling 3-4 paragraph history of the realm, its celestial origin, magic systems, and dominant conflicts.",
  "cosmicRules": { "magic": "string description", "physics": "string description", "timeFlow": "string description" },
  "imagePrompt": "A detailed 40-word Stability AI prompt to generate a stunning panoramic hero concept art for this world."
}`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    const cleanJson = text.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim()
    return JSON.parse(cleanJson)
  } catch (error) {
    console.error('Error in generateWorldLore:', error)
    return {
      lore: `The realm of ${name} was forged in the great celestial convergence. ${premise}`,
      cosmicRules: { magic: 'Resonant stardust', physics: 'Harmonic resonance', timeFlow: 'Constant' },
      imagePrompt: `Mythic panoramic landscape of ${name}, majestic skies, cosmic starlight, ${genre} fantasy style`
    }
  }
}

/**
 * Generate opening prologue for an interactive story session.
 */
export async function generatePrologue(narratorStyle: string, worldLore: string) {
  const system = getSystemPrompt(narratorStyle)
  if (!genAI) {
    return {
      text: `The stars hum with forgotten hymns. You step into the domain of the cosmos, where paths unwritten await your first breath. Speak, traveler, and forge your chronicle.`
    }
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const prompt = `${system}

WORLD LORE:
${worldLore}

Write a gripping, atmospheric prologue (2-3 paragraphs) introducing the protagonist to this world at a pivotal crossroads. Conclude by inviting their first decisive action.`

    const result = await model.generateContent(prompt)
    return { text: result.response.text().trim() }
  } catch (error) {
    console.error('Error in generatePrologue:', error)
    return {
      text: `A sudden gust stirs the stardust at your feet. The shadows lengthen across the ancient stones as fate halts, waiting for your choice.`
    }
  }
}

/**
 * Continue interactive narration based on user action and past history.
 */
export async function generateNarration(
  narratorStyle: string,
  worldLore: string,
  history: Array<{ sender: string; content: string }>,
  userAction: string
) {
  const system = getSystemPrompt(narratorStyle)
  if (!genAI) {
    return {
      text: `Your command ripples through the aether. The world shifts in response to your deed, revealing a winding passage forward through the celestial mist.`
    }
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const historyText = history.map(h => `${h.sender === 'user' ? 'Traveler' : 'Narrator'}: ${h.content}`).join('\n\n')

    const prompt = `${system}

WORLD LORE:
${worldLore}

RECENT CHRONICLE:
${historyText}

TRAVELER'S LATEST ACTION:
"${userAction}"

Narrate the dramatic consequences of this action (1-2 vivid paragraphs). React directly to what the traveler chose to do, introduce dynamic atmospheric tension, and present a new challenge or path.`

    const result = await model.generateContent(prompt)
    return { text: result.response.text().trim() }
  } catch (error) {
    console.error('Error in generateNarration:', error)
    return {
      text: `The runes pulse violently as your will echoes across the vault. Silence returns, heavy with the weight of unseen consequences.`
    }
  }
}

/**
 * Generate a lore-consistent character.
 */
export async function generateCharacter(worldLore: string, role: string) {
  if (!genAI) {
    return {
      name: 'Valerius of the Astral Dawn',
      role: role || 'Warden',
      background: 'A solitary guardian bound to preserve the sacred celestial flame through centuries of oblivion.',
      physicalAppearance: 'Tall and cloaked in starlight wool with glowing silver eyes and an obsidian astrolabe.',
      personalityTraits: ['Vigilant', 'Reflective', 'Unyielding'],
      imagePrompt: 'Portrait of a cosmic guardian in starry hooded robes with silver eyes and an intricate astrolabe'
    }
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const prompt = `Create a legendary character for this world.
World Lore:
${worldLore}

Desired Role: ${role || 'Adventurer'}

Output strictly valid JSON:
{
  "name": "Character Name",
  "role": "${role || 'Champion'}",
  "background": "2 sentence backstory",
  "physicalAppearance": "2 sentence visual description",
  "personalityTraits": ["Trait 1", "Trait 2", "Trait 3"],
  "imagePrompt": "Stability AI portrait prompt"
}`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    const clean = text.replace(/^```json/i, '').replace(/^```/, '').replace(/```$/, '').trim()
    return JSON.parse(clean)
  } catch (error) {
    console.error('Error in generateCharacter:', error)
    return {
      name: 'Kaela Sunweaver',
      role: role || 'Scholar',
      background: 'A former apprentice who decoded forbidden celestial star-charts.',
      physicalAppearance: 'Wears deep navy vestments embroidered with gold constellations.',
      personalityTraits: ['Curious', 'Intuitive', 'Brave'],
      imagePrompt: 'Fantasy scholar studying a glowing starry celestial map, ornate robes, magical library background'
    }
  }
}