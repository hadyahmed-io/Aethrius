import { useState, useEffect } from 'react'
import { BookOpen, Play, Send, Volume2, Sparkles, Loader2 } from 'lucide-react'
import { storyApi, worldApi, type World, type StorySession } from '../../lib/api'

const NARRATOR_OPTIONS = [
  { id: 'CHRONICLER', name: 'The Ancient Chronicler', accent: '#C8A24A', desc: 'Deep, monumental, steeped in millenia.' },
  { id: 'BARD', name: 'The Epic Bard', accent: '#B0122A', desc: 'Passionate, melodic, and romantic.' },
  { id: 'SHADE', name: 'The Whispering Shade', accent: '#7A3DF0', desc: 'Ominous, intimate, and unsettling.' },
  { id: 'MYSTIC', name: 'The Astral Mystic', accent: '#2EE6A6', desc: 'Floating philosopher, wandering dreamer.' },
  { id: 'ORACLE', name: 'The Celestial Oracle', accent: '#4CC9F0', desc: 'Ethereal, viewing time in star-spirals.' }
]

export default function StoryTavern() {
  const [worlds, setWorlds] = useState<World[]>([])
  const [selectedWorldId, setSelectedWorldId] = useState('')
  const [selectedNarrator, setSelectedNarrator] = useState('CHRONICLER')
  const [activeSession, setActiveSession] = useState<StorySession | null>(null)
  const [starting, setStarting] = useState(false)
  const [chat, setChat] = useState<Array<{ sender: 'user' | 'narrator'; text: string; audioUrl?: string }>>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    worldApi.list({ limit: 50 }).then((res) => {
      if (res.data?.worlds) {
        setWorlds(res.data.worlds)
        if (res.data.worlds.length > 0) setSelectedWorldId(res.data.worlds[0].id)
      }
    })
  }, [])

  const handleStart = async () => {
    if (!selectedWorldId) return
    setStarting(true)

    const res = await storyApi.start({
      userId: 'dev-user-id',
      worldId: selectedWorldId,
      narratorStyle: selectedNarrator
    })

    if (res.data) {
      setActiveSession({
        id: res.data.sessionId,
        userId: 'dev-user-id',
        worldId: selectedWorldId,
        narratorStyle: selectedNarrator,
        turnCount: 0,
        summaryMemory: null,
        isActive: true
      })
      setChat([{ sender: 'narrator', text: res.data.prologueText, audioUrl: res.data.audioUrl }])
    }
    setStarting(false)
  }

  const handleInteract = async () => {
    if (!activeSession || !input.trim()) return
    const userText = input.trim()
    setInput('')
    setSending(true)

    setChat((prev) => [...prev, { sender: 'user', text: userText }])

    const res = await storyApi.interact({
      sessionId: activeSession.id,
      userAction: userText
    })

    const data = res.data
    if (data) {
      setChat((prev) => [
        ...prev,
        { sender: 'narrator', text: data.responseText, audioUrl: data.audioUrl }
      ])
    }
    setSending(false)
  }

  return (
    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
      {!activeSession ? (
        <div className="p-10 rounded-3xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl text-center space-y-6 my-auto">
          <div className="w-16 h-16 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/10 flex items-center justify-center mx-auto text-[#C8A24A]">
            <BookOpen size={28} />
          </div>
          <div>
            <h2 className="font-display text-2xl uppercase tracking-wider text-stone-white mb-2">
              The Living Story Tavern
            </h2>
            <p className="font-body text-xs text-sand/70 max-w-md mx-auto">
              Sit by the astral hearth. Select a world and an AI narrator to begin an interactive, dynamic journey with real-time story generation and ElevenLabs cinematic speech.
            </p>
          </div>

          <div className="max-w-sm mx-auto space-y-4 text-left">
            <div>
              <label className="block font-mono text-xs text-sand/60 uppercase mb-1.5">World</label>
              <select
                value={selectedWorldId}
                onChange={(e) => setSelectedWorldId(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
              >
                {worlds.map((w) => (
                  <option key={w.id} value={w.id}>{w.name} ({w.genre})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-sand/60 uppercase mb-1.5">Narrator Persona</label>
              <select
                value={selectedNarrator}
                onChange={(e) => setSelectedNarrator(e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
              >
                {NARRATOR_OPTIONS.map((n) => (
                  <option key={n.id} value={n.id}>{n.name} — {n.desc}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleStart}
              disabled={starting || !selectedWorldId}
              className="w-full py-3.5 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {starting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Summoning Narrator...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>Begin Journey</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col p-6 rounded-3xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
          {/* Chat Logs */}
          <div className="flex-1 overflow-y-auto space-y-4 p-2 pr-4 min-h-[400px]">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={`p-5 rounded-2xl border leading-relaxed ${
                  msg.sender === 'user'
                    ? 'ml-12 border-[#C8A24A]/40 bg-[#C8A24A]/10 text-stone-white font-mono text-xs'
                    : 'mr-12 border-stone-grey/20 bg-[#050508]/80 text-sand/90 font-body text-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-2 font-mono text-[10px] uppercase text-[#C8A24A]">
                  <span>{msg.sender === 'user' ? 'Your Decision' : 'The Narrator'}</span>
                  {msg.audioUrl && (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Volume2 size={12} /> Audio Stream Ready
                    </span>
                  )}
                </div>
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
            ))}
            {sending && (
              <div className="p-4 rounded-2xl border border-stone-grey/20 bg-[#050508]/80 mr-12 flex items-center gap-2 text-xs text-sand/60">
                <Loader2 size={14} className="animate-spin text-[#C8A24A]" />
                <span>The tapestry of fate is weaving your consequences...</span>
              </div>
            )}
          </div>

          {/* User Input Bar */}
          <div className="flex gap-2 pt-4 border-t border-stone-grey/15 mt-4">
            <input
              type="text"
              placeholder="Speak your action into the dark..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInteract()}
              className="flex-1 py-3 px-4 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
            />
            <button
              onClick={handleInteract}
              disabled={sending || !input.trim()}
              className="py-3 px-6 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/35 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2"
            >
              <Send size={14} />
              <span>Act</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}