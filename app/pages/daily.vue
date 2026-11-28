<script setup lang="ts">
import { levelInfo } from '~/utils/sudoku'

const { game, isActive, start } = useGame()
const history = useHistory()
const now = new Date()
const today = dateKey(now)
const cursor = ref(new Date(now.getFullYear(), now.getMonth(), 1))
const selected = ref(today)

const minMonth = new Date(now.getFullYear() - 1, now.getMonth(), 1)
const canPrev = computed(() => cursor.value > minMonth)
const canNext = computed(() => cursor.value.getFullYear() < now.getFullYear() || cursor.value.getMonth() < now.getMonth())

function shift(n: number) {
  const c = cursor.value
  cursor.value = new Date(c.getFullYear(), c.getMonth() + n, 1)
  const last = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 0)
  selected.value = dateKey(last < now ? last : now)
}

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

const days = computed(() => {
  const y = cursor.value.getFullYear()
  const m = cursor.value.getMonth()
  const first = new Date(y, m, 1).getDay()
  const total = new Date(y, m + 1, 0).getDate()
  const cells: ({ key: string; day: number; future: boolean; done: boolean } | null)[] = Array(first).fill(null)
  for (let d = 1; d <= total; d++) {
    const key = dateKey(new Date(y, m, d))
    cells.push({ key, day: d, future: key > today, done: wonDays.value.has(key) })
  }
  return cells
})

const monthTotal = computed(() => days.value.filter(Boolean).length)
const monthDone = computed(() => days.value.filter((d) => d?.done).length)
const selInfo = computed(() => levelInfo(dailyLevel(selected.value)))
const selResult = computed(() => wonDays.value.get(selected.value))
const inProgress = computed(() => isActive.value && game.value?.daily === selected.value)

async function play() {
  if (inProgress.value) return navigateTo('/game')
  await start(selInfo.value.id, selected.value)
  navigateTo('/game')
}
</script>

<template>
  <div class="mx-auto flex min-h-[100dvh] max-w-xl flex-col pb-[calc(env(safe-area-inset-bottom)+90px)]">
    <PageHeader title="Desafios diários" />

    <div class="daily-hero mx-4 mt-4 overflow-hidden rounded-[24px] p-5 text-white">
      <div class="flex items-center gap-4">
        <svg viewBox="0 0 80 80" class="h-20 w-20 shrink-0 drop-shadow-lg">
          <path d="M22 10h36v20a18 18 0 0 1-36 0Z" :fill="monthDone === monthTotal ? '#ffd257' : '#ffffff55'" />
          <path d="M22 16H12a10 10 0 0 0 10 14M58 16h10a10 10 0 0 1-10 14" fill="none" :stroke="monthDone === monthTotal ? '#ffd257' : '#ffffff55'" stroke-width="5" />
          <rect x="36" y="46" width="8" height="12" :fill="monthDone === monthTotal ? '#e7a800' : '#ffffff40'" />
          <rect x="24" y="58" width="32" height="10" rx="3" :fill="monthDone === monthTotal ? '#ffd257' : '#ffffff55'" />
        </svg>
        <div class="flex-1">
          <div class="text-sm font-semibold uppercase tracking-wider opacity-80">Troféu de {{ MONTHS[cursor.getMonth()] }}</div>
          <div class="text-[28px] font-extrabold leading-tight">{{ monthDone }}/{{ monthTotal }}</div>
          <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
            <div class="h-full rounded-full bg-white transition-all" :style="{ width: (monthDone / monthTotal) * 100 + '%' }" />
          </div>
        </div>
      </div>
    </div>

    <div class="card mx-4 mt-4 p-4">
      <div class="mb-3 flex items-center justify-between">
        <button class="press flex h-10 w-10 items-center justify-center rounded-full text-primary disabled:opacity-30" :disabled="!canPrev" aria-label="Mês anterior" @click="shift(-1)">
          <Icon name="chevronLeft" :size="22" :stroke="2.4" />
        </button>
        <div class="text-[17px] font-bold">{{ MONTHS[cursor.getMonth()] }} {{ cursor.getFullYear() }}</div>
        <button class="press flex h-10 w-10 items-center justify-center rounded-full text-primary disabled:opacity-30" :disabled="!canNext" aria-label="Próximo mês" @click="shift(1)">
          <Icon name="chevron" :size="22" :stroke="2.4" />
        </button>
      </div>
      <div class="grid grid-cols-7 gap-y-1 text-center text-[12px] font-semibold text-muted">
        <span v-for="(w, wi) in ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']" :key="wi">{{ w }}</span>
      </div>
      <div class="mt-1 grid grid-cols-7 gap-1">
        <template v-for="(d, i) in days" :key="i">
          <span v-if="!d" />
          <button
            v-else
            class="day press relative mx-auto flex aspect-square w-full max-w-[46px] items-center justify-center rounded-full text-[15px] font-semibold"
            :class="{ done: d.done, sel: selected === d.key, future: d.future, today: d.key === today }"
            :disabled="d.future"
            @click="selected = d.key"
          >
            <Icon v-if="d.done" name="star" :size="20" :stroke="0" style="fill: currentColor" />
            <span v-else>{{ d.day }}</span>
          </button>
        </template>
      </div>
    </div>

    <div class="sticky bottom-[calc(env(safe-area-inset-bottom)+72px)] mx-0 mt-auto px-4 pb-3 pt-4" style="background: linear-gradient(to bottom, transparent, var(--bg) 22%)">
      <div class="mb-3 text-center">
        <div class="text-[15px] font-semibold">{{ formatLongDate(selected) }} · {{ selInfo.name }}</div>
        <div v-if="selResult" class="mt-1 text-sm text-muted">Concluído · {{ formatNumber(selResult.score) }} pts · {{ formatTime(selResult.time) }}</div>
      </div>
      <button class="press w-full rounded-full py-[18px] text-[19px] font-bold text-white" style="background: var(--primary)" @click="play">
        {{ inProgress ? 'Continuar' : selResult ? 'Jogar novamente' : 'Jogar' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.daily-hero {
  background: linear-gradient(140deg, #2f86f0 0%, #6b4dfa 100%);
  box-shadow: 0 14px 34px rgba(60, 80, 240, 0.3);
}
.day {
  color: var(--text);
}
.day.today:not(.sel) {
  color: var(--primary);
}
.day.done {
  color: var(--primary);
  background: var(--primary-soft);
}
.day.sel {
  background: var(--primary);
  color: #fff;
}
.day.future {
  color: var(--muted);
  opacity: 0.45;
}
</style>
