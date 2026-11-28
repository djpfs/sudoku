import { findHint, generate, hashString, levelInfo, LEVELS, PEERS, ROW, COL, BOX, UNITS, type Hint, type Level } from '~/utils/sudoku'
import { playSound, vibrate, type Sound } from '~/utils/feedback'
import { dateKey } from '~/utils/format'

export interface GameState {
  id: string
  level: Level
  daily?: string
  puzzle: string
  solution: string
  values: number[]
  notes: number[]
  elapsed: number
  score: number
  mistakes: number
  hintsLeft: number
  hintsUsed: number
  hintCells: number[]
  secondChance: boolean
  status: 'playing' | 'over' | 'won' | 'lost'
  startedAt: number
  lastCorrectAt: number
  undo: { values: number[]; notes: number[] }[]
  moves: number
}

export interface WinSummary {
  level: Level
  daily?: string
  score: number
  base: number
  bonus: number
  time: number
  mistakes: number
  hints: number
  newBestScore: boolean
  newBestTime: boolean
  winRate: number
  wins: number
  unlocked: Level[]
}

export const MAX_MISTAKES = 3
export const HINTS_PER_GAME = 3

const TARGET_TIME: Record<Level, number> = { easy: 300, medium: 480, hard: 720, expert: 1000, master: 1400, extreme: 1800 }

export const DAILY_LEVELS: Level[] = ['hard', 'easy', 'medium', 'medium', 'hard', 'medium', 'expert']

export const dailyLevel = (key: string) => DAILY_LEVELS[new Date(key + 'T12:00:00').getDay()]!

interface Fx {
  floats: { id: number; cell: number; text: string }[]
  waves: { id: number; cells: number[]; origin: number }[]
  pops: { id: number; cells: number[] }[]
  toast: { id: number; text: string } | null
  shake: number
}

const fx = reactive<Fx>({ floats: [], waves: [], pops: [], toast: null, shake: 0 })
let fxId = 1

const ui = reactive({
  selected: null as number | null,
  notesMode: false,
  lockedDigit: null as number | null,
  paused: false,
  hint: null as Hint | null,
  win: null as WinSummary | null,
  generating: false,
})

const PRAISE = ['Ótima jogada!', 'Excelente!', 'Incrível!', 'Perfeito!', 'Que combo!']

export function useGame() {
  const game = persisted<GameState | null>('sudoku:game', () => null)
  const settings = useSettings()
  const history = useHistory()

  const solution = computed(() => (game.value ? game.value.solution.split('').map(Number) : []))
  const given = computed(() => (game.value ? game.value.puzzle.split('').map((c) => c !== '0') : []))

  const sound = (s: Sound) => settings.value.sound && playSound(s)
  const buzz = (p: number | number[]) => settings.value.vibration && vibrate(p)

  const toast = (text: string) => {
    const id = fxId++
    fx.toast = { id, text }
    setTimeout(() => fx.toast?.id === id && (fx.toast = null), 1600)
  }

  const floatScore = (cell: number, points: number) => {
    if (!settings.value.animatedScore || points <= 0) return
    const id = fxId++
    fx.floats.push({ id, cell, text: `+${points}` })
    setTimeout(() => (fx.floats = fx.floats.filter((f) => f.id !== id)), 1100)
  }

  const isActive = computed(() => !!game.value && (game.value.status === 'playing' || game.value.status === 'over'))

  function record(result: 'won' | 'lost' | 'abandoned', score = 0) {
    const g = game.value
    if (!g) return
    if (result === 'abandoned' && !settings.value.recordAbandoned) return
    history.value.push({
      id: g.id,
      level: g.level,
      daily: g.daily,
      startedAt: g.startedAt,
      finishedAt: Date.now(),
      time: g.elapsed,
      score,
      mistakes: g.mistakes,
      hints: g.hintsUsed,
      result,
    })
  }

  function abandonCurrent() {
    const g = game.value
    if (g && (g.status === 'playing' || g.status === 'over') && (g.moves > 0 || g.elapsed > 15)) record(g.status === 'over' ? 'lost' : 'abandoned')
  }

  async function start(level: Level, daily?: string) {
    abandonCurrent()
    ui.generating = true
    await new Promise((r) => setTimeout(r, 30))
    const seed = daily ? hashString(`daily:${daily}`) : undefined
    const p = generate(level, seed)
    const values = p.puzzle.split('').map(Number)
    game.value = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      level,
      daily,
      puzzle: p.puzzle,
      solution: p.solution,
      values,
      notes: Array(81).fill(0),
      elapsed: 0,
      score: 0,
      mistakes: 0,
      hintsLeft: HINTS_PER_GAME,
      hintsUsed: 0,
      hintCells: [],
      secondChance: false,
      status: 'playing',
      startedAt: Date.now(),
      lastCorrectAt: 0,
      undo: [],
      moves: 0,
    }
    resetUi()
    ui.generating = false
  }

  function resetUi() {
    ui.selected = null
    ui.notesMode = false
    ui.lockedDigit = null
    ui.paused = false
    ui.hint = null
    ui.win = null
    fx.floats = []
    fx.waves = []
    fx.pops = []
    fx.toast = null
  }

  function restart() {
    const g = game.value
    if (!g) return
    if (g.moves > 0 || g.elapsed > 15) record(g.status === 'over' ? 'lost' : 'abandoned')
    g.values = g.puzzle.split('').map(Number)
    g.notes = Array(81).fill(0)
    g.elapsed = 0
    g.score = 0
    g.mistakes = 0
    g.hintsLeft = HINTS_PER_GAME
    g.hintsUsed = 0
    g.hintCells = []
    g.secondChance = false
    g.status = 'playing'
    g.startedAt = Date.now()
    g.lastCorrectAt = 0
    g.undo = []
    g.moves = 0
    resetUi()
  }

  const isFixed = (i: number) => {
    const g = game.value!
    if (given.value[i]) return true
    if (g.hintCells.includes(i)) return true
    return settings.value.autoCheck && g.values[i] === solution.value[i]
  }

  function pushUndo() {
    const g = game.value!
    g.undo.push({ values: g.values.slice(), notes: g.notes.slice() })
    if (g.undo.length > 80) g.undo.shift()
  }

  const canPlay = () => !!game.value && game.value.status === 'playing' && !ui.paused

  function select(i: number) {
    if (!canPlay()) return
    ui.hint = null
    if (ui.lockedDigit !== null && settings.value.sameNumberInput) {
      ui.selected = i
      input(ui.lockedDigit)
      return
    }
    ui.selected = i
  }

  function input(d: number) {
    if (!canPlay() || ui.selected === null) return
    if (ui.notesMode) toggleNote(ui.selected, d)
    else place(ui.selected, d)
  }

  function toggleNote(i: number, d: number) {
    const g = game.value!
    if (isFixed(i) || g.values[i]) return
    pushUndo()
    g.notes[i] = g.notes[i]! ^ (1 << d)
    g.moves++
    sound('tap')
  }

  function completedUnitsAt(i: number) {
    const g = game.value!
    const sol = solution.value
    return UNITS.filter(
      (u) =>
        ((u.kind === 'row' && u.index === ROW(i)) || (u.kind === 'col' && u.index === COL(i)) || (u.kind === 'box' && u.index === BOX(i))) &&
        u.cells.every((c) => g.values[c] === sol[c]),
    )
  }

  function place(i: number, d: number, fromHint = false) {
    const g = game.value!
    if (!fromHint && isFixed(i)) return
    if (g.values[i] === d && !fromHint) {
      pushUndo()
      g.values[i] = 0
      g.moves++
      return
    }
    pushUndo()
    g.values[i] = d
    g.notes[i] = 0
    g.moves++
    const info = levelInfo(g.level)
    const correct = d === solution.value[i]
    if (!correct) {
      g.mistakes++
      g.lastCorrectAt = 0
      if (settings.value.autoCheck || settings.value.mistakeLimit) {
        fx.shake++
        sound('error')
        buzz([30, 40, 30])
      } else sound('place')
      if (settings.value.mistakeLimit && g.mistakes >= MAX_MISTAKES) {
        g.status = 'over'
        ui.lockedDigit = null
      }
      return
    }
    if (settings.value.autoRemoveNotes) for (const p of PEERS[i]!) g.notes[p] = g.notes[p]! & ~(1 << d)
    const now = Date.now()
    let points = 0
    if (!fromHint) {
      const quick = g.lastCorrectAt && now - g.lastCorrectAt < 10000
      points = Math.round(info.points * (quick ? 1.5 : 1))
      g.lastCorrectAt = now
    }
    const units = completedUnitsAt(i)
    const digitDone = g.values.filter((v, k) => v === d && solution.value[k] === d).length === 9
    if (!fromHint) points += units.length * info.points * 5 + (digitDone ? info.points * 3 : 0)
    g.score += points
    floatScore(i, points)
    if (units.length && settings.value.highlightCombos) {
      const id = fxId++
      fx.waves.push({ id, cells: [...new Set(units.flatMap((u) => u.cells))], origin: i })
      setTimeout(() => (fx.waves = fx.waves.filter((w) => w.id !== id)), 1100)
    }
    if (digitDone && settings.value.solvedAnimation) {
      const id = fxId++
      fx.pops.push({ id, cells: g.values.map((v, k) => (v === d ? k : -1)).filter((k) => k >= 0) })
      setTimeout(() => (fx.pops = fx.pops.filter((p) => p.id !== id)), 900)
    }
    if (digitDone && ui.lockedDigit === d) ui.lockedDigit = null
    if (units.length || digitDone) {
      sound('combo')
      buzz(20)
    } else sound('place')
    if (settings.value.bestMove && !fromHint && (units.length >= 2 || (units.length && digitDone))) toast(PRAISE[Math.floor(Math.random() * PRAISE.length)]!)
    if (g.values.every((v, k) => v === solution.value[k])) finishWin()
  }

  function erase() {
    if (!canPlay() || ui.selected === null) return
    const g = game.value!
    const i = ui.selected
    if (isFixed(i)) return
    if (!g.values[i] && !g.notes[i]) return
    pushUndo()
    g.values[i] = 0
    g.notes[i] = 0
    g.moves++
    sound('tap')
  }

  function undo() {
    if (!canPlay()) return
    const g = game.value!
    const s = g.undo.pop()
    if (!s) return
    s.values.forEach((v, i) => {
      if (g.hintCells.includes(i)) s.values[i] = g.values[i]!
    })
    g.values = s.values
    g.notes = s.notes
    sound('tap')
  }

  function hint() {
    if (!canPlay()) return
    const g = game.value!
    if (g.hintsLeft <= 0) {
      toast('Sem dicas restantes')
      return
    }
    const h = findHint(g.values, solution.value, ui.selected)
    if (h.cell < 0) return
    g.hintsLeft--
    g.hintsUsed++
    ui.selected = h.cell
    sound('hint')
    if (settings.value.smartHints && h.kind !== 'reveal') {
      ui.hint = h
      return
    }
    applyHint(h)
  }

  function applyHint(h: Hint | null = ui.hint) {
    if (!h || !game.value) return
    const g = game.value
    g.hintCells.push(h.cell)
    place(h.cell, h.value, true)
    ui.hint = null
  }

  function toggleLock(d: number) {
    if (!settings.value.sameNumberInput) return
    ui.lockedDigit = ui.lockedDigit === d ? null : d
    buzz(15)
  }

  function useSecondChance() {
    const g = game.value
    if (!g || g.status !== 'over') return
    g.secondChance = true
    g.mistakes = MAX_MISTAKES - 1
    g.status = 'playing'
  }

  function acceptLoss() {
    const g = game.value
    if (!g) return
    record('lost')
    g.status = 'lost'
  }

  function finishWin() {
    const g = game.value!
    const info = levelInfo(g.level)
    const before = LEVELS.filter((l) => isUnlocked(history.value, l.id)).map((l) => l.id)
    const prev = computeStats(history.value, g.level)
    const timeFactor = Math.max(0.3, 1 - g.elapsed / (TARGET_TIME[g.level] * 2))
    const perfect = g.mistakes === 0 && g.hintsUsed === 0
    const bonus = Math.round(info.bonus * timeFactor * (perfect ? 1.25 : 1))
    const base = g.score
    g.score += bonus
    g.status = 'won'
    record('won', g.score)
    const after = LEVELS.filter((l) => isUnlocked(history.value, l.id)).map((l) => l.id)
    const stats = computeStats(history.value, g.level)
    ui.selected = null
    ui.lockedDigit = null
    sound('win')
    buzz([40, 60, 40, 60, 80])
    ui.win = {
      level: g.level,
      daily: g.daily,
      score: g.score,
      base,
      bonus,
      time: g.elapsed,
      mistakes: g.mistakes,
      hints: g.hintsUsed,
      newBestScore: prev.won > 0 && g.score > prev.bestScore,
      newBestTime: prev.bestTime !== null && g.elapsed < prev.bestTime,
      winRate: stats.winRate,
      wins: stats.won,
      unlocked: after.filter((l) => !before.includes(l)),
    }
  }

  function tick() {
    const g = game.value
    if (g && g.status === 'playing' && !ui.paused && !ui.win) g.elapsed++
  }

  function key(e: KeyboardEvent) {
    if (!canPlay()) return
    const k = e.key
    if (/^[1-9]$/.test(k)) {
      if (ui.selected === null) ui.selected = 0
      input(Number(k))
      return e.preventDefault()
    }
    if (k === 'Backspace' || k === 'Delete' || k === '0') {
      erase()
      return e.preventDefault()
    }
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') {
      undo()
      return e.preventDefault()
    }
    if (k.toLowerCase() === 'n') {
      ui.notesMode = !ui.notesMode
      return
    }
    if (k.toLowerCase() === 'h') return hint()
    const moves: Record<string, number> = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }
    if (k in moves) {
      const cur = ui.selected ?? 40
      let next = cur + moves[k]!
      if (k === 'ArrowLeft' && cur % 9 === 0) next = cur + 8
      if (k === 'ArrowRight' && cur % 9 === 8) next = cur - 8
      if (next < 0) next += 81
      if (next > 80) next -= 81
      ui.selected = next
      e.preventDefault()
    }
  }

  return {
    game,
    ui,
    fx,
    solution,
    given,
    isActive,
    isFixed,
    start,
    restart,
    select,
    input,
    erase,
    undo,
    hint,
    applyHint,
    toggleLock,
    useSecondChance,
    acceptLoss,
    abandonCurrent,
    tick,
    key,
    todayKey: () => dateKey(),
  }
}
