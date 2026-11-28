<script setup lang="ts">
defineProps<{ values: (number | string)[]; mark?: number[]; accent?: number[] }>()
</script>

<template>
  <div class="mini grid grid-cols-9">
    <span
      v-for="(v, i) in values"
      :key="i"
      class="flex aspect-square items-center justify-center text-[13px] font-semibold"
      :class="{ r: i % 9 === 2 || i % 9 === 5, b: Math.floor(i / 9) === 2 || Math.floor(i / 9) === 5, mark: mark?.includes(i), accent: accent?.includes(i) }"
    >
      {{ v || '' }}
    </span>
  </div>
</template>

<style scoped>
.mini {
  border: 2px solid var(--board-strong);
  border-radius: 8px;
  overflow: hidden;
  background: var(--cell);
}
.mini span {
  border-right: 1px solid var(--board-line);
  border-bottom: 1px solid var(--board-line);
  color: var(--given);
}
.mini .r {
  border-right: 2px solid var(--board-strong);
}
.mini .b {
  border-bottom: 2px solid var(--board-strong);
}
.mini .mark {
  background: var(--cell-area);
}
.mini .accent {
  background: var(--cell-sel);
  color: var(--user);
  font-weight: 800;
}
</style>
