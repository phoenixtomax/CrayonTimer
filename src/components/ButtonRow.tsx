import { useRef, useCallback } from 'react'
import type { TimerPhase } from '../hooks/useTimer'
import './ButtonRow.css'

interface Props {
  phase: TimerPhase
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
}

export function ButtonRow({ phase, onStart, onPause, onResume, onReset }: Props) {
  const lastTapRef = useRef(0)

  const debounced = useCallback((fn: () => void) => {
    return () => {
      const now = Date.now()
      if (now - lastTapRef.current < 300) return
      lastTapRef.current = now
      fn()
    }
  }, [])

  if (phase === 'complete') {
    return (
      <div className="button-row">
        <button className="btn btn-primary" onClick={debounced(onReset)}>
          新计时
        </button>
      </div>
    )
  }

  if (phase === 'running') {
    return (
      <div className="button-row">
        <button className="btn btn-secondary" onClick={debounced(onReset)}>
          重置
        </button>
        <button className="btn btn-pause" onClick={debounced(onPause)}>
          暂停
        </button>
      </div>
    )
  }

  if (phase === 'paused') {
    return (
      <div className="button-row">
        <button className="btn btn-secondary" onClick={debounced(onReset)}>
          重置
        </button>
        <button className="btn btn-primary" onClick={debounced(onResume)}>
          继续
        </button>
      </div>
    )
  }

  // idle or setting
  const canStart = phase === 'setting'
  return (
    <div className="button-row">
      <button className="btn btn-secondary" onClick={debounced(onReset)} disabled={phase === 'idle'}>
        清除
      </button>
      <button className="btn btn-primary" onClick={debounced(onStart)} disabled={!canStart}>
        开始
      </button>
    </div>
  )
}
