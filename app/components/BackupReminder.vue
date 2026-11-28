<script setup lang="ts">
const settings = useSettings()
const history = useHistory()
const storage = useStorageStatus()
const { installed } = useInstall()
const { exportData, lastBackup } = useData()
const snoozed = persisted<number>('sudoku:backupSnooze', () => 0)
const busy = ref(false)

const DAY = 86400000
const wins = computed(() => history.value.filter((r) => r.result === 'won').length)
const atRisk = computed(() => !installed.value && storage.persisted !== true)
const interval = computed(() => (atRisk.value ? 7 : 30) * DAY)
const show = computed(() => {
  if (!settings.value.backupReminder || wins.value < 3) return false
  const now = Date.now()
  if (now < snoozed.value) return false
  return now - lastBackup.value > interval.value
})

async function backup() {
  busy.value = true
  await exportData()
  busy.value = false
}

const later = () => (snoozed.value = Date.now() + 7 * DAY)
</script>

<template>
  <Transition name="pop">
    <div v-if="show" class="mx-5 mt-5 rounded-[20px] bg-surface p-4" role="region" aria-label="Lembrete de backup">
      <div class="flex items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px]" style="background: var(--primary-soft); color: var(--primary)"><Icon name="shield" :size="24" /></span>
        <span class="min-w-0 flex-1">
          <span class="block text-[15px] font-extrabold leading-tight">Proteja seu progresso</span>
          <span class="mt-0.5 block text-[12.5px] leading-snug text-muted">
            {{ atRisk ? 'No navegador, o iPhone pode apagar os dados de sites sem uso por alguns dias. ' : '' }}Exporte um backup das suas {{ wins }} vitórias, prêmios e níveis desbloqueados.
          </span>
        </span>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="press flex-1 rounded-full py-2.5 text-sm font-bold text-white disabled:opacity-60" style="background: var(--primary-strong)" :disabled="busy" @click="backup">Exportar backup</button>
        <button class="press rounded-full bg-surface2 px-4 py-2.5 text-sm font-semibold text-muted" @click="later">Depois</button>
      </div>
    </div>
  </Transition>
</template>
