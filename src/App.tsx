import { useState, useCallback, useRef } from 'react'
import { useTimer } from './hooks/useTimer'
import { useAudio } from './hooks/useAudio'
import { SplashScreen } from './components/SplashScreen'
import { DragHint } from './components/DragHint'
import { TimerScreen } from './components/TimerScreen'
import { SettingsScreen } from './components/SettingsScreen'
import { TabBar, type Tab } from './components/TabBar'
import { lightTap } from './utils/haptics'
import './App.css'

export function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [showHint, setShowHint] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('timer')
  const timer = useTimer()
  const audio = useAudio()
  const lastDragMinuteRef = useRef(0)

  const handleSplashDone = useCallback(() => {
    setShowSplash(false)
    setShowHint(true)
    // Initialize AudioContext on splash dismiss (first user gesture context)
    audio.init()
  }, [audio])

  const handleHintDone = useCallback(() => {
    setShowHint(false)
  }, [])

  const handleDragMinutes = useCallback((m: number) => {
    if (m !== lastDragMinuteRef.current) {
      lastDragMinuteRef.current = m
      audio.play()
      lightTap()
    }
    timer.setMinutes(m)
  }, [audio, timer])

  return (
    <div className="app">
      {showSplash && <SplashScreen onDone={handleSplashDone} />}
      {showHint && <DragHint onDismiss={handleHintDone} />}

      <div className="app-safe-top" />

      <div className="app-content">
        {activeTab === 'timer' ? (
          <TimerScreen timer={timer} onDragMinutes={handleDragMinutes} />
        ) : (
          <SettingsScreen />
        )}
      </div>

      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  )
}
