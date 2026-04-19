import { useRef, useCallback, useEffect, type PointerEvent as ReactPointerEvent } from 'react'
import type { TimerPhase } from '../hooks/useTimer'
import './ClockFace.css'

// Rainbow color cycle for 12 hour markers
const MARKER_COLORS = [
  '#E85D4A', // 12 - Red
  '#E8A94D', // 1  - Amber
  '#6DAF7B', // 2  - Green
  '#5B9BD5', // 3  - Blue
  '#9B7EBF', // 4  - Purple
  '#E85D4A', // 5  - Red
  '#E8A94D', // 6  - Amber
  '#6DAF7B', // 7  - Green
  '#5B9BD5', // 8  - Blue
  '#9B7EBF', // 9  - Purple
  '#E85D4A', // 10 - Red
  '#E8A94D', // 11 - Amber
]

interface Props {
  minutes: number
  progress: number
  phase: TimerPhase
  totalMinutes: number
  onDragMinutes: (m: number) => void
  isUrgent: boolean
}

export function ClockFace({ minutes, progress, phase, totalMinutes, onDragMinutes, isUrgent }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  const angleToMinutes = useCallback((clientX: number, clientY: number): number => {
    const el = containerRef.current
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    let angle = Math.atan2(dx, -dy) * (180 / Math.PI)
    if (angle < 0) angle += 360
    const m = Math.round(angle / 6)
    return Math.max(0, Math.min(60, m))
  }, [])

  const canDrag = phase === 'idle' || phase === 'setting'

  const handlePointerDown = useCallback((e: ReactPointerEvent) => {
    if (!canDrag) return
    isDragging.current = true
    ;(e.target as Element).setPointerCapture(e.pointerId)
    const m = angleToMinutes(e.clientX, e.clientY)
    onDragMinutes(m)
  }, [canDrag, angleToMinutes, onDragMinutes])

  const handlePointerMove = useCallback((e: ReactPointerEvent) => {
    if (!isDragging.current) return
    const m = angleToMinutes(e.clientX, e.clientY)
    onDragMinutes(m)
  }, [angleToMinutes, onDragMinutes])

  const handlePointerUp = useCallback(() => {
    isDragging.current = false
  }, [])

  useEffect(() => {
    return () => { isDragging.current = false }
  }, [])

  // Determine which wedge frame to show
  const wedgeMinutes = phase === 'idle' ? 0 : (phase === 'setting' ? minutes : Math.ceil(totalMinutes * progress))
  const clampedWedge = Math.max(0, Math.min(60, wedgeMinutes))
  const wedgePrefix = isUrgent ? 'wedge_urgent' : 'wedge_normal'
  const wedgeSrc = clampedWedge > 0
    ? `/assets/${wedgePrefix}_${String(clampedWedge).padStart(2, '0')}.png`
    : null

  return (
    <div
      ref={containerRef}
      className="clock-container"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="slider"
      aria-label="Timer dial"
      aria-valuemin={0}
      aria-valuemax={60}
      aria-valuenow={minutes}
      aria-valuetext={`${minutes} minutes`}
    >
      {/* Layer 0: Paper background + crayon border */}
      <svg className="clock-bg-svg" viewBox="0 0 300 300">
        <circle cx="150" cy="150" r="140" fill="var(--color-paper)" />
        <circle
          cx="150" cy="150" r="138"
          fill="none"
          stroke="var(--color-text)"
          strokeWidth="3"
          strokeDasharray="6 3 9 4 7 3"
          opacity="0.6"
        />
      </svg>

      {/* Layer 1: Pre-rendered wedge PNG (same 300x300 coordinate space) */}
      {wedgeSrc && (
        <img
          className="clock-wedge-img"
          src={wedgeSrc}
          alt=""
          draggable={false}
        />
      )}

      {/* Layer 2: Tick marks + hour numbers (transparent background) */}
      <svg className="clock-overlay-svg" viewBox="0 0 300 300">
        {/* Minute tick marks */}
        {Array.from({ length: 60 }, (_, i) => {
          const angle = (i * 6 - 90) * (Math.PI / 180)
          const isHour = i % 5 === 0
          const r1 = isHour ? 112 : 121
          const r2 = 132
          const hourIndex = Math.floor(i / 5)
          const color = MARKER_COLORS[hourIndex] ?? MARKER_COLORS[0]!
          return (
            <line
              key={i}
              x1={150 + r1 * Math.cos(angle)}
              y1={150 + r1 * Math.sin(angle)}
              x2={150 + r2 * Math.cos(angle)}
              y2={150 + r2 * Math.sin(angle)}
              stroke={color}
              strokeWidth={isHour ? 3 : 1.5}
              strokeLinecap="round"
              opacity={isHour ? 1 : 0.5}
            />
          )
        })}

        {/* Hour numbers */}
        {Array.from({ length: 12 }, (_, i) => {
          const hour = i === 0 ? 12 : i
          const angle = (i * 30 - 90) * (Math.PI / 180)
          const r = 98
          const color = MARKER_COLORS[i]!
          return (
            <text
              key={hour}
              x={150 + r * Math.cos(angle)}
              y={150 + r * Math.sin(angle)}
              textAnchor="middle"
              dominantBaseline="central"
              fill={color}
              fontSize="16"
              fontFamily="var(--font-crayon)"
              fontWeight="700"
            >
              {hour}
            </text>
          )
        })}
      </svg>
    </div>
  )
}
