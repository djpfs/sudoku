import { BOX, COL, PEERS, ROW, UNITS } from './grid'

export type Technique = 'singles' | 'pointing' | 'boxline' | 'nakedPair' | 'hiddenPair' | 'nakedTriple' | 'xwing' | 'ywing' | 'swordfish'

export const TECHNIQUE_TIER: Record<Technique, number> = {
  singles: 1,
  pointing: 2,
  boxline: 2,
  nakedPair: 3,
  hiddenPair: 3,
  nakedTriple: 3,
  xwing: 4,
  ywing: 5,
  swordfish: 5,
}

export const TECHNIQUE_INFO: Record<Technique, { name: string; lesson: string }> = {
  singles: { name: 'Técnicas básicas', lesson: 'ultimo-numero-possivel' },
  pointing: { name: 'Apontadores', lesson: 'apontadores' },
  boxline: { name: 'Redução bloco/linha', lesson: 'reducao-bloco-linha' },
  nakedPair: { name: 'Pares óbvios', lesson: 'pares-obvios' },
  hiddenPair: { name: 'Pares ocultos', lesson: 'pares-ocultos' },
  nakedTriple: { name: 'Triplas óbvias', lesson: 'triplas-obvias' },
  xwing: { name: 'X-Wing', lesson: 'x-wing' },
  ywing: { name: 'Y-Wing', lesson: 'y-wing' },
  swordfish: { name: 'Swordfish', lesson: 'swordfish' },
}

export interface Grade {
  tier: number
  techniques: Technique[]
  solved: boolean
}

const bits = (m: number) => {
  const out: number[] = []
  for (let d = 1; d <= 9; d++) if (m & (1 << d)) out.push(d)
  return out
}

const count = (m: number) => {
  let c = 0
  while (m) {
    m &= m - 1
    c++
  }
  return c
}

const ROWS = UNITS.filter((u) => u.kind === 'row').map((u) => u.cells)
const COLS = UNITS.filter((u) => u.kind === 'col').map((u) => u.cells)
const BOXES = UNITS.filter((u) => u.kind === 'box').map((u) => u.cells)
const ALL = UNITS.map((u) => u.cells)

const sees = (a: number, b: number) => a !== b && (ROW(a) === ROW(b) || COL(a) === COL(b) || BOX(a) === BOX(b))

export function grade(puzzle: number[]): Grade {
  const v = puzzle.slice()
  const c = new Int32Array(81)
  for (let i = 0; i < 81; i++) {
    if (v[i]) continue
    let used = 0
    for (const p of PEERS[i]!) if (v[p]) used |= 1 << v[p]!
    c[i] = ~used & 0x3fe
  }
  const used = new Set<Technique>()
  let filled = v.filter(Boolean).length

  const place = (i: number, d: number) => {
    v[i] = d
    c[i] = 0
    filled++
    const bit = 1 << d
    for (const p of PEERS[i]!) c[p] = c[p]! & ~bit
  }

  const eliminate = (cells: Iterable<number>, mask: number, keep: (i: number) => boolean) => {
    let changed = false
    for (const i of cells) {
      if (v[i] || keep(i)) continue
      if (c[i]! & mask) {
        c[i] = c[i]! & ~mask
        changed = true
      }
    }
    return changed
  }

  const singles = () => {
    let progress = false
    for (let i = 0; i < 81; i++) {
      if (!v[i] && count(c[i]!) === 1) {
        place(i, Math.log2(c[i]!))
        progress = true
      }
    }
    for (const unit of ALL) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d
        let spot = -1
        let n = 0
        for (const i of unit) {
          if (v[i] === d) {
            n = -1
            break
          }
          if (!v[i] && c[i]! & bit) {
            spot = i
            n++
          }
        }
        if (n === 1 && !v[spot]) {
          place(spot, d)
          progress = true
        }
      }
    }
    return progress
  }

  const pointing = () => {
    for (const box of BOXES) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d
        const pos = box.filter((i) => !v[i] && c[i]! & bit)
        if (pos.length < 2) continue
        const r = ROW(pos[0]!)
        if (pos.every((i) => ROW(i) === r) && eliminate(ROWS[r]!, bit, (i) => BOX(i) === BOX(pos[0]!))) return true
        const col = COL(pos[0]!)
        if (pos.every((i) => COL(i) === col) && eliminate(COLS[col]!, bit, (i) => BOX(i) === BOX(pos[0]!))) return true
      }
    }
    return false
  }

  const boxline = () => {
    for (const line of [...ROWS, ...COLS]) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d
        const pos = line.filter((i) => !v[i] && c[i]! & bit)
        if (pos.length < 2) continue
        const b = BOX(pos[0]!)
        if (pos.every((i) => BOX(i) === b) && eliminate(BOXES[b]!, bit, (i) => line.includes(i))) return true
      }
    }
    return false
  }

  const nakedPair = () => {
    for (const unit of ALL) {
      const pairs = unit.filter((i) => !v[i] && count(c[i]!) === 2)
      for (let a = 0; a < pairs.length; a++) {
        for (let b = a + 1; b < pairs.length; b++) {
          const m = c[pairs[a]!]!
          if (m !== c[pairs[b]!]) continue
          if (eliminate(unit, m, (i) => i === pairs[a] || i === pairs[b])) return true
        }
      }
    }
    return false
  }

  const hiddenPair = () => {
    for (const unit of ALL) {
      const where: number[][] = []
      for (let d = 1; d <= 9; d++) where[d] = unit.filter((i) => !v[i] && c[i]! & (1 << d))
      for (let d1 = 1; d1 <= 9; d1++) {
        if (where[d1]!.length !== 2) continue
        for (let d2 = d1 + 1; d2 <= 9; d2++) {
          const w1 = where[d1]!
          const w2 = where[d2]!
          if (w2.length !== 2 || w1[0] !== w2[0] || w1[1] !== w2[1]) continue
          const keep = (1 << d1) | (1 << d2)
          let changed = false
          for (const i of w1) {
            if (c[i]! & ~keep) {
              c[i] = c[i]! & keep
              changed = true
            }
          }
          if (changed) return true
        }
      }
    }
    return false
  }

  const nakedTriple = () => {
    for (const unit of ALL) {
      const cells = unit.filter((i) => !v[i] && count(c[i]!) >= 2 && count(c[i]!) <= 3)
      for (let a = 0; a < cells.length; a++) {
        for (let b = a + 1; b < cells.length; b++) {
          for (let d = b + 1; d < cells.length; d++) {
            const m = c[cells[a]!]! | c[cells[b]!]! | c[cells[d]!]!
            if (count(m) !== 3) continue
            const trio = [cells[a], cells[b], cells[d]]
            if (eliminate(unit, m, (i) => trio.includes(i))) return true
          }
        }
      }
    }
    return false
  }

  const fish = (size: number) => {
    for (const [lines, cross, pick] of [
      [ROWS, COLS, COL],
      [COLS, ROWS, ROW],
    ] as const) {
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d
        const base: { idx: number; set: number }[] = []
        lines.forEach((line, idx) => {
          const pos = line.filter((i) => !v[i] && c[i]! & bit)
          if (pos.length >= 2 && pos.length <= size) base.push({ idx, set: pos.reduce((m, i) => m | (1 << pick(i)), 0) })
        })
        const combos = (start: number, chosen: typeof base): boolean => {
          if (chosen.length === size) {
            const union = chosen.reduce((m, x) => m | x.set, 0)
            if (count(union) !== size) return false
            const rows = chosen.map((x) => x.idx)
            let changed = false
            for (let k = 0; k < 9; k++) {
              if (!(union & (1 << k))) continue
              if (eliminate(cross[k]!, bit, (i) => rows.includes(lines === ROWS ? ROW(i) : COL(i)))) changed = true
            }
            return changed
          }
          for (let s = start; s < base.length; s++) if (combos(s + 1, [...chosen, base[s]!])) return true
          return false
        }
        if (combos(0, [])) return true
      }
    }
    return false
  }

  const ywing = () => {
    const bivalue = []
    for (let i = 0; i < 81; i++) if (!v[i] && count(c[i]!) === 2) bivalue.push(i)
    for (const pivot of bivalue) {
      const [a, b] = bits(c[pivot]!)
      const wings = bivalue.filter((w) => w !== pivot && sees(w, pivot))
      for (const x of wings) {
        const mx = c[x]!
        if (!(mx & (1 << a!)) || mx & (1 << b!)) continue
        const cz = mx & ~(1 << a!)
        for (const y of wings) {
          if (y === x) continue
          if (c[y] !== ((1 << b!) | cz)) continue
          const targets: number[] = []
          for (let i = 0; i < 81; i++) if (i !== pivot && i !== x && i !== y && sees(i, x) && sees(i, y)) targets.push(i)
          if (eliminate(targets, cz, () => false)) return true
        }
      }
    }
    return false
  }

  const steps: [Technique, () => boolean][] = [
    ['pointing', pointing],
    ['boxline', boxline],
    ['nakedPair', nakedPair],
    ['hiddenPair', hiddenPair],
    ['nakedTriple', nakedTriple],
    ['xwing', () => fish(2)],
    ['ywing', ywing],
    ['swordfish', () => fish(3)],
  ]

  while (filled < 81) {
    if (singles()) {
      used.add('singles')
      continue
    }
    let progressed = false
    for (const [name, fn] of steps) {
      if (fn()) {
        used.add(name)
        progressed = true
        break
      }
    }
    if (!progressed) break
  }

  const solved = filled === 81
  const techniques = [...used].sort((x, y) => TECHNIQUE_TIER[x] - TECHNIQUE_TIER[y])
  const tier = solved ? Math.max(1, ...techniques.map((t) => TECHNIQUE_TIER[t])) : 6
  return { tier, techniques, solved }
}
