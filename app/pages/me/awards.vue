<script setup lang="ts">
import type { MatchRecord } from '~/composables/useHistory'

const history = useHistory()

interface Award {
  icon: string
  title: string
  text: string
  progress: (h: MatchRecord[]) => [number, number]
}

const wins = (h: MatchRecord[]) => h.filter((r) => r.result === 'won')
const weeklies = (h: MatchRecord[]) => new Set(wins(h).filter((r) => r.weekly).map((r) => r.weekly)).size
const dailies = (h: MatchRecord[]) => new Set(wins(h).filter((r) => r.daily).map((r) => r.daily)).size

const AWARDS: Award[] = [
  { icon: 'trophy', title: 'Primeira vitória', text: 'Vença sua primeira partida', progress: (h) => [wins(h).length, 1] },
  { icon: 'medal', title: 'Dedicação', text: 'Vença 10 partidas', progress: (h) => [wins(h).length, 10] },
  { icon: 'medal', title: 'Veterano', text: 'Vença 50 partidas', progress: (h) => [wins(h).length, 50] },
  { icon: 'medal', title: 'Lenda do sudoku', text: 'Vença 100 partidas', progress: (h) => [wins(h).length, 100] },
  { icon: 'star', title: 'Perfeição', text: 'Vença sem erros e sem dicas', progress: (h) => [wins(h).filter((r) => !r.zen && !r.mistakes && !r.hints).length, 1] },
  { icon: 'star', title: 'Mestre da precisão', text: 'Vença 10 partidas perfeitas', progress: (h) => [wins(h).filter((r) => !r.zen && !r.mistakes && !r.hints).length, 10] },
  { icon: 'bolt', title: 'Relâmpago', text: 'Vença no Fácil em menos de 3 minutos', progress: (h) => [wins(h).some((r) => !r.zen && r.level === 'easy' && r.time < 180) ? 1 : 0, 1] },
  { icon: 'bolt', title: 'Mente afiada', text: 'Vença no Difícil em menos de 10 minutos', progress: (h) => [wins(h).some((r) => !r.zen && r.level === 'hard' && r.time < 600) ? 1 : 0, 1] },
  { icon: 'sparkles', title: 'Embalado', text: 'Vença 5 partidas seguidas', progress: (h) => [computeStats(h).bestStreak, 5] },
  { icon: 'sparkles', title: 'Imparável', text: 'Vença 15 partidas seguidas', progress: (h) => [computeStats(h).bestStreak, 15] },
  { icon: 'lock', title: 'Especialista', text: 'Desbloqueie o nível Especialista', progress: (h) => [isUnlocked(h, 'expert') ? 1 : 0, 1] },
  { icon: 'lock', title: 'Mestre', text: 'Desbloqueie o nível Mestre', progress: (h) => [isUnlocked(h, 'master') ? 1 : 0, 1] },
  { icon: 'lock', title: 'No extremo', text: 'Desbloqueie o nível Extremo', progress: (h) => [isUnlocked(h, 'extreme') ? 1 : 0, 1] },
  { icon: 'sparkles', title: 'Conquistador', text: 'Vença uma partida no Extremo', progress: (h) => [wins(h).filter((r) => r.level === 'extreme').length, 1] },
  { icon: 'chart', title: 'Placar alto', text: 'Faça 10.000 pontos em uma partida', progress: (h) => [Math.max(0, ...wins(h).map((r) => r.score)), 10000] },
  { icon: 'calendar', title: 'Desafiante', text: 'Conclua um desafio diário', progress: (h) => [dailies(h), 1] },
  { icon: 'calendar', title: 'Semana completa', text: 'Conclua 7 desafios diários', progress: (h) => [dailies(h), 7] },
  { icon: 'calendar', title: 'Colecionador', text: 'Conclua 30 desafios diários', progress: (h) => [dailies(h), 30] },
  { icon: 'flame', title: 'Hábito', text: 'Jogue e vença 3 dias seguidos', progress: (h) => [playStreak(h).best, 3] },
  { icon: 'flame', title: 'Semana em chamas', text: '7 dias seguidos com vitória (ganha uma dica extra por partida)', progress: (h) => [playStreak(h).best, 7] },
  { icon: 'flame', title: 'Quinzena', text: '14 dias seguidos com vitória', progress: (h) => [playStreak(h).best, 14] },
  { icon: 'flame', title: 'Mês dedicado', text: '30 dias seguidos com vitória', progress: (h) => [playStreak(h).best, 30] },
  { icon: 'medal', title: 'Desafiante semanal', text: 'Conclua um desafio semanal', progress: (h) => [weeklies(h), 1] },
  { icon: 'medal', title: 'Mês de desafios', text: 'Conclua 4 desafios semanais', progress: (h) => [weeklies(h), 4] },
  { icon: 'leaf', title: 'Sem pressa', text: 'Vença uma partida no modo zen', progress: (h) => [wins(h).filter((r) => r.zen).length, 1] },
]

const items = computed(() =>
  AWARDS.map((a) => {
    const [cur, max] = a.progress(history.value)
    return { ...a, cur: Math.min(cur, max), max, done: cur >= max }
  }),
)
const doneCount = computed(() => items.value.filter((i) => i.done).length)

const months = computed(() => {
  const map = new Map<string, Set<string>>()
  for (const r of history.value) if (r.daily && r.result === 'won') map.set(r.daily.slice(0, 7), (map.get(r.daily.slice(0, 7)) ?? new Set()).add(r.daily))
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([k, set]) => {
      const [y, m] = k.split('-').map(Number)
      const total = new Date(y!, m!, 0).getDate()
      return { key: k, label: `${MONTHS[m! - 1]} ${y}`, done: set.size, total, complete: set.size >= total }
    })
})
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Prêmios" back />
    <div class="px-4 pt-5">
      <div class="hero flex items-center gap-4 rounded-[24px] p-5 text-white">
        <svg viewBox="0 0 24 24" class="h-16 w-16 shrink-0 drop-shadow-lg"><path d="M6 3h12v6a6 6 0 0 1-12 0Z" fill="#ffd257" /><path d="M6 5H3a4 4 0 0 0 4 5M18 5h3a4 4 0 0 1-4 5" fill="none" stroke="#ffd257" stroke-width="2" /><path d="M10.5 14h3v4h-3Z" fill="#e8a400" /><rect x="7" y="18" width="10" height="3.5" rx="1" fill="#ffd257" /></svg>
        <div>
          <div class="text-sm font-semibold uppercase tracking-wider opacity-80">Conquistas</div>
          <div class="text-[30px] font-extrabold leading-tight">{{ doneCount }}/{{ items.length }}</div>
        </div>
      </div>

      <div v-if="months.length" class="mt-6">
        <div class="px-2 pb-2 text-[13px] font-semibold uppercase tracking-wider text-muted">Troféus dos desafios diários</div>
        <div class="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          <div v-for="m in months" :key="m.key" class="card flex w-32 shrink-0 flex-col items-center p-4 text-center">
            <Icon name="trophy" :size="36" :style="{ color: m.complete ? '#f5b400' : 'var(--muted)' }" />
            <div class="mt-2 text-[13px] font-bold">{{ m.label }}</div>
            <div class="text-[12px] text-muted">{{ m.done }}/{{ m.total }} dias</div>
          </div>
        </div>
      </div>

      <div class="px-2 pb-2 pt-6 text-[13px] font-semibold uppercase tracking-wider text-muted">Conquistas</div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div v-for="a in items" :key="a.title" class="card flex flex-col items-center p-4 text-center" :class="{ 'opacity-60': !a.done }">
          <span
            class="flex h-14 w-14 items-center justify-center rounded-full"
            :style="a.done ? { background: 'linear-gradient(135deg,#ffd257,#f5a400)', color: '#7a4a00' } : { background: 'var(--surface-2)', color: 'var(--muted)' }"
          >
            <Icon :name="a.icon" :size="26" />
          </span>
          <div class="mt-3 text-[14px] font-bold leading-tight">{{ a.title }}</div>
          <div class="mt-1 text-[12px] leading-snug text-muted">{{ a.text }}</div>
          <div v-if="!a.done" class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface2">
            <div class="h-full rounded-full bg-primary" :style="{ width: (a.cur / a.max) * 100 + '%' }" />
          </div>
          <div v-else class="mt-3 flex items-center gap-1 text-[12px] font-bold text-primary"><Icon name="check" :size="14" :stroke="3" />Conquistado</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(140deg, #ff9f0a 0%, #ff375f 100%);
  box-shadow: 0 14px 34px rgba(255, 80, 60, 0.3);
}
</style>
