<script setup lang="ts">
const props = defineProps<{ values: number[]; labels: string[]; format: (v: number) => string; title: string }>()
const active = ref<number | null>(null)
const W = 320
const H = 150
const PAD = { top: 18, right: 4, bottom: 4, left: 34 }
const max = computed(() => Math.max(1, ...props.values))
const ticks = computed(() => [0, max.value / 2, max.value])
const step = computed(() => (W - PAD.left - PAD.right) / Math.max(1, props.values.length))
const barW = computed(() => Math.max(4, Math.min(22, step.value - 2)))
const y = (v: number) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / max.value)
const x = (i: number) => PAD.left + step.value * i + (step.value - barW.value) / 2
function bar(i: number) {
  const top = y(props.values[i]!)
  const h = Math.max(2, H - PAD.bottom - top)
  const w = barW.value
  const r = Math.min(4, w / 2, h)
  const x0 = x(i)
  const y0 = H - PAD.bottom - h
  return `M${x0},${y0 + h} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + w - r} Q${x0 + w},${y0} ${x0 + w},${y0 + r} V${y0 + h} Z`
}
const summary = computed(() => props.values.map((v, i) => `${props.labels[i]}: ${props.format(v)}`).join('; '))
</script>

<template>
  <figure class="relative" :aria-label="`${title}. ${summary}`" role="img">
    <svg :viewBox="`0 0 ${W} ${H}`" class="w-full overflow-visible" @pointerleave="active = null">
      <g v-for="t in ticks" :key="t">
        <line :x1="PAD.left" :x2="W - PAD.right" :y1="y(t)" :y2="y(t)" class="grid" />
        <text :x="PAD.left - 6" :y="y(t) + 3.5" text-anchor="end" class="axis">{{ format(t) }}</text>
      </g>
      <path v-for="(v, i) in values" :key="i" :d="bar(i)" class="bar" :class="{ dim: active !== null && active !== i }" />
      <rect
        v-for="(v, i) in values"
        :key="'h' + i"
        :x="PAD.left + step * i"
        :y="PAD.top"
        :width="step"
        :height="H - PAD.top - PAD.bottom"
        fill="transparent"
        @pointerenter="active = i"
        @pointerdown="active = i"
      />
    </svg>
    <div v-if="active !== null" class="tip" :style="{ left: `${((x(active) + barW / 2) / W) * 100}%`, top: `${(y(values[active]!) / H) * 100}%` }">
      <b>{{ format(values[active]!) }}</b><span>{{ labels[active] }}</span>
    </div>
  </figure>
</template>

<style scoped>
.grid {
  stroke: var(--line);
  stroke-width: 1;
}
.axis {
  font-size: 9px;
  fill: var(--muted);
}
.bar {
  fill: var(--primary);
  transition: opacity 0.15s;
}
.bar.dim {
  opacity: 0.35;
}
.tip {
  position: absolute;
  transform: translate(-50%, calc(-100% - 8px));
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
