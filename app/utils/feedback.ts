let ctx: AudioContext | null = null
const buffers = new Map<string, AudioBuffer>()
const loading = new Map<string, Promise<AudioBuffer | null>>()

export type Sound = 'tap' | 'place' | 'note' | 'erase' | 'error' | 'combo' | 'win' | 'hint'

const SOUNDS: Sound[] = ['tap', 'place', 'note', 'erase', 'error', 'combo', 'win', 'hint']
const VOLUME: Record<Sound, number> = { tap: 0.5, place: 0.6, note: 0.45, erase: 0.4, error: 0.6, combo: 0.6, hint: 0.55, win: 0.7 }

function audio() {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function load(name: Sound) {
  if (buffers.has(name)) return Promise.resolve(buffers.get(name)!)
  if (loading.has(name)) return loading.get(name)!
  const a = audio()
  if (!a) return Promise.resolve(null)
  const p = fetch(`/sounds/${name}.wav`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('fetch'))))
    .then((data) => new Promise<AudioBuffer>((resolve, reject) => a.decodeAudioData(data, resolve, reject)))
    .then((b) => {
      buffers.set(name, b)
      return b
    })
    .catch(() => {
      loading.delete(name)
      return null
    })
  loading.set(name, p)
  return p
}

export function preloadSounds() {
  if (!audio()) return
  for (const s of SOUNDS) load(s)
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.08, delay = 0) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + delay
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(g).connect(a.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

function fallback(kind: Sound) {
  if (kind === 'error') return tone(200, 0.2, 'triangle', 0.08)
  if (kind === 'combo' || kind === 'win') return [660, 880, 1100].forEach((f, i) => tone(f, 0.15, 'triangle', 0.06, i * 0.07))
  if (kind === 'hint') return tone(988, 0.15, 'sine', 0.06)
  tone(kind === 'place' ? 880 : 660, 0.06, 'sine', 0.04)
}

export function playSound(kind: Sound) {
  const a = audio()
  if (!a) return
  const b = buffers.get(kind)
  if (!b) {
    fallback(kind)
    preloadSounds()
    return
  }
  const src = a.createBufferSource()
  const g = a.createGain()
  g.gain.value = VOLUME[kind]
  src.buffer = b
  src.playbackRate.value = kind === 'place' || kind === 'tap' ? 0.97 + Math.random() * 0.06 : 1
  src.connect(g).connect(a.destination)
  src.start()
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {}
  }
}
