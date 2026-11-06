import { Link, useLocation } from 'react-router'
import { Compass, ArrowLeft } from 'lucide-react'
import NavigationHeader from '../components/NavigationHeader'

export default function NotFound() {
  const location = useLocation()

  return (
    <>
      <NavigationHeader />
      <main className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-center px-6 pt-24 pb-16">
        <div className="w-16 h-16 rounded-full border border-[#C8A24A]/40 bg-[#C8A24A]/10 flex items-center justify-center text-[#C8A24A] mb-6">
          <Compass size={28} />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#C8A24A] mb-3">
          [ 404 ] — UNCHARTED PASSAGE
        </span>
        <h1 className="font-display text-3xl sm:text-4xl text-[#E2D9C8] tracking-wide mb-4">
          This Page Is Not in the Archive
        </h1>
        <p className="font-body text-sm text-[#9C9384] max-w-md leading-relaxed mb-2">
          No chronicle is recorded at this address.
        </p>
        <code className="font-mono text-xs text-[#9C9384]/80 mb-8 break-all">{location.pathname}</code>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/15 text-[#E2D9C8] font-mono text-xs uppercase tracking-widest hover:border-[#C8A24A]/50 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Return Home</span>
          </Link>
          <Link
            to="/library"
            className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-[#d8b45c] transition-colors"
          >
            Open the Library
          </Link>
        </div>
      </main>
    </>
  )
}
