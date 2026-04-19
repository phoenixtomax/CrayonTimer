import type { TimerPhase } from '../hooks/useTimer'
import './CountdownDisplay.css'

interface Props {
  remaining: number // seconds
  phase: TimerPhase
  tallyCount: number
}

export function CountdownDisplay({ remaining, phase, tallyCount }: Props) {
  const mins = Math.floor(remaining / 60)
  const secs = Math.floor(remaining % 60)
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`

  if (phase === 'complete') {
    return (
      <div className="countdown-zone">
        <div className="countdown-complete">
          <span className="checkmark">✓</span>
          <span className="complete-text">完成!</span>
        </div>
        {tallyCount > 0 && (
          <div className="tally-display">
            今天: {renderTally(tallyCount)}
          </div>
        )}
      </div>
    )
  }

  const isRunning = phase === 'running'

  return (
    <div className="countdown-zone">
      <div className={`countdown-text ${isRunning ? 'countdown-running' : ''}`}>
        {display}
      </div>
    </div>
  )
}

function renderTally(count: number): string {
  // Tally marks: IIII for groups of 4, with a strike for 5
  let result = ''
  const fives = Math.floor(count / 5)
  const remainder = count % 5
  for (let i = 0; i < fives; i++) {
    result += '卌 '
  }
  result += 'I'.repeat(remainder)
  return result.trim()
}
