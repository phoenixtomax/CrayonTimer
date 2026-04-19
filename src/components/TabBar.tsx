import './TabBar.css'

export type Tab = 'timer' | 'settings'

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
}

export function TabBar({ active, onChange }: Props) {
  return (
    <nav className="tab-bar">
      <button
        className={`tab-item ${active === 'timer' ? 'tab-active' : ''}`}
        onClick={() => onChange('timer')}
        aria-label="Timer"
      >
        <TimerIcon />
        <span>计时</span>
      </button>
      <button
        className={`tab-item ${active === 'settings' ? 'tab-active' : ''}`}
        onClick={() => onChange('settings')}
        aria-label="Settings"
      >
        <SettingsIcon />
        <span>设置</span>
      </button>
    </nav>
  )
}

function TimerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="13" r="9" />
      <path d="M12 9v4l2.5 2.5" />
      <path d="M10 2h4" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
    </svg>
  )
}
