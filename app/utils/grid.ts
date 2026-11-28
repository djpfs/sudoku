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
