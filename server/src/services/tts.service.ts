// ──────────────────────────────────────────
// Aetherius — ElevenLabs Cinematic TTS Service
// ──────────────────────────────────────────

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || ''
const ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1'

export interface VoiceConfig {
  voiceId: string
  settings: {
    stability: number
    similarity_boost: number
    style: number
    use_speaker_boost: boolean
  }
  description: string
}

export const NARRATOR_VOICES: Record<string, VoiceConfig> = {
  CHRONICLER: {
    voiceId: 'onwK4e9ZLuTAKqWW03F9', // Deep resonant elder male (Daniel / Chronicler style)
    settings: { stability: 0.75, similarity_boost: 0.85, style: 0.35, use_speaker_boost: true },
    description: 'Deep, gravitas-laden narrator for ancient histories and grand epics.'
  },
  SHADE: {
    voiceId: 'TxGEqnHWrfWFTfGW9XjX', // Whispering shadowy voice (Whisper / Shade style)
    settings: { stability: 0.45, similarity_boost: 0.8, style: 0.6, use_speaker_boost: false },
    description: 'Eerie, soft, haunting whisper from the veil.'
  },
  ORACLE: {
    voiceId: '21m00Tcm4TlvDq8ikWAM', // Ethereal luminous female voice (Rachel / Oracle style)
    settings: { stability: 0.8, similarity_boost: 0.75, style: 0.45, use_speaker_boost: true },
    description: 'Luminous, celestial, celestial oracle tone.'
  },
  WEAVER: {
    voiceId: 'AZnzlk1XvdvUeBnXmlld', // Contemplative, measured female (Domi / Weaver)
    settings: { stability: 0.7, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true },
    description: 'Measured, elegant voice observing threads of fate.'
  },
  RUNESMITH: {
    voiceId: 'ErXwobaYiN019PkySvjV', // Rugged, stoic male (Antoni / Runesmith)
    settings: { stability: 0.85, similarity_boost: 0.7, style: 0.2, use_speaker_boost: true },
    description: 'Stoic, gruff, forged voice of metal and stone.'
  },
  MYSTIC: {
    voiceId: 'EXAVITQu4vr4xnSDxMaL', // Dreamlike, ethereal voice (Bella / Mystic)
    settings: { stability: 0.6, similarity_boost: 0.75, style: 0.5, use_speaker_boost: true },
    description: 'Dreamlike, wandering philosopher tone.'
  },
  BARD: {
    voiceId: 'VR6AewLTigWG4xSOukaG', // Dynamic, melodic voice (Arnold / Bard)
    settings: { stability: 0.55, similarity_boost: 0.85, style: 0.65, use_speaker_boost: true },
    description: 'Melodic, romantic, epic balladeer tone.'
  }
}

/**
 * Generate speech from text using ElevenLabs REST API.
 */
export async function generateSpeech(text: string, narratorStyle: string): Promise<{ audioUrl: string; duration: number }> {
  const config = NARRATOR_VOICES[narratorStyle] || NARRATOR_VOICES.CHRONICLER
  const wordCount = text.split(/\s+/).length
  // Estimated reading speed: ~140 words per minute -> ~2.3 words per second
  const estimatedDuration = Math.max(3, Math.round(wordCount / 2.3))

  if (!ELEVENLABS_API_KEY) {
    // Return mock audio URL and estimated duration if no API key
    return {
      audioUrl: '/audio/celestial-resonance.mp3',
      duration: estimatedDuration
    }
  }

  try {
    const response = await fetch(`${ELEVENLABS_API_URL}/text-to-speech/${config.voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: config.settings
      })
    })

    if (!response.ok) {
      console.warn(`ElevenLabs TTS error: ${response.status} ${response.statusText}`)
      return { audioUrl: '/audio/celestial-resonance.mp3', duration: estimatedDuration }
    }

    const arrayBuffer = await response.arrayBuffer()
    const base64Audio = Buffer.from(arrayBuffer).toString('base64')
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`

    return {
      audioUrl,
      duration: estimatedDuration
    }
  } catch (error) {
    console.error('Error generating speech with ElevenLabs:', error)
    return {
      audioUrl: '/audio/celestial-resonance.mp3',
      duration: estimatedDuration
    }
  }
}

/**
 * List available voices from ElevenLabs.
 */
export async function getAvailableVoices() {
  if (!ELEVENLABS_API_KEY) {
    return Object.entries(NARRATOR_VOICES).map(([key, val]) => ({
      voice_id: val.voiceId,
      name: `${key} (${val.description})`,
      category: 'premade'
    }))
  }

  try {
    const response = await fetch(`${ELEVENLABS_API_URL}/voices`, {
      headers: { 'xi-api-key': ELEVENLABS_API_KEY }
    })
    if (!response.ok) return []
    const data = (await response.json()) as { voices: any[] }
    return data.voices || []
  } catch (error) {
    console.error('Error fetching ElevenLabs voices:', error)
    return []
  }
}