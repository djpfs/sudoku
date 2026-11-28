import { generate, type Level, type Puzzle } from './sudoku'

let worker: Worker | null = null
let failed = false
let nextId = 1
const pending = new Map<number, { level: Level; seed: number; done: (p: Puzzle) => void }>()

function getWorker() {
  if (failed || typeof Worker === 'undefined') return null
  if (worker) return worker
  try {
    worker = new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<{ id: number; result: Puzzle }>) => {
      const job = pending.get(e.data.id)
      pending.delete(e.data.id)
      job?.done(e.data.result)
    }
    worker.onerror = () => {
      failed = true
      worker = null
      for (const [id, job] of pending) {
        pending.delete(id)
        job.done(generate(job.level, job.seed))
      }
    }
    return worker
  } catch {
    failed = true
    return null
  }
}

export function generateAsync(level: Level, seed: number): Promise<Puzzle> {
  const w = getWorker()
  if (!w) return new Promise((r) => setTimeout(() => r(generate(level, seed)), 30))
  return new Promise((resolve) => {
    const id = nextId++
    const timer = setTimeout(() => {
      if (!pending.has(id)) return
      pending.delete(id)
      resolve(generate(level, seed))
    }, 20000)
    pending.set(id, {
      level,
      seed,
      done: (p) => {
        clearTimeout(timer)
        resolve(p)
      },
    })
    w.postMessage({ id, level, seed })
  })
}
