import { candidatesOf, findHint, hashString, levelInfo, LEVELS, PEERS, ROW, COL, BOX, UNITS, type Hint, type Level } from '~/utils/sudoku'
import type { Technique } from '~/utils/grader'
import { generateAsync } from '~/utils/generate-async'
import { playSound, vibrate, type Sound } from '~/utils/feedback'
import { dateKey } from '~/utils/format'
import { isoWeek, playStreak, streakBonus, STREAK_HINT_DAYS, STREAK_MILESTONES, WEEKLY_LEVEL } from '~/utils/progress'

export interface GameState {
  id: string
  level: Level
  daily?: string
  weekly?: string
  zen?: boolean
  tier?: number
  techniques?: Technique[]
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
  weekly?: string
  zen?: boolean
  techniques: Technique[]
  score: number
  base: number
  bonus: number
  streakBonus: number
  streak: number
  milestone: number | null
  time: number
  mistakes: number
  hints: number
  newBestScore: boolean
  newBestTime: boolean
  winRate: number
  wins: number
  unlocked: Level[]
}

export interface StartOptions {
  daily?: string
  weekly?: string
  zen?: boolean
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
  focusDigit: null as number | null,
  paused: false,
  hint: null as Hint | null,
  win: null as WinSummary | null,
  generating: false,
})

const PRAISE = ['Ótima jogada!', 'Excelente!', 'Incrível!', 'Perfeito!', 'Que combo!']
const UNIT_NAME = { row: 'Linha', col: 'Coluna', box: 'Bloco' }

export const cellName = (i: number) => `linha ${ROW(i) + 1}, coluna ${COL(i) + 1}`

export function useGame() {
  const game = persisted<GameState | null>('sudoku:game', () => null)
  const settings = useSettings()
  const history = useHistory()

  const solution = computed(() => (game.value ? game.value.solution.split('').map(Number) : []))
  const given = computed(() => (game.value ? game.value.puzzle.split('').map((c) => c !== '0') : []))

  const sound = (s: Sound) => settings.value.sound && playSound(s)
  const buzz = (p: number | number[]) => settings.value.vibration && vibrate(p)
  const limitOn = () => settings.value.mistakeLimit && !game.value?.zen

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
      weekly: g.weekly,
      zen: g.zen || undefined,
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

  const hintsForGame = () => (playStreak(history.value).current >= STREAK_HINT_DAYS ? HINTS_PER_GAME + 1 : HINTS_PER_GAME)

  async function start(level: Level, opts: StartOptions = {}) {
    abandonCurrent()
    ui.generating = true
    const seed = opts.daily ? hashString(`daily:${opts.daily}`) : opts.weekly ? hashString(`weekly:${opts.weekly}`) : Math.floor(Math.random() * 2 ** 32)
    const p = await generateAsync(opts.weekly ? WEEKLY_LEVEL : level, seed)
    game.value = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      level: opts.weekly ? WEEKLY_LEVEL : level,
      daily: opts.daily,
      weekly: opts.weekly,
      zen: opts.zen || undefined,
      tier: p.tier,
      techniques: p.techniques,
      puzzle: p.puzzle,
      solution: p.solution,
      values: p.puzzle.split('').map(Number),
      notes: Array(81).fill(0),
      elapsed: 0,
      score: 0,
      mistakes: 0,
      hintsLeft: hintsForGame(),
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
    announce(`Nova partida ${opts.zen ? 'zen ' : ''}no nível ${levelInfo(game.value.level).name}`)
  }

  const startWeekly = () => start(WEEKLY_LEVEL, { weekly: isoWeek() })

  function resetUi() {
    ui.selected = null
    ui.notesMode = false
    ui.lockedDigit = null
    ui.focusDigit = null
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
    g.hintsLeft = hintsForGame()
    g.hintsUsed = 0
    g.hintCells = []
    g.secondChance = false
    g.status = 'playing'
    g.startedAt = Date.now()
    g.lastCorrectAt = 0
    g.undo = []
    g.moves = 0
    resetUi()
    announce('Partida reiniciada')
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

  function describe(i: number) {
    const g = game.value!
    const v = g.values[i]
    if (v) return `${cellName(i)}, ${v}${given.value[i] ? ', número inicial' : ''}`
    const notes = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => g.notes[i]! & (1 << d))
    return `${cellName(i)}, vazia${notes.length ? `, anotações ${notes.join(' ')}` : ''}`
  }

  function select(i: number) {
    if (!canPlay()) return
    ui.hint = null
    if (ui.lockedDigit !== null && settings.value.sameNumberInput) {
      ui.selected = i
      input(ui.lockedDigit)
      return
    }
    ui.selected = i
    if (game.value!.values[i]) ui.focusDigit = null
  }

  function input(d: number) {
    if (!canPlay()) return
    const i = ui.selected
    const blocked = i === null || (!ui.notesMode && isFixed(i)) || (ui.notesMode && (isFixed(i) || !!game.value!.values[i]))
    if (blocked) {
      ui.focusDigit = ui.focusDigit === d ? null : d
      if (ui.focusDigit) announce(`Destacando o número ${d}`)
      return
    }
    ui.focusDigit = d
    if (ui.notesMode) toggleNote(i!, d)
    else place(i!, d)
  }

  function toggleNote(i: number, d: number) {
    const g = game.value!
    if (isFixed(i) || g.values[i]) return
    pushUndo()
    const on = !(g.notes[i]! & (1 << d))
    g.notes[i] = g.notes[i]! ^ (1 << d)
    g.moves++
    sound('note')
    announce(`Anotação ${d} ${on ? 'adicionada' : 'removida'} em ${cellName(i)}`)
  }

  function autoNotes() {
    if (!canPlay()) return
    const g = game.value!
    pushUndo()
    let filled = 0
    for (let i = 0; i < 81; i++) {
      if (g.values[i]) continue
      const c = candidatesOf(g.values, i)
      if (g.notes[i] !== c) filled++
      g.notes[i] = c
    }
    g.moves++
    sound('note')
    toast(filled ? 'Anotações preenchidas' : 'Anotações já completas')
    announce(filled ? `Anotações preenchidas em ${filled} células` : 'As anotações já estavam completas')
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
      announce(`${cellName(i)} apagada`)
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
      const signal = settings.value.autoCheck || limitOn()
      if (signal) {
        fx.shake++
        sound('error')
        buzz([30, 40, 30])
      } else sound('place')
      if (limitOn() && g.mistakes >= MAX_MISTAKES) {
        g.status = 'over'
        ui.lockedDigit = null
        announce(`${d} em ${cellName(i)} está errado. Fim de jogo: ${MAX_MISTAKES} erros.`)
        return
      }
      announce(signal ? `${d} em ${cellName(i)} está errado${limitOn() ? `. Erros: ${g.mistakes} de ${MAX_MISTAKES}` : ''}` : `${d} em ${cellName(i)}`)
      return
    }
    if (settings.value.autoRemoveNotes) for (const p of PEERS[i]!) g.notes[p] = g.notes[p]! & ~(1 << d)
    const now = Date.now()
    let points = 0
    if (!fromHint && !g.zen) {
      const quick = g.lastCorrectAt && now - g.lastCorrectAt < 10000
      points = Math.round(info.points * (quick ? 1.5 : 1))
    }
    if (!fromHint) g.lastCorrectAt = now
    const units = completedUnitsAt(i)
    const digitDone = g.values.filter((v, k) => v === d && solution.value[k] === d).length === 9
    if (!fromHint && !g.zen) points += units.length * info.points * 5 + (digitDone ? info.points * 3 : 0)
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
    const extras = [...units.map((u) => `${UNIT_NAME[u.kind]} ${u.index + 1} completa`), ...(digitDone ? [`Todos os ${d} colocados`] : [])]
    announce([`${d} em ${cellName(i)}`, ...extras].join('. '))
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
    sound('erase')
    announce(`${cellName(i)} apagada`)
  }

  function undo() {
    if (!canPlay()) return
    const g = game.value!
    const s = g.undo.pop()
    if (!s) {
      announce('Nada para desfazer')
      return
    }
    s.values.forEach((v, i) => {
      if (g.hintCells.includes(i)) s.values[i] = g.values[i]!
    })
    g.values = s.values
    g.notes = s.notes
    sound('erase')
    announce('Jogada desfeita')
  }

  function hint() {
    if (!canPlay()) return
    const g = game.value!
    if (g.hintsLeft <= 0) {
      toast('Sem dicas restantes')
      announce('Sem dicas restantes')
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
      announce(`Dica: ${h.title}. ${h.text}`)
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
    ui.focusDigit = ui.lockedDigit
    buzz(15)
    announce(ui.lockedDigit ? `Número ${d} fixado. Toque nas células para inseri-lo.` : `Número ${d} solto`)
  }

  function useSecondChance() {
    const g = game.value
    if (!g || g.status !== 'over') return
    g.secondChance = true
    g.mistakes = MAX_MISTAKES - 1
    g.status = 'playing'
    announce('Segunda chance. A partida continua.')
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
    const streakBefore = playStreak(history.value)
    const perfect = g.mistakes === 0 && g.hintsUsed === 0
    const base = g.score
    let bonus = 0
    let extra = 0
    const streakDays = streakBefore.playedToday ? streakBefore.current : streakBefore.current + 1
    if (!g.zen) {
      const timeFactor = Math.max(0.3, 1 - g.elapsed / (TARGET_TIME[g.level] * 2))
      bonus = Math.round(info.bonus * timeFactor * (perfect ? 1.25 : 1) * (g.weekly ? 2 : 1))
      extra = Math.round((base + bonus) * streakBonus(streakDays))
    }
    g.score = base + bonus + extra
    g.status = 'won'
    record('won', g.score)
    protectStorage()
    const after = LEVELS.filter((l) => isUnlocked(history.value, l.id)).map((l) => l.id)
    const stats = computeStats(history.value, g.level)
    const streakAfter = playStreak(history.value)
    const milestone = !streakBefore.playedToday && STREAK_MILESTONES.includes(streakAfter.current) ? streakAfter.current : null
    ui.selected = null
    ui.lockedDigit = null
    ui.focusDigit = null
    sound('win')
    buzz([40, 60, 40, 60, 80])
    ui.win = {
      level: g.level,
      daily: g.daily,
      weekly: g.weekly,
      zen: g.zen,
      techniques: g.techniques ?? [],
      score: g.score,
      base,
      bonus,
      streakBonus: extra,
      streak: streakAfter.current,
      milestone,
      time: g.elapsed,
      mistakes: g.mistakes,
      hints: g.hintsUsed,
      newBestScore: !g.zen && prev.won > 0 && g.score > prev.bestScore,
      newBestTime: !g.zen && prev.bestTime !== null && g.elapsed < prev.bestTime,
      winRate: stats.winRate,
      wins: stats.won,
      unlocked: after.filter((l) => !before.includes(l)),
    }
    announce(`Parabéns, sudoku resolvido em ${formatTime(g.elapsed)}${g.zen ? '' : ` com ${formatNumber(g.score)} pontos`}.`)
  }

  function tick() {
    const g = game.value
    if (g && g.status === 'playing' && !ui.paused && !ui.win) g.elapsed++
  }

  function key(e: KeyboardEvent) {
    if (!canPlay()) return
    const k = e.key
    if (/^[1-9]$/.test(k)) {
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
      announce(`Anotações ${ui.notesMode ? 'ligadas' : 'desligadas'}`)
      return
    }
    if (k.toLowerCase() === 'a') return autoNotes()
    if (k.toLowerCase() === 'h') return hint()
    const moves: Record<string, number> = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }
    if (k in moves) {
      const cur = ui.selected ?? 40
      let next = cur + moves[k]!
      if (k === 'ArrowLeft' && cur % 9 === 0) next = cur + 8
      if (k === 'ArrowRight' && cur % 9 === 8) next = cur - 8
      if (next < 0) next += 81
      if (next > 80) next -= 81
      select(next)
      announce(describe(next))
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
    describe,
    start,
    startWeekly,
    restart,
    select,
    input,
    erase,
    undo,
    hint,
    applyHint,
    autoNotes,
    toggleLock,
    useSecondChance,
    acceptLoss,
    abandonCurrent,
    tick,
    key,
    todayKey: () => dateKey(),
  }
}
