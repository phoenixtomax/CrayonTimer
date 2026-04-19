import { useState, useEffect } from 'react'
import { loadSettings, saveSettings, type AppSettings } from '../utils/storage'
import { Mascot } from './Mascot'
import './SettingsScreen.css'

const SOUND_OPTIONS = [
  { id: 'pencil' as const, label: '铅笔' },
  { id: 'crayon' as const, label: '蜡笔' },
  { id: 'chalk' as const, label: '粉笔' },
  { id: 'charcoal' as const, label: '炭笔' },
]

export function SettingsScreen() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings)

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const update = (partial: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...partial }))
  }

  return (
    <div className="settings-screen">
      <div className="settings-mascot">
        <Mascot phase="idle" progress={1} variant="settings" />
      </div>

      <div className="settings-list">
        <div className="settings-row">
          <span className="settings-label">声音</span>
          <button
            className={`toggle ${settings.soundEnabled ? 'toggle-on' : ''}`}
            onClick={() => update({ soundEnabled: !settings.soundEnabled })}
            role="switch"
            aria-checked={settings.soundEnabled}
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        <div className="settings-row">
          <span className="settings-label">震动</span>
          <button
            className={`toggle ${settings.hapticEnabled ? 'toggle-on' : ''}`}
            onClick={() => update({ hapticEnabled: !settings.hapticEnabled })}
            role="switch"
            aria-checked={settings.hapticEnabled}
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        <div className="settings-section">
          <span className="settings-label">画笔音效</span>
          <div className="sound-options">
            {SOUND_OPTIONS.map(opt => (
              <button
                key={opt.id}
                className={`sound-pill ${settings.crayonSound === opt.id ? 'sound-pill-active' : ''}`}
                onClick={() => update({ crayonSound: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-about">
          <p className="about-title">关于</p>
          <p className="about-text">CrayonTimer v1.0.0</p>
          <p className="about-text">蜡笔计时器 — 专注每一刻</p>
        </div>
      </div>
    </div>
  )
}
