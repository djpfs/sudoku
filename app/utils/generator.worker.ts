import { generate, type Level } from './sudoku'

self.onmessage = (e: MessageEvent<{ id: number; level: Level; seed: number }>) => {
  const { id, level, seed } = e.data
  const result = generate(level, seed)
  self.postMessage({ id, result })
}
