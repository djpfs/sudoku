<script setup lang="ts">
const props = defineProps<{ values: number[]; labels: string[]; format: (v: number) => string; title: string }>()
const active = ref<number | null>(null)
const svg = ref<SVGSVGElement | null>(null)
const W = 320
const H = 150
const PAD = { top: 18, right: 10, bottom: 6, left: 40 }
const max = computed(() => Math.max(1, ...props.values) * 1.08)
const ticks = computed(() => [0, max.value / 2, max.value])
const x = (i: number) => PAD.left + ((W - PAD.left - PAD.right) * i) / Math.max(1, props.values.length - 1)
const y = (v: number) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / max.value)
const line = computed(() => props.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' '))
const area = computed(() => (props.values.length ? `${line.value} L${x(props.values.length - 1)},${H - PAD.bottom} L${x(0)},${H - PAD.bottom} Z` : ''))
const showMarkers = computed(() => props.values.length <= 12)
function pick(e: PointerEvent) {
  const el = svg.value
  if (!el || !props.values.length) return
  const r = el.getBoundingClientRect()
  const px = ((e.clientX - r.left) / r.width) * W
  let best = 0
  for (let i = 1; i < props.values.length; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i
  active.value = best
}
const summary = computed(() => props.values.map((v, i) => `${props.labels[i]}: ${props.format(v)}`).join('; '))
</script>

<template>
  <figure class="relative" :aria-label="`${title}. ${summary}`" role="img">
    <svg ref="svg" :viewBox="`0 0 ${W} ${H}`" class="w-full touch-pan-y overflow-visible" @pointermove="pick" @pointerdown="pick" @pointerleave="active = null">
      <defs>
        <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--primary)" stop-opacity="0.22" />
          <stop offset="1" stop-color="var(--primary)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g v-for="t in ticks" :key="t">
        <line :x1="PAD.left" :x2="W - PAD.right" :y1="y(t)" :y2="y(t)" class="grid" />
        <text :x="PAD.left - 6" :y="y(t) + 3.5" text-anchor="end" class="axis">{{ format(t) }}</text>
      </g>
      <path :d="area" fill="url(#area-fill)" />
      <path :d="line" class="line" />
      <template v-if="showMarkers">
        <circle v-for="(v, i) in values" :key="i" :cx="x(i)" :cy="y(v)" r="4" class="dot" />
      </template>
      <template v-if="active !== null">
        <line :x1="x(active)" :x2="x(active)" :y1="PAD.top" :y2="H - PAD.bottom" class="cross" />
        <circle :cx="x(active)" :cy="y(values[active]!)" r="5" class="dot on" />
      </template>
    </svg>
    <div v-if="active !== null" class="tip" :style="{ left: `${(x(active) / W) * 100}%`, top: `${(y(values[active]!) / H) * 100}%` }">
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
.line {
  fill: none;
  stroke: var(--primary);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.dot {
  fill: var(--primary);
  stroke: var(--surface);
  stroke-width: 2;
}
.cross {
  stroke: var(--muted);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}
.tip {
  position: absolute;
  transform: translate(-50%, calc(-100% - 10px));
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
