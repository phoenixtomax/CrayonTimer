import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { loadSettings } from './storage'

let isNative = false

try {
  // Capacitor sets this on native platforms
  isNative = 'Capacitor' in window
} catch {
  // Not in a Capacitor context
}

export async function lightTap(): Promise<void> {
  const settings = loadSettings()
  if (!settings.hapticEnabled) return

  if (isNative) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light })
    } catch {
      // Plugin not available
    }
  } else if (navigator.vibrate) {
    navigator.vibrate(10)
  }
}
