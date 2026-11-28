<script setup lang="ts">
import { LEVELS, type Level } from '~/utils/sudoku'

const history = useHistory()
const tab = ref<Level | 'all'>('all')
const tabs = [{ id: 'all' as const, name: 'Todos' }, ...LEVELS.map((l) => ({ id: l.id, name: l.name }))]
const s = computed(() => computeStats(history.value, tab.value === 'all' ? undefined : tab.value))

const recent = computed(() =>
  history.value
    .filter((r) => r.result === 'won' && !r.zen && (tab.value === 'all' || r.level === tab.value))
    .sort((a, b) => a.finishedAt - b.finishedAt)
    .slice(-20),
)
const shortDate = (ts: number) => new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
const chartLabels = computed(() => recent.value.map((r) => `${shortDate(r.finishedAt)} · ${levelName(r.level)}`))
const levelName = (id: Level) => LEVELS.find((l) => l.id === id)?.name ?? ''
const minutes = (v: number) => (v >= 60 ? `${Math.round(v / 60)}min` : `${Math.round(v)}s`)
const compact = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace('.', ',')} mil` : String(Math.round(v)))
const days = computed(() => playStreak(history.value))
const counts = computed(() => {
  const m = new Map<string, number>()
  for (const r of history.value) if (r.result === 'won') m.set(dateKey(new Date(r.finishedAt)), (m.get(dateKey(new Date(r.finishedAt))) ?? 0) + 1)
  return m
})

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
    title: 'Vitórias consecutivas',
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
        :style="tab === t.id ? { background: 'var(--primary-strong)', color: '#fff' } : { background: 'var(--surface)', color: 'var(--muted)' }"
        @click="tab = t.id"
      >
        {{ t.name }}
      </button>
    </div>
    <div class="flex flex-col gap-5 px-4 pt-3">
      <div>
        <div class="px-2 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Dias seguidos jogando</div>
        <div class="card p-4">
          <div class="mb-4 grid grid-cols-3 gap-2 text-center">
            <div><div class="text-[26px] font-extrabold tabular-nums leading-none">{{ days.current }}</div><div class="mt-1 text-[12px] text-muted">Sequência atual</div></div>
            <div><div class="text-[26px] font-extrabold tabular-nums leading-none">{{ days.best }}</div><div class="mt-1 text-[12px] text-muted">Melhor sequência</div></div>
            <div><div class="text-[26px] font-extrabold tabular-nums leading-none">{{ counts.size }}</div><div class="mt-1 text-[12px] text-muted">Dias com vitória</div></div>
          </div>
          <ActivityGrid :counts="counts" />
        </div>
      </div>

      <div>
        <div class="px-2 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Tempo por partida</div>
        <div class="card p-4">
          <BarChart v-if="recent.length >= 2" :values="recent.map((r) => r.time)" :labels="chartLabels" :format="minutes" title="Tempo das últimas vitórias" />
          <p v-else class="py-6 text-center text-sm text-muted">Vença pelo menos 2 partidas{{ tab === 'all' ? '' : ' neste nível' }} para ver o gráfico.</p>
          <p v-if="recent.length >= 2" class="mt-2 text-center text-[12px] text-muted">Últimas {{ recent.length }} vitórias, da mais antiga para a mais recente. Toque nas barras para ver detalhes.</p>
        </div>
      </div>

      <div>
        <div class="px-2 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Evolução da pontuação</div>
        <div class="card p-4">
          <LineChart v-if="recent.length >= 2" :values="recent.map((r) => r.score)" :labels="chartLabels" :format="compact" title="Pontuação das últimas vitórias" />
          <p v-else class="py-6 text-center text-sm text-muted">Vença pelo menos 2 partidas{{ tab === 'all' ? '' : ' neste nível' }} para ver o gráfico.</p>
        </div>
      </div>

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
