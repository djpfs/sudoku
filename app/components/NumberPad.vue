<script setup lang="ts">
const { game, ui, input, toggleLock, solution } = useGame()
const settings = useSettings()

const counts = computed(() => {
  const c = Array(10).fill(0)
  const g = game.value
  if (!g) return c
  g.values.forEach((v, i) => {
    if (v && v === solution.value[i]) c[v]++
  })
  return c
})

let timer: ReturnType<typeof setTimeout> | null = null
let longPressed = false

function down(d: number) {
  longPressed = false
  if (!settings.value.sameNumberInput) return
  timer = setTimeout(() => {
    longPressed = true
    toggleLock(d)
  }, 420)
}

function up(d: number) {
  if (timer) clearTimeout(timer)
  timer = null
  if (longPressed) return
  if (ui.lockedDigit !== null) {
    if (ui.lockedDigit === d) toggleLock(d)
    else ui.lockedDigit = d
    return
  }
  input(d)
}

function cancel() {
  if (timer) clearTimeout(timer)
  timer = null
}
</script>

<template>
  <div class="grid grid-cols-9">
    <button
      v-for="d in 9"
      :key="d"
      type="button"
      class="pad press relative flex flex-col items-center justify-center rounded-2xl py-1.5"
      :class="{ 'is-locked': ui.lockedDigit === d, focus: ui.lockedDigit === null && ui.focusDigit === d, gone: settings.hideUsed && counts[d] >= 9, big: settings.bigNumbers }"
      :disabled="settings.hideUsed && counts[d] >= 9"
      :aria-label="`Número ${d}, faltam ${9 - counts[d]}`"
      :aria-pressed="ui.lockedDigit === d || ui.focusDigit === d"
      @pointerdown="down(d)"
      @pointerup="up(d)"
      @pointerleave="cancel"
      @contextmenu.prevent
      @click="(e: MouseEvent) => e.detail === 0 && input(d)"
    >
      <span class="digit">{{ d }}</span>
      <span v-if="settings.showRemaining" class="left">{{ 9 - counts[d] }}</span>
    </button>
  </div>
</template>

<style scoped>
.pad {
  color: var(--primary);
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
}
.pad {
  min-height: clamp(58px, calc(100dvh - 640px), 104px);
}
.digit {
  font-size: clamp(32px, min(12vw, 7dvh), 56px);
  line-height: 1.05;
  font-weight: 400;
}
.left {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  min-height: 14px;
}
.focus {
  background: var(--primary-soft);
}
.big .left {
  font-size: 13px;
}
.is-locked {
  background: var(--primary-strong);
  color: #fff;
}
.is-locked .left {
  color: rgba(255, 255, 255, 0.8);
}
.gone {
  visibility: hidden;
}
@media (min-width: 1024px) {
  .digit {
    font-size: 40px;
  }
}
</style>
