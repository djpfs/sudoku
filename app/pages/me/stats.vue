<script setup lang="ts">
import { LEVELS, type Level } from '~/utils/sudoku'

const history = useHistory()
const tab = ref<Level | 'all'>('all')
const tabs = [{ id: 'all' as const, name: 'Todos' }, ...LEVELS.map((l) => ({ id: l.id, name: l.name }))]
const s = computed(() => computeStats(history.value, tab.value === 'all' ? undefined : tab.value))

const sections = computed(() => [
  {
    title: 'Jogos',
    rows: [
      { icon: 'grid', label: 'Jogos iniciados', value: String(s.value.started) },
      { icon: 'trophy', label: 'Jogos vencidos', value: String(s.value.won) },
      { icon: 'target', label: 'Taxa de vitórias', value: `${s.value.winRate}%` },
      { icon: 'star', label: 'Vitórias perfeitas', value: String(s.value.perfect) },
    ],
  },
  {
    title: 'Tempo',
    rows: [
      { icon: 'bolt', label: 'Melhor tempo', value: s.value.bestTime !== null ? formatTime(s.value.bestTime) : '-' },
      { icon: 'clock', label: 'Tempo médio', value: s.value.avgTime !== null ? formatTime(s.value.avgTime) : '-' },
    ],
  },
  {
    title: 'Pontuação',
    rows: [
      { icon: 'medal', label: 'Melhor pontuação', value: formatNumber(s.value.bestScore) },
      { icon: 'chart', label: 'Pontuação média', value: formatNumber(s.value.avgScore) },
    ],
  },
  {
    title: 'Sequência de vitórias',
    rows: [
      { icon: 'flame', label: 'Sequência atual', value: String(s.value.streak) },
      { icon: 'sparkles', label: 'Melhor sequência', value: String(s.value.bestStreak) },
    ],
  },
])
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Estatísticas" back />
    <div class="no-scrollbar sticky top-[calc(env(safe-area-inset-top)+56px)] z-10 flex gap-2 overflow-x-auto px-4 py-3 backdrop-blur-xl" style="background: var(--tab)">
      <button
        v-for="t in tabs"
        :key="t.id"
        class="press shrink-0 rounded-full px-4 py-2 text-sm font-semibold"
        :style="tab === t.id ? { background: 'var(--primary)', color: '#fff' } : { background: 'var(--surface)', color: 'var(--muted)' }"
        @click="tab = t.id"
      >
        {{ t.name }}
      </button>
    </div>
    <div class="flex flex-col gap-5 px-4 pt-3">
      <div v-for="sec in sections" :key="sec.title">
        <div class="px-2 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">{{ sec.title }}</div>
        <div class="grid grid-cols-2 gap-3">
          <div v-for="r in sec.rows" :key="r.label" class="card flex flex-col gap-3 p-4">
            <span class="flex h-9 w-9 items-center justify-center rounded-full" style="background: var(--primary-soft); color: var(--primary)"><Icon :name="r.icon" :size="18" /></span>
            <div>
              <div class="text-[24px] font-extrabold tabular-nums leading-none">{{ r.value }}</div>
              <div class="mt-1 text-[13px] text-muted">{{ r.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
