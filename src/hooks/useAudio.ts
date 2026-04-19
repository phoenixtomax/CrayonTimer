import { useRef, useCallback, useEffect } from 'react'
import { loadSettings } from '../utils/storage'

type SoundId = 'pencil' | 'crayon' | 'chalk' | 'charcoal'

const SOUND_URLS: Record<SoundId, string> = {
  pencil: '/sounds/scratch_pencil.wav',
  crayon: '/sounds/scratch_crayon.wav',
  chalk: '/sounds/scratch_chalk.wav',
  charcoal: '/sounds/scratch_charcoal.wav',
}

export function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null)
  const buffersRef = useRef<Map<SoundId, AudioBuffer>>(new Map())
  const initializedRef = useRef(false)

  const init = useCallback(async () => {
    if (initializedRef.current) return
    initializedRef.current = true

    const ctx = new AudioContext()
    ctxRef.current = ctx

    // Pre-buffer all sounds
    const entries = Object.entries(SOUND_URLS) as [SoundId, string][]
    await Promise.all(
      entries.map(async ([id, url]) => {
        try {
          const res = await fetch(url)
          const buf = await res.arrayBuffer()
          const decoded = await ctx.decodeAudioData(buf)
          buffersRef.current.set(id, decoded)
        } catch {
          // Sound load failure is non-fatal
        }
      })
    )
  }, [])

  const play = useCallback((id?: SoundId) => {
    const settings = loadSettings()
    if (!settings.soundEnabled) return

    const soundId = id ?? settings.crayonSound
    const ctx = ctxRef.current
    const buffer = buffersRef.current.get(soundId)
    if (!ctx || !buffer) return

    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start()
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      ctxRef.current?.close()
    }
  }, [])

  return { init, play }
}
