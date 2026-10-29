import { useState, useEffect } from 'react'
import { Sparkles, Loader2, BookOpen, Users, Star, ArrowRight } from 'lucide-react'
import { worldApi, type World } from '../../lib/api'

export default function RealmForge() {
  const [worlds, setWorlds] = useState<World[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', genre: 'Cosmic Fantasy', premise: '' })
  const [createdResult, setCreatedResult] = useState<World | null>(null)

  useEffect(() => {
    loadWorlds()
  }, [])

  const loadWorlds = async () => {
    setLoading(true)
    const res = await worldApi.list({ limit: 50 })
    if (res.data?.worlds) {
      setWorlds(res.data.worlds)
    }
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.premise) return
    setCreating(true)

    const res = await worldApi.create({
      name: form.name,
      genre: form.genre,
      premise: form.premise,
      creatorId: 'dev-user-id'
    })

    if (res.data) {
      setCreatedResult(res.data)
      setForm({ name: '', genre: 'Cosmic Fantasy', premise: '' })
      await loadWorlds()
    }
    setCreating(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      {/* Creation Form */}
      <div className="p-8 rounded-3xl border border-stone-grey/20 bg-stone-grey/5 backdrop-blur-xl">
        <div className="flex items-center gap-2 mb-2 text-[#C8A24A]">
          <Sparkles size={18} />
          <h2 className="font-display text-lg uppercase tracking-wider text-stone-white">
            Forge a New Reality
          </h2>
        </div>
        <p className="font-body text-xs text-sand/70 mb-6">
          Provide the name and core premise. Gemini Pro will author lore, factions, and physical laws, while Stability AI paints the world concept art.
        </p>

        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block font-mono text-xs text-sand/70 uppercase tracking-wider mb-2">
              Realm Title
            </label>
            <input
              type="text"
              placeholder="e.g. Spires of the Forgotten Eclipse"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-grey/30 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
              required
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sand/70 uppercase tracking-wider mb-2">
              Atmospheric Genre
            </label>
            <select
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-grey/30 bg-[#050508] text-stone-white font-mono text-xs focus:outline-none focus:border-[#C8A24A]"
            >
              {['Cosmic Fantasy', 'Dark Fantasy', 'Biopunk', 'Solarpunk', 'Gothic Horror', 'Aetherpunk'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs text-sand/70 uppercase tracking-wider mb-2">
              Core Mythos & Premise
            </label>
            <textarea
              rows={4}
              placeholder="Describe the celestial origin, primordial conflict, or unique cosmic mechanics..."
              value={form.premise}
              onChange={(e) => setForm({ ...form, premise: e.target.value })}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-grey/30 bg-[#050508] text-stone-white font-body text-xs focus:outline-none focus:border-[#C8A24A]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-3.5 px-6 rounded-xl border border-[#C8A24A] bg-[#C8A24A]/20 hover:bg-[#C8A24A]/30 text-[#C8A24A] font-display text-xs uppercase tracking-[0.2em] shadow-[0_0_25px_rgba(200,162,74,0.2)] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {creating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Weaving Cosmic Fabric...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Ignite World Genesis</span>
              </>
            )}
          </button>
        </form>

        {createdResult && (
          <div className="mt-6 p-5 rounded-2xl border border-[#C8A24A]/30 bg-[#C8A24A]/10">
            <h4 className="font-display text-sm uppercase text-[#C8A24A] mb-1">
              ✨ Genesis Successful: {createdResult.name}
            </h4>
            <p className="font-body text-xs text-sand/80 line-clamp-3 mb-3">{createdResult.lore}</p>
            {createdResult.heroImageUrl && (
              <img src={createdResult.heroImageUrl} alt={createdResult.name} className="w-full h-36 rounded-xl object-cover" />
            )}
          </div>
        )}
      </div>

      {/* Existing Realms List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base uppercase tracking-wider text-stone-white">
            Chartered Realities ({worlds.length})
          </h3>
          <span className="font-mono text-[11px] text-sand/40">ORDERED BY ACCLAIM</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-sand/50 font-mono">
            Consulting celestial registries...
          </div>
        ) : (
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {worlds.map((w) => (
              <div
                key={w.id}
                className="p-5 rounded-2xl border border-stone-grey/20 bg-stone-grey/5 hover:border-[#C8A24A]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-display text-sm uppercase tracking-wider text-stone-white">{w.name}</span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-[#C8A24A]/30 text-[#C8A24A] bg-[#C8A24A]/10">
                      {w.genre}
                    </span>
                  </div>
                  <p className="font-body text-xs text-sand/75 line-clamp-2 mb-3">{w.premise}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-grey/15 text-[11px] font-mono text-sand/50">
                  <span>By {w.creator?.name || 'Architect'}</span>
                  <span className="text-[#C8A24A]">{w.likes} Likes · {w.views} Views</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}