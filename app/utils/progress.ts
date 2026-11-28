import type { MatchRecord } from '~/composables/useHistory'
import type { Level } from './sudoku'

export const WEEKLY_LEVEL: Level = 'master'
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100]
export const STREAK_HINT_DAYS = 7

export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1)
  const week = Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7)
  return `${t.getUTCFullYear()}-S${String(week).padStart(2, '0')}`
}

export function weekEnd(d = new Date()) {
  const day = d.getDay() || 7
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (8 - day))
}

export function weekRange(d = new Date()) {
  const end = weekEnd(d)
  const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 7)
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1)
  return { start, last }
}

export function timeLeft(to: Date, now = new Date()) {
  const ms = Math.max(0, to.getTime() - now.getTime())
  const d = Math.floor(ms / 86400000)
  const h = Math.floor((ms % 86400000) / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}min` : `${m}min`
}

function dayKey(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function shiftDay(key: string, n: number) {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y!, m! - 1, d! + n).getTime())
}

export function activeDays(records: MatchRecord[]) {
  return new Set(records.filter((r) => r.result === 'won').map((r) => dayKey(r.finishedAt)))
}

export function playStreak(records: MatchRecord[], now = new Date()) {
  const days = activeDays(records)
  const today = dayKey(now.getTime())
  const playedToday = days.has(today)
  let cursor = playedToday ? today : shiftDay(today, -1)
  let current = 0
  while (days.has(cursor)) {
    current++
    cursor = shiftDay(cursor, -1)
  }
  const sorted = [...days].sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const k of sorted) {
    run = prev && shiftDay(prev, 1) === k ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  return { current, best, playedToday }
}

export const streakBonus = (days: number) => Math.min(days, 10) * 0.05

export function nextMilestone(days: number) {
  return STREAK_MILESTONES.find((m) => m > days) ?? null
}
