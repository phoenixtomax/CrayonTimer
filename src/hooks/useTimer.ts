import { useState, useRef, useCallback, useEffect } from 'react'
import { saveTimerState, clearTimerState, loadTimerState, incrementTally } from '../utils/storage'
import { scheduleTimerNotification, cancelTimerNotification } from '../utils/notifications'

export type TimerPhase = 'idle' | 'setting' | 'running' | 'paused' | 'complete'

export interface TimerHook {
  phase: TimerPhase
  /** Total set duration in seconds */
  totalSeconds: number
  /** Remaining seconds */
  remaining: number
  /** 0-1 progress ratio (1 = just started, 0 = done) */
  progress: number
  /** Set duration in minutes via drag */
  setMinutes: (m: number) => void
  start: () => void
  pause: () => void
  resume: () => void
  reset: () => void
  /** Today's completed count */
  tallyCount: number
}

export function useTimer(): TimerHook {
  const [phase, setPhase] = useState<TimerPhase>('idle')
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [remaining, setRemaining] = useState(0)
  const [tallyCount, setTallyCount] = useState(0)

  const startedAtRef = useRef<number | null>(null)
  const pausedRemainingRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)

  const tick = useCallback(() => {
    if (!startedAtRef.current) return
    const elapsed = (Date.now() - startedAtRef.current) / 1000
    const rem = Math.max(0, totalSeconds - elapsed)
    setRemaining(rem)

    if (rem <= 0) {
      setPhase('complete')
      startedAtRef.current = null
      clearTimerState()
      const tally = incrementTally()
      setTallyCount(tally.count)
      return
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [totalSeconds])

  const startTicking = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }, [tick])

  // Restore state on mount
  useEffect(() => {
    const saved = loadTimerState()
    if (!saved) return

    if (saved.isRunning && saved.startedAt) {
      const elapsed = (Date.now() - saved.startedAt) / 1000
      const rem = saved.duration - elapsed
      if (rem <= 0) {
        // Timer expired while app was closed
        setPhase('complete')
        setTotalSeconds(saved.duration)
        setRemaining(0)
        clearTimerState()
        const tally = incrementTally()
        setTallyCount(tally.count)
      } else {
        setTotalSeconds(saved.duration)
        setRemaining(rem)
        startedAtRef.current = saved.startedAt
        setPhase('running')
      }
    } else if (saved.isPaused && saved.pausedRemaining !== null) {
      setTotalSeconds(saved.duration)
      setRemaining(saved.pausedRemaining)
      pausedRemainingRef.current = saved.pausedRemaining
      setPhase('paused')
    }
  }, [])

  // Start tick loop when running
  useEffect(() => {
    if (phase === 'running') {
      startTicking()
    }
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase, startTicking])

  // Persist state changes
  useEffect(() => {
    if (phase === 'running' && startedAtRef.current) {
      saveTimerState({
        startedAt: startedAtRef.current,
        duration: totalSeconds,
        pausedRemaining: null,
        isRunning: true,
        isPaused: false,
      })
    } else if (phase === 'paused') {
      saveTimerState({
        startedAt: null,
        duration: totalSeconds,
        pausedRemaining: remaining,
        isRunning: false,
        isPaused: true,
      })
    }
  }, [phase, totalSeconds, remaining])

  // Foreground resume sync
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && phase === 'running' && startedAtRef.current) {
        tick()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [phase, tick])

  const setMinutes = useCallback((m: number) => {
    const clamped = Math.max(0, Math.min(60, m))
    if (clamped === 0) {
      setPhase('idle')
      setTotalSeconds(0)
      setRemaining(0)
    } else {
      setPhase('setting')
      const secs = clamped * 60
      setTotalSeconds(secs)
      setRemaining(secs)
    }
  }, [])

  const start = useCallback(() => {
    if (totalSeconds <= 0) return
    startedAtRef.current = Date.now()
    pausedRemainingRef.current = null
    setPhase('running')
    scheduleTimerNotification(totalSeconds)
  }, [totalSeconds])

  const pause = useCallback(() => {
    if (phase !== 'running') return
    cancelAnimationFrame(rafRef.current)
    pausedRemainingRef.current = remaining
    startedAtRef.current = null
    setPhase('paused')
    cancelTimerNotification()
  }, [phase, remaining])

  const resume = useCallback(() => {
    if (phase !== 'paused' || !pausedRemainingRef.current) return
    startedAtRef.current = Date.now() - (totalSeconds - pausedRemainingRef.current) * 1000
    const rem = pausedRemainingRef.current
    pausedRemainingRef.current = null
    setPhase('running')
    scheduleTimerNotification(rem)
  }, [phase, totalSeconds])

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    startedAtRef.current = null
    pausedRemainingRef.current = null
    setPhase('idle')
    setTotalSeconds(0)
    setRemaining(0)
    clearTimerState()
    cancelTimerNotification()
  }, [])

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0

  return { phase, totalSeconds, remaining, progress, setMinutes, start, pause, resume, reset, tallyCount }
}
