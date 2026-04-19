import { ClockFace } from './ClockFace'
import { CountdownDisplay } from './CountdownDisplay'
import { Mascot } from './Mascot'
import { ButtonRow } from './ButtonRow'
import type { TimerHook } from '../hooks/useTimer'
import './TimerScreen.css'

interface Props {
  timer: TimerHook
  onDragMinutes?: (m: number) => void
}

export function TimerScreen({ timer, onDragMinutes }: Props) {
  const {
    phase, totalSeconds, remaining, progress,
    setMinutes, start, pause, resume, reset, tallyCount
  } = timer

  const displayMinutes = Math.ceil(remaining / 60)
  const totalMinutes = Math.ceil(totalSeconds / 60)
  const isUrgent = phase === 'running' && progress < 0.25

  return (
    <div className="timer-screen">
      <ClockFace
        minutes={phase === 'setting' ? totalMinutes : displayMinutes}
        progress={progress}
        phase={phase}
        totalMinutes={totalMinutes}
        onDragMinutes={onDragMinutes ?? setMinutes}
        isUrgent={isUrgent}
      />

      <CountdownDisplay
        remaining={remaining}
        phase={phase}
        tallyCount={tallyCount}
      />

      <Mascot
        phase={phase}
        progress={progress}
      />

      <ButtonRow
        phase={phase}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onReset={reset}
      />
    </div>
  )
}
