import { useState, useEffect } from 'react'
import './SplashScreen.css'

const FRAMES = [
  '/assets/kitten_idle_1.png',
  '/assets/kitten_idle_2.png',
  '/assets/kitten_idle_3.png',
]

interface Props {
  onDone: () => void
}

export function SplashScreen({ onDone }: Props) {
  const [frameIndex, setFrameIndex] = useState(0)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    // Preload frames
    FRAMES.forEach(src => {
      const img = new Image()
      img.src = src
    })

    const timers: ReturnType<typeof setTimeout>[] = []
    // Frame 2 at 500ms
    timers.push(setTimeout(() => setFrameIndex(1), 500))
    // Frame 3 at 1000ms
    timers.push(setTimeout(() => setFrameIndex(2), 1000))
    // Start fade at 1500ms
    timers.push(setTimeout(() => setFading(true), 1500))
    // Done at 1800ms
    timers.push(setTimeout(() => onDone(), 1800))

    return () => timers.forEach(clearTimeout)
  }, [onDone])

  const src = FRAMES[frameIndex]

  return (
    <div className={`splash-screen ${fading ? 'splash-fading' : ''}`}>
      <div className="splash-content">
        <img
          className="splash-kitten"
          src={src}
          alt="Kitten waking up"
          draggable={false}
        />
        <h1 className="splash-title">CrayonTimer</h1>
        <p className="splash-subtitle">蜡笔计时器</p>
      </div>
    </div>
  )
}
