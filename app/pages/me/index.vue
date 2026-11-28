<script setup lang="ts">
const { canInstall, install } = useInstall()
const history = useHistory()
const confirmReset = ref(false)

function resetAll() {
  for (const k of ['sudoku:history', 'sudoku:game', 'sudoku:settings']) localStorage.removeItem(k)
  location.href = '/'
}
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Eu" />
    <div class="flex flex-col gap-4 px-4 pt-6">
      <NuxtLink to="/me/awards" class="card press flex items-center gap-5 p-5">
        <span class="flex h-16 w-16 items-center justify-center rounded-full" style="background: var(--primary-soft)">
          <svg viewBox="0 0 24 24" class="h-9 w-9"><path d="M6 3h12v6a6 6 0 0 1-12 0Z" fill="#ffc933" /><path d="M6 5H3a4 4 0 0 0 4 5M18 5h3a4 4 0 0 1-4 5" fill="none" stroke="#ffc933" stroke-width="2" /><path d="M10.5 14h3v4h-3Z" fill="#e8a400" /><rect x="7" y="18" width="10" height="3.5" rx="1" fill="#ffc933" /></svg>
        </span>
        <span class="flex-1 text-[21px] font-semibold">Prêmios</span>
        <Icon name="chevron" :size="20" class="text-muted" />
      </NuxtLink>
      <NuxtLink to="/me/stats" class="card press flex items-center gap-5 p-5">
        <span class="flex h-16 w-16 items-center justify-center rounded-full" style="background: var(--primary-soft)">
          <svg viewBox="0 0 24 24" class="h-9 w-9"><rect x="3" y="13" width="5" height="8" rx="1.2" fill="#3f8cff" /><rect x="9.5" y="8" width="5" height="13" rx="1.2" fill="#2f6fe0" /><rect x="16" y="3" width="5" height="18" rx="1.2" fill="#5aa2ff" /></svg>
        </span>
        <span class="flex-1 text-[21px] font-semibold">Estatísticas</span>
        <Icon name="chevron" :size="20" class="text-muted" />
      </NuxtLink>

      <div class="card mt-2 overflow-hidden">
        <MenuRow label="Configurações" icon="settings" color="#ff453a" to="/me/settings" />
        <MenuRow label="Histórico de partidas" icon="history" color="#5e5ce6" to="/me/history" :detail="history.length ? String(history.length) : undefined" />
        <MenuRow label="Como jogar" icon="cap" color="#ff9f0a" to="/me/howto" />
        <MenuRow label="Regras" icon="book" color="#12b5cb" to="/me/rules" />
      </div>

      <div class="card overflow-hidden">
        <MenuRow v-if="canInstall" label="Instalar aplicativo" icon="download" color="#30d158" @click="install" />
        <MenuRow label="Sobre o jogo" icon="info" color="#2f86f0" to="/me/about" />
        <MenuRow label="Apagar todos os dados" icon="trash" color="#8e8e93" @click="confirmReset = true" />
      </div>
    </div>

    <Sheet v-model="confirmReset">
      <div class="p-6 text-center">
        <h3 class="text-xl font-bold">Apagar todos os dados?</h3>
        <p class="mt-2 text-sm text-muted">Histórico, estatísticas, prêmios, níveis desbloqueados, jogo em andamento e configurações serão removidos deste dispositivo.</p>
        <button class="press mt-6 w-full rounded-full py-4 font-bold text-white" style="background: var(--danger)" @click="resetAll">Apagar tudo</button>
        <button class="press mt-2 w-full rounded-full py-4 font-semibold text-primary" @click="confirmReset = false">Cancelar</button>
      </div>
    </Sheet>
  </div>
</template>
