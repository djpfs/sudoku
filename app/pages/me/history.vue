<script setup lang="ts">
import { levelInfo } from '~/utils/sudoku'

const history = useHistory()
const filter = ref<'all' | 'won' | 'lost'>('all')
const confirm = ref(false)

const list = computed(() =>
  [...history.value]
    .filter((r) => filter.value === 'all' || (filter.value === 'won' ? r.result === 'won' : r.result !== 'won'))
    .sort((a, b) => b.finishedAt - a.finishedAt),
)

const label = { won: 'Vitória', lost: 'Derrota', abandoned: 'Abandonado' }
const color = { won: 'var(--primary)', lost: 'var(--danger)', abandoned: 'var(--muted)' }

function clear() {
  history.value = []
  confirm.value = false
}
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Histórico de partidas" back>
      <template #right>
        <button v-if="history.length" class="press flex h-10 w-10 items-center justify-center rounded-full text-muted" aria-label="Limpar histórico" @click="confirm = true">
          <Icon name="trash" :size="21" />
        </button>
      </template>
    </PageHeader>
    <div class="px-4 pt-4">
      <div class="card grid grid-cols-3 gap-1 p-1">
        <button
          v-for="f in [{ id: 'all', l: 'Todas' }, { id: 'won', l: 'Vitórias' }, { id: 'lost', l: 'Derrotas' }] as const"
          :key="f.id"
          class="press rounded-[16px] py-2.5 text-sm font-semibold"
          :style="filter === f.id ? { background: 'var(--primary-strong)', color: '#fff' } : { color: 'var(--muted)' }"
          @click="filter = f.id"
        >
          {{ f.l }}
        </button>
      </div>

      <div v-if="!list.length" class="flex flex-col items-center py-20 text-center text-muted">
        <Icon name="history" :size="48" :stroke="1.5" />
        <p class="mt-3 font-medium">Nenhuma partida por aqui ainda.</p>
      </div>

      <TransitionGroup tag="div" name="fade" class="mt-4 flex flex-col gap-3">
        <div v-for="r in list" :key="r.id + r.finishedAt" class="card flex items-center gap-4 p-4">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" :style="{ background: r.result === 'won' ? 'var(--primary-soft)' : 'var(--surface-2)', color: color[r.result] }">
            <Icon :name="r.result === 'won' ? 'trophy' : r.result === 'lost' ? 'close' : 'pause'" :size="21" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-bold">{{ levelInfo(r.level).name }}</span>
              <span v-if="r.daily" class="rounded-full px-2 py-0.5 text-[11px] font-bold" style="background: var(--primary-soft); color: var(--primary)">Diário</span>
            </div>
            <div class="mt-0.5 text-[13px] text-muted">{{ formatDateTime(r.finishedAt) }} · {{ r.mistakes }} {{ r.mistakes === 1 ? 'erro' : 'erros' }}</div>
          </div>
          <div class="text-right">
            <div class="font-extrabold tabular-nums" :style="{ color: color[r.result] }">{{ r.result === 'won' ? formatNumber(r.score) : label[r.result] }}</div>
            <div class="mt-0.5 flex items-center justify-end gap-1 text-[13px] tabular-nums text-muted"><Icon name="clock" :size="13" />{{ formatTime(r.time) }}</div>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <Sheet v-model="confirm">
      <div class="p-6 text-center">
        <h3 class="text-xl font-bold">Limpar histórico?</h3>
        <p class="mt-2 text-sm text-muted">As estatísticas, prêmios e níveis desbloqueados também serão zerados.</p>
        <button class="press mt-6 w-full rounded-full py-4 font-bold text-white" style="background: var(--danger)" @click="clear">Limpar</button>
        <button class="press mt-2 w-full rounded-full py-4 font-semibold text-primary" @click="confirm = false">Cancelar</button>
      </div>
    </Sheet>
  </div>
</template>
