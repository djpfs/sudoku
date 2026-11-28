<script setup lang="ts">
const props = defineProps<{ counts: Map<string, number>; weeks?: number }>()
const weeks = props.weeks ?? 15
const active = ref<{ key: string; n: number; col: number; row: number } | null>(null)
const today = new Date()
const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (6 - today.getDay()))
const columns = computed(() =>
  Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (weeks - 1 - w) * 7 - (6 - d))
      const key = dateKey(date)
      return { key, n: props.counts.get(key) ?? 0, future: date > today }
    }),
  ),
)
const level = (n: number) => (n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : 3)
const total = computed(() => [...props.counts.values()].reduce((a, b) => a + b, 0))
</script>

<template>
  <figure class="relative" role="img" :aria-label="`Atividade das últimas ${weeks} semanas: ${total} vitórias`" @pointerleave="active = null">
    <div class="flex gap-[3px]">
      <div class="mr-1 grid grid-rows-7 gap-[3px] text-[9px] text-muted">
        <span v-for="(d, i) in ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']" :key="i" class="flex items-center leading-none">{{ i % 2 ? d : '' }}</span>
      </div>
      <div v-for="(col, c) in columns" :key="c" class="grid flex-1 grid-rows-7 gap-[3px]">
        <span
          v-for="(cell, r) in col"
          :key="cell.key"
          class="cell aspect-square rounded-[3px]"
          :class="['l' + level(cell.n), { future: cell.future }]"
          @pointerenter="!cell.future && (active = { ...cell, col: c, row: r })"
          @pointerdown="!cell.future && (active = { ...cell, col: c, row: r })"
        />
      </div>
    </div>
    <div class="mt-2 flex items-center justify-end gap-1.5 text-[11px] text-muted">
      Menos<span v-for="l in 4" :key="l" class="cell h-2.5 w-2.5 rounded-[3px]" :class="'l' + (l - 1)" />Mais
    </div>
    <div v-if="active" class="tip" :style="{ left: `${((active.col + 0.5) / weeks) * 100}%`, top: `${(active.row / 7) * 85}%` }">
      <b>{{ active.n }} {{ active.n === 1 ? 'vitória' : 'vitórias' }}</b><span>{{ formatLongDate(active.key) }}</span>
    </div>
  </figure>
</template>

<style scoped>
.cell.l0 {
  background: var(--surface-2);
}
.cell.l1 {
  background: color-mix(in srgb, var(--primary) 40%, var(--surface-2));
}
.cell.l2 {
  background: color-mix(in srgb, var(--primary) 70%, var(--surface-2));
}
.cell.l3 {
  background: var(--primary);
}
.cell.future {
  opacity: 0.3;
}
.tip {
  position: absolute;
  transform: translate(-50%, calc(-100% - 6px));
  background: var(--text);
  color: var(--bg);
  border-radius: 10px;
  padding: 5px 9px;
  font-size: 12px;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: var(--shadow);
}
.tip span {
  opacity: 0.8;
  font-size: 11px;
}
</style>
