<script setup lang="ts">
const { state, check, apply } = useUpdate()
const buildId = String(useRuntimeConfig().app.buildId ?? '').slice(0, 8)
const result = ref('')

async function lookup() {
  result.value = ''
  const found = await check(true)
  if (found) {
    state.dismissed = false
    return
  }
  result.value = state.failed ? 'Não foi possível verificar agora. Tente novamente em instantes.' : 'Você já está usando a versão mais recente.'
}

const online = ref(true)
onMounted(async () => {
  online.value = navigator.onLine
  window.addEventListener('online', () => (online.value = true))
  window.addEventListener('offline', () => (online.value = false))
})
</script>

<template>
  <div class="mx-auto min-h-[100dvh] max-w-xl pb-[calc(env(safe-area-inset-bottom)+100px)]">
    <PageHeader title="Sobre o jogo" back />
    <div class="flex flex-col items-center px-6 pt-10 text-center">
      <img src="/icon-192.png" alt="" class="h-24 w-24 rounded-[24px] shadow-xl" />
      <h2 class="mt-4 text-2xl font-extrabold">Sudoku<span class="text-primary">.</span>app</h2>
      <p class="mt-1 text-muted">Versão 2.0 · {{ buildId }}</p>
      <p class="mt-6 leading-relaxed text-muted">Um sudoku livre de anúncios, que funciona totalmente offline. Os tabuleiros são gerados no seu aparelho, sempre com solução única, e seu progresso fica salvo no aparelho e, se você quiser, na sua conta Google.</p>
      <div class="card mt-8 w-full overflow-hidden text-left">
        <div class="flex items-center justify-between px-5 py-4">
          <span>Conexão</span>
          <span class="font-semibold" :style="{ color: online ? 'var(--primary)' : 'var(--muted)' }">{{ online ? 'Online' : 'Offline' }}</span>
        </div>
        <div class="flex items-center justify-between border-t px-5 py-4" style="border-color: var(--line)">
          <span>Modo offline</span>
          <span class="font-semibold" :style="{ color: state.offline === 'ready' ? 'var(--primary)' : 'var(--muted)' }">{{ { ready: 'Pronto', pending: 'Preparando', unavailable: 'Indisponível' }[state.offline] }}</span>
        </div>
      </div>
      <button
        class="press mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 font-bold text-white disabled:opacity-60"
        style="background: var(--primary-strong)"
        :disabled="state.checking || state.applying || !online"
        @click="state.available ? apply() : lookup()"
      >
        <Icon name="refresh" :size="20" :class="{ 'animate-spin': state.checking }" />
        {{ state.applying ? 'Atualizando...' : state.available ? 'Instalar atualização' : state.checking ? 'Procurando...' : 'Procurar atualizações' }}
      </button>
      <p v-if="result" class="mt-3 text-sm text-muted">{{ result }}</p>
      <p v-else-if="!online" class="mt-3 text-sm text-muted">Conecte-se à internet para procurar atualizações.</p>
    </div>
  </div>
</template>
