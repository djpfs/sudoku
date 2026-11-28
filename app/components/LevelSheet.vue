<script setup lang="ts">
import { LEVELS, levelInfo, type Level } from '~/utils/sudoku'

const open = defineModel<boolean>({ required: true })
const props = defineProps<{ showRestart?: boolean }>()
const emit = defineEmits<{ pick: [level: Level, zen: boolean]; restart: [] }>()
const zen = ref(false)
const history = useHistory()
const settings = useSettings()

const rows = computed(() =>
  LEVELS.map((l) => {
    const unlocked = isUnlocked(history.value, l.id, settings.value.unlockAll)
    const need = l.unlock ? Math.max(0, l.unlock.wins - winsIn(history.value, l.unlock.from)) : 0
    const progress = l.unlock ? Math.min(1, winsIn(history.value, l.unlock.from) / l.unlock.wins) : 1
    return { ...l, unlocked, need, progress, fromName: l.unlock ? levelInfo(l.unlock.from).name : '' }
  }),
)

function pick(l: { id: Level; unlocked: boolean }) {
  if (!l.unlocked) return
  open.value = false
  emit('pick', l.id, zen.value)
}
</script>

<template>
  <Sheet v-model="open">
    <div class="px-5 pb-1 pt-4 text-center text-[13px] font-semibold uppercase tracking-wider text-muted">Escolha a dificuldade</div>
    <label class="mx-4 mb-1 mt-2 flex cursor-pointer items-center gap-3 rounded-2xl bg-surface2 px-4 py-3">
      <Icon name="leaf" :size="22" class="text-primary" />
      <span class="flex-1">
        <span class="block text-[15px] font-bold">Modo zen</span>
        <span class="block text-[12.5px] leading-snug text-muted">Sem cronômetro, sem pontuação e sem limite de erros</span>
      </span>
      <Toggle v-model="zen" />
    </label>
    <div>
      <button
        v-for="l in rows"
        :key="l.id"
        class="level press relative flex min-h-[62px] w-full flex-col items-center justify-center px-14 py-3"
        :class="{ locked: !l.unlocked }"
        :disabled="!l.unlocked"
        @click="pick(l)"
      >
        <Icon v-if="!l.unlocked" name="lock" :size="24" class="absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
        <span class="text-[20px] font-medium" :class="l.unlocked ? 'text-primary' : 'text-muted'">{{ l.name }}</span>
        <span v-if="l.unlocked" class="text-[12px] text-muted">{{ l.description }}</span>
        <template v-if="!l.unlocked">
          <span class="mt-0.5 text-[12.5px] text-muted">Vença {{ l.need }} {{ l.need === 1 ? 'jogo' : 'jogos' }} no nível {{ l.fromName }} para desbloquear</span>
          <span class="mt-2 h-1 w-40 overflow-hidden rounded-full bg-surface2"><span class="block h-full rounded-full bg-primary" :style="{ width: l.progress * 100 + '%' }" /></span>
        </template>
      </button>
      <button v-if="props.showRestart" class="level press flex min-h-[62px] w-full items-center justify-center gap-2 text-[20px] font-medium text-primary" @click="(open = false), emit('restart')">
        <Icon name="refresh" :size="20" />Reiniciar
      </button>
    </div>
  </Sheet>
</template>

<style scoped>
.level + .level {
  border-top: 1px solid var(--line);
}
.level:not(.locked):active {
  background: var(--surface-2);
}
</style>
