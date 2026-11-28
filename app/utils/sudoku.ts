export type Level = 'easy' | 'medium' | 'hard' | 'expert' | 'master' | 'extreme'

export interface LevelInfo {
  id: Level
  name: string
  clues: number
  attempts: number
  needsTechnique: boolean
  singlesOnly: boolean
  points: number
  bonus: number
  unlock?: { from: Level; wins: number }
}

export const LEVELS: LevelInfo[] = [
  { id: 'easy', name: 'Fácil', clues: 40, attempts: 1, needsTechnique: false, singlesOnly: true, points: 10, bonus: 500 },
  { id: 'medium', name: 'Médio', clues: 33, attempts: 2, needsTechnique: false, singlesOnly: true, points: 15, bonus: 1000 },
  { id: 'hard', name: 'Difícil', clues: 28, attempts: 3, needsTechnique: false, singlesOnly: false, points: 25, bonus: 2000 },
  { id: 'expert', name: 'Especialista', clues: 25, attempts: 6, needsTechnique: true, singlesOnly: false, points: 35, bonus: 3500, unlock: { from: 'hard', wins: 5 } },
  { id: 'master', name: 'Mestre', clues: 24, attempts: 10, needsTechnique: true, singlesOnly: false, points: 50, bonus: 5000, unlock: { from: 'expert', wins: 10 } },
  { id: 'extreme', name: 'Extremo', clues: 22, attempts: 16, needsTechnique: true, singlesOnly: false, points: 70, bonus: 8000, unlock: { from: 'master', wins: 14 } },
]

export const levelInfo = (id: Level) => LEVELS.find((l) => l.id === id) ?? LEVELS[0]!

export const ROW = (i: number) => Math.floor(i / 9)
export const COL = (i: number) => i % 9
export const BOX = (i: number) => Math.floor(ROW(i) / 3) * 3 + Math.floor(COL(i) / 3)

export const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const set = new Set<number>()
  for (let j = 0; j < 81; j++) {
    if (j !== i && (ROW(j) === ROW(i) || COL(j) === COL(i) || BOX(j) === BOX(i))) set.add(j)
  }
  return [...set]
})

export const UNITS: { kind: 'row' | 'col' | 'box'; index: number; cells: number[] }[] = [
  ...Array.from({ length: 9 }, (_, r) => ({ kind: 'row' as const, index: r, cells: Array.from({ length: 9 }, (_, c) => r * 9 + c) })),
  ...Array.from({ length: 9 }, (_, c) => ({ kind: 'col' as const, index: c, cells: Array.from({ length: 9 }, (_, r) => r * 9 + c) })),
  ...Array.from({ length: 9 }, (_, b) => ({
    kind: 'box' as const,
    index: b,
    cells: Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)),
  })),
]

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

export function generate(level: Level, seed = Math.floor(Math.random() * 2 ** 32)): Puzzle {
  const info = levelInfo(level)
  const rnd = mulberry32(seed)
  let best: { puzzle: number[]; solution: number[]; clues: number; score: number } | null = null
  for (let attempt = 0; attempt < info.attempts * 3; attempt++) {
    const solution = solveInternal(Array(81).fill(0), 1, rnd).solution!
    const { puzzle, clues } = carve(solution, info.clues, rnd)
    const singles = solvableWithSingles(puzzle)
    if (info.singlesOnly && !singles) continue
    let score = Math.abs(clues - info.clues) * 10
    if (info.needsTechnique && singles) score += 25
    if (!best || score < best.score) best = { puzzle, solution, clues, score }
    if (score === 0 || (attempt + 1 >= info.attempts && best.score <= 10)) break
  }
  if (!best) {
    const solution = solveInternal(Array(81).fill(0), 1, rnd).solution!
    const { puzzle, clues } = carve(solution, info.clues, rnd)
    best = { puzzle, solution, clues, score: 0 }
  }
  return { puzzle: best.puzzle.join(''), solution: best.solution.join('') }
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
