import { useState, useEffect, useRef } from 'react'
import type { TimerPhase } from '../hooks/useTimer'
import './Mascot.css'

type MascotState = 'idle' | 'setting' | 'run75' | 'run50' | 'run25' | 'run0' | 'paused' | 'complete'

// Frame sources
const IDLE_FRAMES = Array.from({ length: 10 }, (_, i) => `/assets/kitten_idle_${i + 1}.png`)
const RUN_FRAMES = Array.from({ length: 10 }, (_, i) => `/assets/kitten_running_${i + 1}.png`)
const VICTORY_FRAMES = Array.from({ length: 10 }, (_, i) => `/assets/kitten_victory_${i + 1}.png`)
const NAPPING_FRAMES = Array.from({ length: 10 }, (_, i) => `/assets/kitten_napping_${i + 1}.png`)

// FPS per running phase
const PHASE_FPS: Record<string, number> = {
  run75: 2,
  run50: 2.5,
  run25: 3,
  run0: 4,
}

function getMascotState(phase: TimerPhase, progress: number): MascotState {
  switch (phase) {
    case 'idle': return 'idle'
    case 'setting': return 'setting'
    case 'complete': return 'complete'
    case 'paused': return 'paused'
    case 'running':
      if (progress > 0.75) return 'run75'
      if (progress > 0.50) return 'run50'
      if (progress > 0.25) return 'run25'
      return 'run0'
    default: return 'idle'
  }
}

function getFrames(state: MascotState): string[] {
  switch (state) {
    case 'idle':
    case 'setting':
      return IDLE_FRAMES
    case 'run75':
    case 'run50':
    case 'run25':
    case 'run0':
    case 'paused':
      return RUN_FRAMES
    case 'complete':
      return VICTORY_FRAMES
  }
}

function getFps(state: MascotState): number {
  if (state === 'idle') return 1.5
  if (state === 'setting') return 2
  if (state === 'complete') return 2
  if (state === 'paused') return 0 // frozen
  return PHASE_FPS[state] ?? 2
}

interface Props {
  phase: TimerPhase
  progress: number
  variant?: 'timer' | 'settings'
}

export function Mascot({ phase, progress, variant = 'timer' }: Props) {
  const [frameIndex, setFrameIndex] = useState(0)
  const mascotState = variant === 'settings' ? 'idle' as MascotState : getMascotState(phase, progress)
  const frames = variant === 'settings' ? NAPPING_FRAMES : getFrames(mascotState)
  const fps = variant === 'settings' ? 1 : getFps(mascotState)
  const frozenFrameRef = useRef(0)

  useEffect(() => {
    if (mascotState === 'paused') {
      // Freeze on current frame
      setFrameIndex(frozenFrameRef.current)
      return
    }
    if (fps <= 0) return

    const interval = 1000 / fps
    const timer = setInterval(() => {
      setFrameIndex(prev => {
        const next = (prev + 1) % frames.length
        frozenFrameRef.current = next
        return next
      })
    }, interval)
    return () => clearInterval(timer)
  }, [mascotState, fps, frames.length])

  const src = frames[frameIndex % frames.length]

  return (
    <div className="mascot-zone">
      <img
        className="mascot-img"
        src={src}
        alt="Kitten mascot"
        draggable={false}
      />
    </div>
  )
}
