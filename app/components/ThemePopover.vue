<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const settings = useSettings()
const resolved = useResolvedTheme()

const swatches = [
  { id: 'light' as const, color: '#ffffff', label: 'Claro' },
  { id: 'sepia' as const, color: '#ece2c8', label: 'Sépia' },
  { id: 'dark' as const, color: '#0d0d10', label: 'Escuro' },
]

const sync = computed({
  get: () => settings.value.theme === 'auto',
  set: (v: boolean) => {
    settings.value.theme = v ? 'auto' : resolved.value
  },
})

function pick(id: 'light' | 'sepia' | 'dark') {
  if (settings.value.theme === 'auto' && id !== 'dark') {
    settings.value.lightVariant = id
    return
  }
  settings.value.theme = id
  if (id !== 'dark') settings.value.lightVariant = id
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-40" @click="open = false" />
    <Transition name="pop">
      <div v-if="open" class="pop fixed right-3 top-[calc(env(safe-area-inset-top)+60px)] z-50 w-[min(340px,calc(100vw-24px))] overflow-hidden" style="border-radius: 22px">
        <div class="flex items-center gap-3 border-b px-5 py-4" style="border-color: var(--line)">
          <Icon name="sunSmall" :size="20" class="text-muted" />
          <input v-model.number="settings.brightness" type="range" min="0.4" max="1" step="0.01" class="slider flex-1" aria-label="Brilho" :style="{ '--p': ((settings.brightness - 0.4) / 0.6) * 100 + '%' }" />
          <Icon name="sun" :size="24" class="text-muted" />
        </div>
        <div class="flex justify-around border-b px-4 py-5" style="border-color: var(--line)">
          <button v-for="s in swatches" :key="s.id" class="press flex flex-col items-center gap-2 text-xs font-semibold text-muted" @click="pick(s.id)">
            <span
              class="block h-14 w-14 rounded-full border"
              :style="{
                background: s.color,
                borderColor: 'var(--line)',
                boxShadow: resolved === s.id ? '0 0 0 3px var(--surface), 0 0 0 5px var(--primary)' : 'none',
              }"
            />
            {{ s.label }}
          </button>
        </div>
        <label class="flex items-center justify-between px-5 py-4">
          <span class="text-[15px] font-medium">Sincronizar com o sistema</span>
          <Toggle v-model="sync" />
        </label>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.pop {
  background: var(--surface);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
  border: 1px solid var(--line);
}
.slider {
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  border-radius: 4px;
  background: linear-gradient(to right, var(--primary) 0%, var(--primary) var(--p, 100%), var(--surface-2) var(--p, 100%));
  outline: none;
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  cursor: pointer;
}
.slider::-moz-range-thumb {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
</style>
