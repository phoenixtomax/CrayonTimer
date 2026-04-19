import { useState, useEffect } from 'react'
import { loadSettings, saveSettings } from '../utils/storage'
import './DragHint.css'

interface Props {
  onDismiss: () => void
}

export function DragHint({ onDismiss }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const settings = loadSettings()
    if (settings.firstLaunchSeen) {
      onDismiss()
      return
    }
    setVisible(true)
    const timer = setTimeout(() => {
      dismiss()
    }, 3000)
    return () => clearTimeout(timer)
  }, [])

  const dismiss = () => {
    setVisible(false)
    const settings = loadSettings()
    saveSettings({ ...settings, firstLaunchSeen: true })
    setTimeout(onDismiss, 300)
  }

  if (!visible) return null

  return (
    <div className="drag-hint-overlay" onPointerDown={dismiss}>
      <div className="drag-hint-content">
        <svg className="drag-hint-finger" viewBox="0 0 100 100" width="80" height="80">
          {/* Simplified finger icon sweeping clockwise */}
          <circle cx="50" cy="50" r="40" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeDasharray="6 4" />
          <path
            className="drag-hint-arc"
            d="M50,10 A40,40 0 0,1 90,50"
            fill="none"
            stroke="var(--color-button-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="90" cy="50" r="8" fill="var(--color-button-primary)" opacity="0.8" />
        </svg>
        <p className="drag-hint-text">滑动表盘设置时间</p>
      </div>
    </div>
  )
}
