export default function ScrollIndicator() {
  return (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
      <div className="relative w-[1px] h-10 bg-stone-grey/50">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald"
          style={{ animation: 'scrollPulse 2s ease-in-out infinite' }}
        />
      </div>
      <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-sand">
        SCROLL TO DESCEND
      </span>
    </div>
  )
}
