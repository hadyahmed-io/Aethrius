import { useState, useEffect, useRef } from 'react'
import { visualApi } from '../../lib/api'
import {
  Image as ImageIcon,
  Loader2,
  AlertCircle,
  Wand2,
  CheckCircle2,
  Circle,
  Sparkles
} from 'lucide-react'

type PipelinePhase = 'INIT' | 'SKETCH' | 'COLOR' | 'FINAL'
type GenerationStatus = 'IDLE' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

const PHASES: { id: PipelinePhase; label: string; desc: string }[] = [
  { id: 'INIT', label: 'Initialization', desc: 'Synthesizing scene prompt vectors' },
  { id: 'SKETCH', label: 'Runic Sketch', desc: 'Drafting vector contour outlines' },
  { id: 'COLOR', label: 'Chromatic Infusion', desc: 'Applying atmospheric lighting & hue' },
  { id: 'FINAL', label: 'Masterpiece', desc: 'Rendering ultra-high fidelity details' },
]

export default function VisionCanvas() {
  const [prompt, setPrompt] = useState('')
  const [status, setStatus] = useState<GenerationStatus>('IDLE')
  const [currentPhase, setCurrentPhase] = useState<PipelinePhase>('INIT')
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [sketchUrl, setSketchUrl] = useState<string | null>(null)
  const [finalUrl, setFinalUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const pollIntervalRef = useRef<any>(null)

  const handleGenerate = async () => {
    if (!prompt.trim() || status === 'PENDING' || status === 'PROCESSING') return

    setErrorMessage(null)
    setStatus('PENDING')
    setCurrentPhase('INIT')
    setSketchUrl(null)
    setFinalUrl(null)

    try {
      const userId = localStorage.getItem('aetherius-user-id') || 'dev-user-id'
      const res = await visualApi.generate({
        userId,
        prompt: prompt.trim()
      })

      const genData = (res as any)?.data || res
      if (genData && genData.generationId) {
        setGenerationId(genData.generationId)
        setStatus('PROCESSING')
      } else {
        throw new Error('No generation ID returned by the arcane engine')
      }
    } catch (err: any) {
      console.error('Generation failed to initiate:', err)
      setErrorMessage(err?.message || 'Failed to communicate with the visual forge')
      setStatus('FAILED')
    }
  }

  // Poll status while processing
  useEffect(() => {
    if (!generationId || (status !== 'PENDING' && status !== 'PROCESSING')) {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
      return
    }

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await visualApi.status(generationId)
        const gen = (res as any)?.data || res
        if (!gen) return

        if (gen.phase) {
          setCurrentPhase(gen.phase as PipelinePhase)
        }
        if (gen.sketchUrl) {
          setSketchUrl(gen.sketchUrl)
        }
        if (gen.finalUrl) {
          setFinalUrl(gen.finalUrl)
        }

        if (gen.status === 'COMPLETED') {
          setStatus('COMPLETED')
          setCurrentPhase('FINAL')
          clearInterval(pollIntervalRef.current)
        } else if (gen.status === 'FAILED') {
          setStatus('FAILED')
          setErrorMessage(gen.error || 'The visual generation stream fractured')
          clearInterval(pollIntervalRef.current)
        }
      } catch (err) {
        console.warn('Status poll encountered temporary anomaly:', err)
      }
    }, 3000)

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [generationId, status])

  const getPhaseIndex = (p: PipelinePhase) => PHASES.findIndex((item) => item.id === p)
  const currentPhaseIdx = getPhaseIndex(currentPhase)

  return (
    <div className="min-h-screen bg-void pt-[40px] px-6 sm:px-8 lg:px-12 pb-24 relative overflow-hidden">
      {/* Dynamic atmospheric ambient gradients */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#7A3DF0]/6 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#2EE6A6]/4 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Sacred Section Header */}
        <div className="text-center mb-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#7A3DF0] mb-3 flex items-center justify-center gap-2">
            <Sparkles size={13} />
            <span>[ 003 ] — VISION CANVAS</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl text-stone-white tracking-wide mb-4">
            Arcane Vision Canvas
          </h1>
          <p className="font-body text-sand text-[14px] sm:text-[15px] max-w-2xl mx-auto leading-relaxed font-light">
            Commune with the multi-phase neural diffusion forge. Transform conceptual lore prompts into runic sketches and atmospheric final masterpieces in real-time.
          </p>
        </div>

        {/* Prompt Input Section */}
        <div className="rounded-2xl border border-stone-grey/30 bg-charcoal/60 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl mb-12">
          <div className="flex items-center justify-between mb-3">
            <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-sand flex items-center gap-2">
              <Wand2 size={13} className="text-[#7A3DF0]" />
              <span>Visual Scene Prompt</span>
            </label>
            <span className="font-mono text-[10px] text-stone-grey uppercase tracking-wider">
              SDXL Diffusion Pipeline
            </span>
          </div>

          <textarea
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={status === 'PENDING' || status === 'PROCESSING'}
            placeholder="Describe an ethereal scene... e.g. An ancient obsidian citadel perched atop floating crystal asteroids, illuminated by dual crimson moons and spiraling nebula stardust."
            className="w-full px-5 py-4 rounded-xl border border-stone-grey/30 bg-void/80 text-stone-white font-body text-sm focus:outline-none focus:border-[#7A3DF0] focus:ring-1 focus:ring-[#7A3DF0]/50 transition-all resize-none leading-relaxed placeholder:text-stone-grey/50"
          />

          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-sand">
              {status === 'PROCESSING' && (
                <span className="inline-flex items-center gap-2 text-[#7A3DF0] animate-pulse">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Pipeline Active: Phase {currentPhase}</span>
                </span>
              )}
              {status === 'COMPLETED' && (
                <span className="inline-flex items-center gap-2 text-emerald">
                  <CheckCircle2 size={14} />
                  <span>Vision Conjured Successfully</span>
                </span>
              )}
              {status === 'FAILED' && (
                <span className="inline-flex items-center gap-2 text-[#B0122A]">
                  <AlertCircle size={14} />
                  <span>{errorMessage || 'Generation Failed'}</span>
                </span>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || status === 'PENDING' || status === 'PROCESSING'}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#7A3DF0] to-[#9d68ff] text-stone-white font-body font-bold text-[12px] uppercase tracking-[0.16em] hover:shadow-[0_0_25px_rgba(122,61,240,0.4)] hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 cursor-pointer"
            >
              {status === 'PENDING' || status === 'PROCESSING' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>WEAVING VISION...</span>
                </>
              ) : (
                <>
                  <ImageIcon size={15} />
                  <span>VISUALIZE SCENE</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pipeline Progression Bar (visible during or after generation) */}
        {status !== 'IDLE' && (
          <div className="rounded-2xl border border-stone-grey/30 bg-charcoal/40 backdrop-blur-xl p-8 mb-12 shadow-xl">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-stone-grey/20">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-sand">
                Diffusion Synthesizer Stream
              </span>
              <span
                className={`font-mono text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border ${
                  status === 'COMPLETED'
                    ? 'border-emerald/40 bg-emerald/10 text-emerald'
                    : status === 'FAILED'
                    ? 'border-[#B0122A]/40 bg-[#B0122A]/10 text-[#B0122A]'
                    : 'border-[#7A3DF0]/40 bg-[#7A3DF0]/10 text-[#7A3DF0] animate-pulse'
                }`}
              >
                STATUS: {status}
              </span>
            </div>

            {/* Step Nodes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
              {PHASES.map((p, idx) => {
                const isPassed = currentPhaseIdx > idx || status === 'COMPLETED'
                const isCurrent = currentPhaseIdx === idx && status !== 'COMPLETED' && status !== 'FAILED'

                return (
                  <div key={p.id} className="flex flex-col items-center text-center relative z-10">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 mb-3 ${
                        isPassed
                          ? 'bg-[#7A3DF0] text-stone-white shadow-[0_0_15px_rgba(122,61,240,0.5)]'
                          : isCurrent
                          ? 'bg-[#7A3DF0]/20 border-2 border-[#7A3DF0] text-[#7A3DF0] animate-pulse shadow-[0_0_20px_rgba(122,61,240,0.3)]'
                          : 'bg-void border border-stone-grey/30 text-stone-grey/50'
                      }`}
                    >
                      {isPassed ? (
                        <CheckCircle2 size={18} />
                      ) : isCurrent ? (
                        <Circle size={18} className="animate-spin" />
                      ) : (
                        <Circle size={18} />
                      )}
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase tracking-wider mb-1 ${
                        isPassed || isCurrent ? 'text-stone-white font-bold' : 'text-stone-grey/60'
                      }`}
                    >
                      {p.label}
                    </span>
                    <span className="font-body text-[11px] text-stone-grey/80 line-clamp-2">
                      {p.desc}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Art Gallery Cards Display */}
        {status === 'IDLE' ? (
          /* Empty State */
          <div className="rounded-2xl border-2 border-dashed border-stone-grey/30 bg-charcoal/20 p-16 text-center flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-full bg-void border border-stone-grey/30 flex items-center justify-center text-sand/60">
              <ImageIcon size={28} />
            </div>
            <h3 className="font-heading text-xl text-stone-white">
              No Vision Conjured Yet
            </h3>
            <p className="font-body text-sand text-sm max-w-md mx-auto leading-relaxed font-light">
              Enter a narrative scene prompt above and invoke the neural forge. The arcane pipeline will reveal vector sketches followed by the high-resolution finished canvas.
            </p>
          </div>
        ) : (
          /* Dual Comparison View (Phase 1 Sketch vs Phase 2 Final Art) */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Sketch Card */}
            <div className="rounded-2xl border border-stone-grey/30 bg-charcoal/50 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col">
              <div className="p-4 border-b border-stone-grey/20 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-sand flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sand" />
                  <span>Phase 1 — Vector Runic Sketch</span>
                </span>
                <span className="font-mono text-[10px] text-stone-grey">1024 x 1024</span>
              </div>
              <div className="aspect-square relative bg-void flex items-center justify-center overflow-hidden">
                {sketchUrl ? (
                  <img
                    src={sketchUrl}
                    alt="Runic Sketch Preview"
                    className="w-full h-full object-cover transition-opacity duration-700 opacity-90 hover:opacity-100"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-stone-grey">
                    <Loader2 size={24} className="animate-spin text-[#7A3DF0]" />
                    <span className="font-mono text-[11px] uppercase tracking-wider">
                      Drafting Runic Contours...
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Final Art Card */}
            <div className="rounded-2xl border border-stone-grey/30 bg-charcoal/50 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col">
              <div className="p-4 border-b border-stone-grey/20 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#7A3DF0] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7A3DF0] animate-ping" />
                  <span>Phase 2 — Final Arcane Masterpiece</span>
                </span>
                <span className="font-mono text-[10px] text-stone-grey">SDXL Output</span>
              </div>
              <div className="aspect-square relative bg-void flex items-center justify-center overflow-hidden">
                {finalUrl ? (
                  <img
                    src={finalUrl}
                    alt="Final Generated Masterpiece"
                    className="w-full h-full object-cover transition-all duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-stone-grey">
                    {status === 'PROCESSING' ? (
                      <>
                        <Loader2 size={24} className="animate-spin text-emerald" />
                        <span className="font-mono text-[11px] uppercase tracking-wider">
                          Awaiting Masterpiece Infusion...
                        </span>
                      </>
                    ) : (
                      <>
                        <Circle size={24} className="text-stone-grey/40" />
                        <span className="font-mono text-[11px] uppercase tracking-wider text-stone-grey/50">
                          Pending Pipeline Completion
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}