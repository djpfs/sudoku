<script setup lang="ts">
import { levelInfo } from '~/utils/sudoku'

const { game, isActive, start, startWeekly } = useGame()
const history = useHistory()
const firstSeen = persisted<string>('sudoku:firstSeen', () => dateKey())
const now = new Date()
const today = dateKey(now)
const SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

const page = ref(0)
const cursor = ref(new Date(now.getFullYear(), now.getMonth(), 1))
const selected = ref(today)

useHead({ meta: [{ name: 'theme-color', content: '#2a7fea', key: 'theme-color' }] })

const wonDays = computed(() => {
  const map = new Map<string, { score: number; time: number }>()
  for (const r of history.value) {
    if (r.daily && r.result === 'won') {
      const prev = map.get(r.daily)
      if (!prev || r.score > prev.score) map.set(r.daily, { score: r.score, time: r.time })
    }
  }
  return map
})

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
const daysIn = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()

function monthStats(d: Date) {
  const prefix = monthKey(d)
  let done = 0
  for (const k of wonDays.value.keys()) if (k.startsWith(prefix)) done++
  const total = daysIn(d)
  return { done, total, complete: done >= total }
}

const months = computed(() =>
  Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 - page.value * 12 + i, 1)
    return { date: d, label: SHORT[d.getMonth()]!, key: monthKey(d), ...monthStats(d) }
  }),
)

const canPrev = computed(() => page.value < 2)

function selectMonth(d: Date) {
  cursor.value = d
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  selected.value = dateKey(last < now ? last : now)
}

function shiftPage(n: number) {
  page.value = Math.max(0, Math.min(2, page.value + n))
  selectMonth(months.value[11]!.date)
}

const days = computed(() => {
  const y = cursor.value.getFullYear()
  const m = cursor.value.getMonth()
  const first = new Date(y, m, 1).getDay()
  const cells: ({ key: string; day: number; future: boolean; done: boolean; missed: boolean } | null)[] = Array(first).fill(null)
  for (let d = 1; d <= daysIn(cursor.value); d++) {
    const key = dateKey(new Date(y, m, d))
    const done = wonDays.value.has(key)
    cells.push({ key, day: d, future: key > today, done, missed: !done && key < today && key >= firstSeen.value })
  }
  return cells
})

const current = computed(() => monthStats(cursor.value))
const monthComplete = computed(() => current.value.complete)
const selInfo = computed(() => levelInfo(dailyLevel(selected.value)))
const selResult = computed(() => wonDays.value.get(selected.value))
const inProgress = computed(() => isActive.value && game.value?.daily === selected.value)

const ring = (done: number, total: number) => {
  const c = 2 * Math.PI * 13
  return { dasharray: `${c}`, dashoffset: `${c * (1 - Math.min(1, done / total))}` }
}

const weekKey = isoWeek()
const weekDone = computed(() => history.value.some((r) => r.weekly === weekKey && r.result === 'won'))
const weekLeft = ref(timeLeft(weekEnd()))
const weeklyActive = computed(() => isActive.value && game.value?.weekly === weekKey)
async function playWeekly() {
  if (weeklyActive.value) return navigateTo('/game')
  await startWeekly()
  navigateTo('/game')
}

async function play() {
  if (inProgress.value) return navigateTo('/game')
  await start(selInfo.value.id, { daily: selected.value })
  navigateTo('/game')
}
</script>

<template>
  <div class="daily flex min-h-[100dvh] flex-col pb-[calc(env(safe-area-inset-bottom)+84px)]">
    <section class="hero relative overflow-hidden pt-safe text-white">
      <span v-for="n in 9" :key="n" class="bokeh" :class="'b' + n" />
      <div class="relative mx-auto max-w-xl px-4 pb-6">
        <h1 class="pt-4 text-center text-[19px] font-bold">Desafios diários</h1>
        <div class="mt-6 flex items-stretch gap-2">
          <div class="relative flex w-[34%] shrink-0 flex-col items-center justify-between">
            <svg viewBox="0 0 120 150" class="trophy w-full max-w-[140px]" :class="{ gold: monthComplete }">
              <defs>
                <linearGradient id="cup" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" :stop-color="monthComplete ? '#b97900' : '#0a1f5c'" />
                  <stop offset="0.45" :stop-color="monthComplete ? '#ffd257' : '#1c4fd1'" />
                  <stop offset="0.6" :stop-color="monthComplete ? '#ffe9a3' : '#3a7cff'" />
                  <stop offset="1" :stop-color="monthComplete ? '#c88600' : '#0b2266'" />
                </linearGradient>
              </defs>
              <path d="M30 10h60v34c0 19-13 33-30 33S30 63 30 44Z" fill="url(#cup)" />
              <path d="M30 18H14c0 18 9 28 22 30M90 18h16c0 18-9 28-22 30" fill="none" :stroke="monthComplete ? '#e0a000' : '#0d2a7a'" stroke-width="6" stroke-linecap="round" />
              <rect x="53" y="76" width="14" height="26" fill="url(#cup)" />
              <path d="M44 102h32l4 14H40Z" fill="url(#cup)" />
              <rect x="30" y="116" width="60" height="22" rx="4" fill="url(#cup)" />
              <ellipse cx="60" cy="10" rx="30" ry="4" :fill="monthComplete ? '#ffe9a3' : '#3a7cff'" opacity="0.7" />
            </svg>
            <div class="flex w-full gap-2 pl-1">
              <button class="nav press" :disabled="!canPrev" aria-label="Meses anteriores" @click="shiftPage(1)"><Icon name="chevronLeft" :size="22" :stroke="2.6" /></button>
              <button v-if="page > 0" class="nav press" aria-label="Meses seguintes" @click="shiftPage(-1)"><Icon name="chevron" :size="22" :stroke="2.6" /></button>
            </div>
          </div>
          <div class="grid flex-1 grid-cols-3 gap-x-2 gap-y-2.5">
            <button
              v-for="m in months"
              :key="m.key"
              class="pill press"
              :class="{ active: m.key === monthKey(cursor), future: m.date > now }"
              :disabled="m.date > now"
              @click="selectMonth(m.date)"
            >
              <span class="text-[15px] font-semibold">{{ m.label }}</span>
              <span class="star" :class="{ complete: m.complete }">
                <svg viewBox="0 0 32 32" class="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="16" cy="16" r="13" fill="none" class="track" stroke-width="2.5" />
                  <circle
                    v-if="m.done && !m.complete"
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    class="prog"
                    stroke-width="2.5"
                    stroke-linecap="round"
                    :stroke-dasharray="ring(m.done, m.total).dasharray"
                    :stroke-dashoffset="ring(m.done, m.total).dashoffset"
                  />
                </svg>
                <Icon name="star" :size="15" :stroke="0" class="relative" style="fill: currentColor" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pt-6">
      <button class="weekly press mb-5 flex items-center gap-3 rounded-[20px] p-3.5 text-left text-white" @click="playWeekly">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-white/20"><Icon name="medal" :size="24" /></span>
        <span class="min-w-0 flex-1">
          <span class="block text-[15px] font-extrabold leading-tight">Desafio semanal · Mestre</span>
          <span class="block text-[12.5px] opacity-90">{{ weekDone ? 'Concluído nesta semana' : `Pontos em dobro · termina em ${weekLeft}` }}</span>
        </span>
        <span class="shrink-0 rounded-full bg-white px-3.5 py-2 text-[13px] font-bold text-[#a93214]">{{ weeklyActive ? 'Continuar' : weekDone ? 'Rever' : 'Jogar' }}</span>
      </button>
      <div class="flex items-center justify-between px-1">
        <h2 class="text-[21px] font-bold">{{ MONTHS[cursor.getMonth()] }} de {{ cursor.getFullYear() }}</h2>
        <span class="flex items-center gap-2 text-[21px] font-bold tabular-nums">
          <span class="coin"><Icon name="star" :size="14" :stroke="0" style="fill: currentColor" /></span>
          {{ current.done }}/{{ current.total }}
        </span>
      </div>
      <div class="mt-4 grid grid-cols-7 text-center text-[14px] font-medium text-muted">
        <span v-for="(w, wi) in WEEK" :key="wi">{{ w }}</span>
      </div>
      <div class="mt-2 grid grid-cols-7 gap-y-1.5">
        <template v-for="(d, i) in days" :key="i">
          <span v-if="!d" />
          <button
            v-else
            class="day press relative mx-auto flex aspect-square w-full max-w-[48px] items-center justify-center rounded-full text-[19px] font-semibold tabular-nums"
            :class="{ done: d.done, sel: selected === d.key && !d.done, selDone: selected === d.key && d.done, future: d.future }"
            :disabled="d.future"
            :aria-label="`${d.day}${d.done ? ', concluído' : ''}`"
            @click="selected = d.key"
          >
            <Icon v-if="d.done" name="star" :size="24" :stroke="0" style="fill: #f08a00" />
            <span v-else>{{ d.day }}</span>
            <span v-if="d.missed && selected !== d.key" class="dot" />
          </button>
        </template>
      </div>

      <div class="mt-auto pt-6">
        <div v-if="selResult" class="mb-3 text-center text-sm text-muted">Concluído · {{ formatNumber(selResult.score) }} pts · {{ formatTime(selResult.time) }}</div>
        <button class="press flex w-full flex-col items-center rounded-full py-3.5 text-white" style="background: var(--primary-strong)" @click="play">
          <span class="text-[20px] font-bold leading-tight">{{ inProgress ? 'Continuar' : selResult ? 'Jogar novamente' : 'Jogar' }}</span>
          <span class="text-[13px] font-medium opacity-85">{{ formatLongDate(selected) }} · {{ selInfo.name }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  background: radial-gradient(90% 120% at 15% 40%, #3d97f2 0%, #1f6fe0 45%, #1a5fcc 100%);
}
.bokeh {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(170, 220, 255, 0.55), rgba(170, 220, 255, 0) 70%);
  pointer-events: none;
}
.b1 { width: 160px; height: 160px; left: -20px; top: 70px; }
.b2 { width: 70px; height: 70px; left: 90px; top: 150px; }
.b3 { width: 40px; height: 40px; left: 20px; top: 210px; }
.b4 { width: 110px; height: 110px; left: 70px; top: 220px; opacity: 0.6; }
.b5 { width: 26px; height: 26px; left: 140px; top: 110px; }
.b6 { width: 18px; height: 18px; left: 30px; top: 120px; }
.b7 { width: 90px; height: 90px; left: 100px; top: 40px; opacity: 0.5; }
.b8 { width: 14px; height: 14px; left: 160px; top: 260px; }
.b9 { width: 60px; height: 60px; left: -10px; top: 250px; opacity: 0.6; }
.trophy {
  filter: drop-shadow(0 10px 18px rgba(5, 25, 90, 0.45));
}
.trophy.gold {
  filter: drop-shadow(0 10px 22px rgba(255, 190, 0, 0.55));
}
.nav {
  width: 46px;
  height: 46px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav:disabled {
  opacity: 0.35;
}
.pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 44px;
  border-radius: 999px;
  background: rgba(10, 50, 150, 0.28);
  color: #fff;
}
.pill.active {
  background: #fff;
  color: #1c2433;
}
.pill.future {
  opacity: 0.4;
}
.star {
  position: relative;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
}
.track {
  stroke: rgba(255, 255, 255, 0.35);
}
.prog {
  stroke: #2f86f0;
}
.pill:not(.active) .prog {
  stroke: #fff;
}
.pill.active .star {
  color: #c9d3e3;
  background: #eef2f8;
}
.pill.active .track {
  stroke: #dfe6f0;
}
.star.complete {
  background: linear-gradient(135deg, #ffd257, #f5a400);
  color: #fff;
}
.star.complete .track {
  stroke: transparent;
}
.coin {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ffd257, #f5a400);
  color: #f08a00;
}
.weekly {
  background: linear-gradient(120deg, #d8561f 0%, #a93214 100%);
  box-shadow: 0 10px 24px rgba(217, 68, 31, 0.28);
}
.day {
  color: var(--text);
}
.day.done {
  background: linear-gradient(135deg, #ffd257, #f5b400);
}
.day.selDone {
  box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--primary);
}
.day.sel {
  background: var(--primary-strong);
  color: #fff;
}
.day.future {
  color: var(--muted);
}
.dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #b3261e;
}
:global([data-theme='dark']) .daily {
  background: #000;
}
</style>
