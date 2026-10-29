import { useState, useEffect, useRef } from 'react'
import {
  X, Loader2, Sparkles, BookOpen, Image as ImageIcon, Play,
  Volume2, ChevronRight, Plus, AlertCircle, Send, Check
} from 'lucide-react'
import {
  worldApi, storyApi, visualApi,
  type World, type StorySession, type VisualGeneration
} from '../lib/api'

interface PlaygroundPortalProps {
  isOpen: boolean
  onClose: () => void
}

const NARRATOR_OPTIONS = [
  { id: 'CHRONICLER', name: 'The Ancient Chronicler', accent: '#C8A24A', desc: 'Mythical, timeless, and grand.' },
  { id: 'BARD', name: 'The Epic Bard', accent: '#B0122A', desc: 'Passionate, dramatic, and sweeping.' },
  { id: 'SHADE', name: 'The Whispering Shade', accent: '#7A3DF0', desc: 'Quiet, ominous, and unsettling.' },
  { id: 'MYSTIC', name: 'The Astral Mystic', accent: '#2EE6A6', desc: 'Calm, philosophical, and contemplative.' },
  { id: 'ORACLE', name: 'The Celestial Oracle', accent: '#4CC9F0', desc: 'Mysterious, prophetic, and star-lit.' },
  { id: 'RUNESMITH', name: 'The Iron Runesmith', accent: '#F59E0B', desc: 'Stoic, forged in fire and oaths.' },
  { id: 'WEAVER', name: 'The Fate Weaver', accent: '#D8D2C4', desc: 'Observing the sacred threads of destiny.' }
]

export default function PlaygroundPortal({ isOpen, onClose }: PlaygroundPortalProps) {
  const [activeTab, setActiveTab] = useState<'worlds' | 'story' | 'vision'>('worlds')

  // Worlds State
  const [worlds, setWorlds] = useState<World[]>([])
  const [loadingWorlds, setLoadingWorlds] = useState(false)
  const [creatingWorld, setCreatingWorld] = useState(false)
  const [worldForm, setWorldForm] = useState({ name: '', genre: 'Cosmic Fantasy', premise: '' })
  const [createdWorldResult, setCreatedWorldResult] = useState<World | null>(null)

  // Story State
  const [selectedWorldId, setSelectedWorldId] = useState('')
  const [selectedNarrator, setSelectedNarrator] = useState('CHRONICLER')
  const [activeSession, setActiveSession] = useState<StorySession | null>(null)
  const [startingStory, setStartingStory] = useState(false)
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'narrator'; text: string; audioUrl?: string }>>([])
  const [userActionInput, setUserActionInput] = useState('')
  const [sendingAction, setSendingAction] = useState(false)

  // Vision State
  const [visionPrompt, setVisionPrompt] = useState('')
  const [generatingVision, setGeneratingVision] = useState(false)
  const [activeGeneration, setActiveGeneration] = useState<VisualGeneration | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadWorlds()
    }
  }, [isOpen])

  const loadWorlds = async () => {
    setLoadingWorlds(true)
    const res = await worldApi.list({ limit: 50 })
    if (res.data?.worlds) {
      setWorlds(res.data.worlds)
      if (res.data.worlds.length > 0 && !selectedWorldId) {
        setSelectedWorldId(res.data.worlds[0].id)
      }
    }
    setLoadingWorlds(false)
  }

  const handleCreateWorld = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!worldForm.name || !worldForm.premise) return
    setCreatingWorld(true)

    const res = await worldApi.create({
      name: worldForm.name,
      genre: worldForm.genre,
      premise: worldForm.premise,
      creatorId: 'dev-user-id'
    })

    if (res.data) {
      setCreatedWorldResult(res.data)
      setWorldForm({ name: '', genre: 'Cosmic Fantasy', premise: '' })
      await loadWorlds()
    }
    setCreatingWorld(false)
  }

  const handleStartStory = async () => {
    if (!selectedWorldId) return
    setStartingStory(true)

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
      setChatHistory([
        { sender: 'narrator', text: res.data.prologueText, audioUrl: res.data.audioUrl }
      ])
    }
    setStartingStory(false)
  }

  const handleSendAction = async () => {
    if (!activeSession || !userActionInput.trim()) return
    const action = userActionInput.trim()
    setUserActionInput('')
    setSendingAction(true)

    setChatHistory((prev) => [...prev, { sender: 'user', text: action }])

    const res = await storyApi.interact({
      sessionId: activeSession.id,
      userAction: action
    })

    const data = res.data
    if (data) {
      setChatHistory((prev) => [
        ...prev,
        { sender: 'narrator', text: data.responseText, audioUrl: data.audioUrl }
      ])
    }
    setSendingAction(false)
  }

  const handleGenerateVision = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!visionPrompt.trim()) return
    setGeneratingVision(true)

    const res = await visualApi.generate({
      userId: 'dev-user-id',
      prompt: visionPrompt.trim()
    })

    if (res.data?.generationId) {
      // Poll for completion
      const genId = res.data.generationId
      const pollInterval = setInterval(async () => {
        const statRes = await visualApi.getStatus(genId)
        if (statRes.data) {
          setActiveGeneration(statRes.data)
          if (statRes.data.status === 'COMPLETED' || statRes.data.status === 'FAILED') {
            clearInterval(pollInterval)
            setGeneratingVision(false)
          }
        }
      }, 2000)
    } else {
      setGeneratingVision(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#050508]/90 backdrop-blur-2xl p-4 sm:p-6">
      <div className="relative w-full max-w-4xl h-[85vh] rounded-3xl border border-stone-grey/20 bg-[#07090F] shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-grey/15">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#C8A24A]" />
            <h2 className="font-display text-sm uppercase tracking-widest text-stone-white">
              Cosmic Playground Portal
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-sand/60 hover:text-stone-white hover:bg-stone-grey/10 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-6 pt-3 border-b border-stone-grey/10 gap-4">
          {[
            { id: 'worlds', label: 'Realm Forge', icon: Sparkles },
            { id: 'story', label: 'Story Tavern', icon: BookOpen },
            { id: 'vision', label: 'Vision Canvas', icon: ImageIcon }
          ].map((t) => {
            const Icon = t.icon
            const isCur = activeTab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-2 pb-3 font-display text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                  isCur ? 'border-[#C8A24A] text-[#C8A24A]' : 'border-transparent text-sand/50 hover:text-sand'
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* ── Tab 1: Realm Forge ── */}
          {activeTab === 'worlds' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* World Creation Form */}
              <div>
                <h3 className="font-display text-base uppercase tracking-wider text-stone-white mb-2">
                  Forge a New World
                </h3>
                <p className="font-body text-xs text-sand/70 mb-5">
                  AI will weave history, cosmic laws, and panoramic landscape art.
                </p>

                <form onSubmit={handleCreateWorld} className="space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] text-sand/60 uppercase mb-1">World Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Celestial Spires of Aethelgard"
                      value={worldForm.name}
                      onChange={(e) => setWorldForm({ ...worldForm, name: e.target.value })}
                      className="w-full py-2 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-sand/60 uppercase mb-1">Genre</label>
                    <select
                      value={worldForm.genre}
                      onChange={(e) => setWorldForm({ ...worldForm, genre: e.target.value })}
                      className="w-full py-2 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
                    >
                      {['Cosmic Fantasy', 'Dark Fantasy', 'Biopunk', 'Solarpunk', 'Gothic Horror', 'Mythic Steampunk'].map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-sand/60 uppercase mb-1">Premise & Lore Core</label>
                    <textarea
                      rows={3}
                      placeholder="A civilization built atop petrified celestial serpents..."
                      value={worldForm.premise}
                      onChange={(e) => setWorldForm({ ...worldForm, premise: e.target.value })}
                      className="w-full py-2 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-body text-xs focus:outline-none focus:border-[#C8A24A]"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creatingWorld}
                    className="w-full py-2.5 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {creatingWorld ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Weaving Reality with Gemini...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>Forge World</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Worlds List & Latest Result */}
              <div>
                <h3 className="font-display text-base uppercase tracking-wider text-stone-white mb-2">
                  Existing Realities ({worlds.length})
                </h3>
                <p className="font-body text-xs text-sand/70 mb-4">
                  Select or view chartered realms.
                </p>

                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {loadingWorlds && <p className="text-xs text-sand/50">Consulting cosmic charts...</p>}
                  {worlds.map((w) => (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-xl border border-stone-grey/15 bg-stone-grey/5 hover:border-[#C8A24A]/30 transition-all flex items-center justify-between"
                    >
                      <div>
                        <span className="font-display text-xs uppercase tracking-wider text-stone-white">{w.name}</span>
                        <span className="block font-mono text-[10px] text-[#C8A24A]">{w.genre}</span>
                      </div>
                      <span className="font-mono text-[10px] text-sand/40">{w.likes} Likes</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Tab 2: Story Tavern ── */}
          {activeTab === 'story' && (
            <div className="flex flex-col h-full">
              {!activeSession ? (
                <div className="max-w-md mx-auto w-full my-auto py-8 text-center space-y-6">
                  <div>
                    <h3 className="font-display text-xl uppercase tracking-wider text-stone-white mb-2">
                      Begin an Interactive Tale
                    </h3>
                    <p className="font-body text-xs text-sand/70">
                      Choose your realm and the narrator who shall chronicle your path.
                    </p>
                  </div>

                  <div className="text-left space-y-4">
                    <div>
                      <label className="block font-mono text-[10px] text-sand/60 uppercase mb-1">Target Realm</label>
                      <select
                        value={selectedWorldId}
                        onChange={(e) => setSelectedWorldId(e.target.value)}
                        className="w-full py-2 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
                      >
                        {worlds.map((w) => (
                          <option key={w.id} value={w.id}>{w.name} ({w.genre})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-sand/60 uppercase mb-1">Narrator Voice</label>
                      <select
                        value={selectedNarrator}
                        onChange={(e) => setSelectedNarrator(e.target.value)}
                        className="w-full py-2 px-3 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
                      >
                        {NARRATOR_OPTIONS.map((n) => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={handleStartStory}
                      disabled={startingStory || !selectedWorldId}
                      className="w-full py-3 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {startingStory ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Summoning Prologue...</span>
                        </>
                      ) : (
                        <>
                          <Play size={14} />
                          <span>Awaken Story Session</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col h-full space-y-4">
                  {/* Chat Log */}
                  <div className="flex-1 space-y-4 overflow-y-auto max-h-[420px] p-2 pr-4">
                    {chatHistory.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-4 rounded-2xl border leading-relaxed ${
                          msg.sender === 'user'
                            ? 'ml-12 border-[#C8A24A]/30 bg-[#C8A24A]/10 text-stone-white font-mono text-xs'
                            : 'mr-12 border-stone-grey/20 bg-stone-grey/5 text-sand/90 font-body text-xs sm:text-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 font-mono text-[9px] uppercase tracking-widest text-[#C8A24A]">
                          <span>{msg.sender === 'user' ? 'Your Action' : 'Narrator'}</span>
                          {msg.audioUrl && (
                            <span className="flex items-center gap-1 text-emerald-400">
                              <Volume2 size={11} /> Audio Voice
                            </span>
                          )}
                        </div>
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>
                    ))}
                    {sendingAction && (
                      <div className="p-4 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 mr-12 flex items-center gap-2 text-xs text-sand/60">
                        <Loader2 size={14} className="animate-spin text-[#C8A24A]" />
                        <span>The Chronicler is drafting destiny...</span>
                      </div>
                    )}
                  </div>

                  {/* Action Input */}
                  <div className="flex gap-2 pt-2 border-t border-stone-grey/15">
                    <input
                      type="text"
                      placeholder="What shall you do next, traveler? (e.g. Approach the altar, draw my blade...)"
                      value={userActionInput}
                      onChange={(e) => setUserActionInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendAction()}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
                    />
                    <button
                      onClick={handleSendAction}
                      disabled={sendingAction || !userActionInput.trim()}
                      className="py-2.5 px-5 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Send size={13} />
                      <span>Act</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Tab 3: Vision Canvas ── */}
          {activeTab === 'vision' && (
            <div className="space-y-6">
              <div className="max-w-xl mx-auto text-center">
                <h3 className="font-display text-lg uppercase tracking-wider text-stone-white mb-1">
                  AI Vision Canvas
                </h3>
                <p className="font-body text-xs text-sand/70 mb-4">
                  Multi-phase art generation pipeline (Sketch → Full Masterpiece).
                </p>

                <form onSubmit={handleGenerateVision} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. An ancient glowing library deep in a cavern of stardust crystals..."
                    value={visionPrompt}
                    onChange={(e) => setVisionPrompt(e.target.value)}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-stone-grey/25 bg-[#050508] text-stone-white font-body text-xs focus:outline-none focus:border-[#C8A24A]"
                    required
                  />
                  <button
                    type="submit"
                    disabled={generatingVision}
                    className="py-2.5 px-5 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2"
                  >
                    {generatingVision ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>Dream</span>
                  </button>
                </form>
              </div>

              {activeGeneration && (
                <div className="p-6 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 max-w-2xl mx-auto">
                  <div className="flex items-center justify-between mb-4 border-b border-stone-grey/15 pb-2">
                    <span className="font-mono text-xs text-[#C8A24A] uppercase">Phase: {activeGeneration.phase}</span>
                    <span className="font-mono text-[10px] text-sand/50">Status: {activeGeneration.status}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeGeneration.sketchUrl && (
                      <div>
                        <span className="block font-mono text-[10px] text-sand/60 mb-1">Phase 01: Line-Art Sketch</span>
                        <img src={activeGeneration.sketchUrl} alt="Sketch" className="w-full h-48 rounded-xl object-cover border border-stone-grey/20" />
                      </div>
                    )}
                    {activeGeneration.finalUrl && (
                      <div>
                        <span className="block font-mono text-[10px] text-[#C8A24A] mb-1">Phase 02: Final Masterpiece</span>
                        <img src={activeGeneration.finalUrl} alt="Final Masterpiece" className="w-full h-48 rounded-xl object-cover border border-[#C8A24A]/30" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}