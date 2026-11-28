let ctx: AudioContext | null = null

function audio() {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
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

export type Sound = 'tap' | 'place' | 'error' | 'combo' | 'win' | 'hint'

export function playSound(kind: Sound) {
  switch (kind) {
    case 'tap':
      tone(660, 0.05, 'sine', 0.04)
      break
    case 'place':
      tone(880, 0.08, 'triangle', 0.06)
      break
    case 'error':
      tone(220, 0.18, 'sawtooth', 0.05)
      tone(180, 0.2, 'sawtooth', 0.04, 0.08)
      break
    case 'combo':
      ;[660, 880, 1100].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, i * 0.07))
      break
    case 'hint':
      tone(740, 0.1, 'sine', 0.06)
      tone(988, 0.14, 'sine', 0.05, 0.08)
      break
    case 'win':
      ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, i * 0.1))
      break
  }
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {}
  }
}
