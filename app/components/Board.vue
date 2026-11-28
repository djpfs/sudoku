<script setup lang="ts">
import { BOX, candidatesOf, COL, PEERS, ROW } from '~/utils/sudoku'

const { game, ui, fx, solution, given, select, describe } = useGame()
const settings = useSettings()

const boxes = Array.from({ length: 9 }, (_, b) =>
  Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)),
)

const selValue = computed(() => {
  if (ui.lockedDigit !== null) return ui.lockedDigit
  const cellValue = ui.selected !== null && game.value ? game.value.values[ui.selected] ?? 0 : 0
  if (cellValue) return cellValue
  return ui.focusDigit ?? 0
})

const possible = computed(() => {
  const set = new Set<number>()
  const g = game.value
  const d = ui.lockedDigit ?? ui.focusDigit
  if (!g || !d || !settings.value.highlightPossible) return set
  if (ui.selected !== null && g.values[ui.selected] && ui.lockedDigit === null) return set
  const bit = 1 << d
  for (let i = 0; i < 81; i++) if (!g.values[i] && candidatesOf(g.values, i) & bit) set.add(i)
  return set
})

const conflicts = computed(() => {
  const set = new Set<number>()
  const g = game.value
  if (!g || !settings.value.highlightDuplicates) return set
  for (let i = 0; i < 81; i++) {
    const v = g.values[i]
    if (!v) continue
    for (const p of PEERS[i]!) if (g.values[p] === v) set.add(i)
  }
  return set
})

const hintFocus = computed(() => new Set(ui.hint?.focus ?? []))

const waveDelay = computed(() => {
  const map = new Map<number, number>()
  for (const w of fx.waves) {
    for (const c of w.cells) {
      const d = Math.abs(ROW(c) - ROW(w.origin)) + Math.abs(COL(c) - COL(w.origin))
      map.set(c, d * 45)
    }
  }
  return map
})

const popped = computed(() => new Set(fx.pops.flatMap((p) => p.cells)))

function cellClass(i: number) {
  const g = game.value!
  const v = g.values[i]!
  const s = ui.selected
  const cls: string[] = []
  const wrong = v && v !== solution.value[i]
  if (s === i) cls.push('is-sel')
  else if (ui.hint && hintFocus.value.has(i)) cls.push('is-hint')
  else if (settings.value.autoCheck && wrong) cls.push('is-wrong-bg')
  else if (settings.value.highlightIdentical && selValue.value && v === selValue.value) cls.push('is-same')
  else if (possible.value.has(i)) cls.push('is-possible')
  else if (settings.value.highlightAreas && s !== null && ui.lockedDigit === null && (ROW(i) === ROW(s) || COL(i) === COL(s) || BOX(i) === BOX(s))) cls.push('is-area')
  if (given.value[i]) cls.push('is-given')
  else if (v) cls.push('is-user')
  if ((settings.value.autoCheck && wrong) || (conflicts.value.has(i) && !given.value[i])) cls.push('is-error')
  else if (conflicts.value.has(i)) cls.push('is-conflict')
  if (waveDelay.value.has(i)) cls.push('is-wave')
  if (popped.value.has(i)) cls.push('is-pop')
  return cls
}

const shaking = ref(false)
watch(
  () => fx.shake,
  () => {
    shaking.value = false
    requestAnimationFrame(() => {
      shaking.value = true
      setTimeout(() => (shaking.value = false), 400)
    })
  },
)

const floatPos = (cell: number) => ({ left: `${(COL(cell) + 0.5) * (100 / 9)}%`, top: `${(ROW(cell) + 0.5) * (100 / 9)}%` })
</script>

<template>
  <div v-if="game" class="board-wrap" :class="{ shake: shaking, big: settings.bigNumbers }">
    <div class="board" role="group" aria-label="Tabuleiro de sudoku">
      <div v-for="(cells, b) in boxes" :key="b" class="box" role="group" :aria-label="`Bloco ${b + 1}`">
        <button
          v-for="i in cells"
          :key="i"
          type="button"
          class="cell"
          :class="cellClass(i)"
          :style="waveDelay.has(i) ? { animationDelay: waveDelay.get(i) + 'ms' } : undefined"
          :aria-current="ui.selected === i ? 'true' : undefined"
          :aria-label="describe(i) + (possible.has(i) ? `, ${ui.lockedDigit ?? ui.focusDigit} pode entrar aqui` : '')"
          @pointerdown.prevent="select(i)"
        >
          <span v-if="game.values[i]" class="num">{{ game.values[i] }}</span>
          <span v-else-if="game.notes[i]" class="notes">
            <span v-for="d in 9" :key="d" :class="{ hit: settings.highlightIdentical && selValue === d }">{{ game.notes[i]! & (1 << d) ? d : '' }}</span>
          </span>
        </button>
      </div>
    </div>
    <div class="pointer-events-none absolute inset-0">
      <span v-for="f in fx.floats" :key="f.id" class="float" :style="floatPos(f.cell)">{{ f.text }}</span>
    </div>
    <div class="pointer-events-none absolute inset-x-0 top-[36%] flex justify-center">
      <Transition name="pop">
        <div v-if="fx.toast" :key="fx.toast.id" class="toast">{{ fx.toast.text }}</div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.board-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  container-type: inline-size;
}
.board {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  gap: 2px;
  background: var(--board-strong);
  border: 2px solid var(--board-strong);
  border-radius: 10px;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
.box {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: var(--board-line);
}
.cell {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--cell);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  outline: none;
  transition: background-color 0.15s ease;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}
.num {
  font-size: 7.2cqw;
  line-height: 1;
  font-weight: 400;
  color: var(--given);
}
.is-user .num {
  color: var(--user);
  font-weight: 500;
}
.is-error .num {
  color: var(--error);
}
.is-conflict .num {
  color: var(--error);
}
.is-area {
  background: var(--cell-area);
}
.is-same {
  background: var(--cell-same);
}
.is-sel {
  background: var(--cell-sel);
}
.is-possible {
  background: var(--cell-possible);
}
.is-possible::after {
  content: '';
  position: absolute;
  width: 18%;
  height: 18%;
  border-radius: 999px;
  background: var(--primary-strong);
  opacity: 0.55;
}
.is-hint {
  background: var(--cell-hint);
}
.is-wrong-bg {
  background: var(--error-bg);
}
:global([data-theme='dark']) .is-sel .num {
  color: #fff;
}
.big .num {
  font-size: 8.4cqw;
  font-weight: 500;
}
.big .notes {
  font-size: 3cqw;
  font-weight: 700;
}
.notes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(3, minmax(0, 1fr));
  width: 100%;
  height: 100%;
  padding: 1px;
  font-size: 2.5cqw;
  line-height: 1;
  color: var(--note);
  font-weight: 500;
}
.notes > span {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
}
.notes > .hit:not(:empty) {
  background: var(--primary-strong);
  color: #fff;
}
.is-wave {
  animation: wave 0.6s ease both;
}
@keyframes wave {
  0% {
    background: var(--cell);
  }
  40% {
    background: var(--primary-strong);
  }
  100% {
  }
}
.is-wave .num {
  animation: wavenum 0.6s ease both;
  animation-delay: inherit;
}
@keyframes wavenum {
  40% {
    color: #fff;
    transform: scale(1.15);
  }
}
.is-pop .num {
  animation: pop 0.7s cubic-bezier(0.2, 1.6, 0.4, 1);
}
@keyframes pop {
  0% {
    transform: scale(1);
  }
  35% {
    transform: scale(1.45);
    color: var(--primary);
  }
  100% {
    transform: scale(1);
  }
}
.float {
  position: absolute;
  transform: translate(-50%, -50%);
  font-weight: 800;
  font-size: 4.2cqw;
  color: var(--primary);
  text-shadow: 0 1px 6px var(--bg);
  animation: rise 1.05s ease-out forwards;
  white-space: nowrap;
}
@keyframes rise {
  0% {
    opacity: 0;
    transform: translate(-50%, -30%) scale(0.8);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -70%) scale(1.1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -190%) scale(1);
  }
}
.toast {
  background: var(--primary-strong);
  color: #fff;
  padding: 10px 20px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 18px;
  box-shadow: 0 10px 30px rgba(47, 123, 240, 0.45);
  pointer-events: none;
  white-space: nowrap;
}
.shake .board {
  animation: shake 0.35s ease;
}
@keyframes shake {
  20%,
  60% {
    transform: translateX(-4px);
  }
  40%,
  80% {
    transform: translateX(4px);
  }
}
</style>
