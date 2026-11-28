<script setup lang="ts">
import type { Cells } from '~/utils/lessons'

const props = defineProps<{
  values: number[]
  notes?: Cells
  area?: number[]
  focus?: number[]
  same?: number[]
  keep?: Cells
  drop?: Cells
  fill?: Record<number, number>
}>()

const areaSet = computed(() => new Set(props.area ?? []))
const focusSet = computed(() => new Set(props.focus ?? []))
const sameSet = computed(() => new Set(props.same ?? []))

function cellNotes(i: number) {
  const base = props.notes?.[i] ?? []
  const extra = props.drop?.[i] ?? []
  return new Set([...base, ...extra])
}

function noteClass(i: number, d: number) {
  if (props.drop?.[i]?.includes(d)) return 'n-drop'
  if (props.keep?.[i]?.includes(d)) return 'n-keep'
  return ''
}
</script>

<template>
  <div class="mini grid grid-cols-9">
    <span
      v-for="(v, i) in values"
      :key="i"
      class="cell relative flex aspect-square items-center justify-center"
      :class="{
        r: i % 9 === 2 || i % 9 === 5,
        b: Math.floor(i / 9) === 2 || Math.floor(i / 9) === 5,
        area: areaSet.has(i),
        focus: focusSet.has(i) || (fill && fill[i] !== undefined),
        same: sameSet.has(i),
      }"
    >
      <span v-if="fill && fill[i] !== undefined" :key="'f' + i + fill[i]" class="num filled">{{ fill[i] }}</span>
      <span v-else-if="v" class="num">{{ v }}</span>
      <span v-else-if="cellNotes(i).size" class="notes">
        <span v-for="d in 9" :key="d" :class="noteClass(i, d)">{{ cellNotes(i).has(d) ? d : '' }}</span>
      </span>
    </span>
  </div>
</template>

<style scoped>
.mini {
  border: 2px solid var(--board-strong);
  border-radius: 10px;
  overflow: hidden;
  background: var(--cell);
  container-type: inline-size;
}
.cell {
  border-right: 1px solid var(--board-line);
  border-bottom: 1px solid var(--board-line);
  transition: background-color 0.3s ease;
}
.cell:nth-child(9n) {
  border-right: none;
}
.cell:nth-last-child(-n + 9) {
  border-bottom: none;
}
.r {
  border-right: 2px solid var(--board-strong);
}
.b {
  border-bottom: 2px solid var(--board-strong);
}
.area {
  background: var(--cell-area);
}
.same {
  background: var(--cell-same);
}
.focus {
  background: var(--cell-sel);
}
.num {
  font-size: 6.4cqw;
  line-height: 1;
  color: var(--given);
}
.filled {
  color: var(--user);
  font-weight: 600;
  animation: pop 0.6s cubic-bezier(0.2, 1.6, 0.4, 1);
}
:global([data-theme='dark']) .focus .num {
  color: #fff;
}
.notes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  width: 100%;
  height: 100%;
  padding: 1px;
  font-size: 2.6cqw;
  line-height: 1;
  font-weight: 600;
  color: var(--note);
}
.notes > span {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
}
.n-keep {
  background: #2fb36b;
  color: #fff;
}
.n-drop {
  background: var(--danger);
  color: #fff;
  text-decoration: line-through;
}
@keyframes pop {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
