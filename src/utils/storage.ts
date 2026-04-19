// Storage abstraction — uses localStorage now, swap to Capacitor Preferences later

export interface TimerState {
  startedAt: number | null    // Date.now() when timer started
  duration: number            // total duration in seconds
  pausedRemaining: number | null // seconds remaining when paused
  isRunning: boolean
  isPaused: boolean
}

export interface AppSettings {
  soundEnabled: boolean
  hapticEnabled: boolean
  crayonSound: 'pencil' | 'crayon' | 'chalk' | 'charcoal'
  firstLaunchSeen: boolean
}

export interface TallyData {
  date: string   // YYYY-MM-DD
  count: number
}

const KEYS = {
  timer: 'crayontimer_state',
  settings: 'crayontimer_settings',
  tally: 'crayontimer_tally',
} as const

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticEnabled: true,
  crayonSound: 'crayon',
  firstLaunchSeen: false,
}

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // QuotaExceededError — degrade gracefully
  }
}

export function loadTimerState(): TimerState | null {
  return safeGet<TimerState | null>(KEYS.timer, null)
}

export function saveTimerState(state: TimerState): void {
  safeSet(KEYS.timer, state)
}

export function clearTimerState(): void {
  localStorage.removeItem(KEYS.timer)
}

export function loadSettings(): AppSettings {
  return safeGet(KEYS.settings, DEFAULT_SETTINGS)
}

export function saveSettings(settings: AppSettings): void {
  safeSet(KEYS.settings, settings)
}

export function getTodayTally(): TallyData {
  const today = new Date().toISOString().slice(0, 10)
  const data = safeGet<TallyData>(KEYS.tally, { date: today, count: 0 })
  if (data.date !== today) {
    return { date: today, count: 0 }
  }
  return data
}

export function incrementTally(): TallyData {
  const tally = getTodayTally()
  tally.count++
  safeSet(KEYS.tally, tally)
  return tally
}
