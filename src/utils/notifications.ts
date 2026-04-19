import { LocalNotifications } from '@capacitor/local-notifications'

let isNative = false

try {
  isNative = 'Capacitor' in window
} catch {
  // Not in a Capacitor context
}

export async function scheduleTimerNotification(durationSeconds: number): Promise<void> {
  if (!isNative) return

  try {
    const perm = await LocalNotifications.requestPermissions()
    if (perm.display !== 'granted') return

    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1,
          title: '计时完成！',
          body: '蜡笔计时器已结束，小猫在庆祝！🎉',
          schedule: { at: new Date(Date.now() + durationSeconds * 1000) },
          sound: undefined,
          smallIcon: 'ic_stat_icon',
        },
      ],
    })
  } catch {
    // Notification permission denied or plugin unavailable
  }
}

export async function cancelTimerNotification(): Promise<void> {
  if (!isNative) return

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1 }] })
  } catch {
    // Plugin unavailable
  }
}
