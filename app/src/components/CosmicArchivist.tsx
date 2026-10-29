import { useState, useEffect, useRef } from 'react'
import { Sparkles, X, Send, BookOpen, Compass, Clock } from 'lucide-react'
import { useStoryPortal } from './ui/StoryPortalTransition'
import { useNavigate } from 'react-router'

interface Message {
  sender: 'archivist' | 'explorer'
  text: string
  timestamp: string
}

export default function CosmicArchivist() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'archivist',
      text: 'Greetings, seeker of lost worlds. I am the Archivist of Aetherius. The celestial spheres spin, and the ancient ink flows once more. What secrets of the cosmos do you wish to summon from the deep archives?',
      timestamp: '00:00'
    }
  ])
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { triggerTransition } = useStoryPortal()
  const navigate = useNavigate()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const formatCosmicTime = () => {
    const d = new Date()
    const cycle = Math.floor(d.getHours() / 6)
    const realms = ['ECLIPSE', 'ZENITH', 'TWILIGHT', 'MERIDIAN']
    const coordX = (d.getMinutes() * 1.66).toFixed(2)
    const coordY = (d.getSeconds() * 1.66).toFixed(2)
    return `REALM: ${realms[cycle]} [${coordX}°N / ${coordY}°E]`
  }

  const loreDatabase: Record<string, string> = {
    alignment: `The current cosmological alignment points toward the ${formatCosmicTime()}. The gates of Aethelgard are open to astral wanderers, yet the Shadow Veil thickens. Act wisely.`,
    aethelgard: "Aethelgard, the land of the obsidian sky and crimson eclipses. It is whispered that the King of Embers did not die; he simply fell asleep beneath the volcanic roots of Mt. Thara, waiting for the runic alignment to break.",
    nexus: "The Astral Nexus is a nexus between seven dimensions, woven by the First Architects. It is an endless ocean of floating libraries, glowing cyans, and stardust currents, containing books of universes yet unborn.",
    solaria: "Solaria, the empire of holy geometric rings and blinding white-gold rays. A place of absolute order, where even the shadows are carved in clean triangles. Be warned, for excess of light breeds its own blind madness.",
    prophecy: "The stars whisper of a chronicler who will traverse the dimensional pathways. Choose a realm from the World Map, or speak to the Storyteller in the Tavern to forge your own path.",
    map: "Ah, the Interactive World Map! It represents the five sectors of the cosmic clockwork. Go to the Map route to inspect coordinates and explore the realms.",
    secrets: "To find the hidden runes, click on the mystical glowing characters hidden in the margins. The first rune lies in the celestial clock of the upper vault. Seek, and the Forbidden Chronicles shall reveal themselves.",
    default: "The scrolls are dark on that matter, Wanderer. Perhaps you should ask about 'Aethelgard', 'The Nexus', 'Solaria', the 'Cosmic Alignment', or the 'Hidden Runes'."
  }

  const handleSend = (textToSend?: string) => {
    const queryText = textToSend || input
    if (!queryText.trim()) return

    // User message
    const userMsg: Message = {
      sender: 'explorer',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMsg])
    if (!textToSend) setInput('')
    setIsTyping(true)

    // Simulate Archivist contemplation (1-1.5s typings)
    setTimeout(() => {
      const normalizedQuery = queryText.toLowerCase()
      let responseText = ''

      if (normalizedQuery.includes('alignment') || normalizedQuery.includes('time') || normalizedQuery.includes('clock')) {
        responseText = loreDatabase.alignment
      } else if (normalizedQuery.includes('aethelgard') || normalizedQuery.includes('dark fantasy')) {
        responseText = loreDatabase.aethelgard
      } else if (normalizedQuery.includes('nexus') || normalizedQuery.includes('cosmic') || normalizedQuery.includes('library')) {
        responseText = loreDatabase.nexus
      } else if (normalizedQuery.includes('solaria') || normalizedQuery.includes('divine')) {
        responseText = loreDatabase.solaria
      } else if (normalizedQuery.includes('map') || normalizedQuery.includes('world')) {
        responseText = loreDatabase.map
      } else if (normalizedQuery.includes('secrets') || normalizedQuery.includes('rune') || normalizedQuery.includes('forbidden')) {
        responseText = loreDatabase.secrets
      } else if (normalizedQuery.includes('prophecy') || normalizedQuery.includes('recommend') || normalizedQuery.includes('story')) {
        responseText = loreDatabase.prophecy
      } else {
        responseText = `“${queryText}”… ${loreDatabase.default}`
      }

      const archivistMsg: Message = {
        sender: 'archivist',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }

      setMessages(prev => [...prev, archivistMsg])
      setIsTyping(false)
    }, 1200)
  }

  const navigateToMap = () => {
    setIsOpen(false)
    triggerTransition(() => {
      navigate('/map')
    })
  }

  return (
    <>
      {/* Floating Orb Trigger in Bottom Right */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[990] w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center bg-obsidian-ink border border-[#C8A24A]/40 text-[#C8A24A] hover:text-[#4CC9F0] hover:border-[#4CC9F0] hover:shadow-[0_0_25px_rgba(76,201,240,0.3)] transition-all cursor-pointer select-none group"
      >
        {/* Orbit Rings */}
        <div className="absolute w-[120%] h-[120%] border border-[#C8A24A]/10 rounded-full animate-spin-cw group-hover:border-[#4CC9F0]/20 pointer-events-none" />
        <div className="absolute w-[140%] h-[140%] border border-dashed border-[#C8A24A]/5 rounded-full animate-spin-ccw group-hover:border-[#4CC9F0]/10 pointer-events-none" />
        <Sparkles size={22} className="relative z-10 animate-pulse" />
      </button>

      {/* Glassmorphic Archivist Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-[#050508]/90 backdrop-blur-2xl border-l border-stone-grey/25 shadow-2xl z-[995] flex flex-col transition-transform duration-500 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-stone-grey/15 flex items-center justify-between relative bg-obsidian-ink/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-[#C8A24A]/40 flex items-center justify-center text-[#C8A24A] shadow-[0_0_10px_rgba(200,162,74,0.1)]">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="font-display text-sm tracking-widest text-[#C8A24A] uppercase">The Cosmic Archivist</h3>
              <p className="font-mono text-[9px] text-stone-grey uppercase tracking-widest mt-0.5">Index No. 000-AR-9</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-stone-grey hover:text-stone-white p-1 rounded-full border border-stone-grey/20 hover:border-stone-grey/50 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === 'explorer' ? 'ml-auto items-end' : 'mr-auto items-start'
              }`}
            >
              <span className="font-mono text-[9px] text-stone-grey tracking-widest uppercase mb-1.5">
                {msg.sender === 'explorer' ? '[ SEEKER ]' : '[ THE ARCHIVIST ]'}
              </span>
              <div
                className={`p-4 rounded-2xl text-[14px] leading-[1.65] border transition-all ${
                  msg.sender === 'explorer'
                    ? 'bg-[#4CC9F0]/5 border-[#4CC9F0]/20 rounded-tr-none text-stone-white font-body'
                    : 'bg-obsidian-ink/60 border-stone-grey/15 rounded-tl-none text-sand font-serif'
                }`}
              >
                {msg.text}
              </div>
              <span className="font-mono text-[8px] text-stone-grey/60 mt-1">{msg.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="flex flex-col items-start max-w-[85%]">
              <span className="font-mono text-[9px] text-stone-grey tracking-widest uppercase mb-1.5">
                [ ARCHIVIST CONTEMPLATES... ]
              </span>
              <div className="p-4 rounded-2xl rounded-tl-none bg-obsidian-ink/40 border border-stone-grey/10 flex gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A24A] animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A24A] animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A24A] animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Prophetic Action Shortcuts */}
        <div className="px-6 py-4 border-t border-stone-grey/15 bg-obsidian-ink/20 flex flex-wrap gap-2">
          <button
            onClick={() => handleSend('Tell me about the Cosmic Alignment')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-grey/25 bg-void text-[10px] text-sand hover:text-[#C8A24A] hover:border-[#C8A24A]/40 transition-colors uppercase font-mono tracking-wider cursor-pointer"
          >
            <Clock size={10} /> Cosmic Alignment
          </button>
          <button
            onClick={navigateToMap}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-grey/25 bg-void text-[10px] text-sand hover:text-[#4CC9F0] hover:border-[#4CC9F0]/40 transition-colors uppercase font-mono tracking-wider cursor-pointer"
          >
            <Compass size={10} /> World Map
          </button>
          <button
            onClick={() => handleSend('Uncover a random prophecy')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-grey/25 bg-void text-[10px] text-sand hover:text-[#7A3DF0] hover:border-[#7A3DF0]/40 transition-colors uppercase font-mono tracking-wider cursor-pointer"
          >
            <BookOpen size={10} /> Summon Prophecy
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-stone-grey/15 bg-obsidian-ink/40 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Search the cosmic scrolls..."
            className="flex-1 px-4 py-3 rounded-xl border border-stone-grey/25 bg-void/50 text-stone-white placeholder-stone-grey text-sm focus:outline-none focus:border-[#C8A24A]/50 focus:shadow-[0_0_15px_rgba(200,162,74,0.05)] transition-all font-body"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#C8A24A] text-void-black hover:bg-[#C8A24A]/80 hover:shadow-[0_0_15px_rgba(200,162,74,0.3)] transition-all disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
