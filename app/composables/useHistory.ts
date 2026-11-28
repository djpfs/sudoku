import { LEVELS, levelInfo, type Level } from '~/utils/sudoku'

export interface MatchRecord {
  id: string
  level: Level
  daily?: string
  weekly?: string
  zen?: boolean
  startedAt: number
  finishedAt: number
  time: number
  score: number
  mistakes: number
  hints: number
  result: 'won' | 'lost' | 'abandoned'
}

export const useHistory = () => persisted<MatchRecord[]>('sudoku:history', () => [])

export interface LevelStats {
  started: number
  won: number
  winRate: number
  perfect: number
  bestTime: number | null
  avgTime: number | null
  bestScore: number
  avgScore: number
  streak: number
  bestStreak: number
}

export function computeStats(records: MatchRecord[], level?: Level): LevelStats {
  const list = records.filter((r) => !level || r.level === level).sort((a, b) => a.finishedAt - b.finishedAt)
  const wins = list.filter((r) => r.result === 'won')
  const timed = wins.filter((r) => !r.zen)
  let streak = 0
  let bestStreak = 0
  for (const r of list) {
    if (r.result === 'won') {
      streak++
      bestStreak = Math.max(bestStreak, streak)
    } else streak = 0
  }
  return {
    started: list.length,
    won: wins.length,
    winRate: list.length ? Math.round((wins.length / list.length) * 100) : 0,
    perfect: wins.filter((r) => r.mistakes === 0 && r.hints === 0).length,
    bestTime: timed.length ? Math.min(...timed.map((r) => r.time)) : null,
    avgTime: timed.length ? Math.round(timed.reduce((a, r) => a + r.time, 0) / timed.length) : null,
    bestScore: timed.length ? Math.max(...timed.map((r) => r.score)) : 0,
    avgScore: timed.length ? Math.round(timed.reduce((a, r) => a + r.score, 0) / timed.length) : 0,
    streak,
    bestStreak,
  }
}

export function winsIn(records: MatchRecord[], level: Level) {
  return records.filter((r) => r.level === level && r.result === 'won').length
}

export function isUnlocked(records: MatchRecord[], level: Level, bypass = false) {
  const info = levelInfo(level)
  if (!info.unlock || bypass) return true
  return winsIn(records, info.unlock.from) >= info.unlock.wins
}

export function unlockedLevels(records: MatchRecord[]) {
  return LEVELS.filter((l) => isUnlocked(records, l.id)).map((l) => l.id)
}

export function useBestScore() {
  const history = useHistory()
  return computed(() => history.value.reduce((m, r) => (r.result === 'won' ? Math.max(m, r.score) : m), 0))
}
