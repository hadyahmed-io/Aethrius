import { useEffect, useState } from 'react'
import { Clock, AlertTriangle, Sparkles } from 'lucide-react'

export interface CosmicTimeState {
  timeOfDay: 'MORNING' | 'ZENITH' | 'TWILIGHT' | 'NIGHT'
  anomaly: 'NONE' | 'ECLIPSE' | 'METEOR_SHOWER' | 'CONSTELLATION_SHIFT'
  coordinates: string
}

export default function CosmicTime() {
  const [timeState, setTimeState] = useState<CosmicTimeState>({
    timeOfDay: 'ZENITH',
    anomaly: 'NONE',
    coordinates: '00.00°N / 00.00°E'
  })

  useEffect(() => {
    const updateTime = () => {
      const d = new Date()
      const hours = d.getHours()
      const mins = d.getMinutes()
      const secs = d.getSeconds()

      // Calculate time of day
      let timeOfDay: CosmicTimeState['timeOfDay'] = 'ZENITH'
      if (hours >= 5 && hours < 12) {
        timeOfDay = 'MORNING'
      } else if (hours >= 12 && hours < 18) {
        timeOfDay = 'ZENITH'
      } else if (hours >= 18 && hours < 21) {
        timeOfDay = 'TWILIGHT'
      } else {
        timeOfDay = 'NIGHT'
      }

      // Calculate anomalies
      let anomaly: CosmicTimeState['anomaly'] = 'NONE'
      if (mins % 15 === 0) {
        anomaly = 'CONSTELLATION_SHIFT'
      } else if (mins % 10 === 0) {
        anomaly = 'ECLIPSE'
      } else if (mins % 7 === 0) {
        anomaly = 'METEOR_SHOWER'
      }

      // Live shifting coordinates (observatory focus coordinates)
      const lat = (mins * 1.5 + secs * 0.025).toFixed(2)
      const lon = (secs * 5.9 + d.getMilliseconds() * 0.005).toFixed(2)
      const coordinates = `DEC ${lat}° / RA ${lon}h`

      setTimeState({ timeOfDay, anomaly, coordinates })
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  const runeIcons = {
    MORNING: 'ᚠ',
    ZENITH: 'ᛇ',
    TWILIGHT: 'ᚦ',
    NIGHT: 'ᛈ'
  }

  const anomalyLabels = {
    NONE: '',
    ECLIPSE: '🌌 ARCHIVE ECLIPSE',
    METEOR_SHOWER: '☄️ STARFALL SHOWER',
    CONSTELLATION_SHIFT: '✨ CONSTELLATION SHIFT'
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#D5B26C]/20 bg-[#07090F]/90 backdrop-blur-md whitespace-nowrap">
      <span className="font-mono text-[12px] text-[#D5B26C]">{runeIcons[timeState.timeOfDay]}</span>
      <span className="font-mono text-[10px] text-sand/80 uppercase tracking-widest font-semibold">
        {timeState.timeOfDay}
      </span>
      {timeState.anomaly !== 'NONE' && (
        <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-[#D5B26C]/15 text-[#D5B26C] border border-[#D5B26C]/30 font-medium">
          {timeState.anomaly.replace('_', ' ')}
        </span>
      )}
    </div>
  )
}