import { grade, type Technique } from './grader'

export type Level = 'easy' | 'medium' | 'hard' | 'expert' | 'master' | 'extreme'

export interface LevelInfo {
  id: Level
  name: string
  target: number
  minTier: number
  maxTier: number
  points: number
  bonus: number
  description: string
  unlock?: { from: Level; wins: number }
}

export const LEVELS: LevelInfo[] = [
  { id: 'easy', name: 'Fácil', target: 40, minTier: 1, maxTier: 1, points: 10, bonus: 500, description: 'Resolvido só com técnicas básicas e muitos números iniciais' },
  { id: 'medium', name: 'Médio', target: 32, minTier: 1, maxTier: 1, points: 15, bonus: 1000, description: 'Técnicas básicas com menos números iniciais' },
  { id: 'hard', name: 'Difícil', target: 26, minTier: 2, maxTier: 2, points: 25, bonus: 2000, description: 'Exige apontadores ou redução bloco/linha' },
  { id: 'expert', name: 'Especialista', target: 24, minTier: 3, maxTier: 3, points: 35, bonus: 3500, description: 'Exige pares ou triplas', unlock: { from: 'hard', wins: 5 } },
  { id: 'master', name: 'Mestre', target: 22, minTier: 4, maxTier: 5, points: 50, bonus: 5000, description: 'Exige X-Wing, Y-Wing ou Swordfish', unlock: { from: 'expert', wins: 10 } },
  { id: 'extreme', name: 'Extremo', target: 20, minTier: 6, maxTier: 6, points: 70, bonus: 8000, description: 'Vai além de todas as técnicas do guia', unlock: { from: 'master', wins: 14 } },
]

export const levelInfo = (id: Level) => LEVELS.find((l) => l.id === id) ?? LEVELS[0]!

export { ROW, COL, BOX, PEERS, UNITS } from './grid'
import { ROW, COL, BOX, PEERS, UNITS } from './grid'

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashString(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function shuffle<T>(arr: T[], rnd: () => number) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    const t = arr[i]!
    arr[i] = arr[j]!
    arr[j] = t
  }
  return arr
}

const popcount = (m: number) => {
  let c = 0
  while (m) {
    m &= m - 1
    c++
  }
  return c
}

function solveInternal(grid: number[], limit: number, rnd?: () => number): { count: number; solution: number[] | null } {
  const g = grid.slice()
  const rows = new Int32Array(9)
  const cols = new Int32Array(9)
  const boxes = new Int32Array(9)
  for (let i = 0; i < 81; i++) {
    const v = g[i]!
    if (!v) continue
    const bit = 1 << v
    const r = ROW(i), c = COL(i), b = BOX(i)
    if ((rows[r]! | cols[c]! | boxes[b]!) & bit) return { count: 0, solution: null }
    rows[r]! |= bit
    cols[c]! |= bit
    boxes[b]! |= bit
  }
  let count = 0
  let solution: number[] | null = null
  const rec = (): boolean => {
    let best = -1
    let bestMask = 0
    let bestCount = 10
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue
      const mask = ~(rows[ROW(i)]! | cols[COL(i)]! | boxes[BOX(i)]!) & 0x3fe
      const cnt = popcount(mask)
      if (cnt < bestCount) {
        best = i
        bestMask = mask
        bestCount = cnt
        if (cnt <= 1) break
      }
    }
    if (best === -1) {
      count++
      if (!solution) solution = g.slice()
      return count >= limit
    }
    if (bestCount === 0) return false
    const digits: number[] = []
    for (let d = 1; d <= 9; d++) if (bestMask & (1 << d)) digits.push(d)
    if (rnd) shuffle(digits, rnd)
    const r = ROW(best), c = COL(best), b = BOX(best)
    for (const d of digits) {
      const bit = 1 << d
      g[best] = d
      rows[r]! |= bit
      cols[c]! |= bit
      boxes[b]! |= bit
      const stop = rec()
      rows[r]! &= ~bit
      cols[c]! &= ~bit
      boxes[b]! &= ~bit
      g[best] = 0
      if (stop) return true
    }
    return false
  }
  rec()
  return { count, solution }
}

export const countSolutions = (grid: number[], limit = 2) => solveInternal(grid, limit).count
export const solve = (grid: number[]) => solveInternal(grid, 1).solution

export function candidatesOf(grid: number[], i: number) {
  if (grid[i]) return 0
  let used = 0
  for (const p of PEERS[i]!) if (grid[p]) used |= 1 << grid[p]!
  return ~used & 0x3fe
}

export function solvableWithSingles(puzzle: number[]) {
  const g = puzzle.slice()
  let progress = true
  while (progress) {
    progress = false
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue
      const m = candidatesOf(g, i)
      if (popcount(m) === 1) {
        g[i] = Math.log2(m)
        progress = true
      }
    }
    if (progress) continue
    for (const unit of UNITS) {
      for (let d = 1; d <= 9; d++) {
        let spot = -1
        let n = 0
        for (const i of unit.cells) {
          if (g[i] === d) {
            n = -1
            break
          }
          if (!g[i] && candidatesOf(g, i) & (1 << d)) {
            spot = i
            n++
          }
        }
        if (n === 1) {
          g[spot] = d
          progress = true
        }
      }
    }
  }
  return g.every((v) => v)
}

export interface Puzzle {
  puzzle: string
  solution: string
  tier: number
  techniques: Technique[]
}

function carve(solution: number[], target: number, rnd: () => number) {
  const puzzle = solution.slice()
  const order = shuffle(Array.from({ length: 81 }, (_, i) => i), rnd)
  let clues = 81
  for (const i of order) {
    if (clues <= target) break
    const v = puzzle[i]!
    puzzle[i] = 0
    if (countSolutions(puzzle) !== 1) puzzle[i] = v
    else clues--
  }
  return { puzzle, clues }
}

const MAX_ATTEMPTS = 500

export function generate(level: Level, seed = Math.floor(Math.random() * 2 ** 32)): Puzzle {
  const info = levelInfo(level)
  const rnd = mulberry32(seed)
  let best: { puzzle: number[]; solution: number[]; penalty: number; tier: number; techniques: Technique[] } | null = null
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const solution = solveInternal(Array(81).fill(0), 1, rnd).solution!
    const { puzzle, clues } = carve(solution, info.target, rnd)
    const g = grade(puzzle)
    const tierGap = g.tier < info.minTier ? info.minTier - g.tier : g.tier > info.maxTier ? g.tier - info.maxTier : 0
    const clueGap = info.minTier <= 1 ? Math.abs(clues - info.target) : Math.max(0, clues - info.target - 3)
    const penalty = tierGap * 100 + clueGap
    if (!best || penalty < best.penalty) best = { puzzle, solution, penalty, tier: g.tier, techniques: g.techniques }
    if (penalty === 0) break
  }
  return { puzzle: best!.puzzle.join(''), solution: best!.solution.join(''), tier: best!.tier, techniques: best!.techniques }
}

export interface Hint {
  cell: number
  value: number
  kind: 'error' | 'naked' | 'hidden-row' | 'hidden-col' | 'hidden-box' | 'reveal'
  title: string
  text: string
  focus: number[]
}

export function findHint(values: number[], solution: number[], selected: number | null): Hint {
  const wrong = values.findIndex((v, i) => v && v !== solution[i])
  if (wrong >= 0) {
    return {
      cell: wrong,
      value: solution[wrong]!,
      kind: 'error',
      title: 'Há um erro aqui',
      text: `O número ${values[wrong]} nesta célula não corresponde à solução. Vamos corrigi-lo.`,
      focus: [wrong],
    }
  }
  for (let i = 0; i < 81; i++) {
    if (values[i]) continue
    const m = candidatesOf(values, i)
    if (popcount(m) === 1) {
      const d = Math.log2(m)
      return {
        cell: i,
        value: d,
        kind: 'naked',
        title: 'Último candidato',
        text: `Observe a linha, a coluna e o bloco desta célula: juntos eles já contêm todos os números exceto o ${d}. Por isso, ela só pode ser ${d}.`,
        focus: [i, ...PEERS[i]!.filter((p) => values[p])],
      }
    }
  }
  const names = { row: 'linha', col: 'coluna', box: 'bloco' }
  const order = [...UNITS.filter((u) => u.kind === 'box'), ...UNITS.filter((u) => u.kind !== 'box')]
  for (const unit of order) {
    for (let d = 1; d <= 9; d++) {
      let spot = -1
      let n = 0
      for (const i of unit.cells) {
        if (values[i] === d) {
          n = -1
          break
        }
        if (!values[i] && candidatesOf(values, i) & (1 << d)) {
          spot = i
          n++
        }
      }
      if (n === 1) {
        const name = names[unit.kind]
        const article = unit.kind === 'col' || unit.kind === 'row' ? 'nesta' : 'neste'
        return {
          cell: spot,
          value: d,
          kind: `hidden-${unit.kind}` as Hint['kind'],
          title: 'Único lugar possível',
          text: `O número ${d} precisa aparecer uma vez ${article} ${name}. Todas as outras células vazias já enxergam um ${d} em sua linha, coluna ou bloco, então ele só cabe aqui.`,
          focus: unit.cells,
        }
      }
    }
  }
  const target = selected !== null && !values[selected] ? selected : values.findIndex((v) => !v)
  return {
    cell: target,
    value: solution[target]!,
    kind: 'reveal',
    title: 'Revelando uma célula',
    text: 'Este passo exige técnicas avançadas (pares, X-Wing e outras cadeias). Vamos revelar o valor desta célula para destravar o jogo.',
    focus: [target],
  }
}
