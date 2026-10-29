// ──────────────────────────────────────────
// Aetherius — Stability AI SDXL Image Service
// ──────────────────────────────────────────

const STABILITY_API_KEY = process.env.STABILITY_API_KEY || ''
const STABILITY_API_HOST = 'https://api.stability.ai'
const ENGINE_ID = 'stable-diffusion-xl-1024-v1-0'

const DARK_FANTASY_IMAGES = [
  '/assets/death.png',
  '/assets/knight-gothic-fortress.png',
  '/assets/moonlit-ruined-citadel.png',
  '/assets/warrior-blood-moon.png',
  '/assets/knight-shadow-lord.png',
  '/assets/warrior-blood-moon-alt.png'
]

const DEFAULT_FALLBACK_IMAGES = {
  world: '/assets/knight-gothic-fortress.png',
  sketch: '/assets/moonlit-ruined-citadel.png',
  final: '/assets/death.png',
  avatar: '/assets/warrior-blood-moon.png'
}

function getRandomDarkFantasyImage(): string {
  return DARK_FANTASY_IMAGES[Math.floor(Math.random() * DARK_FANTASY_IMAGES.length)]
}

async function callStabilityAI(prompt: string, stylePreset?: string): Promise<string> {
  if (!STABILITY_API_KEY) {
    return getRandomDarkFantasyImage()
  }

  try {
    const response = await fetch(`${STABILITY_API_HOST}/v1/generation/${ENGINE_ID}/text-to-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${STABILITY_API_KEY}`
      },
      body: JSON.stringify({
        text_prompts: [
          { text: prompt, weight: 1 },
          { text: 'blurry, low quality, distorted, extra limbs, ugly, watermarks', weight: -1 }
        ],
        cfg_scale: 7,
        height: 1024,
        width: 1024,
        steps: 30,
        samples: 1,
        ...(stylePreset && { style_preset: stylePreset })
      })
    })

    if (!response.ok) {
      console.warn(`Stability AI generation error: ${response.status} ${response.statusText}`)
      return getRandomDarkFantasyImage()
    }

    const data = (await response.json()) as { artifacts: Array<{ base64: string }> }
    if (data.artifacts && data.artifacts.length > 0) {
      return `data:image/png;base64,${data.artifacts[0].base64}`
    }
    return getRandomDarkFantasyImage()
  } catch (error) {
    console.error('Error generating image via Stability AI:', error)
    return getRandomDarkFantasyImage()
  }
}

/**
 * Generate a panoramic concept art for an AI world.
 */
export async function generateWorldImage(prompt: string): Promise<{ imageUrl: string }> {
  const enhancedPrompt = `Masterpiece cinematic panoramic concept art of ${prompt}, fantasy world, epic volumetric lighting, ethereal atmosphere, highly detailed, 8k resolution`
  const imageUrl = await callStabilityAI(enhancedPrompt, 'fantasy-art')
  return { imageUrl }
}

/**
 * Generate a fine pencil line-art sketch (Phase 2 of AI Vision).
 */
export async function generateSketch(prompt: string): Promise<{ imageUrl: string }> {
  const sketchPrompt = `Masterful graphite pencil sketch, ancient architectural blueprint, delicate line-art illustration of ${prompt}, sepia parchment texture, highly detailed linework, no color`
  const imageUrl = await callStabilityAI(sketchPrompt, 'line-art')
  return { imageUrl }
}

/**
 * Generate the fully realized masterpiece (Phase 4 of AI Vision).
 */
export async function generateFinalImage(prompt: string): Promise<{ imageUrl: string }> {
  const finalPrompt = `Ultra-detailed cosmic dark fantasy oil painting of ${prompt}, glowing runic auras, celestial starry mist, majestic composition, artstation trending`
  const imageUrl = await callStabilityAI(finalPrompt, 'digital-art')
  return { imageUrl }
}

/**
 * Generate a character avatar portrait.
 */
export async function generateCharacterAvatar(prompt: string): Promise<{ imageUrl: string }> {
  const portraitPrompt = `Intricate fantasy character portrait of ${prompt}, expressive eyes, cosmic robes, dramatic rim lighting, painted fantasy illustration`
  const imageUrl = await callStabilityAI(portraitPrompt, 'fantasy-art')
  return { imageUrl }
}